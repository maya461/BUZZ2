import React, { useEffect, useState } from "react";
import "../glasscard.css";
import axios from "axios";

const CareerFeed = () => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const token = localStorage.getItem("token");
        const userId = localStorage.getItem("userId");
        const res = await axios.get(
          `http://localhost:5000/api/posts?type=career&userId=${userId || ''}`, 
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        
        console.log("Career Feed Response:", res.data);
        
        // Handle the response structure
        if (res.data.success && Array.isArray(res.data.data)) {
          setPosts(res.data.data);
        } else if (Array.isArray(res.data)) {
          setPosts(res.data);
        } else {
          console.error("Unexpected response format:", res.data);
        }
      } catch (error) {
        console.error("Error fetching posts:", error);
      }
    };
    fetchPosts();
  }, []);

  return (
    <div className="glass-container">
      <div className="dashboard">
        <h1 className="title">Career Support</h1>
        <div className="card-row">
          {posts.map((p) => (
            <div className="glass-card-small" key={p.id}>
              <h2>{p.title}</h2>
              <p>{p.content}</p>
              
              {/* Display keywords for career posts */}
              {p.keywords && (
                <div style={{ marginTop: "8px" }}>
                  <span style={{ color: "#4A90E2" }}>🏷️ {p.keywords}</span>
                </div>
              )}
              
              {/* Display images if they exist */}
              {p.images && Array.isArray(p.images) && p.images.length > 0 && (
                <div className="post-images">
                  {p.images.map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`Post image ${idx + 1}`}
                      style={{
                        maxWidth: "100%",
                        borderRadius: "8px",
                        marginTop: "10px"
                      }}
                      onError={(e) => {
                        console.error(`Failed to load image ${idx}`);
                        e.target.style.display = 'none';
                      }}
                    />
                  ))}
                </div>
              )}
              
              <div style={{ marginTop: "10px", fontSize: "0.9em", color: "#888" }}>
                <span>👤 {p.username}</span>
                <span style={{ marginLeft: "10px" }}>🏛️ {p.college}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CareerFeed;