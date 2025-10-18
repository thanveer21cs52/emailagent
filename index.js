import express from "express";
import dotenv from "dotenv";
import { neon } from "@neondatabase/serverless";
import cors from "cors";
dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const sql = neon(process.env.DATABASE_URL);
app.use(
  cors({
    origin: ["https://emailagentpractice.netlify.app"], // your deployed frontend
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// ✅ Health check route
app.get("/", (req, res) => {
  res.send("🚀 Email Analysis API running...");
});

// ✅ Fetch mails endpoint
app.get("/mails", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 2;
    const offset = parseInt(req.query.offset) || 0;

    // 🧠 Fetch recent emails
    const rows = await sql`
      SELECT *
      FROM emails_cleaned
      ORDER BY created_at DESC
      LIMIT ${limit} OFFSET ${offset};
    `;

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (err) {
    console.error("❌ Error fetching latest emails:", err);
    res.status(500).json({
      success: false,
      message: "Server error fetching emails",
      error: err.message,
    });
  }
});

// ✅ 404 route
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ✅ Start server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
