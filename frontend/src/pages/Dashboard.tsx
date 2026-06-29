import React, { useEffect, useState, useCallback } from "react";
import { api, Review, Stats } from "../api";
import StatCard from "../components/StatCard";
import ReviewCard from "../components/ReviewCard";

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (p: number) => {
    setLoading(true);
    setError(null);
    try {
      const [s, r] = await Promise.all([api.getStats(), api.listReviews(p)]);
      setStats(s);
      setReviews(r.reviews);
      setPages(r.pages);
      setPage(r.page);
    } catch {
      setError("Could not connect to backend. Is the server running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(1); }, [load]);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 20px" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Engineering Copilot</h1>
        <p style={{ color: "var(--text-muted)" }}>Automated code review history and feedback tracker</p>
      </div>

      {error && (
        <div style={{ background: "rgba(248,81,73,0.1)", border: "1px solid var(--red)", borderRadius: "var(--radius)", padding: "12px 16px", marginBottom: 24, color: "var(--red)" }}>
          {error}
        </div>
      )}

      {stats && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 36 }}>
          <StatCard label="Total Reviews" value={stats.total} />
          <StatCard
            label="Accuracy"
            value={stats.agreedRate !== null ? `${stats.agreedRate}%` : "—"}
            sub={`${stats.withFeedback} reviews rated`}
          />
          <StatCard label="Bugs Found" value={stats.byType["bug"] ?? 0} />
          <StatCard label="Edge Cases" value={stats.byType["edge-case"] ?? 0} />
          <StatCard label="Suggestions" value={stats.byType["suggestion"] ?? 0} />
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600 }}>Recent Reviews</h2>
        <button
          onClick={() => load(page)}
          style={{ color: "var(--accent-hover)", fontSize: 13, padding: "4px 10px", border: "1px solid var(--border)", borderRadius: 6 }}
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ color: "var(--text-muted)", textAlign: "center", padding: 48 }}>Loading…</div>
      ) : reviews.length === 0 ? (
        <div style={{ color: "var(--text-muted)", textAlign: "center", padding: 48, border: "1px dashed var(--border)", borderRadius: "var(--radius)" }}>
          No reviews yet. Open a pull request in a connected repo to get started.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {reviews.map((r) => <ReviewCard key={r._id} review={r} />)}
        </div>
      )}

      {pages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 24 }}>
          <button
            onClick={() => load(page - 1)}
            disabled={page === 1}
            style={{ padding: "6px 16px", border: "1px solid var(--border)", borderRadius: 6, opacity: page === 1 ? 0.4 : 1 }}
          >
            Previous
          </button>
          <span style={{ color: "var(--text-muted)", padding: "6px 0" }}>Page {page} of {pages}</span>
          <button
            onClick={() => load(page + 1)}
            disabled={page === pages}
            style={{ padding: "6px 16px", border: "1px solid var(--border)", borderRadius: 6, opacity: page === pages ? 0.4 : 1 }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
