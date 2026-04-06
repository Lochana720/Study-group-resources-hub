/**
 * AI Assignment Chatbot Controller
 * Handles chatbot guidance requests
 */

import { getGuidanceResponse, getAvailableTopics } from "../services/chatbotGuideService.js";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const GROQ_API_KEY = process.env.GROQ_API_KEY;

/**
 * POST /chatbot/ai-message
 * Get AI-powered response using Groq LLM
 */
export const getAIMessage = async (req, res) => {
  try {
    const { message, context = "general", history = [] } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const systemPrompt = `You are a helpful academic assistant in a task management application.
You help students with assignments, deadlines, priorities, and skill development.
CURRENT PAGE CONTEXT: ${context}

Be concise (2-4 sentences), helpful, and use relevant emojis. Suggest specific actions when relevant.
Examples of page contexts: dashboard, assignments, calendar, priority, groups, skills, study, general.`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...history.slice(-4).map(msg => ({
        role: msg.role === "user" ? "user" : "assistant",
        content: msg.content
      })),
      { role: "user", content: message },
    ];

    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        messages: messages,
        temperature: 0.7,
        max_tokens: 300,
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const aiResponse = response.data.choices[0].message.content;

    res.status(200).json({
      success: true,
      message: aiResponse,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error("Error getting AI message:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to get AI response",
      error: error.message,
    });
  }
};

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
