import React, { useState, useRef, useEffect } from "react";
import * as Tone from "tone";

const NOTES = [];
for (let octave = 0; octave <= 8; octave++) {
  if (octave === 0) {
    NOTES.push("A0", "A#0", "B0");
  } else if (octave === 8) {
    NOTES.push("C8");
  } else {
    const noteNames = [
      "C",
      "C#",
      "D",
      "D#",
      "E",
      "F",
      "F#",
      "G",
      "G#",
      "A",
      "A#",
      "B",
    ];
    for (let note of noteNames) {
      NOTES.push(note + octave);
    }
  }
}

const STEPS = 64;

const SCALE_NOTES = {
  chromatic: NOTES,
  major: NOTES.filter((note) => !note.includes("#")),
  minor: NOTES.filter((note) => {
    const base = note.replace(/\d/, "");
    return !["C#", "D#", "F#", "G#", "A#"].includes(base);
  }),
};

export default function PianoRoll({ notes, setNotes }) {
  const [currentNotes, setCurrentNotes] = useState(notes || []);
  const [zoomX, setZoomX] = useState(1);
  const [zoomY, setZoomY] = useState(1);
  const [scale, setScale] = useState("chromatic");
  const [currentStep, setCurrentStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

  const synthRef = useRef(null);
  const loopRef = useRef(null);

  const isBlackKey = (note) => note.includes("#");
  const visibleNotes = SCALE_NOTES[scale] || NOTES;

  useEffect(() => {
    synthRef.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sawtooth" },
      envelope: {
        attack: 0.02,
        decay: 0.1,
        sustain: 0.3,
        release: 1,
      },
    }).toDestination();

    return () => {
      if (synthRef.current) synthRef.current.dispose();
      if (loopRef.current) loopRef.current.dispose();
    };
  }, []);

  // Play notes as soon as click the button 
  const playNote = async (note) => {
    await Tone.start();
    if (synthRef.current) {
      synthRef.current.triggerAttackRelease(note, "8n");
    }
  };

  const handleGridClick = (noteIndex, stepIndex) => {
    const noteName = visibleNotes[noteIndex];
    const existingNote = currentNotes.find(
      (n) =>
        n.pitch === noteName &&
        n.start <= stepIndex &&
        n.start + n.duration > stepIndex
    );

    if (existingNote) {
      const newNotes = currentNotes.filter((n) => n !== existingNote);
      setCurrentNotes(newNotes);
      if (setNotes) setNotes(newNotes);
    } else {
      const newNote = { pitch: noteName, start: stepIndex, duration: 1 };
      const newNotes = [...currentNotes, newNote];
      setCurrentNotes(newNotes);
      if (setNotes) setNotes(newNotes);
    }
  };

  // Independently Transport
  const startPlayback = async () => {
    await Tone.start();

    if (loopRef.current) loopRef.current.dispose();
    let step = 0;

    const loop = new Tone.Loop((time) => {
      setCurrentStep(step);
      currentNotes.forEach((note) => {
        if (note.start <= step && note.start + note.duration > step) {
          synthRef.current.triggerAttackRelease(note.pitch, "16n", time);
        }
      });
      step = (step + 1) % STEPS;
    }, "16n");

    loop.start(0);
    loopRef.current = loop;
    Tone.Transport.start();
  };

  const stopPlayback = () => {
    if (loopRef.current) {
      loopRef.current.stop();
      loopRef.current.dispose();
      loopRef.current = null;
    }
    setCurrentStep(-1);
    Tone.Transport.stop();
  };

  const handlePlay = () => {
    if (isPlaying) {
      stopPlayback();
      setIsPlaying(false);
    } else {
      startPlayback();
      setIsPlaying(true);
    }
  };

  return (
    <div className="p-4 h-full flex flex-col bg-gray-900 text-white">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-bold">🎹 Piano Roll</h2>
          <button
            onClick={handlePlay}
            className={`px-4 py-2 rounded ${
              isPlaying
                ? "bg-red-600 hover:bg-red-700"
                : "bg-green-600 hover:bg-green-700"
            } text-white`}
          >
            {isPlaying ? "Stop" : "Play"}
          </button>
        </div>

        <div className="flex space-x-2">
          <select
            value={scale}
            onChange={(e) => setScale(e.target.value)}
            className={`p-1 rounded ${
              scale === "chromatic"
                ? "bg-yellow-100 text-black"
                : scale === "major"
                ? "bg-white text-black"
                : "bg-red-500 text-white"
            }`}
          >
            <option value="chromatic">Chromatic</option>
            <option value="major">Major</option>
            <option value="minor">Minor</option>
          </select>
          <div className="flex items-center space-x-1">
            <span className="text-xs">Zoom X:</span>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={zoomX}
              onChange={(e) => setZoomX(parseFloat(e.target.value))}
              className="w-16"
            />
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-xs">Zoom Y:</span>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={zoomY}
              onChange={(e) => setZoomY(parseFloat(e.target.value))}
              className="w-16"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="flex">
          {/* Piano Keys */}
          <div className="flex flex-col" style={{ width: "60px" }}>
            {visibleNotes
              .slice()
              .reverse()
              .map((note) => {
                const black = isBlackKey(note);
                const keyColor =
                  scale === "chromatic"
                    ? black
                      ? "bg-yellow-300"
                      : "bg-yellow-100"
                    : scale === "major"
                    ? black
                      ? "bg-gray-800"
                      : "bg-white"
                    : black
                    ? "bg-red-800"
                    : "bg-red-500";
                return (
                  <div
                    key={note}
                    className={`border-r border-gray-600 flex items-center justify-end pr-2 text-xs ${keyColor} ${
                      black ? "text-white" : "text-black"
                    }`}
                    style={{ height: `${20 * zoomY}px` }}
                  >
                    {note}
                  </div>
                );
              })}
          </div>

          {/* Grid + Notes */}
          <div className="flex-1 relative">
            <div className="relative">
              {/* Playhead */}
              {currentStep >= 0 && (
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 pointer-events-none transition-all duration-100"
                  style={{ left: `${currentStep * 20 * zoomX}px` }}
                />
              )}

              {visibleNotes
                .slice()
                .reverse()
                .map((note, noteIndex) => (
                  <div
                    key={note}
                    className="flex"
                    style={{ height: `${20 * zoomY}px` }}
                  >
                    {Array.from({ length: STEPS }, (_, stepIndex) => (
                      <div
                        key={stepIndex}
                        onClick={() =>
                          handleGridClick(
                            visibleNotes.length - 1 - noteIndex,
                            stepIndex
                          )
                        }
                        onMouseDown={() => playNote(note)}
                        className="border border-gray-700 cursor-pointer hover:bg-gray-600"
                        style={{
                          width: `${20 * zoomX}px`,
                          height: `${20 * zoomY}px`,
                        }}
                      />
                    ))}
                  </div>
                ))}

              {/* Render notes */}
              {currentNotes.map((note, index) => {
                const pitchIndex = visibleNotes.indexOf(note.pitch);
                if (pitchIndex === -1) return null;
                const y = (visibleNotes.length - 1 - pitchIndex) * 20 * zoomY;
                const x = note.start * 20 * zoomX;
                const width = note.duration * 20 * zoomX;
                const noteColor =
                  scale === "chromatic"
                    ? "bg-yellow-300"
                    : scale === "major"
                    ? "bg-gray-300"
                    : "bg-red-700";
                return (
                  <div
                    key={index}
                    className={`absolute ${noteColor} border border-gray-600 cursor-pointer`}
                    style={{
                      left: `${x}px`,
                      top: `${y}px`,
                      width: `${width}px`,
                      height: `${20 * zoomY}px`,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      const newNotes = currentNotes.filter((n) => n !== note);
                      setCurrentNotes(newNotes);
                      if (setNotes) setNotes(newNotes);
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
