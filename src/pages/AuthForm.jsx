import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AuthForm.css";

export default function AuthForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentView, setCurrentView] = useState('initial'); // 'initial', 'login_options', 'login'

  useEffect(() => {
    if (location.pathname === '/authform') {
      setCurrentView('login_options');
      setLoginType('');
    } else if (location.pathname === '/gmail') {
      setCurrentView('login');
      setLoginType('gmail');
    } else if (location.pathname === '/phone') {
      setCurrentView('login');
      setLoginType('number');
    } else {
      setCurrentView('login_options');
      setLoginType('');
    }
  }, [location.pathname]);
  const [loginType, setLoginType] = useState(''); // 'gmail', 'number'

  // Form for login
  const {
    register: registerLogin,
    handleSubmit: handleSubmitLogin,
    formState: { errors: errorsLogin },
  } = useForm();

  const { login } = useAuth();

  const handleGuestLogin = () => {
    // For guest, just navigate to project name without API call
    login({ name: 'Guest' }, null);
    navigate('/project-name');
  };



  const handleLoginSubmit = async (data) => {
    console.log('Login data:', data);
    try {
      const endpoint = loginType === 'number' ? 'login-phone' : 'login';
      const body = loginType === 'number' ? { phone: data.identifier, password: data.password } : { email: data.identifier, password: data.password };
      const response = await fetch(`http://localhost:3000/api/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      const text = await response.text();
      let result;
      try { result = JSON.parse(text); } catch(e) { result = { message: text }; }
      console.log('Login response status:', response.status, 'body:', result);
      if (response.ok) {
        login(result.data.user, result.data.token);
        navigate('/project-name');
      } else {
        alert(`Login failed: ${result.message || 'Please try again.'}`);
      }
    } catch (error) {
      console.error("Error:", error);
      alert('Failed to log in. Please try again.');
    }
  };

  const searchParams = new URLSearchParams(location.search);
  const verified = searchParams.get('verified');

  if (verified) {
    return (
      <section className="auth-section">
        <div className="register">
          <div className="col-1">
            <h2>Email Verified!</h2>
            <span>Your account has been verified. You can now log in.</span>
            <div className="button-group">
              <button
                className="btn btn-primary"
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

  if (currentView === 'login_options') {
    return (
      <section className="auth-section">
        <div className="register">
          <div className="col-1">
            <h2>Already have an Account?</h2>
            <span>Sign in to your account</span>

            <div className="options-group">
              <button 
                className="option-btn" 
                onClick={() => navigate('/gmail')}
              >
                <span>📧</span> Continue with Gmail
              </button>
              <button 
                className="option-btn" 
                onClick={() => navigate('/phone')}
              >
                <span>📱</span> Continue with Phone Number
              </button>
              <button 
                className="option-btn guest" 
                onClick={handleGuestLogin}
              >
                👤 Continue as Guest
              </button>
            </div>

            <button
              className="back-btn"
              onClick={() => navigate('/')}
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



  if (currentView === 'login') {
    const placeholder = loginType === 'number' ? 'Enter Your Phone Number' : 'Enter Your Email';
    const label = 'identifier';

    return <section className="auth-section">
      <div className="register">
        <div className="col-1">
          <h2>Log In</h2>
          <span>login and feel the vibe</span>

          <form id="form" onSubmit={handleSubmitLogin(handleLoginSubmit)}>
            <div className="input-wrapper">
              <input
                type="text"
                {...registerLogin(label, { required: true })}
                placeholder={placeholder}
                name="identifier"
              />
              {errorsLogin[label] && <span className="error">{placeholder} is required</span>}
            </div>

            <div className="input-wrapper">
              <input
                type="password"
                {...registerLogin('password', { required: true })}
                placeholder="Enter Your Password"
                name="password"
              />
              {errorsLogin.password && <span className="error">Password is required</span>}
            </div>

            <button type="submit" className="btn">Log In</button>
        </form>

        <button
          className="back-btn"
          onClick={() => { setCurrentView('login_options'); }}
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
  </section>;
}

return null;
}
