import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, Review, Finding } from "../api";
import Badge from "../components/Badge";

function FindingRow({ finding }: { finding: Finding }) {
  return (
    <div style={{
      padding: "14px 16px",
      borderBottom: "1px solid var(--border)",
      display: "grid",
      gridTemplateColumns: "auto auto 1fr",
      gap: "0 12px",
      alignItems: "start",
    }}>
      <Badge variant={finding.severity}>{finding.severity}</Badge>
      <Badge variant={finding.type}>{finding.type}</Badge>
      <div>
        <div style={{ marginBottom: finding.file ? 4 : 0 }}>{finding.description}</div>
        {finding.file && (
          <div style={{ color: "var(--text-muted)", fontSize: 12, fontFamily: "monospace" }}>
            {finding.file}{finding.line ? `:${finding.line}` : ""}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ReviewDetail() {
  const { id } = useParams<{ id: string }>();
  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedbackNote, setFeedbackNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.getReview(id).then(setReview).finally(() => setLoading(false));
  }, [id]);

  const submitFeedback = async (verdict: "agreed" | "disagreed") => {
    if (!review) return;
    setSaving(true);
    try {
      const updated = await api.submitFeedback(review._id, verdict, feedbackNote || undefined);
      setReview(updated);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: 48, textAlign: "center", color: "var(--text-muted)" }}>Loading…</div>;
  if (!review) return <div style={{ padding: 48, textAlign: "center", color: "var(--red)" }}>Review not found.</div>;

  const high   = review.findings.filter((f) => f.severity === "high");
  const medium = review.findings.filter((f) => f.severity === "medium");
  const low    = review.findings.filter((f) => f.severity === "low");

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "32px 20px" }}>
      <Link to="/" style={{ color: "var(--text-muted)", fontSize: 13, display: "inline-flex", alignItems: "center", gap: 4, marginBottom: 24 }}>
        ← Back to dashboard
      </Link>

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "24px", marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 12 }}>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{review.prTitle}</h1>
            <div style={{ color: "var(--text-muted)", fontSize: 13 }}>
              <a href={review.prUrl} target="_blank" rel="noreferrer">{review.repoFullName} #{review.prNumber}</a>
              {" · "}by {review.author}
              {" · "}{new Date(review.createdAt).toLocaleString()}
            </div>
          </div>
          {review.humanFeedback && <Badge variant={review.humanFeedback}>{review.humanFeedback}</Badge>}
        </div>
        <p style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>{review.summary}</p>
      </div>

      {review.findings.length > 0 ? (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", marginBottom: 24, overflow: "hidden" }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)", fontWeight: 600 }}>
            Findings ({review.findings.length})
          </div>
          {high.length > 0 && (
            <>
              <div style={{ padding: "8px 16px", background: "rgba(248,81,73,0.05)", fontSize: 12, fontWeight: 600, color: "var(--red)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                High Priority
              </div>
              {high.map((f, i) => <FindingRow key={i} finding={f} />)}
            </>
          )}
          {medium.length > 0 && (
            <>
              <div style={{ padding: "8px 16px", background: "rgba(210,153,34,0.05)", fontSize: 12, fontWeight: 600, color: "var(--yellow)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Medium Priority
              </div>
              {medium.map((f, i) => <FindingRow key={i} finding={f} />)}
            </>
          )}
          {low.length > 0 && (
            <>
              <div style={{ padding: "8px 16px", background: "rgba(56,139,253,0.05)", fontSize: 12, fontWeight: 600, color: "var(--blue)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Low Priority
              </div>
              {low.map((f, i) => <FindingRow key={i} finding={f} />)}
            </>
          )}
        </div>
      ) : (
        <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: 24, textAlign: "center", color: "var(--text-muted)", marginBottom: 24 }}>
          No findings — the review came back clean.
        </div>
      )}

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: 20 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>Was this review helpful?</h2>
        {review.humanFeedback ? (
          <div>
            <div style={{ marginBottom: 8 }}>
              Marked as <Badge variant={review.humanFeedback}>{review.humanFeedback}</Badge>
            </div>
            {review.feedbackNote && (
              <div style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 8 }}>Note: {review.feedbackNote}</div>
            )}
            <button
              onClick={() => setReview({ ...review, humanFeedback: null })}
              style={{ marginTop: 12, color: "var(--text-muted)", fontSize: 12, textDecoration: "underline" }}
            >
              Change feedback
            </button>
          </div>
        ) : (
          <div>
            <textarea
              placeholder="Optional note (e.g., 'missed the null check on line 42')"
              value={feedbackNote}
              onChange={(e) => setFeedbackNote(e.target.value)}
              rows={3}
              style={{
                width: "100%",
                background: "var(--bg)",
                border: "1px solid var(--border)",
                borderRadius: 6,
                color: "var(--text)",
                padding: "10px 12px",
                resize: "vertical",
                marginBottom: 12,
                font: "inherit",
                fontSize: 13,
              }}
            />
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => submitFeedback("agreed")}
                disabled={saving}
                style={{
                  padding: "8px 20px",
                  background: "rgba(63,185,80,0.15)",
                  border: "1px solid var(--green)",
                  borderRadius: 6,
                  color: "var(--green)",
                  fontWeight: 600,
                  opacity: saving ? 0.5 : 1,
                }}
              >
                Agreed — findings were valid
              </button>
              <button
                onClick={() => submitFeedback("disagreed")}
                disabled={saving}
                style={{
                  padding: "8px 20px",
                  background: "rgba(248,81,73,0.1)",
                  border: "1px solid var(--red)",
                  borderRadius: 6,
                  color: "var(--red)",
                  fontWeight: 600,
                  opacity: saving ? 0.5 : 1,
                }}
              >
                Disagreed — findings were off
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
