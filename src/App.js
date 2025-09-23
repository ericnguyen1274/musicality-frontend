import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AuthForm from "./pages/AuthForm"; // Import file mới gom login/signup

function App() {
  return (
    <Router>
      <Routes>
        {/* Use AuthForm for login and signup */}
        <Route path="/signup" element={<AuthForm mode="signup" />} />
        <Route path="/login" element={<AuthForm mode="login" />} />

        {/* Redirect to signup */}
        <Route path="*" element={<Navigate to="/signup" />} />
      </Routes>
    </Router>
  );
}

export default App;
