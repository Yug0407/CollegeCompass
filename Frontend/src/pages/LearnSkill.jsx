import { useEffect, useState } from "react";
import axios from "axios";

export default function LearnSkill() {
  const user = JSON.parse(localStorage.getItem("user"));

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  // TEMP – put any valid YouTube playlist ID here
  const playlistId = "PL4cUxeGkcC9i9Ae2D9Ee1RvylH38dKuET"; // React playlist example

  useEffect(() => {
    fetchPlaylist();
  }, []);

  const fetchPlaylist = async () => {
    try {
      setLoading(true);
      const res = await axios.post("http://localhost:5000/api/user/playlist-videos", {
        email: user.email,
        playlistId: playlistId
      });

      setVideos(res.data);
    } catch (err) {
      console.error("Playlist fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading videos...</p>;

  return (
    <div>
      <h2>Learning Playlist</h2>

      {videos.map((v, i) => (
        <div key={i} style={{ marginBottom: "20px" }}>
          <img src={v.thumbnail} width="200" />
          <h4>{v.title}</h4>
          <a
            href={`https://www.youtube.com/watch?v=${v.videoId}`}
            target="_blank"
            rel="noreferrer"
          >
            Watch on YouTube
          </a>
        </div>
      ))}
    </div>
  );
}
