# Engineering Copilot — AI-Assisted Code Review Bot

A GitHub App that automatically reviews pull requests, posts structured findings as PR comments, and tracks reviewer feedback over time.

## How it works

1. You open or push to a pull request in a connected GitHub repo
2. GitHub sends a webhook to the backend
3. The backend fetches the diff via the GitHub API, sends it to GPT-4o with a structured prompt, and parses the response into typed findings (bugs, edge cases, suggestions with severity levels)
4. The bot posts the review as a real comment on the PR
5. The dashboard shows all past reviews; reviewers can mark each one as "agreed" or "disagreed" to build a feedback loop

## Stack

| Layer | Tech |
|-------|------|
| Backend | Node.js + TypeScript, Express |
| GitHub integration | Octokit (`@octokit/rest`) |
| LLM | OpenAI GPT-4o |
| Database | MongoDB + Mongoose |
| Frontend | React + Vite |
| Deploy | Docker Compose |

## Local setup

### Prerequisites
- Node.js 20+, Docker, a GitHub account, an OpenAI API key

### 1. Clone and install

```bash
git clone <repo-url> eng-copilot
cd eng-copilot
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
# Fill in OPENAI_API_KEY, GITHUB_TOKEN, GITHUB_WEBHOOK_SECRET
```

**GITHUB_TOKEN** — create a fine-grained PAT with `pull_requests: read/write` and `issues: write` on your target repos.

**GITHUB_WEBHOOK_SECRET** — any random string; you'll enter the same value when registering the webhook.

### 3. Run locally

```bash
# Terminal 1 — MongoDB
docker run -p 27017:27017 mongo:7

# Terminal 2 — backend
cd backend && npm run dev

# Terminal 3 — frontend
cd frontend && npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:3001

### 4. Expose to GitHub (for real webhook testing)

```bash
npx ngrok http 3001
# Use the https URL as your webhook URL: https://<id>.ngrok.io/api/webhook
```

### 5. Register the GitHub webhook

In your repo → Settings → Webhooks → Add webhook:
- **Payload URL**: `https://<your-ngrok>.ngrok.io/api/webhook`
- **Content type**: `application/json`
- **Secret**: same value as `GITHUB_WEBHOOK_SECRET`
- **Events**: select "Pull requests"

### 6. Deploy with Docker

```bash
cp backend/.env.example backend/.env  # fill in secrets
docker compose up --build
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/webhook` | GitHub webhook receiver |
| GET | `/api/reviews` | Paginated review list (`?page=1&repo=owner/repo`) |
| GET | `/api/reviews/:id` | Single review with full findings |
| PATCH | `/api/reviews/:id/feedback` | Submit agree/disagree feedback |
| GET | `/api/reviews/stats/summary` | Aggregate stats for the dashboard |
| GET | `/api/health` | Health check |

## Project structure

```
eng-copilot/
├── backend/
│   └── src/
│       ├── server.ts          # Express app entry point
│       ├── webhook.ts         # GitHub webhook handler
│       ├── github.ts          # Octokit helpers (diff, comment)
│       ├── reviewer.ts        # LLM prompt + response parsing
│       ├── db.ts              # MongoDB connection
│       └── routes/reviews.ts  # REST API routes
├── frontend/
│   └── src/
│       ├── App.tsx
│       ├── api.ts             # Typed fetch wrappers
│       ├── pages/
│       │   ├── Dashboard.tsx  # Stats + review list
│       │   └── ReviewDetail.tsx  # Full review + feedback form
│       └── components/
│           ├── ReviewCard.tsx
│           ├── StatCard.tsx
│           └── Badge.tsx
└── docker-compose.yml
```
