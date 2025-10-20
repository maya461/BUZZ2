import React, { useState, useEffect } from "react";
import Comment from "./Comment";
import axios from "axios";

const PostCard = ({ post, token, refreshPosts }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  const fetchComments = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/comments/${post.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setComments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const addComment = async () => {
    if (!newComment) return;
    try {
      await axios.post(
        "http://localhost:5000/api/comments",
        { post_id: post.id, content: newComment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewComment("");
      fetchComments();
    } catch (err) {
      alert("Failed to add comment");
    }
  };

  const deletePost = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/posts/${post.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      refreshPosts();
    } catch (err) {
      alert("Failed to delete post");
    }
  };

  const userId = JSON.parse(atob(token.split(".")[1])).id;

  return (
    <div className="glass-card-small">
      <div className="flex justify-between items-center">
        <h2>{post.title}</h2>
        {post.user_id === userId && (
          <button className="btn" onClick={deletePost} style={{ padding: "0.3rem 0.6rem" }}>
            Delete
          </button>
        )}
      </div>
      <p>{post.content}</p>
      <small>By {post.username}</small>

      {/* Comments */}
      <div style={{ marginTop: "1rem" }}>
        {comments.map((c) => (
          <Comment key={c.id} comment={c} token={token} refreshComments={fetchComments} />
        ))}
        <input
          type="text"
          placeholder="Add a comment"
          className="input mt-2"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <button className="btn mt-2" onClick={addComment}>Comment</button>
      </div>
    </div>
  );
};

export default PostCard;
