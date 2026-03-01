import mongoose from "mongoose";

const subtaskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    estimatedHours: {
      type: Number,
      required: true,
    },
    // Filled during Smart Priority stage
    priority: {
      type: Number,
      default: 0,
    },
    order: {
      type: Number,
      default: 0,
    },
    // Filled during Calendar stage
    scheduledDate: {
      type: Date,
      default: null,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    manuallyAdded: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Subtask", subtaskSchema);
