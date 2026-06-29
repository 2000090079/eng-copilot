import { Octokit } from "@octokit/rest";

const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

export async function getPullRequestDiff(
  owner: string,
  repo: string,
  pullNumber: number
): Promise<string> {
  const response = await octokit.rest.pulls.get({
    owner,
    repo,
    pull_number: pullNumber,
    mediaType: { format: "diff" },
  });
  return response.data as unknown as string;
}

export async function getPullRequestFiles(
  owner: string,
  repo: string,
  pullNumber: number
): Promise<{ filename: string; patch?: string; status: string }[]> {
  const { data } = await octokit.rest.pulls.listFiles({
    owner,
    repo,
    pull_number: pullNumber,
    per_page: 30,
  });
  return data.map((f) => ({ filename: f.filename, patch: f.patch, status: f.status }));
}

export async function postReviewComment(
  owner: string,
  repo: string,
  pullNumber: number,
  body: string
): Promise<number> {
  const { data } = await octokit.rest.issues.createComment({
    owner,
    repo,
    issue_number: pullNumber,
    body,
  });
  return data.id;
}
