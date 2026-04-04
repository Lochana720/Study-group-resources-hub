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
- Break down the work into 3-10 logical, sequential subtasks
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
  "aiDescription": "generated description based on the input, summarizing key points",
  "deadline": "YYYY-MM-DD or empty string if not mentioned",
  "totalEstimatedHours": realistic_total_hours,
  "realisticDays": realistic_days_to_complete,
  "subtasks": [
    { "title": "specific, actionable subtask", "subDescription": "brief description of the subtask", "estimatedHours": realistic_number, "difficultyLevel": "Easy/Medium/Hard"},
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
    const errorData = error.response?.data || {};
    const errorMsg = errorData.error?.message || error.message;

    if (errorMsg.includes("authorization grant") || errorMsg.includes("invalid_grant")) {
      console.error("❌ Groq Auth Error: The provided API key is invalid or has expired. Please check your .env file.");
    } else {
      console.error("❌ Groq Error:", errorData || error.message);
    }

    throw new Error(errorMsg || "AI Breakdown Failed");
  }
};

// NEW: Function to parse calendar constraints
export const parseConstraints = async (constraintsText, startDate, endDate) => {
  if (!constraintsText || constraintsText.trim() === "") return [];

  try {
    const response = await axios.post(
      //
      "https://api.groq.com/openai/v1/chat/completions", //
      {
        model: "llama-3.3-70b-versatile", //
        messages: [
          {
            role: "system",
            content: `You are a date calculation assistant for a student's study planner.
Your job is to identify specific dates the user DOES NOT want to study based on their constraints.
Return ONLY a valid JSON object with no markdown, no explanations, no code blocks.`, //
          },
          {
            role: "user",
            content: `Start Date: ${startDate.toDateString()}.
Deadline: ${endDate.toDateString()}.
User Constraints: "${constraintsText}"

Return the response in this exact JSON format:
{
  "excludedDates": ["YYYY-MM-DD", "YYYY-MM-DD"]
}
If no dates should be excluded, return { "excludedDates": [] }.`,
          },
        ],
        temperature: 0.1, // Low temperature for factual date parsing
        response_format: { type: "json_object" }, //
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`, //
          "Content-Type": "application/json", //
        },
      },
    );

    const content = response.data.choices[0].message.content; //

    // Clean up any stray markdown just in case
    const cleanContent = content
      .replace(/```json\n?/g, "") //
      .replace(/```\n?/g, "") //
      .trim(); //

    const parsed = JSON.parse(cleanContent); //

    if (!parsed.excludedDates || !Array.isArray(parsed.excludedDates)) {
      throw new Error("Invalid AI response structure"); //
    }

    // Convert strings to standard DateString formats for easier matching in the controller
    return parsed.excludedDates.map((dateStr) =>
      new Date(dateStr).toDateString(),
    );
  } catch (error) {
    console.error(
      "❌ Groq Constraints Error:",
      error.response?.data || error.message,
    ); //
    return []; // Fail gracefully, returning no excluded dates so scheduling doesn't break
  }
};
