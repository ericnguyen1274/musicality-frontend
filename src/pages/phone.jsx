import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./phone.css";

export default function Phone() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { login } = useAuth();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!phone || !password || !confirmPassword) {
      alert('Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    try {
      const response = await fetch(`http://localhost:3000/api/auth/login-phone`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone, password }),
      });
      const result = await response.json();
      if (response.ok) {
        login(result.data.user, result.data.token);
        navigate('/studio');
      } else {
        alert(`Login failed: ${result.message || 'Please try again.'}`);
      }
    } catch (error) {
      console.error("Error:", error);
      alert('Failed to log in. Please try again.');
    }
  };

  return (
    <section className="auth-section">
      <div className="register">
        <div className="col-1">
          <h2>Log In with Phone</h2>
          <span>Enter your phone number and password to log in</span>

          <form onSubmit={handleLoginSubmit}>
            <div className="input-wrapper">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter Your Phone Number"
                required
              />
            </div>

            <div className="input-wrapper">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Your Password"
                required
              />
            </div>

            <div className="input-wrapper">
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Your Password"
                required
              />
            </div>

            <button type="submit" className="btn">Log In</button>
          </form>

          <button
            className="back-btn"
            onClick={() => navigate('/authform')}
          >
            ← Back
          </button>
        </div>

        <div className="col-2">
          <img
            src="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80"
            alt="Music Vibe Background"
          />
        </div>
      </div>
    </section>
  );
}
