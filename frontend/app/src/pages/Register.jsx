// src/pages/Register.jsx
import React, { useState } from "react";
import "../glasscard.css";
import { sendOtp, verifyOtp, registerUser } from "../api/api";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    if (!email) return setMessage("❌ Enter your email first");
    setLoading(true);
    try {
      const res = await sendOtp({ email });
      if (res.success) {
        setMessage("✅ OTP sent to your email.");
        setOtpSent(true);
      } else {
        setMessage("❌ " + (res.message || "Failed to send OTP"));
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Server error while sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) return setMessage("❌ Enter OTP");
    setLoading(true);
    try {
      const res = await verifyOtp({ email, otp });
      if (res.success) {
        setMessage("✅ OTP verified! You can now set username & password.");
        setOtpVerified(true);
      } else {
        setMessage("❌ " + (res.message || "OTP verification failed"));
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Server error while verifying OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!username || !password)
      return setMessage("❌ Enter username & password");
    setLoading(true);
    try {
      const res = await registerUser({ username, email, password });
      if (res.success) {
        setMessage("✅ Registration successful! Redirecting to login...");
        setTimeout(() => {
          window.location.href = "/login";
        }, 1500);
      } else {
        setMessage("❌ " + (res.message || "Registration failed"));
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Server error while registering");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="glass-card login-card">
        <h2>BuzzBoard Register </h2>

        {!otpVerified && (
          <div className="glass-form">
            <input
              type="email"
              placeholder="Student Email (IIT/NIT only)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={otpSent}
            />
            {!otpSent ? (
              <button onClick={handleSendOtp} disabled={loading}>
                {loading ? "Sending..." : "Send OTP"}
              </button>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <button onClick={handleVerifyOtp} disabled={loading}>
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
              </>
            )}
          </div>
        )}

        {otpVerified && (
          <div className="glass-form">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button onClick={handleRegister} disabled={loading}>
              {loading ? "Registering..." : "Register"}
            </button>
          </div>
        )}

        <p>{message}</p>
        <p>
          Already have an account? <a href="/login">Login here</a>
        </p>
      </div>
    </div>
  );
}

export default Register;