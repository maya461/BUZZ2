import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import postsRouter from './routes/posts.js';
import authRoutes from "./routes/auth.js";

dotenv.config();
const app = express();

// Enable CORS
app.use(cors());

// Body parsers (increase payload limit for large images/base64)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve uploaded images statically
const __dirname = path.resolve();
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
app.use("/uploads", express.static(uploadsDir));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/posts", postsRouter);  // frontend calls /api/posts

// Root test route
app.get("/", (req, res) => res.send("BuzzBoard backend running 🚀"));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
