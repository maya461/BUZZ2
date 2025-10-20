// src/pages/Login.jsx
import React, { useState } from "react";
import "../glasscard.css";
import { loginUser } from "../api/api"; // make sure this calls your backend /api/auth/login

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await loginUser(form);

      if (res.success) {
        // ✅ Save database user ID and username
        localStorage.setItem("userId", res.user.id);
        localStorage.setItem("username", res.user.username);

        setMessage("✅ Login successful!");
        window.location.href = "/dashboard";
      } else {
        setMessage("❌ " + (res.message || "Login failed"));
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Server error. Try again.");
    }
  };

  return (
    <div className="page-container">
      <div className="glass-card login-card">
        <h2>BuzzBoard Login</h2>
        <form onSubmit={handleSubmit} className="glass-form">
          <input
            type="email"
            placeholder="Student Email (IIT/NIT only)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
         <button
  type="submit"
  style={{
    background: "#444140",
    color: "#fff",
    fontWeight: 700,
    padding: "12px 0",
    border: "none",
    borderRadius: 12,
    margin: "13px 0 7px 0",
    fontSize: "1rem",
    boxShadow: "0 2px 9px #22212748",
    transition: "background 0.15s"
  }}
  onMouseOver={e => e.currentTarget.style.background="#706868"}
  onMouseOut={e => e.currentTarget.style.background="#444140"}
>
  Login
</button>

        </form>
        <p>{message}</p>
        <p>
          Don’t have an account? <a href="/register">Register</a>
        </p>
      </div>
    </div>
  );
}

export default Login;
