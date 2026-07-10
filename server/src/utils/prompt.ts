export const generatePrompt = (resumeText: string) => {
  const prompt = `
Analyze the resume and return ONLY valid JSON.

Resume:
${resumeText}

Rules:
- Use only information present in the resume.
- Do not assume future experience, jobs, projects, or achievements.
- Score the resume from 0-100 based on skills, projects, experience, achievements, and overall job readiness.
- Write a concise professional summary.
- Extract relevant skills from the resume.
- Strengths should highlight the candidate's strongest areas.
- Weaknesses should be constructive, typo-free, and professionally written.
- Recommendations must be specific and actionable, such as:
  - Skills to learn next
  - Projects to build
  - Certifications to pursue
  - Internships/jobs to apply for
  - Portfolio or GitHub improvements

Return ONLY valid JSON:

{
  "score": number,
  "summary": string,
  "skills": string[],
  "strengths": string[],
  "weaknesses": string[],
  "recommendations": string[]
}
`;

  return prompt;
};
