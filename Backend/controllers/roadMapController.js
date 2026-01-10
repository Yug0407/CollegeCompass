const User = require("../models/User");
const generateRoadmap = require("../google/generateRoadmap");

exports.getSkillRoadmap = async (req, res) => {
  try {
    const { email, skill } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    // 🔎 Find roadmap in array
    const existing = user.roadmaps.find(r => r.skill === skill);

    if (existing) {
      console.log("Serving roadmap from DB cache");
      return res.json(existing.data);
    }

    console.log("Generating new roadmap using Vertex AI...");
    const roadmap = await generateRoadmap(skill, user);

    user.roadmaps.push({
      skill,
      data: roadmap,
      createdAt: new Date()
    });

    await user.save();

    res.json(roadmap);

  } catch (err) {
    console.log("ROADMAP ERROR:", err.message);
    res.status(500).json({ error: "Failed to generate roadmap" });
  }
};
