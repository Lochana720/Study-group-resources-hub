import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    course: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    deadline: {
      type: Date,
      default: null,
    },
    totalEstimatedHours: {
      type: Number,
      default: 0,
    },
    realisticDays: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["Draft", "Active", "Completed", "Archived"],
      default: "Active",
    },
    aiGenerated: {
      type: Boolean,
      default: true,
    },
    // Filled during Smart Priority stage
    priorityScore: {
      type: Number,
      default: 0,
    },
    // Filled progressively in Priority & Calendar stages
    preferences: {
      difficultyLevel: {
        type: String,
        enum: ["Easy", "Medium", "Hard"],
        default: null,
      },
      avoidWeekends: {
        type: Boolean,
        default: null,
      },
      dailyStudyLimitHours: {
        type: Number,
        default: null,
      },
    },
  },
  { timestamps: true },
);

export default mongoose.model("Assignment", assignmentSchema);
