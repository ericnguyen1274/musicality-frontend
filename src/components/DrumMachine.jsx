import React, { useState, useEffect, useRef } from "react";
import * as Tone from "tone";
import "./DrumMachine.css";

const DRUMS = ["Kick", "Snare", "HiHat", "Clap", "Tom", "Ride", "Bass"];
const STEPS = 16;

export default function DrumMachine() {
  const [instruments, setInstruments] = useState({});
  const [pattern, setPattern] = useState(
    Array(DRUMS.length)
      .fill()
      .map(() => Array(STEPS).fill(false))
  );
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(120);   // Added BPM state with default 120
  const repeatRef = useRef(null);

  // 🎛 Initialize instruments
  useEffect(() => {
    const kick = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 10,
      oscillator: { type: "sine" },
      envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 1.4 },
      volume: -6,
    }).toDestination();

    const snare = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 },
      volume: -3,
    }).toDestination();

    const hihat = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.05 },
      volume: -9,
    }).toDestination();

    const clap = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.1 },
      volume: -6,
    }).toDestination();

    const tom = new Tone.MembraneSynth({
      pitchDecay: 0.008,
      octaves: 2,
      oscillator: { type: "sine" },
      envelope: { attack: 0.001, decay: 0.3, sustain: 0.01, release: 0.4 },
      volume: -6,
    }).toDestination();

    const ride = new Tone.MetalSynth({
      frequency: 200,
      envelope: { attack: 0.001, decay: 0.1, release: 0.01 },
      harmonicity: 5.1,
      modulationIndex: 32,
      resonance: 4000,
      octaves: 1.5,
      volume: -12,
    }).toDestination();

    const bass = new Tone.MonoSynth({
      oscillator: { type: "square" },
      filter: { Q: 2, type: "lowpass", rolloff: -24 },
      envelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 1 },
      filterEnvelope: {
        attack: 0.001,
        decay: 0.1,
        sustain: 0.6,
        release: 1.2,
        baseFrequency: 200,
        octaves: 2.6,
      },
      volume: -8,
    }).toDestination();

    setInstruments({ kick, snare, hihat, clap, tom, ride, bass });

    return () => {
      Tone.Transport.cancel();
      Object.values({ kick, snare, hihat, clap, tom, ride, bass }).forEach((inst) =>
        inst.dispose()
      );
    };
  }, []);

  // 🎚 Toggle pad
  const toggleStep = (row, col) => {
    setPattern((prev) =>
      prev.map((r, ri) =>
        ri === row ? r.map((c, ci) => (ci === col ? !c : c)) : r
      )
    );
  };

  // 🎵 Start/Stop Playback
  const handlePlayPause = async () => {
    await Tone.start();

    if (!Object.keys(instruments).length) {
      alert("Drum instruments are still loading...");
      return;
    }

    // Stop if already playing
    if (isPlaying) {
      Tone.Transport.stop();
      Tone.Transport.cancel(); // fully clear events
      setIsPlaying(false);
      setStep(0);
      return;
    }

    // Ensure clean scheduler start
    Tone.Transport.cancel(0);
    Tone.Transport.position = 0;

    // Update Tone.Transport bpm
    Tone.Transport.bpm.value = bpm;

    let stepIndex = 0;
    repeatRef.current = Tone.Transport.scheduleRepeat((time) => {
      const now = time || Tone.now();

      for (let i = 0; i < DRUMS.length; i++) {
        if (pattern[i][stepIndex]) {
          const name = DRUMS[i].toLowerCase();
          const inst = instruments[name];
          if (!inst) continue;

          try {
            if (["kick", "tom"].includes(name)) {
              inst.triggerAttackRelease("C2", "8n", now);
            } else if (name === "bass") {
              inst.triggerAttackRelease("C1", "8n", now);
            } else {
              inst.triggerAttackRelease("8n", now);
            }
          } catch (err) {
            console.warn(`Skipped ${name} at step ${stepIndex}`, err);
          }
        }
      }

      setStep(stepIndex);
      stepIndex = (stepIndex + 1) % STEPS;
    }, "16n");

    Tone.Transport.start("+0.05");
    setIsPlaying(true);
  };

  return (
    <div className="drum-machine-container">
      <h2 className="drum-title">🥁 Drum Machine</h2>

      <label htmlFor="bpm" className="bpm-label">BPM: </label>
      <input
        type="number"
        id="bpm"
        min="20"
        max="300"
        value={bpm}
        onChange={(e) => setBpm(Number(e.target.value))}
        className="bpm-input"
      />

      <div className="drum-grid">
        {DRUMS.map((drum, rowIdx) => (
          <div key={drum} className="drum-row">
            <span className={`drum-label ${drum.toLowerCase()}`}>{drum}</span>
            {pattern[rowIdx].map((isActive, colIdx) => (
              <button
                key={colIdx}
                className={`drum-pad ${isActive ? "active" : ""} ${
                  step === colIdx ? "current-step" : ""
                }`}
                onClick={() => toggleStep(rowIdx, colIdx)}
              />
            ))}
          </div>
        ))}
      </div>

      <button
        onClick={handlePlayPause}
        className={`play-btn ${isPlaying ? "stop" : "play"}`}
      >
        {isPlaying ? "Stop" : "Play"}
      </button>
    </div>
  );
}
