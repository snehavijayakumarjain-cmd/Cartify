import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./assets/register.css";


export default function RegistrationPage() {

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError(null);

    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (!trimmedUsername || !trimmedEmail || !password || !role) {
      setError("All fields are required");
      return;
    }

    if (loading) return;

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:9090/api/users/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: trimmedUsername,
            email: trimmedEmail,
            password,
            role, // CUSTOMER / ADMIN
          }),
        }
      );

      const text = await response.text();
      let data;

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { message: text };
      }

      if (!response.ok) {
        throw new Error(data?.message || "Registration failed");
      }

      console.log("User registered successfully:", data);

      navigate("/login");

    } catch (err) {
      setError(err.message || "Something went wrong");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="form-container">

        <h1 className="form-title">Register</h1>

        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleSignUp} className="form-content">

          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">Select role</option>
            <option value="CUSTOMER">Customer</option>
            <option value="ADMIN">Admin</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? "Signing Up..." : "Sign Up"}
          </button>

        </form>

        <p className="form-footer">
          Already have an account? <a href="/login">Login here</a>
        </p>

      </div>
    </div>
  );
}