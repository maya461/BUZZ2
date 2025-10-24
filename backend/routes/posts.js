// backend/routes/posts.js
import express from "express";
import pool from "../config/db.js";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = express.Router();

// -------------------- Multer Setup --------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "./uploads";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// -------------------- GET Posts --------------------
router.get("/", async (req, res) => {
  const { type = "campus", search = "", userId = null } = req.query;
  try {
    const searchParam = search ? `%${search}%` : "";


    //p.created_at, -- include this below for time

    const result = await pool.query(
      `
      SELECT
        p.id,
        p.title,
        p.content,
        p.keywords,
        p.type,
        p.college,
        p.images::text AS images,
        p.user_id AS "userId",
        u.username,
        
        COALESCE(lc.count, 0)::int AS "likesCount",
        CASE WHEN ul.user_id IS NULL THEN false ELSE true END AS "likedByUser",
        COALESCE(
          (SELECT json_agg(
            json_build_object(
              'id', c.id,
              'content', c.content,
              'userId', c.user_id,
              'username', cu.username
            ) ORDER BY c.id ASC
          )
          FROM comments c
          JOIN users cu ON cu.id = c.user_id
          WHERE c.post_id = p.id),
          '[]'::json
        ) AS comments
      FROM posts p
      JOIN users u ON u.id = p.user_id
      LEFT JOIN (
        SELECT post_id, COUNT(*) AS count
        FROM likes
        GROUP BY post_id
      ) lc ON lc.post_id = p.id
      LEFT JOIN likes ul ON ul.post_id = p.id AND ul.user_id = $1
      WHERE p.type = $2
        AND ($3 = '' OR p.college ILIKE $3 OR p.keywords ILIKE $3)
      ORDER BY p.created_at DESC
      `,
      [userId, type, searchParam]
    );

    // Parse images
    const postsWithParsedImages = result.rows.map(post => {
      let images = [];
      try {
        if (post.images) {
          if (typeof post.images === 'string') {
            images = JSON.parse(post.images);
          } else if (Array.isArray(post.images)) {
            images = post.images;
          } else if (typeof post.images === 'object') {
            images = Object.values(post.images);
          }
        }
      } catch (e) {
        console.error('Error parsing images for post', post.id, e);
        images = [];
      }
      return { ...post, images: Array.isArray(images) ? images : [] };
    });

    console.log('Sending posts with images:', postsWithParsedImages.map(p => ({
      id: p.id,
      imageCount: p.images?.length || 0,
      firstImagePreview: p.images?.[0]
    })));

    res.json({ success: true, data: postsWithParsedImages });
  } catch (err) {
    console.error("fetch posts error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});








// -------------------- CREATE POST --------------------
router.post("/", upload.array("images", 10), async (req, res) => {
  const { title, content, keywords, type, userId, college } = req.body;

  console.log("📝 Create post request received:");
  console.log("- userId:", userId);
  console.log("- title:", title);
  console.log("- files count:", req.files.length);

  try {
    if (!userId || !title || !content || !college) {
      return res.json({ success: false, message: "Missing required fields" });
    }

    const userCheck = await pool.query(`SELECT username FROM users WHERE id = $1`, [userId]);
    if (userCheck.rowCount === 0) return res.json({ success: false, message: "User not found" });

    // Save image paths
    const images = req.files.map(f => `/uploads/${f.filename}`);

    //Insert post
    const result = await pool.query(
      `INSERT INTO posts (user_id, type, title, content, keywords, college, images)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb) RETURNING *`,
      [userId, type || "campus", title, content, keywords || "", college, JSON.stringify(images)]
    );


      /*for time */
//       // -------------------- CREATE POST --------------------
// const result = await pool.query(
//   `INSERT INTO posts 
//      (user_id, type, title, content, keywords, college, images, created_at)
//    VALUES 
//      ($1, $2, $3, $4, $5, $6, $7::jsonb, NOW())
//    RETURNING *`,
//   [userId, type || "campus", title, content, keywords || "", college, JSON.stringify(images)]
// );






    const post = result.rows[0];
    const responsePost = {
      id: post.id,
      userId: post.user_id,
      username: userCheck.rows[0].username,
      type: post.type,
      title: post.title,
      content: post.content,
      keywords: post.keywords,
      college: post.college,
      images,
      likesCount: 0,
      likedByUser: false,
      comments: [],
      createdAt: post.created_at // add this line   /.for time

    };

    res.json({ success: true, data: responsePost });
  } catch (err) {
    console.error("❌ Create post error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- LIKE POST --------------------
router.post("/like", async (req, res) => {
  const { postId, userId } = req.body;
  try {
    if (!userId) return res.json({ success: false, message: "Missing userId" });

    const existing = await pool.query(
      `SELECT * FROM likes WHERE post_id = $1 AND user_id = $2`,
      [postId, userId]
    );

    let likedByUser = false;
    if (existing.rowCount > 0) {
      await pool.query(`DELETE FROM likes WHERE post_id = $1 AND user_id = $2`, [postId, userId]);
      likedByUser = false;
    } else {
      await pool.query(`INSERT INTO likes (post_id, user_id) VALUES ($1, $2)`, [postId, userId]);
      likedByUser = true;
    }

    const countResult = await pool.query(`SELECT COUNT(*)::int AS count FROM likes WHERE post_id = $1`, [postId]);
    const likesCount = countResult.rows[0].count;

    res.json({ success: true, likesCount, likedByUser });
  } catch (err) {
    console.error("Like error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- COMMENT POST --------------------
router.post("/comment", async (req, res) => {
  const { postId, userId, content } = req.body;
  try {
    if (!userId || !content?.trim()) return res.json({ success: false, message: "Missing userId or content" });

    await pool.query(`INSERT INTO comments (post_id, user_id, content) VALUES ($1, $2, $3)`, [postId, userId, content.trim()]);

    const result = await pool.query(
      `SELECT c.id, c.content, c.user_id AS "userId", u.username
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.post_id = $1
       ORDER BY c.id ASC`,
      [postId]
    );

    res.json({ success: true, comments: result.rows });
  } catch (err) {
    console.error("Comment error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- DELETE POST --------------------
router.delete("/", async (req, res) => {
  const { postId, userId } = req.body;
  try {
    if (!userId) return res.json({ success: false, message: "Missing userId" });

    const check = await pool.query(`SELECT user_id, images FROM posts WHERE id = $1`, [postId]);
    if (check.rowCount === 0) return res.json({ success: false, message: "Post not found" });
    if (check.rows[0].user_id !== userId) return res.json({ success: false, message: "Not authorized" });

    // Delete image files from disk
    const postImages = check.rows[0].images || [];
    if (Array.isArray(postImages)) {
      postImages.forEach(imgPath => {
        const fullPath = path.join('.', imgPath);
        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
      });
    }

    // Delete post data
    await pool.query(`DELETE FROM comments WHERE post_id = $1`, [postId]);
    await pool.query(`DELETE FROM likes WHERE post_id = $1`, [postId]);
    await pool.query(`DELETE FROM posts WHERE id = $1`, [postId]);

    res.json({ success: true });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});









//----------------report----------------//


//----------------REPORT POST----------------//

// // -------------------- REPORT POST --------------------
// router.post("/report", async (req, res) => {
//   const { postId, userId, reason } = req.body;

//   if (!userId || !postId) {
//     return res.json({ success: false, message: "Missing userId or postId" });
//   }

//   try {
//     // Check if post exists
//     const postCheck = await pool.query(`SELECT id FROM posts WHERE id = $1`, [postId]);
//     if (postCheck.rowCount === 0) {
//       return res.json({ success: false, message: "Post not found" });
//     }

//     // Check if user already reported this post
//     const existingReport = await pool.query(
//       `SELECT id FROM reports WHERE post_id = $1 AND reporter_id = $2`,
//       [postId, userId]
//     );

//     if (existingReport.rowCount > 0) {
//       return res.json({ success: false, message: "You have already reported this post" });
//     }

//     // Insert report
//     await pool.query(
//       `INSERT INTO reports (post_id, reporter_id, reason) VALUES ($1, $2, $3)`,
//       [postId, userId, reason || "No reason provided"]
//     );

//     res.json({ success: true, message: "Post reported successfully" });

//   } catch (err) {
//     console.error("Report post error:", err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // -------------------- GET ALL REPORTS (Admin/Debug) --------------------
// router.get("/reports", async (req, res) => {
//   try {
//     const result = await pool.query(
//       `
//       SELECT 
//         r.id,
//         r.post_id AS "postId",
//         r.reporter_id AS "reporterId",
//         r.reason,
//         r.created_at AS "createdAt",
//         p.title AS "postTitle",
//         p.content AS "postContent",
//         u.username AS "reporterUsername",
//         owner.username AS "postOwnerUsername"
//       FROM reports r
//       JOIN posts p ON p.id = r.post_id
//       JOIN users u ON u.id = r.reporter_id
//       JOIN users owner ON owner.id = p.user_id
//       ORDER BY r.created_at DESC
//       `
//     );
//     res.json({ success: true, data: result.rows });
//   } catch (err) {
//     console.error("Get reports error:", err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });


















export default router;
