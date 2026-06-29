import { Router, Request, Response } from "express";
import { Review } from "../models/Review";

const router = Router();

// GET /api/reviews — paginated list
router.get("/", async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
    const repo = req.query.repo as string | undefined;

    const filter = repo ? { repoFullName: repo } : {};
    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Review.countDocuments(filter),
    ]);

    res.json({ reviews, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

// GET /api/reviews/:id
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const review = await Review.findById(req.params.id).lean();
    if (!review) {
      res.status(404).json({ error: "Review not found" });
      return;
    }
    res.json(review);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch review" });
  }
});

// PATCH /api/reviews/:id/feedback — human agree/disagree
router.patch("/:id/feedback", async (req: Request, res: Response) => {
  try {
    const { humanFeedback, feedbackNote } = req.body as {
      humanFeedback: "agreed" | "disagreed";
      feedbackNote?: string;
    };

    if (!["agreed", "disagreed"].includes(humanFeedback)) {
      res.status(400).json({ error: "humanFeedback must be 'agreed' or 'disagreed'" });
      return;
    }

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { humanFeedback, feedbackNote },
      { new: true }
    ).lean();

    if (!review) {
      res.status(404).json({ error: "Review not found" });
      return;
    }

    res.json(review);
  } catch (err) {
    res.status(500).json({ error: "Failed to update feedback" });
  }
});

// GET /api/reviews/stats/summary
router.get("/stats/summary", async (_req: Request, res: Response) => {
  try {
    const [total, withFeedback, agreed, findingCounts] = await Promise.all([
      Review.countDocuments(),
      Review.countDocuments({ humanFeedback: { $ne: null } }),
      Review.countDocuments({ humanFeedback: "agreed" }),
      Review.aggregate([
        { $unwind: "$findings" },
        { $group: { _id: "$findings.type", count: { $sum: 1 } } },
      ]),
    ]);

    const agreedRate = withFeedback > 0 ? Math.round((agreed / withFeedback) * 100) : null;
    const byType = Object.fromEntries(findingCounts.map((r) => [r._id, r.count]));

    res.json({ total, withFeedback, agreed, agreedRate, byType });
  } catch (err) {
    res.status(500).json({ error: "Failed to compute stats" });
  }
});

export default router;
