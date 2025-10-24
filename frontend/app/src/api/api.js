// src/api/api.js
const API_URL = "http://localhost:5000/api";

// AUTH/OTP
export const sendOtp = async (data) =>
  (await fetch(`${API_URL}/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();

export const verifyOtp = async (data) =>
  (await fetch(`${API_URL}/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();

export const registerUser = async (data) =>
  (await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();

export const loginUser = async (data) =>
  (await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();

// POSTS
export const getPosts = async (type, search = "", userId = null) => {
  const q = `type=${encodeURIComponent(type)}&search=${encodeURIComponent(
    search
  )}&userId=${encodeURIComponent(userId || "")}`;
  const res = await fetch(`${API_URL}/posts?${q}`);
  return res.json();
};

// FIXED: Changed to use FormData instead of JSON
export const createPost = async (data) => {
  const formData = new FormData();
  
  formData.append("title", data.title);
  formData.append("content", data.content);
  formData.append("keywords", data.keywords || "");
  formData.append("college", data.college);
  formData.append("type", data.type);
  formData.append("userId", data.userId);
  
  // Add actual file objects (not base64)
  if (data.imageFiles && data.imageFiles.length > 0) {
    data.imageFiles.forEach((file) => {
      formData.append("images", file);
    });
  }

  const res = await fetch(`${API_URL}/posts`, {
    method: "POST",
    // Don't set Content-Type header - browser will set it with boundary
    body: formData,
  });
  return res.json();
};

export const likePost = async (postId, userId) => {
  const res = await fetch(`${API_URL}/posts/like`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, userId }),
  });
  return res.json();
};




export const commentPost = async (postId, userId, content) => {
  const res = await fetch(`${API_URL}/posts/comment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, userId, content }),
  });
  return res.json();
};

export const deletePost = async (postId, userId) => {
  const res = await fetch(`${API_URL}/posts`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, userId }),
  });
  return res.json();
};








// //----------------REPOTING ------------------------//

// //----------------REPORT POST----------------//
// export const reportPost = async (postId, userId, reason) => {
//   const res = await fetch(`${API_URL}/posts/report`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ postId, userId, reason }),
//   });
//   return res.json();
// };

// export const getAllReports = async () => {
//   const res = await fetch(`${API_URL}/posts/reports`);
//   return res.json();
// };