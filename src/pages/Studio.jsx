import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import * as Tone from 'tone';
import { useAuth } from '../context/AuthContext';

import Mixer from '../components/Mixer';
import ChannelRack from '../components/ChannelRack';
import TransportControls from '../components/TransportControls';
import AIChatModal from '../components/AIChatModal';



// ================== FallingNotes Animation ==================
function FallingNotes({ bpm = 85 }) {
  const canvasRef = useRef(null);
  const notesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    notesRef.current = Array.from({ length: 50 }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      speed: 0.5 + Math.random() * 2,
      text: ['🎤🔥', '💯', '🎧', '🎶', '👑💽🎧▶• ılıılıılıılıılıılı. 0𝕻𝖆𝖑𝕻𝖆tin🥷🏾🇬🇧'][Math.floor(Math.random() * 5)],
      fontSize: 12 + Math.random() * 24,
      opacity: 0.3 + Math.random() * 0.7,
    }));

    let animationId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      notesRef.current.forEach(note => {
        ctx.font = `${note.fontSize}px 'Fast Blaze', cursive`;
        ctx.fillStyle = `rgba(255,255,255,${note.opacity})`;
        ctx.fillText(note.text, note.x, note.y);
        note.y += note.speed;
        if (note.y > canvas.height) note.y = -note.fontSize;
      });
      animationId = requestAnimationFrame(draw);
    };
    draw();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [bpm]);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />;
}

// ================== Studio Component ==================
export default function Studio() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [currentProject, setCurrentProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [channelRacks, setChannelRacks] = useState([]);
  const [mixerState, setMixerState] = useState(null);
  const [autoSaveStatus, setAutoSaveStatus] = useState('');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportFilename, setExportFilename] = useState('myBeat');
  const [exportFormat, setExportFormat] = useState('wav');
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const autoSaveTimeoutRef = useRef(null);
  const recorderRef = useRef(null);

  const defaultChannelRacks = useMemo(() => [
    {
      id: 1,
      name: 'Main Rack',
      channels: [
        { id: 1, name: 'Pattern 1', type: 'Pattern', muted: false, solo: false, data: {} },
        { id: 2, name: 'Voice 1', type: 'Voice', muted: false, solo: false, data: {} },
      ],
    },
  ], []);

  // ================== INIT TONE ==================
  useEffect(() => { Tone.start(); }, []);

  // ================== LOAD PROJECT LIST ==================
  useEffect(() => {
    const loadProjects = async () => {
      try {
        const res = await api.get('/projects');
        const list = (res.data || []).filter(p => p && p.id);
        setProjects(list);

        const selectedId = location.state?.selectedProjectId || localStorage.getItem('currentProjectId');
        if (selectedId) {
          const proj = list.find(p => p.id === parseInt(selectedId));
          if (proj) setCurrentProject(proj);
        }
      } catch (err) {
        console.error('Failed to load projects:', err);
      }
    };
    loadProjects();
  }, [location.state]);

  // ================== LOAD PROJECT DATA ==================
  useEffect(() => {
    // if no project selected
    if (!currentProject) {
      setChannelRacks(defaultChannelRacks);
      setMixerState(null);
      localStorage.removeItem('currentProjectId');
      return;
    }

    // ✅ Load project data
    setChannelRacks([]);
    setMixerState(null);
    setHasUnsavedChanges(false);

    localStorage.setItem('currentProjectId', currentProject.id.toString());

    const loadData = async () => {
      try {
        const res = await api.get(`/projects/${currentProject.id}`);
        const loaded = res.data;
        const data = typeof loaded.data === 'string' ? JSON.parse(loaded.data) : loaded.data;

        setMixerState(data?.mixerState || null);
        setChannelRacks(data?.channelRacks?.length ? data.channelRacks : defaultChannelRacks);
        setHasUnsavedChanges(false);
        console.log(`✅ Loaded project: ${loaded.name}`);
      } catch (err) {
        console.error('Failed to load project data:', err);
        setChannelRacks(defaultChannelRacks);
        setMixerState(null);
      }
    };
    loadData();
  }, [currentProject, defaultChannelRacks]);

  // ================== SAVE PROJECT ==================
  const saveProject = useCallback(async (isAutoSave = false) => {
    if (!currentProject) return;

    const projectData = {
      name: currentProject.name,
      description: currentProject.description || '',
      data: { mixerState: mixerState || {}, channelRacks: channelRacks || [] },
    };

    if (!isAutoSave) setAutoSaveStatus('saving');

    try {
      const res = await api.put(`/projects/${currentProject.id}`, projectData);
      setProjects(prev => prev.map(p => p.id === currentProject.id ? res.data : p));
      setHasUnsavedChanges(false);

      if (!isAutoSave) alert('✅ Project saved!');
      else {
        setAutoSaveStatus('saved');
        setTimeout(() => setAutoSaveStatus(''), 2000);
      }
    } catch (err) {
      console.error('Save failed:', err);
      if (!isAutoSave) alert('❌ Failed to save project');
      else {
        setAutoSaveStatus('error');
        setTimeout(() => setAutoSaveStatus(''), 3000);
      }
    }
  }, [currentProject, mixerState, channelRacks]);

  // ================== RENAME PROJECT ==================
  const handleRenameProject = async () => {
    if (!currentProject) return;
    const newName = window.prompt('Enter new project name:', currentProject.name);
    if (!newName || newName.trim() === currentProject.name) return;

    try {
      const res = await api.put(`/projects/${currentProject.id}`, { name: newName.trim() });
      setProjects(prev => prev.map(p => p.id === currentProject.id ? res.data : p));
      setCurrentProject(prev => ({ ...prev, name: newName.trim() }));
      alert('✅ Project renamed!');
    } catch (err) {
      console.error('Rename failed:', err);
      alert('❌ Failed to rename project');
    }
  };

  // ================== DELETE PROJECT ==================
  const handleDeleteProject = async () => {
    if (!currentProject) return;
    if (!window.confirm(`Are you sure you want to delete "${currentProject.name}"? This action cannot be undone.`)) return;

    try {
      await api.delete(`/projects/${currentProject.id}`);
      setProjects(prev => prev.filter(p => p.id !== currentProject.id));
      setCurrentProject(null);
      localStorage.removeItem('currentProjectId');
      alert('✅ Project deleted!');
    } catch (err) {
      console.error('Delete failed:', err);
      alert('❌ Failed to delete project');
    }
  };

  // ================== AUTO SAVE ==================
  const debouncedAutoSave = useCallback(() => {
    if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
    autoSaveTimeoutRef.current = setTimeout(() => saveProject(true), 2000);
  }, [saveProject]);

  useEffect(() => {
    if (currentProject) {
      setHasUnsavedChanges(true);
      debouncedAutoSave();
    }
  }, [channelRacks, mixerState, currentProject, debouncedAutoSave]);

  useEffect(() => () => { if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current); }, []);

  useEffect(() => {
    const handleBeforeUnload = e => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // ================== PLAY/STOP AUDIO ==================
  const handlePlay = async () => {
    try {
      await Tone.start();
      // TODO: Implement play logic
      console.log('Play button clicked');
    } catch (err) {
      console.error('Failed to start audio context:', err);
    }
  };

  const handleStop = () => {
    // TODO: Implement stop logic
    console.log('Stop button clicked');
  };

  // ================== EXPORT AUDIO ==================
  const handleExportAudio = async () => {
    if (hasUnsavedChanges) {
      alert('Please save your project before exporting.');
      return;
    }

    if (!currentProject) {
      alert('No project selected!');
      return;
    }

    setIsExporting(true);
    setExportProgress(0);
    try {
      setExportProgress(10);

      // Fetch the latest saved project data from server
      const res = await api.get(`/projects/${currentProject.id}`);
      const loaded = res.data;
      const data = typeof loaded.data === 'string' ? JSON.parse(loaded.data) : loaded.data;
      const savedChannelRacks = data?.channelRacks || [];
      const savedMixerState = data?.mixerState || {};

      if (!savedChannelRacks.length || savedChannelRacks.every(r => r.channels.length === 0)) {
        alert('No channels to export!');
        setIsExporting(false);
        return;
      }

      setExportProgress(20);
      const { synthesizeProjectAudio } = await import('../utils/audioSynthesis');
      setExportProgress(30);
      console.log("🎵 Starting audio synthesis...");
      const audioBuffer = await synthesizeProjectAudio(savedChannelRacks, savedMixerState, 10, (progress) => {
        setExportProgress(30 + progress * 50); // 30% to 80%
      });
      console.log("✅ Audio synthesis complete, buffer length:", audioBuffer.length);
      setExportProgress(80);

      if (exportFormat === 'wav') {
        const { exportAsWAV } = await import('../utils/exporting');
        await exportAsWAV(audioBuffer, exportFilename);
      } else if (exportFormat === 'mp3') {
        const { exportAsMP3 } = await import('../utils/exporting');
        await exportAsMP3(audioBuffer, exportFilename);
      }

      setExportProgress(100);

      console.log("🎵 Export completed successfully!");
      console.log("📁 File has been downloaded to your Downloads folder");
      alert('✅ Export done! Check your Downloads folder for the audio file.');
      setIsExporting(false);
      setIsExportOpen(false); // Close modal after successful export
    } catch (err) {
      console.error('Export failed:', err);
      alert('❌ Export failed');
      setIsExporting(false);
    }
  };



  // ================== RENDER ==================
  return (
    <div className="studio-wrapper h-screen flex flex-col overflow-hidden bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white relative">
      <FallingNotes bpm={85} />

      <div className="relative z-10 flex flex-col h-full">
        {/* HEADER */}
        <div className="p-4 flex justify-between items-center border-b border-gray-700 flex-wrap bg-black/50 backdrop-blur-sm">
          <h1 className="text-2xl font-bold tracking-widest text-yellow-400 drop-shadow-lg font-wall-poet">
            {user ? (user.nickname || user.name || user.email?.split('@')[0] || 'Welcome') : 'Welcome'}
          </h1>
          <div className="flex items-center space-x-4 flex-wrap">
            <select
              value={currentProject?.id || ''}
              onChange={async e => {
                const selectedId = parseInt(e.target.value);

                if (hasUnsavedChanges) {
                  const shouldSave = window.confirm('You have unsaved changes in this project. Do you want to save before switching?');
                  if (shouldSave) {
                    try {
                      await saveProject(false);
                    } catch (err) {
                      alert('❌ Failed to save current project.');
                      return;
                    }
                  }
                }

                const proj = projects.find(p => p.id === selectedId);
                if (!proj) return;

                // Reset state
                setChannelRacks([]);
                setMixerState(null);
                setHasUnsavedChanges(false);
                localStorage.removeItem('currentProjectId');

                setCurrentProject(proj);
              }}
              className="bg-gray-800 px-3 py-2 rounded-md border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 font-kenia"
            >
              <option value="">Select Project</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <button onClick={() => navigate('/project-name')} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md shadow-md font-kenia">New</button>
            <button onClick={() => saveProject(false)} className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-md shadow-md font-kenia">Save</button>
            <button onClick={() => setIsAIModalOpen(true)} className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-md shadow-md font-kenia">AI Producer</button>

            {/* RENAME + DELETE */}
            {currentProject && (
              <>
                <button
                  onClick={handleRenameProject}
                  className="bg-yellow-600 hover:bg-yellow-700 px-4 py-2 rounded-md shadow-md font-kenia"
                >
                  Rename
                </button>
                <button
                  onClick={handleDeleteProject}
                  className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md shadow-md font-kenia"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="flex-1 overflow-y-auto p-4 bg-black/20 backdrop-blur-sm">
          {channelRacks.map(rack => (
            <ChannelRack
              key={rack.id}
              rack={rack}
              onChannelUpdate={(updatedRack) => {
                const updatedRacks = channelRacks.map(r => r.id === updatedRack.id ? updatedRack : r);
                setChannelRacks(updatedRacks);
              }}
              onDeleteRack={() => setChannelRacks(channelRacks.filter(r => r.id !== rack.id))}
              allRacks={channelRacks}
            />
          ))}
          <Mixer mixerState={mixerState} setMixerState={setMixerState} recorderRef={recorderRef} />
          <TransportControls
            currentProject={currentProject}
            onSave={() => saveProject(false)}
            channelRacks={channelRacks}
            mixerState={mixerState}
            onExportClick={() => setIsExportOpen(true)}
            onPlay={handlePlay}
            onStop={handleStop}
          />
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-700 p-4 flex justify-between items-center bg-black/50 backdrop-blur-sm">
          <span className="text-sm text-white font-jacquard-12">{currentProject?.name || 'No Project Selected'}</span>
          {autoSaveStatus && (
            <span className={`text-sm ${autoSaveStatus==='saving'?'text-yellow-400':autoSaveStatus==='saved'?'text-green-400':'text-red-400'}`}>
              {autoSaveStatus==='saving'?'Auto-saving...':autoSaveStatus==='saved'?'Auto-saved':'Auto-save failed'}
            </span>
          )}
          <button
            onClick={() => setIsExportOpen(true)}
            className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-md shadow-md font-emblema-one"
          >
            Export
          </button>
        </div>
      </div>

      <AIChatModal isOpen={isAIModalOpen} onClose={() => setIsAIModalOpen(false)} />

      {/* EXPORT MODAL */}
      {isExportOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-lg w-[800px] max-w-full shadow-lg">
            <h2 className="text-lg font-bold mb-4">Export Audio</h2>
            <div className="flex items-center space-x-4 flex-wrap">
              <input
                type="text"
                value={exportFilename}
                onChange={e => setExportFilename(e.target.value)}
                className="p-2 rounded bg-gray-800 text-white w-40"
                disabled={isExporting}
              />
              <select
                value={exportFormat}
                onChange={e => setExportFormat(e.target.value)}
                className="p-2 rounded bg-gray-800 text-white"
                disabled={isExporting}
              >
                <option value="wav">WAV</option>
                <option value="mp3">MP3</option>
              </select>
              <button
                onClick={handleExportAudio}
                disabled={isExporting}
                className={`px-4 py-2 rounded font-jacquard-12 ${isExporting ? 'bg-gray-600 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700'}`}
              >
                {isExporting ? `Exporting... ${exportProgress}%` : 'Export'}
              </button>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setIsExportOpen(false)}
                className="bg-gray-700 px-4 py-2 rounded hover:bg-gray-600 font-jacquard-12"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}




