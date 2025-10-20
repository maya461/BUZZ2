import React from "react";
import axios from "axios";

const Comment = ({ comment, token, refreshComments }) => {
  const userId = JSON.parse(atob(token.split(".")[1])).id;

  const deleteComment = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/comments/${comment.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      refreshComments();
    } catch (err) {
      alert("Failed to delete comment");
    }
  };

  return (
    <div className="mt-1">
      <b>{comment.username}</b>: {comment.content}
      {comment.user_id === userId && (
        <button className="btn ml-2 px-2 py-0.5 text-sm" onClick={deleteComment}>Delete</button>
      )}
    </div>
  );
};

export default Comment;
