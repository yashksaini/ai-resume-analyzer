import { gemini } from "../config/gemini";
import { AppError } from "../utils/ApiError";
import { logger } from "../utils/logger";
import { generatePrompt } from "../utils/prompt";

const MODEL_NAME = "gemini-3.5-flash";

export const analyzeResume = async (resumeText: string) => {
  try {
    logger.info("Analyzing resume...", resumeText.length);
    const response = await gemini.models.generateContent({
      model: MODEL_NAME,
      contents: generatePrompt(resumeText),
    });

    const text =
      response.text
        ?.replace(/```json/g, "")
        .replace(/```/g, "")
        .trim() || "{}";
    logger.info("Resume analyzed successfully");
    return JSON.parse(text);
  } catch (error) {
    logger.error(error);
    throw new AppError("Failed to analyze resume", 500);
  }
};
