import express from "express";
import {
  aiBreakdown,
  saveAssignment,
  getAssignments,
} from "../controllers/assignmentController.js";

const router = express.Router();

router.post("/ai-breakdown", aiBreakdown);
router.post("/save", saveAssignment);
router.get("/", getAssignments);

export default router;
