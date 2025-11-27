import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AuthForm from "./pages/AuthForm";
import Signup from "./pages/Signup";
import Studio from "./pages/Studio";
import ProjectName from "./pages/ProjectName";
import Welcome from "./pages/Welcome";
import Gmail from "./pages/gmail";
import Phone from "./pages/phone";
import { useAuth } from "./context/AuthContext";

function ProtectedRoute({ children }) {
  const { loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return children; // Allow guest access for testing
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/authform" element={<AuthForm />} />
        <Route path="/gmail" element={<Gmail />} />
        <Route path="/phone" element={<Phone />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/project-name" element={<ProjectName />} />
        <Route
          path="/studio"
          element={
            <ProtectedRoute>
              <Studio />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
