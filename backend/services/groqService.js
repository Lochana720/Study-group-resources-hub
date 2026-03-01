import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const GROQ_API_KEY = process.env.GROQ_API_KEY;

export const generateBreakdown = async (description) => {
  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `You are an expert academic planning assistant with deep knowledge of university coursework and time management.

Your task is to analyze assignment descriptions and break them down into actionable subtasks with realistic time estimates.

Guidelines:
- Extract a clear, concise title from the description
- Identify the deadline if mentioned (format: YYYY-MM-DD), otherwise leave empty
- Break down the work into 3-7 logical, sequential subtasks
- Each subtask should be specific and actionable (e.g., "Research 5 peer-reviewed sources" not just "Research")
- Estimate hours realistically: research (2-4h), writing (1-3h per page), coding (2-6h per feature), etc.
- Consider preparation, execution, and review time
- Total hours should reflect actual working time, not calendar days

Return ONLY a valid JSON object with no markdown, no explanations, no code blocks.`,
          },
          {
            role: "user",
            content: `Analyze this assignment and create a breakdown:

"${description}"

Return the response in this exact JSON format:
{
  "title": "clear, concise assignment title",
  "course": "General if not specified",
  "deadline": "YYYY-MM-DD or empty string if not mentioned",
  "subtasks": [
    { "title": "specific, actionable subtask", "description": "brief description of the subtask", "estimatedHours": realistic_number, "completed": false },
  ]
}

Remember: Be specific in subtask titles and realistic with time estimates. Return only JSON.`,
          },
        ],
        temperature: 0.3, // Lower for more consistent outputs
        response_format: { type: "json_object" },
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    const content = response.data.choices[0].message.content;

    // Remove markdown code blocks if they exist
    const cleanContent = content
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    const parsed = JSON.parse(cleanContent);

    // Validation: Ensure the response has the required structure
    if (
      !parsed.title ||
      !Array.isArray(parsed.subtasks) ||
      parsed.subtasks.length === 0
    ) {
      throw new Error("Invalid AI response structure");
    }

    return parsed;
  } catch (error) {
    console.error("❌ Groq Error:", error.response?.data || error.message);
    throw new Error(
      error.response?.data?.error?.message || "AI Breakdown Failed",
    );
  }
};
