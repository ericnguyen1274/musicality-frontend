import React, { useState } from "react";

export default function TransportControls({ currentProject, onSave, channelRacks, mixerState, onExportClick, onPlay, onStop }) {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = () => {
    setIsPlaying(true);
    if (onPlay) onPlay();
  };

  const handleStop = () => {
    setIsPlaying(false);
    if (onStop) onStop();
  };

  return (
    <div className="flex items-center gap-4 p-4 border-b border-gray-700">
      <button
        onClick={handlePlay}
        className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded font-kenia"
      >
        {isPlaying ? "Playing" : "Play"}
      </button>

      <button
        onClick={handleStop}
        className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded font-kenia"
      >
        Stop
      </button>

      <button
        onClick={onExportClick}
        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded font-kenia"
      >
        Export
      </button>

      <button
        onClick={onSave}
        className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 rounded font-kenia"
      >
        Save Project
      </button>
    </div>
  );
}
