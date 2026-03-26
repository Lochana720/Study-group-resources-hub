/**
 * AI Assignment Chatbot Controller
 * Handles chatbot guidance requests
 */

import { getGuidanceResponse, getAvailableTopics } from "../services/chatbotGuideService.js";

/**
 * GET /chatbot/guidance
 * Get guidance response for a user message
 */
export const getGuidance = (req, res) => {
  try {
    const { message } = req.query;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message parameter is required",
      });
    }

    const response = getGuidanceResponse(message);

    res.status(200).json({
      success: true,
      message: response,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error("Error getting guidance:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get guidance response",
      error: error.message,
    });
  }
};

/**
 * GET /chatbot/topics
 * Get available guidance topics
 */
export const getTopics = (req, res) => {
  try {
    const topics = getAvailableTopics();

    res.status(200).json({
      success: true,
      topics,
      count: topics.length,
    });
  } catch (error) {
    console.error("Error getting topics:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get topics",
      error: error.message,
    });
  }
};

/**
 * POST /chatbot/message
 * Save chatbot conversation message (optional)
 */
export const saveChatMessage = (req, res) => {
  try {
    const { message, type } = req.body;

    if (!message || !type) {
      return res.status(400).json({
        success: false,
        message: "Message and type are required",
      });
    }

    // Validate message type
    if (!["user", "bot"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be 'user' or 'bot'",
      });
    }

    // In a production app, you would save this to a database
    // For now, we just acknowledge the message
    res.status(201).json({
      success: true,
      message: "Message recorded",
      data: {
        message,
        type,
        timestamp: new Date(),
      },
    });
  } catch (error) {
    console.error("Error saving chat message:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save message",
      error: error.message,
    });
  }
};

export default {
  getGuidance,
  getTopics,
  saveChatMessage,
};
