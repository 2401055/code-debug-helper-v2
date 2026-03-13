import express from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import { db } from "./db/index";
import { debugLogs, chatHistory } from "./db/schema";
import "dotenv/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json());
  const server = createServer(app);

  // API Routes for Database
  app.post("/api/debug-logs", async (req, res) => {
    try {
      const { code, error, language } = req.body;
      const result = await db.insert(debugLogs).values({ code, error, language });
      res.status(201).json({ success: true, id: result[0].insertId });
    } catch (err) {
      console.error("Error saving debug log:", err);
      res.status(500).json({ success: false, error: "Failed to save debug log" });
    }
  });

  app.get("/api/debug-logs", async (_req, res) => {
    try {
      const logs = await db.select().from(debugLogs).orderBy(debugLogs.createdAt);
      res.json(logs);
    } catch (err) {
      console.error("Error fetching debug logs:", err);
      res.status(500).json({ success: false, error: "Failed to fetch debug logs" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { role, content } = req.body;
      await db.insert(chatHistory).values({ role, content });
      res.status(201).json({ success: true });
    } catch (err) {
      console.error("Error saving chat history:", err);
      res.status(500).json({ success: false, error: "Failed to save chat history" });
    }
  });

  app.get("/api/chat", async (_req, res) => {
    try {
      const history = await db.select().from(chatHistory).orderBy(chatHistory.createdAt);
      res.json(history);
    } catch (err) {
      console.error("Error fetching chat history:", err);
      res.status(500).json({ success: false, error: "Failed to fetch chat history" });
    }
  });

  // Serve static files from dist/public in production
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.use(express.static(staticPath));

  // Handle client-side routing - serve index.html for all routes
  app.get("*", (_req, res) => {
    res.sendFile(path.join(staticPath, "index.html"));
  });

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
