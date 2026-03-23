/**
 * Chatbot Guidance Routes
 * Endpoints for AI assignment chatbot guidance
 */

import express from "express";
import {
  getGuidance,
  getTopics,
  saveChatMessage,
} from "../controllers/chatbotController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * GET /api/chatbot/guidance
 * Get guidance response for a user message
 * Query params: message (string)
 */
router.get("/guidance", getGuidance);

/**
 * GET /api/chatbot/topics
 * Get all available guidance topics
 */
router.get("/topics", getTopics);

/**
 * POST /api/chatbot/message
 * Save chatbot conversation message
 * Protected route - requires authentication
 */
router.post("/message", authMiddleware, saveChatMessage);

export const chatbotRouter = router;

export default chatbotRouter;
