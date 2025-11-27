import React from "react";
import { useNavigate } from "react-router-dom";
import "./welcome.css";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <section className="auth-section">
      <div className="register">
        <div className="col-1">
          <h2>Welcome to Musicality</h2>
          <span>Create your account or log in to start creating music</span>

          <div className="button-group">
            <button
              className="btn btn-primary"
              onClick={() => navigate('/signup')}
            >
              Sign Up
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => navigate('/authform')}
            >
              Log In
            </button>
          </div>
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
