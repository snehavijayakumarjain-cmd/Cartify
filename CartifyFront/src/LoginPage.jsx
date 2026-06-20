import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./assets/styles.css";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password.trim()) {
      setError("Username and password are required");
      return;
    }

    try {
      const response = await fetch("http://localhost:9090/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      localStorage.setItem("role", data.role);

      if (data.role === "CUSTOMER") {
        navigate("/customerhome");
      } else if (data.role === "ADMIN") {
        navigate("/adminhome");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-container">
      <div className="form-container">

        <h1>Welcome Back 👋</h1>

        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSignIn}>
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

          <button type="submit">Login</button>
        </form>

        {/* ✅ SIGN UP SECTION */}
        <div className="signup-text">
          <span>Don’t have an account?</span>{" "}
          <span
            className="signup-link"
            onClick={() => navigate("/register")}
            style={{
              color: "#007bff",
              cursor: "pointer",
              fontWeight: "500",
              marginLeft: "5px"
            }}
          >
            Sign up
          </span>
        </div>

      </div>
    </div>
  );
}