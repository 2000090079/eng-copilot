import OpenAI from "openai";
import { IFinding } from "./models/Review";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface ReviewResult {
  summary: string;
  findings: IFinding[];
}

const SYSTEM_PROMPT = `You are a senior software engineer conducting a code review.
Analyze the provided pull request diff carefully and return a structured JSON response.

Focus on:
- Actual bugs or logic errors that could cause failures
- Missing edge case handling (null checks, empty arrays, boundary conditions)
- Security issues (injection risks, unvalidated input, exposed secrets)
- Meaningful improvement suggestions (not style nitpicks)

Return ONLY valid JSON in this exact shape:
{
  "summary": "A 2-3 sentence plain-English summary of what this PR changes and its overall quality.",
  "findings": [
    {
      "type": "bug" | "edge-case" | "suggestion",
      "severity": "low" | "medium" | "high",
      "description": "Clear explanation of the issue and how to fix it.",
      "file": "path/to/file.ts",
      "line": 42
    }
  ]
}

If there are no issues, return an empty findings array. Do not invent problems.`;

export async function reviewDiff(
  prTitle: string,
  diff: string
): Promise<ReviewResult> {
  const truncatedDiff = diff.length > 12000 ? diff.slice(0, 12000) + "\n\n[diff truncated]" : diff;

  const completion = await client.chat.completions.create({
    model: "gpt-4o",
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `PR Title: ${prTitle}\n\nDiff:\n\`\`\`diff\n${truncatedDiff}\n\`\`\``,
      },
    ],
  });

  const raw = completion.choices[0].message.content || "{}";
  const parsed = JSON.parse(raw) as ReviewResult;

  return {
    summary: parsed.summary || "No summary generated.",
    findings: Array.isArray(parsed.findings) ? parsed.findings : [],
  };
}

export function formatCommentBody(
  prTitle: string,
  summary: string,
  findings: IFinding[]
): string {
  const severityEmoji: Record<string, string> = {
    high: "🔴",
    medium: "🟡",
    low: "🔵",
  };

  const typeLabel: Record<string, string> = {
    bug: "Bug",
    "edge-case": "Edge Case",
    suggestion: "Suggestion",
  };

  let body = `## Code Review\n\n**Summary**\n${summary}\n\n`;

  if (findings.length === 0) {
    body += "_No issues found — looks good to me._\n";
    return body;
  }

  const high = findings.filter((f) => f.severity === "high");
  const medium = findings.filter((f) => f.severity === "medium");
  const low = findings.filter((f) => f.severity === "low");

  const renderGroup = (items: IFinding[]) =>
    items
      .map((f) => {
        const location = f.file
          ? ` · \`${f.file}${f.line ? `:${f.line}` : ""}\``
          : "";
        return `- ${severityEmoji[f.severity]} **[${typeLabel[f.type]}]**${location}\n  ${f.description}`;
      })
      .join("\n");

  if (high.length) body += `### High Priority\n${renderGroup(high)}\n\n`;
  if (medium.length) body += `### Medium Priority\n${renderGroup(medium)}\n\n`;
  if (low.length) body += `### Low Priority\n${renderGroup(low)}\n\n`;

  body += `---\n*${findings.length} finding${findings.length !== 1 ? "s" : ""}*`;
  return body;
}
