export const generatePrompt = (resumeText: string) => {
  const prompt = `
Analyze this resume and return ONLY valid JSON.

Resume:

${resumeText}

Return:

{
  "score": number,
  "summary": string,
  "skills": [],
  "strengths": [],
  "weaknesses": [],
  "recommendations": []
}

Rules:
- score must be between 0 and 100
- skills must be string array
- strengths must be string array
- weaknesses must be string array
- recommendations must be string array
- Return JSON only
`;

  return prompt;
};
