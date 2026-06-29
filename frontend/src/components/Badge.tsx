import React from "react";

type Variant = "high" | "medium" | "low" | "bug" | "edge-case" | "suggestion" | "agreed" | "disagreed" | "pending";

const styles: Record<Variant, { bg: string; color: string }> = {
  high:        { bg: "rgba(248,81,73,0.15)",  color: "var(--red)" },
  medium:      { bg: "rgba(210,153,34,0.15)", color: "var(--yellow)" },
  low:         { bg: "rgba(56,139,253,0.15)", color: "var(--blue)" },
  bug:         { bg: "rgba(248,81,73,0.12)",  color: "var(--red)" },
  "edge-case": { bg: "rgba(210,153,34,0.12)", color: "var(--yellow)" },
  suggestion:  { bg: "rgba(56,139,253,0.12)", color: "var(--blue)" },
  agreed:      { bg: "rgba(63,185,80,0.12)",  color: "var(--green)" },
  disagreed:   { bg: "rgba(248,81,73,0.12)",  color: "var(--red)" },
  pending:     { bg: "rgba(125,133,144,0.15)", color: "var(--text-muted)" },
};

interface Props {
  variant: Variant;
  children: React.ReactNode;
}

export default function Badge({ variant, children }: Props) {
  const s = styles[variant] || styles.pending;
  return (
    <span style={{
      background: s.bg,
      color: s.color,
      padding: "2px 8px",
      borderRadius: 4,
      fontSize: 11,
      fontWeight: 600,
      textTransform: "uppercase",
      letterSpacing: "0.04em",
      whiteSpace: "nowrap",
    }}>
      {children}
    </span>
  );
}
