import React from "react";
import { useNavigate } from "react-router-dom";
import "../dashboard.css"; // or wherever the new CSS is

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
    navigate("/login");
  };

  return (
    <nav
      className=""
      style={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 0 0 0",
        background: "#1E1E24",
        borderBottom: "1px solid #444140",
        boxShadow: "0 2px 16px #19181e44",
        position: "sticky",
        top: 0,
        zIndex: 100
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: 1,
          height: 62
        }}
      >
        <span
          style={{
            fontWeight: 700,
            color: "#e8e8e8",
            fontSize: 32,
            letterSpacing: "1.5px"
          }}
        >
          BuzzBoard 
        </span>
      </div>
      <div style={{ display: "flex", gap: 14, position: "absolute", right: 36 }}>
        <button
          className="nav-btn"
          style={{
            background: "#444140",
            color: "#e8e8e8",
            border: "none",
            borderRadius: 11,
            fontWeight: 600,
            padding: "8px 22px",
            fontSize: "0.99rem",
            marginRight: 3,
            cursor: "pointer",
            transition: ".2s background"
          }}
          onClick={() => navigate("/dashboard")}
        >
          Dashboard
        </button>
        <button
          className="nav-btn"
          style={{
            background: "#444140",
            color: "#e8e8e8",
            border: "none",
            borderRadius: 11,
            fontWeight: 600,
            padding: "8px 20px",
            fontSize: "0.99rem",
            cursor: "pointer",
            marginLeft: 3,
            transition: ".2s background"
          }}
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};
export default Navbar;
