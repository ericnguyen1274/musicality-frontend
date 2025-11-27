import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function ProjectName() {
  const [projectName, setProjectName] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;

    try {
      const response = await api.post('/projects', { name: projectName.trim() });
      const newProject = response.data;

      // Clear previous project ID & navigate to Studio with new project
      localStorage.removeItem('currentProjectId');
      navigate('/studio', { state: { selectedProjectId: newProject.id } });
    } catch (error) {
      console.error('Failed to create project:', error.response || error);
      alert('Failed to create project. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white flex items-center justify-center">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg max-w-md w-full">
        <h1 className="text-2xl font-bold mb-6 text-center font-permanent-marker">Name Your Project</h1>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Enter project name"
            className="w-full px-3 py-2 mb-4 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-wall-poet"
            required
          />
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded font-permanent-marker">
            Create Project
          </button>
        </form>
      </div>
    </div>
  );
}
