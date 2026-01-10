// google/generateRoadmap.js
const { VertexAI } = require("@google-cloud/vertexai");

const vertex = new VertexAI({
  project: process.env.GOOGLE_PROJECT_ID,
  location: "us-central1",
  keyFilename: "./google/service-key.json"
});

const model = vertex.getGenerativeModel({
  model: "gemini-2.0-flash"
});

async function generateRoadmap(skill, userProfile) {
  const skillsArray = Array.isArray(userProfile?.skills)
    ? userProfile.skills.map(s => s.name)
    : [];

  const skillsText = skillsArray.length > 0 ? skillsArray.join(", ") : "None";

  const prompt = `
You are an expert career mentor.
Create a COMPLETE learning roadmap for: ${skill}

User Details:
Branch: ${userProfile?.branch || "Unknown"}
Current skills: ${skillsText}
Interest: ${userProfile?.interests || "General Tech"}

Return only JSON:
{
 "why_important": "",
 "time_required": "",
 "difficulty": "",
 "learning_path": {
    "beginner": [],
    "intermediate": [],
    "advanced": []
  },
  "projects": [],
  "recommended_resources": {
    "youtube": [],
    "courses": [],
    "documentation": []
  },
  "extra_tips": ""
}
`;

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }]
  });

  const text = result.response.candidates[0].content.parts[0].text;
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}

module.exports = generateRoadmap;
