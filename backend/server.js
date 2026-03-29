import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import subtaskRoutes from "./routes/subtaskRoutes.js";
import calendarRoutes from "./routes/calendarRoutes.js";
import priorityRoutes from "./routes/priorityRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";
import skillsAnalysisRoutes from "./skills-analysis/routes/skillsAnalysisRoutes.js";
import groupRoutes from "./routes/groupRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import { initTaskCronJobs } from "./cron/taskCron.js";

// Connect to Database
// Connect to Database
connectDB();

// Initialize Task Cron Jobs
initTaskCronJobs();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Serve static files
app.use("/uploads", express.static("uploads"));

// Health Check
app.get("/api/health", (req, res) => res.json({ status: "ok", uptime: process.uptime() }));

// Routes
try {
  app.use("/api/auth", authRoutes);
  app.use("/api/assignments", assignmentRoutes);
  app.use("/api/subtasks", subtaskRoutes);
  app.use("/api/calendar", calendarRoutes);
  app.use("/api/priority", priorityRoutes);
  app.use("/api/chatbot", chatbotRoutes);
  app.use("/api/skills-analysis", skillsAnalysisRoutes);
  app.use("/api/groups", groupRoutes);
  app.use("/api/notifications", notificationRoutes);
} catch (error) {
  console.error("❌ Route initialization error:", error);
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("❌ Global Error:", err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong on the server!",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
