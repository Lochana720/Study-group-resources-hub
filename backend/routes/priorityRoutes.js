import express from "express";
import {
  aiBreakdown,
  saveAssignment,
  getAssignments,
  getAssignmentById,
  deleteAssignment,
  getAssignmentsSortedByPriority,
  getCriticalTasksForUser,
  getWorkloadAnalysis,
  getAssignmentsByPriorityBand,
} from "../controllers/assignmentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/ai-breakdown", protect, aiBreakdown);
router.post("/save", protect, saveAssignment);
router.get("/", protect, getAssignments);
router.get("/:id", protect, getAssignmentById);
router.delete("/:id", protect, deleteAssignment);

// Priority routes
router.get("/priority/sorted", protect, getAssignmentsSortedByPriority);
router.get("/priority/critical", protect, getCriticalTasksForUser);
router.get("/priority/workload-analysis", protect, getWorkloadAnalysis);
router.get("/priority/band", protect, getAssignmentsByPriorityBand);

export default router;
