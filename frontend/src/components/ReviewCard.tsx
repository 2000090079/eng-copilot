import React from "react";
import { Link } from "react-router-dom";
import { Review } from "../api";
import Badge from "./Badge";

interface Props {
  review: Review;
}

export default function ReviewCard({ review }: Props) {
  const highCount = review.findings.filter((f) => f.severity === "high").length;
  const medCount  = review.findings.filter((f) => f.severity === "medium").length;
  const feedbackVariant = review.humanFeedback ?? "pending";

  return (
    <Link
      to={`/reviews/${review._id}`}
      style={{
        display: "block",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        padding: "16px 20px",
        transition: "border-color 0.15s",
        textDecoration: "none",
        color: "inherit",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {review.prTitle}
          </div>
          <div style={{ color: "var(--text-muted)", fontSize: 12 }}>
            {review.repoFullName} · PR #{review.prNumber} · by {review.author}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0, alignItems: "center" }}>
          {highCount > 0 && <Badge variant="high">{highCount} high</Badge>}
          {medCount > 0 && <Badge variant="medium">{medCount} med</Badge>}
          <Badge variant={feedbackVariant as any}>
            {review.humanFeedback ?? "pending"}
          </Badge>
        </div>
      </div>
      <div style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 10, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        {review.summary}
      </div>
      <div style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 10 }}>
        {new Date(review.createdAt).toLocaleString()}
      </div>
    </Link>
  );
}
