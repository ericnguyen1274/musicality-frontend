// src/components/ChannelEditor.jsx
import React, { useState, useEffect, useRef } from "react";
import PianoRoll from "./PianoRoll";
import DrumMachine from "./DrumMachine";
import Waveform from "./Waveform";
import RecordVoice from "./RecordVoice";
import * as Tone from "tone";
import { detectPitch, autotunePitch, applyAutotune } from "../utils/audioUtils";

export default function ChannelEditor({ channel, onClose, onSave }) {
  const [notes, setNotes] = useState(channel?.data?.notes || null);
  const [patterns, setPatterns] = useState(channel?.data?.patterns || null);
  const [originalAudioBuffer, setOriginalAudioBuffer] = useState(channel?.data?.originalAudioBuffer || null);
  const [audioBuffer, setAudioBuffer] = useState(channel?.data?.audioBuffer || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autotuneEnabled, setAutotuneEnabled] = useState(channel?.data?.autotuneEnabled || false);
  const [autotuneAmount, setAutotuneAmount] = useState(channel?.data?.autotuneAmount || 0);
  const [detectedPitch, setDetectedPitch] = useState(channel?.data?.detectedPitch || null);
  const [duration, setDuration] = useState(channel?.data?.duration || null);
  const playerRef = useRef(null);

  useEffect(() => {
    if (channel?.type === "Voice") {
      playerRef.current = new Tone.Player().toDestination();
    }
    return () => {
      if (playerRef.current) playerRef.current.dispose();
      playerRef.current = null;
    };
  }, [channel]);

  useEffect(() => {
    if (playerRef.current && audioBuffer) {
      playerRef.current.buffer = audioBuffer;
    }
  }, [audioBuffer]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const applyAutotuneEffect = async () => {
      if (autotuneEnabled && originalAudioBuffer) {
        const sampleRate = originalAudioBuffer.sampleRate || Tone.getContext().rawContext.sampleRate;
        const currentPitch = detectedPitch || detectPitch(originalAudioBuffer, sampleRate);
        const tunedPitch = autotunePitch(currentPitch, "chromatic", autotuneAmount);
        const tunedBuffer = await applyAutotune(originalAudioBuffer, tunedPitch);
        setAudioBuffer(tunedBuffer);
        if (playerRef.current) playerRef.current.buffer = tunedBuffer;
      } else if (!autotuneEnabled && originalAudioBuffer) {
        setAudioBuffer(originalAudioBuffer);
        if (playerRef.current) playerRef.current.buffer = originalAudioBuffer;
      }
    };
    applyAutotuneEffect();
  }, [autotuneEnabled, originalAudioBuffer, detectedPitch, autotuneAmount]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleVoiceRecorded = async (buffer, blob, url, name) => {
    setOriginalAudioBuffer(buffer);
    setAudioBuffer(buffer);

    const sampleRate = buffer.sampleRate || Tone.getContext().rawContext.sampleRate;
    const pitch = detectPitch(buffer, sampleRate);
    setDetectedPitch(pitch);
    setDuration(buffer.duration);

    if (playerRef.current) {
      playerRef.current.buffer = buffer;
    }

    const data = {
      originalAudioBuffer: buffer,
      audioBuffer: buffer,
      autotuneEnabled,
      autotuneAmount,
      detectedPitch: pitch,
      duration: buffer.duration,
    };
    onSave && onSave(channel.id, data);
  };

  const handlePlayVoice = async () => {
    if (!audioBuffer || !playerRef.current) return;
    try {
      await Tone.start();
      if (!isPlaying) {
        playerRef.current.start();
        setIsPlaying(true);
        playerRef.current.onstop = () => setIsPlaying(false);
      } else {
        playerRef.current.stop();
        setIsPlaying(false);
      }
    } catch (err) {
      console.error("Play voice error:", err);
    }
  };

  const toggleAutotune = () => {
    if (!originalAudioBuffer) return;
    setAutotuneEnabled(!autotuneEnabled);
  };

  const handleSaveClick = () => {
    const data =
      channel.type === "Pattern"
        ? { notes, patterns }
        : {
            originalAudioBuffer,
            audioBuffer,
            autotuneEnabled,
            autotuneAmount,
            detectedPitch,
            duration,
          };
    onSave && onSave(data);
    onClose && onClose();
  };

  if (!channel) return null;

  return (
    <div className="bg-gray-900 p-6 rounded-lg w-full h-full overflow-auto shadow-inner">
      <div className="flex justify-between mb-4 border-b border-gray-700 pb-2">
        <h2 className="text-lg font-bold text-white">
          {channel.name} - {channel.type}
        </h2>
        <div>
          <button
            onClick={handleSaveClick}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded mr-2"
          >
            Save
          </button>
          <button
            onClick={onClose}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
          >
            Close
          </button>
        </div>
      </div>

      {/* Pattern Editor */}
      {channel.type === "Pattern" && (
        <div className="space-y-4">
          <PianoRoll notes={notes} setNotes={setNotes} />
          <DrumMachine patterns={patterns} setPatterns={setPatterns} />
        </div>
      )}

      {/* Voice Editor */}
      {channel.type === "Voice" && (
        <div className="space-y-4">
          <RecordVoice onRecorded={handleVoiceRecorded} />

          <div className="flex space-x-4">
            {audioBuffer && (
              <>
                <button
                  onClick={handlePlayVoice}
                  className={`px-4 py-2 rounded text-white ${
                    isPlaying
                      ? "bg-gray-600"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {isPlaying ? "Stop" : "Play Voice"}
                </button>
                <button
                  onClick={toggleAutotune}
                  className={`px-4 py-2 rounded text-white ${
                    autotuneEnabled
                      ? "bg-purple-600 hover:bg-purple-700"
                      : "bg-gray-600 hover:bg-gray-700"
                  }`}
                >
                  {autotuneEnabled ? "Disable Autotune" : "Enable Autotune"}
                </button>
              </>
            )}
          </div>

          {detectedPitch && duration && (
            <div className="text-white space-y-2">
              <p>Detected Pitch: {detectedPitch.toFixed(2)} Hz</p>
              <p>Duration: {duration.toFixed(2)} seconds</p>

              {autotuneEnabled && (
                <div>
                  <label className="block text-sm">
                    Autotune Amount: {autotuneAmount.toFixed(2)}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={autotuneAmount}
                    onChange={(e) =>
                      setAutotuneAmount(parseFloat(e.target.value))
                    }
                    className="w-full"
                  />
                </div>
              )}
            </div>
          )}

          {audioBuffer && <Waveform audioBuffer={audioBuffer} />}
        </div>
      )}
    </div>
  );
}
