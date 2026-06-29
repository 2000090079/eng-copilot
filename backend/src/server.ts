import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./db";
import { handleWebhook } from "./webhook";
import reviewsRouter from "./routes/reviews";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));

// Raw body needed for webhook signature verification
app.use("/api/webhook", express.json({ verify: (req: any, _res, buf) => { req.rawBody = buf; } }));
app.use(express.json());

app.post("/api/webhook", handleWebhook);
app.use("/api/reviews", reviewsRouter);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

async function start() {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start().catch(console.error);
