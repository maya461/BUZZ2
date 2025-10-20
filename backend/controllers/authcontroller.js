import pool from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";

// Mail transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ======================= SEND OTP ==========================
export const sendOtp = async (req, res) => {
  const { email } = req.body;
  try {
    // Regex to allow all IIT/NIT emails like student.nitw.ac.in
    const valid = email.match(/^[\w.+-]+@[\w.-]+\.(iit|nit)[\w.-]*\.ac\.in$/i);
    if (!valid)
      return res.json({ success: false, message: "Only IIT/NIT student emails allowed" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min expiry

    await pool.query(
      `INSERT INTO otps (email, otp, expires_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE
       SET otp = EXCLUDED.otp, expires_at = EXCLUDED.expires_at`,
      [email, otp, expiresAt]
    );

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "BuzzBoard OTP Verification",
      text: `Your OTP is ${otp}. It will expire in 5 minutes.`,
    });

    res.json({ success: true, message: "OTP sent successfully ✅" });
  } catch (err) {
    console.error("send-otp error:", err);
    res.status(500).json({ success: false, message: "Failed to send OTP" });
  }
};

// ======================= VERIFY OTP ==========================
export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;
  try {
    const result = await pool.query(
      `SELECT * FROM otps WHERE email=$1 AND otp=$2 AND expires_at > NOW()`,
      [email, otp]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ success: false, message: "Invalid or expired OTP ❌" });
    }

    res.json({ success: true, message: "OTP verified ✅" });
  } catch (err) {
    console.error("verify-otp error:", err);
    res.status(500).json({ success: false, message: "Server error verifying OTP" });
  }
};

// ======================= REGISTER ==========================
export const registerUser = async (req, res) => {
  const { email, password, username } = req.body;

  try {
    // Validate email again during registration
    const valid = email.match(/^[\w.+-]+@[\w.-]+\.(iit|nit)[\w.-]*\.ac\.in$/i);
    if (!valid)
      return res.json({ success: false, message: "Only IIT/NIT student emails allowed" });

    // Optional: check OTP
    const otpCheck = await pool.query(
      `SELECT * FROM otps WHERE email=$1 AND expires_at > NOW()`,
      [email]
    );
    if (otpCheck.rows.length === 0)
      return res.status(400).json({ success: false, message: "Please verify OTP first" });

    const hashed = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users (username, email, password, is_verified)
       VALUES ($1, $2, $3, true)
       ON CONFLICT (email) DO NOTHING`,
      [username, email, hashed]
    );

    res.json({ success: true, message: "User registered successfully ✅" });
  } catch (err) {
    console.error("register error:", err);
    res.status(500).json({ success: false, message: "Registration failed" });
  }
};

// ======================= LOGIN ==========================
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const user = result.rows[0];

    // Compare hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    // ✅ Successful login
    res.status(200).json({
      success: true,
      message: "Login successful",
      user,
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
