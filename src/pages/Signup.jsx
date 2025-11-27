import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import "./Signup.css";

export default function Signup() {
  const navigate = useNavigate();

  // Form for signup
  const {
    register: registerSignup,
    handleSubmit: handleSubmitSignup,
    formState: { errors: errorsSignup },
    reset: resetSignup,
  } = useForm({ mode: 'onChange' });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSignupSubmit = async (data) => {
    console.log('Signup data:', data);
    try {
      const signupData = { mode: 'signup', ...data }; // Include mode and all data including confirmpwd
      const response = await fetch(`http://localhost:3000/api/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(signupData),
      });
      const result = await response.json();
      console.log(result);
      if (response.ok) {
        alert('Sign up successful! You can now log in.');
        navigate('/authform');
        resetSignup();
      } else {
        alert(`Signup failed: ${result.message || 'Please try again.'}`);
      }
    } catch (error) {
      console.error("Error:", error);
      alert('Failed to sign up. Please try again.');
    }
  };

  return (
    <section className="auth-section">
      <div className="register">
        <div className="col-1">
          <h2>Sign Up</h2>
          <span>register and feel the vibe</span>

          <form id="form" onSubmit={handleSubmitSignup(handleSignupSubmit)}>
            {/* Name */}
            <div className="input-wrapper">
              <input
                type="text"
                {...registerSignup("name", { required: true })}
                placeholder="Enter Your Name"
              />
              {errorsSignup.name && <span className="error">Name is required</span>}
            </div>

            {/* Email */}
            <div className="input-wrapper">
              <input
                type="email"
                {...registerSignup("email", { required: true })}
                placeholder="Enter Your Email"
              />
              {errorsSignup.email && <span className="error">Email is required</span>}
            </div>

            {/* Phone (optional) */}
            <div className="input-wrapper">
              <input
                type="tel"
                {...registerSignup("phone")}
                placeholder="Enter Your Phone (Optional)"
              />
            </div>

            {/* Password */}
            <div className="input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                {...registerSignup("password", {
                  required: true,
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$%^&])[A-Za-z\d@$%^&]{8,}$/,
                    message:
                      "Password must include uppercase, lowercase, number, and special character (@$%^&)",
                  },
                })}
                placeholder="Create a Password"
              />
              <span
                className="toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "🙈" : "👁️"}
              </span>
              {errorsSignup.password && (
                <span className="error">{errorsSignup.password.message}</span>
              )}
            </div>

            {/* Confirm password */}
            <div className="input-wrapper">
              <input
                type={showConfirm ? "text" : "password"}
                {...registerSignup("confirmpwd", {
                  required: true,
                  validate: (value, formValues) =>
                    value === formValues.password || "Passwords do not match",
                })}
                placeholder="Confirm Your Password"
              />
              <span
                className="toggle-btn"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? "🙈" : "👁️"}
              </span>
              {errorsSignup.confirmpwd && (
                <span className="error">
                  <span className="error-icon">✗</span>{" "}
                  {errorsSignup.confirmpwd.message || "Confirm password is required"}
                </span>
              )}
            </div>

            {/* Buttons */}
            <div className="button-container">
              <button type="submit" className="btn">Sign Up</button>
              <button
                type="button"
                className="back-btn"
                onClick={() => navigate('/authform')}
              >
                ← Back
              </button>
            </div>
          </form>
        </div>

        <div className="col-2">
          <img
            src="https://images.unsplash.com/photo-1544785349-c4a5301826fd?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1740"
            alt="DJ mixing music"
          />
        </div>
      </div>
    </section>
  );
}
