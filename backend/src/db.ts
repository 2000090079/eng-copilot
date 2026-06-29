import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGO_URI || "mongodb://localhost:27017/eng-copilot";
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");
}
