import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "../styles/roadmap.css";

export default function SkillRoadmap() {
  const navigate = useNavigate();
  const params = useParams();
  const skill = decodeURIComponent(params.skill);

  const user = JSON.parse(localStorage.getItem("user"));

  const [data, setData] = useState(null);   // ✔ correct state
  const [loading, setLoading] = useState(true);

  // Clean AI formatting like **bold**
  const cleanText = (text) => {
  if (!text) return "";

  // If it's an object like {} or []
  if (typeof text === "object") {
    return "";
  }

  let cleaned = text.toString();

  // Remove ** from markdown
  cleaned = cleaned.replace(/\*\*/g, "");

  // Remove quotes "..."
  cleaned = cleaned.replace(/^"+|"+$/g, "");

  // Remove empty JSON artifacts
  cleaned = cleaned.replace(/\{\}/g, "");
  cleaned = cleaned.replace(/\[\]/g, "");

  // Remove bullet points and strange characters
  cleaned = cleaned.replace(/•/g, "");
  cleaned = cleaned.replace(/\n+/g, " ");

  return cleaned.trim();
};

const normalizeUrl = (url) => {
  if (!url) return "";
  if (!url.startsWith("http")) {
    return "https://" + url;
  }
  return url;
};



  useEffect(() => {
    fetchRoadmap();
  }, [skill]);

  const fetchRoadmap = async () => {
    try {
      setLoading(true);
      const res = await axios.post("http://localhost:5000/api/user/skill-roadmap", {
        email: user.email,
        skill
      });
      setData(res.data);   // ✔ FIXED (was setRoadmap)
    } catch (e) {
      console.error("Error fetching roadmap", e);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Skeleton Loader ---------- */
  if (loading) {
    return (
      <div className="roadmap-skeleton">
        <div className="sk-title"></div>
        <div className="sk-subtitle"></div>

        <div className="sk-overview">
          {[1, 2, 3].map(i => <div key={i} className="sk-box"></div>)}
        </div>

        <div className="sk-timeline">
          {[1, 2, 3].map(i => <div key={i} className="sk-step"></div>)}
        </div>

        <div className="sk-projects">
          {[1, 2, 3].map(i => <div key={i} className="sk-project"></div>)}
        </div>

        <div className="sk-resources">
          {[1, 2, 3].map(i => <div key={i} className="sk-resource"></div>)}
        </div>
      </div>
    );
  }

  if (!data) {
    return <h2 style={{ textAlign: "center" }}>No roadmap found</h2>;
  }

  return (
    <div className="roadmap-container">

      {/* HEADER */}
      <div className="roadmap-header">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
        <h1>{skill} Roadmap</h1>
        <p className="subtitle">
          Personalized learning path based on your profile
        </p>
      </div>

      {/* OVERVIEW */}
      <div className="overview-grid">
        <div className="overview-card">
          <h4>Why Important</h4>
          <p>{cleanText(data.why_important)}</p>
        </div>
        <div className="overview-card">
          <h4>Difficulty</h4>
          <p>{cleanText(data.difficulty)}</p>
        </div>
        <div className="overview-card">
          <h4>Time Required</h4>
          <p>{cleanText(data.time_required)}</p>
        </div>
      </div>

      {/* LEARNING PATH */}
      <h2 className="section-title">Learning Path</h2>

      <div className="path-grid">

        <div className="path-card beginner">
          <h3>Beginner</h3>
          <ul>
            {data.learning_path?.beginner?.map((s, i) => (
              <li key={i}>
                📌 {cleanText(s.topic || s)}
              </li>
            ))}
          </ul>
        </div>

        <div className="path-card intermediate">
          <h3>Intermediate</h3>
          <ul>
            {data.learning_path?.intermediate?.map((s, i) => (
              <li key={i}>
                🚀 {cleanText(s.topic || s)}
              </li>
            ))}
          </ul>
        </div>

        <div className="path-card advanced">
          <h3>Advanced</h3>
          <ul>
            {data.learning_path?.advanced?.map((s, i) => (
              <li key={i}>
                🔥 {cleanText(s.topic || s)}
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* PROJECTS */}
      <h2 className="section-title">Recommended Projects</h2>
      <div className="project-grid">
        {data.projects?.map((p, i) => (
          <div key={i} className="project-card">
            <h4>🛠 {cleanText(p.title || p)}</h4>
            {p.description && <p>{cleanText(p.description)}</p>}
          </div>
        ))}
      </div>

      {/* RESOURCES */}
{/* RESOURCES */}
{/* RESOURCES */}
<h2 className="section-title">Learning Resources</h2>
<div className="resource-grid">
  {["youtube", "courses", "documentation"].map(type => (
    <div key={type} className="resource-card">
      <h4>{type.toUpperCase()}</h4>

      <div className="resource-list">
        {data.recommended_resources?.[type]?.map((r, i) => {
          const text = cleanText(r);

          // If Gemini gave a URL → use it
          let url = "";
          const urlMatch = r.match(/https?:\/\/[^\s)]+/);
          if (urlMatch) {
            url = urlMatch[0];
          } 
          else {
            // Otherwise generate a smart search link
            if (type === "youtube") {
              url = `https://www.youtube.com/results?search_query=${encodeURIComponent(text)}`;
            } else if (type === "courses") {
              url = `https://www.google.com/search?q=${encodeURIComponent(text + " course")}`;
            } else {
              url = `https://www.google.com/search?q=${encodeURIComponent(text + " documentation")}`;
            }
          }

          return (
            <a
              key={i}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="resource-item"
            >
              🔗 {text}
            </a>
          );
        })}
      </div>
    </div>
  ))}
</div>

      {/* TIPS */}
      <div className="tips-box">
        <h3>💡 Pro Tips</h3>
        <p>{cleanText(data.extra_tips)}</p>
      </div>

    </div>
  );
}
