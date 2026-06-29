import mongoose, { Document, Schema } from "mongoose";

export interface IFinding {
  type: "bug" | "edge-case" | "suggestion";
  severity: "low" | "medium" | "high";
  description: string;
  line?: number;
  file?: string;
}

export interface IReview extends Document {
  repoFullName: string;
  prNumber: number;
  prTitle: string;
  prUrl: string;
  author: string;
  headSha: string;
  summary: string;
  findings: IFinding[];
  commentId?: number;
  humanFeedback?: "agreed" | "disagreed" | null;
  feedbackNote?: string;
  createdAt: Date;
}

const FindingSchema = new Schema<IFinding>({
  type: { type: String, enum: ["bug", "edge-case", "suggestion"], required: true },
  severity: { type: String, enum: ["low", "medium", "high"], required: true },
  description: { type: String, required: true },
  line: Number,
  file: String,
});

const ReviewSchema = new Schema<IReview>(
  {
    repoFullName: { type: String, required: true },
    prNumber: { type: Number, required: true },
    prTitle: { type: String, required: true },
    prUrl: { type: String, required: true },
    author: { type: String, required: true },
    headSha: { type: String, required: true },
    summary: { type: String, required: true },
    findings: [FindingSchema],
    commentId: Number,
    humanFeedback: { type: String, enum: ["agreed", "disagreed", null], default: null },
    feedbackNote: String,
  },
  { timestamps: true }
);

export const Review = mongoose.model<IReview>("Review", ReviewSchema);
