import express from "express";
import {
  aiBreakdown,
  saveAssignment,
  getAssignments,
  getAssignmentById,
  deleteAssignment,
} from "../controllers/assignmentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/ai-breakdown", protect, aiBreakdown);
router.post("/save", protect, saveAssignment);
router.get("/", protect, getAssignments);
router.get("/:id", protect, getAssignmentById);
router.delete("/:id", protect, deleteAssignment);

export default router;
