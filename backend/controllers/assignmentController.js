import Assignment from "../models/Assignment.js";
import Subtask from "../models/Subtask.js";
import { generateBreakdown } from "../services/groqService.js";

export const aiBreakdown = async (req, res) => {
  try {
    const { description } = req.body;

    if (!description) {
      return res.status(400).json({ message: "Description is required" });
    }

    const aiData = await generateBreakdown(description);

    res.json(aiData);
  } catch (error) {
    console.error("AI Breakdown Error:", error.message);
    res.status(500).json({
      message: "AI Breakdown Failed",
      error: error.message,
    });
  }
};

/**
 * POST /api/assignments/save
 * Save assignment with subtasks
 */
export const saveAssignment = async (req, res) => {
  try {
    const { title, course, description, deadline, subtasks } = req.body;

    // 🔒 Basic validation
    if (!title || !course || !description || !subtasks?.length) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    // 1️⃣ Create Assignment
    const assignment = await Assignment.create({
      title,
      course,
      description,
      deadline,
    });

    // 2️⃣ Create Subtasks linked to assignment
    const subtaskDocs = await Subtask.insertMany(
      subtasks.map((task) => ({
        assignmentId: assignment._id,
        title: task.title,
        estimatedHours: task.estimatedHours || 1,
        status: "pending",
      })),
    );

    // 3️⃣ Attach subtasks to assignment
    assignment.subtasks = subtaskDocs.map((t) => t._id);
    await assignment.save();

    return res.status(201).json({
      message: "Assignment saved successfully",
      assignment,
    });
  } catch (error) {
    console.error("Save Assignment Error:", error);
    res.status(500).json({
      message: "Failed to save assignment",
      error: error.message,
    });
  }
};

/**
 * GET /api/assignments
 * Fetch all assignments with subtasks
 */
export const getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate("subtasks")
      .sort({ createdAt: -1 });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch assignments",
    });
  }
};
