import { Request, Response } from "express";
import crypto from "crypto";
import { getPullRequestDiff, postReviewComment } from "./github";
import { reviewDiff, formatCommentBody } from "./reviewer";
import { Review } from "./models/Review";

function verifySignature(req: Request): boolean {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret) return true;

  const sig = req.headers["x-hub-signature-256"] as string;
  if (!sig) return false;

  const hmac = crypto.createHmac("sha256", secret);
  hmac.update(JSON.stringify(req.body));
  const expected = `sha256=${hmac.digest("hex")}`;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export async function handleWebhook(req: Request, res: Response): Promise<void> {
  const event = req.headers["x-github-event"] as string;

  if (!verifySignature(req)) {
    res.status(401).json({ error: "Invalid signature" });
    return;
  }

  if (event !== "pull_request") {
    res.json({ skipped: true });
    return;
  }

  const { action, pull_request: pr, repository } = req.body;

  if (action !== "opened" && action !== "synchronize") {
    res.json({ skipped: true });
    return;
  }

  res.json({ accepted: true });

  // Process asynchronously so GitHub doesn't time out waiting
  setImmediate(async () => {
    try {
      const [owner, repo] = repository.full_name.split("/");
      const diff = await getPullRequestDiff(owner, repo, pr.number);
      const { summary, findings } = await reviewDiff(pr.title, diff);
      const body = formatCommentBody(pr.title, summary, findings);
      const commentId = await postReviewComment(owner, repo, pr.number, body);

      await Review.create({
        repoFullName: repository.full_name,
        prNumber: pr.number,
        prTitle: pr.title,
        prUrl: pr.html_url,
        author: pr.user.login,
        headSha: pr.head.sha,
        summary,
        findings,
        commentId,
      });

      console.log(`Reviewed PR #${pr.number} in ${repository.full_name}`);
    } catch (err) {
      console.error("Review failed:", err);
    }
  });
}
