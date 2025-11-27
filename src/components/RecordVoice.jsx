import React, { useState, useRef } from "react";
import * as Tone from "tone";

export default function RecordVoice({ onRecorded }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordings, setRecordings] = useState([]);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const handleStartRecording = async () => {
    if (isRecording) return;
    setIsRecording(true);

    await Tone.start();

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);
    mediaRecorderRef.current = mediaRecorder;
    audioChunksRef.current = [];

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) audioChunksRef.current.push(e.data);
    };

    mediaRecorder.onstop = async () => {
      const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      const url = URL.createObjectURL(blob);
      const arrayBuffer = await blob.arrayBuffer();

      try {
        const audioBuffer = await Tone.getContext().rawContext.decodeAudioData(arrayBuffer);
        const newRecording = { id: Date.now(), url, blob, buffer: audioBuffer };
        setRecordings((prev) => [...prev, newRecording]);

        if (onRecorded) onRecorded(audioBuffer, blob, url);
      } catch (error) {
        console.error("Unable to decode audio data:", error);
        alert("❌ Failed to process the recorded audio. Please try again.");
      }
    };

    mediaRecorder.start();
  };

  const handleStopRecording = () => {
    if (!isRecording || !mediaRecorderRef.current) return;
    setIsRecording(false);
    mediaRecorderRef.current.stop();
  };

  return (
    <div className="p-4 bg-gray-800 rounded">
      <h3 className="text-white font-bold mb-2">🎤 Record Your Voice</h3>
      <button
        onClick={isRecording ? handleStopRecording : handleStartRecording}
        className={`px-4 py-2 rounded text-white ${isRecording ? "bg-red-600" : "bg-green-600 hover:bg-green-700"}`}
      >
        {isRecording ? "Stop Recording" : "Start Recording"}
      </button>

      <div className="mt-4 space-y-2">
        {recordings.map((rec) => (
          <div key={rec.id} className="flex items-center justify-between bg-gray-700 p-2 rounded">
            <audio controls src={rec.url} className="w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
