import React, { useState, useRef } from 'react';
import './UploadedDownloaded.css';

const UploadedDownloaded = () => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [currentPlaying, setCurrentPlaying] = useState(null);
  const fileInputRef = useRef(null);
  const audioRef = useRef(null);

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    const audioFiles = files.filter(file =>
      file.type.startsWith('audio/') ||
      file.name.match(/\.(mp3|wav|flac|aac|ogg|m4a)$/i)
    );

    if (audioFiles.length !== files.length) {
      alert('Some files were skipped because they are not audio files.');
    }

    setIsUploading(true);

    // Simulate upload process
    setTimeout(() => {
      const newFiles = audioFiles.map(file => ({
        id: Date.now() + Math.random(),
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file),
        file: file
      }));

      setUploadedFiles(prev => [...prev, ...newFiles]);
      setIsUploading(false);
    }, 1000);
  };

  const handlePlay = (file) => {
    if (currentPlaying === file.id) {
      audioRef.current.pause();
      setCurrentPlaying(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      audioRef.current = new Audio(file.url);
      audioRef.current.play();
      setCurrentPlaying(file.id);

      audioRef.current.onended = () => setCurrentPlaying(null);
    }
  };

  const handleDelete = (fileId) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
    if (currentPlaying === fileId) {
      if (audioRef.current) {
        audioRef.current.pause();
        setCurrentPlaying(null);
      }
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="uploaded-downloaded-container">
      <h2 className="upload-title">🎵 Upload Your Music Files</h2>

      <div className="upload-section">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          multiple
          accept="audio/*"
          style={{ display: 'none' }}
        />
        <button
          onClick={() => fileInputRef.current.click()}
          className="upload-btn"
          disabled={isUploading}
        >
          {isUploading ? 'Uploading...' : 'Choose Audio Files'}
        </button>
        <p className="upload-info">
          Supported formats: MP3, WAV, FLAC, AAC, OGG, M4A
        </p>
      </div>

      <div className="files-list">
        {uploadedFiles.length === 0 ? (
          <p className="no-files">No files uploaded yet. Choose some audio files to get started!</p>
        ) : (
          uploadedFiles.map(file => (
            <div key={file.id} className="file-item">
              <div className="file-info">
                <span className="file-name">{file.name}</span>
                <span className="file-size">{formatFileSize(file.size)}</span>
              </div>
              <div className="file-actions">
                <button
                  onClick={() => handlePlay(file)}
                  className={`play-btn ${currentPlaying === file.id ? 'playing' : ''}`}
                >
                  {currentPlaying === file.id ? '⏸️' : '▶️'}
                </button>
                <button
                  onClick={() => handleDelete(file.id)}
                  className="delete-btn"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UploadedDownloaded;
