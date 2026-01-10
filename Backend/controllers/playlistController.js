const User = require("../models/User");
const axios = require("axios");

const YT_API = process.env.GEMINI_KEY;

// Fetch all videos of a playlist
exports.fetchPlaylistVideos = async (req, res) => {
  try {
    const { email, playlistId } = req.body;

    if (!email || !playlistId) {
      return res.status(400).json({ error: "email and playlistId are required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    const response = await axios.get(
      "https://www.googleapis.com/youtube/v3/playlistItems",
      {
        params: {
          part: "snippet,contentDetails",
          maxResults: 50,
          playlistId: playlistId,
          key: YT_API,
        },
      }
    );

    const videos = response.data.items.map(v => ({
      videoId: v.contentDetails.videoId,
      title: v.snippet.title,
      thumbnail: v.snippet.thumbnails.medium.url,
    }));

    res.json(videos);

  } catch (err) {
    console.error("Playlist error:", err.message);
    res.status(500).json({ error: "Failed to load playlist" });
  }
};

// Mark video as completed
exports.markVideo = async (req, res) => {
  try {
    const { email, skill, videoId } = req.body;

    const user = await User.findOne({ email });
    const roadmap = user.roadmaps.find(r => r.skill === skill);

    if (!roadmap.completedSteps.includes(videoId)) {
      roadmap.completedSteps.push(videoId);
      roadmap.progress = Math.round(
        (roadmap.completedSteps.length / roadmap.totalVideos) * 100
      );
    }

    await user.save();
    res.json({ completedSteps: roadmap.completedSteps });

  } catch (err) {
    console.log("MARK ERROR:", err.message);
    res.status(500).json({ error: "Marking failed" });
  }
};


// playlistController.js

exports.updateRoadmapProgress = async (req, res) => {
  try {
    const { email, skill, stepId } = req.body;

    if (!skill) return res.status(400).json({ error: "Skill name is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    const safeSkillKey = decodeURIComponent(skill).replace(/\./g, "_");

    // CRITICAL FIX: If the DB currently has an Array [], force it to a Map
    if (!user.roadmapProgress || Array.isArray(user.roadmapProgress)) {
      user.roadmapProgress = new Map();
    }

    // Use .get() for Maps
    let progressData = user.roadmapProgress.get(safeSkillKey) || {
      completedSteps: [],
      progress: 0
    };

    // Add step if not already present
    if (stepId && !progressData.completedSteps.includes(stepId)) {
      progressData.completedSteps.push(stepId);
    }

    // Safely calculate progress %
    const roadmap = user.roadmaps?.get(safeSkillKey);
    const totalSteps = roadmap?.totalSteps || 5; // Fallback to avoid division by zero

    progressData.progress = Math.round(
      (progressData.completedSteps.length / totalSteps) * 100
    );

    // Use .set() for Maps
    user.roadmapProgress.set(safeSkillKey, progressData);
    
    // IMPORTANT: Tell Mongoose the Map has changed so it actually saves
    user.markModified('roadmapProgress'); 
    
    await user.save();
    res.json(progressData);
  } catch (err) {
    console.error("ROADMAP PROGRESS ERROR:", err.message);
    res.status(500).json({ error: "Progress update failed" });
  }
};