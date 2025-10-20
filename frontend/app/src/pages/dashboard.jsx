// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import {
  getPosts,
  createPost,
  deletePost,
  likePost,
  commentPost,
} from "../api/api";
import "../dashboard.css";

export default function Dashboard() {
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUserId = localStorage.getItem("userId");
    const storedUsername = localStorage.getItem("username");
    return {
      userId: storedUserId && !isNaN(Number(storedUserId)) ? Number(storedUserId) : null,
      username: storedUsername || "You"
    };
  });

  const [tab, setTab] = useState("campus");
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    keywords: "",
    college: "",
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [commentText, setCommentText] = useState({});
  const [viewComments, setViewComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedImage, setExpandedImage] = useState(null);

  useEffect(() => {
    fetchPosts();
  }, [tab, searchQuery]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await getPosts(tab, searchQuery, currentUser.userId);
      if (res.success) {
        const normalizedPosts = res.data.map((post) => ({
          ...post,
          comments: Array.isArray(post.comments) ? post.comments : [],
          images: Array.isArray(post.images) ? post.images : 
                  (typeof post.images === 'string' ? JSON.parse(post.images) : []),
        }));
        setPosts(normalizedPosts);
      } else {
        console.error("fetch posts returned failure:", res);
      }
    } catch (err) {
      console.error("Fetch posts error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 4) {
      alert("You can upload maximum 4 images");
      return;
    }
    
    setImages((prev) => [...prev, ...files]);
    
    // Create previews
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews((prev) => [...prev, e.target.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCreatePost = async () => {
    console.log("=== Creating Post ===");
    console.log("Current user:", currentUser);

    if (!currentUser.userId) {
      alert("🚫 You must be logged in to post.");
      return;
    }

    if (!newPost.title || !newPost.content || !newPost.college) {
      alert("🚫 Please fill title, content, and college.");
      return;
    }

    const postData = {
      title: newPost.title,
      content: newPost.content,
      keywords: newPost.keywords,
      college: newPost.college,
      type: tab,
      userId: currentUser.userId,
      imageFiles: images, // Send actual File objects
    };

    console.log("Sending postData with", images.length, "images");

    try {
      const res = await createPost(postData);
      console.log("Backend response:", res);

      if (res.success) {
        const post = res.data;
        const newPostObj = {
          id: post.id,
          title: post.title,
          content: post.content,
          college: post.college || "",
          type: post.type || tab,
          keywords: post.keywords || "",
          userId: post.userId || post.user_id,
          username: post.username,
          likesCount: post.likesCount || 0,
          likedByUser: post.likedByUser || false,
          comments: post.comments || [],
          images: Array.isArray(post.images) ? post.images : [],
        };

        console.log("New post created:", newPostObj);
        setPosts([newPostObj, ...posts]);
        setNewPost({ title: "", content: "", keywords: "", college: "" });
        setImages([]);
        setImagePreviews([]);
        alert("✅ Post created successfully!");
      } else {
        alert("❌ Failed to create post: " + (res.message || "Unknown error"));
      }
    } catch (err) {
      console.error("Create post error:", err);
      alert("❌ Failed to create post. Check console for details.");
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      const res = await deletePost(postId, currentUser.userId);
      if (res.success) {
        setPosts(posts.filter((p) => p.id !== postId));
      } else {
        alert(res.message || "Delete failed");
      }
    } catch (err) {
      console.error("Delete post error:", err);
      alert("Failed to delete post");
    }
  };

  const handleLike = async (postId) => {
    try {
      const res = await likePost(postId, currentUser.userId);
      if (res.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  likesCount: res.likesCount,
                  likedByUser: res.likedByUser,
                }
              : p
          )
        );
      }
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  const handleComment = async (postId) => {
    if (!currentUser.userId) {
      alert("You must be logged in to comment.");
      return;
    }
    const text = (commentText[postId] || "").trim();
    if (!text) return;

    try {
      const res = await commentPost(postId, currentUser.userId, text);
      if (res.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, comments: Array.isArray(res.comments) ? res.comments : [] }
              : p
          )
        );
        setCommentText((prev) => ({ ...prev, [postId]: "" }));
      }
    } catch (err) {
      console.error("Comment error:", err);
    }
  };

  const toggleComments = (postId) => {
    setViewComments((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleKeyPress = (e, postId) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleComment(postId);
    }
  };

  return (
    <div className="dashboard-page">
      {/* Image Expansion Modal */}
      {expandedImage && (
        <div className="image-modal" onClick={() => setExpandedImage(null)}>
          <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal" onClick={() => setExpandedImage(null)}>
              ✕
            </button>
            <img src={expandedImage} alt="Expanded view" />
          </div>
        </div>
      )}

      <div className="top-bar">
        <div className="tabs">
          <button
            className={tab === "campus" ? "active" : ""}
            onClick={() => setTab("campus")}
          >
            🎓What's Hapeening in the Campus
          </button>
          <button
            className={tab === "career" ? "active" : ""}
            onClick={() => setTab("career")}
          >
            💼 Career Help
          </button>
        </div>

        <input
          className="search"
          type="text"
          placeholder="🔍 Search by college or keywords..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="post-creation">
        <input
          type="text"
          placeholder="✨ Give your post a title..."
          value={newPost.title}
          onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
        />
        <input
          type="text"
          placeholder="🏛️ Your College (e.g. NITW, IIT Delhi)"
          value={newPost.college}
          onChange={(e) => setNewPost({ ...newPost, college: e.target.value })}
        />
        <textarea
          placeholder="💭 Share your thoughts..."
          value={newPost.content}
          onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
        />
        {tab === "career" && (
          <input
            type="text"
            placeholder="🏷️ Keywords (e.g. SDE, Data Science, Internship)"
            value={newPost.keywords}
            onChange={(e) => setNewPost({ ...newPost, keywords: e.target.value })}
          />
        )}

        <div className="image-upload-section">
          {imagePreviews.length > 0 && (
            <div className="image-preview-container">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="image-preview-wrapper">
                  <img src={preview} alt={`Preview ${index + 1}`} className="image-preview" />
                  <button
                    className="remove-image-btn"
                    onClick={() => removeImage(index)}
                    type="button"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {images.length < 4 && (
            <div className="upload-btn-wrapper">
              <button className="upload-btn" type="button">
                📷 Add Images ({images.length}/4)
              </button>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
              />
            </div>
          )}
        </div>

        <button className="post-btn" onClick={handleCreatePost}>
          ✨ Post to {tab === "campus" ? "Campus Buzz" : "Career Hub"}
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <p>Loading posts...</p>
        </div>
      ) : (
        <div className="posts-grid-vertical">
          {posts.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "60px 20px",
                background: "rgba(68, 65, 64, 0.15)",
                borderRadius: "16px",
                backdropFilter: "blur(16px)",
                border: "1px solid rgba(232, 232, 232, 0.1)",
              }}
            >
              <h3 style={{ marginBottom: "10px", color: "#e8e8e8" }}>
                No posts yet
              </h3>
              <p style={{ color: "rgba(232, 232, 232, 0.6)" }}>
                Be the first to share something!
              </p>
            </div>
          ) : (
            posts.map((p) => (
              <div key={p.id} className="post-card">
                <div className="post-header">
                  <div>
                    <div>
                      <strong>{p.username}</strong>
                      <div className="post-meta">
                        {p.college} • {p.type === "campus" ? "🎓 Campus" : "💼 Career"}
                      </div>
                    </div>
                  </div>
                  {p.userId === currentUser.userId && (
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(p.id)}
                      title="Delete post"
                    >
                      🗑️
                    </button>
                  )}
                </div>

                <h3 className="post-title">{p.title}</h3>
                <p className="post-content">{p.content}</p>

                {p.images && Array.isArray(p.images) && p.images.length > 0 && (
                  <div className={`post-images-grid images-${p.images.length}`}>
                    {p.images.map((img, idx) => (
                      <div
                        key={idx}
                        className="post-image-wrapper"
                        onClick={() => setExpandedImage(`http://localhost:5000${img}`)}
                      >
                        <img
                          src={`http://localhost:5000${img}`}
                          alt={`Post image ${idx + 1}`}
                          className="post-image"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {tab === "career" && p.keywords && (
                  <p className="keywords">🏷️ {p.keywords}</p>
                )}

                <div className="post-actions">
                  <button
                    className={`like-btn ${p.likedByUser ? "liked" : ""}`}
                    onClick={() => handleLike(p.id)}
                    title={p.likedByUser ? "Unlike" : "Like"}
                  >
                    {p.likedByUser ? "❤️" : "🤍"} {p.likesCount || 0}
                  </button>

                  <button
                    className="view-comments-btn"
                    onClick={() => toggleComments(p.id)}
                  >
                    💬{" "}
                    {viewComments[p.id]
                      ? "Hide"
                      : `${(p.comments || []).length} ${
                          (p.comments || []).length === 1 ? "comment" : "comments"
                        }`}
                  </button>
                </div>

                {viewComments[p.id] && (
                  <div className="comments-section">
                    {(p.comments || []).length === 0 ? (
                      <p
                        style={{
                          textAlign: "center",
                          color: "rgba(232, 232, 232, 0.6)",
                          fontSize: "0.9rem",
                          padding: "10px 0",
                        }}
                      >
                        No comments yet. Be the first!
                      </p>
                    ) : (
                      (p.comments || []).map((c) => (
                        <div key={c.id} className="comment-item">
                          <strong>{c.username}</strong>
                          <span>{c.content}</span>
                        </div>
                      ))
                    )}
                    <div className="comment-input-row">
                      <input
                        type="text"
                        placeholder="Add a comment..."
                        value={commentText[p.id] || ""}
                        onChange={(e) =>
                          setCommentText((prev) => ({
                            ...prev,
                            [p.id]: e.target.value,
                          }))
                        }
                        onKeyPress={(e) => handleKeyPress(e, p.id)}
                      />
                      <button onClick={() => handleComment(p.id)}>Post</button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}