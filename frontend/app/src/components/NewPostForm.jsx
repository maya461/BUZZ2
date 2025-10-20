import React, { useState } from "react";
import axios from "axios";

const NewPostForm = ({ type, token, refreshPosts }) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const createPost = async () => {
    if (!title || !content) return;
    try {
      const userId = JSON.parse(atob(token.split(".")[1])).id;
      await axios.post(
        "http://localhost:5000/api/posts",
        { user_id: userId, type, title, content },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTitle("");
      setContent("");
      refreshPosts();
    } catch (err) {
      alert("Failed to create post");
    }
  };

  return (
    <div className="glass-card-small mt-4">
      <input
        type="text"
        placeholder="Title"
        className="input mb-2"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        placeholder="Content"
        className="input mb-2"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <button className="btn" onClick={createPost}>Post</button>
    </div>
  );
};

export default NewPostForm;
