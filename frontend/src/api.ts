const BASE = "/api";

export interface Finding {
  type: "bug" | "edge-case" | "suggestion";
  severity: "low" | "medium" | "high";
  description: string;
  file?: string;
  line?: number;
}

export interface Review {
  _id: string;
  repoFullName: string;
  prNumber: number;
  prTitle: string;
  prUrl: string;
  author: string;
  headSha: string;
  summary: string;
  findings: Finding[];
  commentId?: number;
  humanFeedback: "agreed" | "disagreed" | null;
  feedbackNote?: string;
  createdAt: string;
}

export interface ReviewListResponse {
  reviews: Review[];
  total: number;
  page: number;
  pages: number;
}

export interface Stats {
  total: number;
  withFeedback: number;
  agreed: number;
  agreedRate: number | null;
  byType: Record<string, number>;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function patch<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const api = {
  listReviews: (page = 1, repo?: string): Promise<ReviewListResponse> => {
    const params = new URLSearchParams({ page: String(page) });
    if (repo) params.set("repo", repo);
    return get(`/reviews?${params}`);
  },
  getReview: (id: string): Promise<Review> => get(`/reviews/${id}`),
  getStats: (): Promise<Stats> => get("/reviews/stats/summary"),
  submitFeedback: (
    id: string,
    humanFeedback: "agreed" | "disagreed",
    feedbackNote?: string
  ): Promise<Review> => patch(`/reviews/${id}/feedback`, { humanFeedback, feedbackNote }),
};
