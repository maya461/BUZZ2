// backend/controllers/postsController.js
import pool from "../config/db.js";

export const getPosts = async (req, res) => {
  const { type, search } = req.query;
  const userId = req.user.id; // from JWT middleware

  try {
    let query = `
      SELECT p.id, p.title, p.content, p.keywords, p.user_id, u.username,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS "likesCount",
      (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) AS "commentsCount"
      FROM posts p
      JOIN users u ON u.id=p.user_id
      WHERE p.type=$1
    `;
    const params = [type];

    if (search) {
      if (type === "campus") {
        query += " AND p.college ILIKE $2";
      } else {
        query += " AND p.keywords ILIKE $2";
      }
      params.push(`%${search}%`);
    }

    const result = await pool.query(query, params);
    const posts = result.rows.map((p) => ({
      ...p,
      isMine: p.user_id === userId,
    }));

    res.json({ success: true, data: posts });
  } catch (err) {
    console.error("getPosts error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch posts" });
  }
};

export const createPost = async (req, res) => {
  const { title, content, type, keywords } = req.body;
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `INSERT INTO posts (title, content, type, keywords, user_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [title, content, type, keywords || null, userId]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error("createPost error:", err);
    res.status(500).json({ success: false, message: "Failed to create post" });
  }
};

export const likePost = async (req, res) => {
  const postId = req.params.id;
  const userId = req.user.id;

  try {
    const exists = await pool.query(
      "SELECT * FROM likes WHERE user_id=$1 AND post_id=$2",
      [userId, postId]
    );

    if (exists.rows.length > 0) {
      await pool.query("DELETE FROM likes WHERE user_id=$1 AND post_id=$2", [
        userId,
        postId,
      ]);
    } else {
      await pool.query("INSERT INTO likes (user_id, post_id) VALUES ($1, $2)", [
        userId,
        postId,
      ]);
    }

    res.json({ success: true });
  } catch (err) {
    console.error("likePost error:", err);
    res.status(500).json({ success: false, message: "Failed to like post" });
  }
};

export const commentPost = async (req, res) => {
  const postId = req.params.id;
  const userId = req.user.id;
  const { content } = req.body;

  try {
    await pool.query(
      "INSERT INTO comments (user_id, post_id, content) VALUES ($1, $2, $3)",
      [userId, postId, content]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("commentPost error:", err);
    res.status(500).json({ success: false, message: "Failed to comment" });
  }
};

export const deletePost = async (req, res) => {
  const postId = req.params.id;
  const userId = req.user.id;

  try {
    await pool.query("DELETE FROM posts WHERE id=$1 AND user_id=$2", [
      postId,
      userId,
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error("deletePost error:", err);
    res.status(500).json({ success: false, message: "Failed to delete post" });
  }
};
