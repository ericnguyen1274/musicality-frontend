import React, { useEffect, useState } from "react";

const NOTE_EMOJIS = ["🎵", "🎶", "🎧", "💿", "🎤", "🎹", "🔥", "🎛️", "🎷"];

export default function FallingNotes({ bpm = 85 }) {
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    const interval = 60000 / bpm; // 1 beat = 60,000 ms / BPM

    const spawnNote = () => {
      setNotes((prev) => [
        ...prev,
        {
          id: Date.now(),
          emoji: NOTE_EMOJIS[Math.floor(Math.random() * NOTE_EMOJIS.length)],
          left: Math.random() * 100, // % across the screen
          size: Math.random() * 1.5 + 0.8, // random scale
          duration: Math.random() * 3 + 4, // fall time
        },
      ]);
    };

    const spawnInterval = setInterval(spawnNote, interval / 2);
    return () => clearInterval(spawnInterval);
  }, [bpm]);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {notes.map((note) => (
        <span
          key={note.id}
          className="absolute text-white opacity-80 animate-fall select-none"
          style={{
            left: `${note.left}%`,
            top: "-5%",
            fontSize: `${note.size}rem`,
            animationDuration: `${note.duration}s`,
          }}
          onAnimationEnd={() =>
            setNotes((prev) => prev.filter((n) => n.id !== note.id))
          }
        >
          {note.emoji}
        </span>
      ))}
    </div>
  );
}
