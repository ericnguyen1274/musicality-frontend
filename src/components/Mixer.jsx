import React, { useState } from "react";

const CHANNELS = ['Piano', 'Drums', 'Bass', 'Synth'];

export default function Mixer({ mixerState, setMixerState, recorderRef }) {
  const [localMixer, setLocalMixer] = useState(mixerState || CHANNELS.map(() => ({
    volume: 100,
    muted: false,
    eq: { low: 0, mid: 0, high: 0 }
  })));

  const updateChannel = (index, updates) => {
    const newMixer = [...localMixer];
    newMixer[index] = { ...newMixer[index], ...updates };
    setLocalMixer(newMixer);
    if (setMixerState) setMixerState(newMixer);
  };

  return (
    <div className="p-4 border-t border-gray-700 h-64 flex flex-col font-keania-one">
      <h2 className="text-lg font-bold mb-4">Mixer</h2>
      <div className="flex-1 overflow-y-auto space-y-4">
        {CHANNELS.map((channel, index) => (
          <div key={index} className="border border-gray-600 rounded p-2 bg-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{channel}</span>
              <button
                onClick={() => updateChannel(index, { muted: !localMixer[index].muted })}
                className={`w-4 h-4 rounded ${localMixer[index].muted ? 'bg-red-500' : 'bg-green-500'}`}
              ></button>
            </div>
            <div className="space-y-2">
              <div>
                <label className="text-xs block mb-1">Volume</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={localMixer[index].volume}
                  onChange={(e) => updateChannel(index, { volume: parseInt(e.target.value) })}
                  className="w-full"
                />
                <span className="text-xs">{localMixer[index].volume}%</span>
              </div>
              <div className="flex space-x-2">
                <div className="flex-1">
                  <label className="text-xs block mb-1">Low</label>
                  <input
                    type="range"
                    min="-12"
                    max="12"
                    value={localMixer[index].eq.low}
                    onChange={(e) => updateChannel(index, { eq: { ...localMixer[index].eq, low: parseInt(e.target.value) } })}
                    className="w-full"
                  />
                  <span className="text-xs">{localMixer[index].eq.low}dB</span>
                </div>
                <div className="flex-1">
                  <label className="text-xs block mb-1">Mid</label>
                  <input
                    type="range"
                    min="-12"
                    max="12"
                    value={localMixer[index].eq.mid}
                    onChange={(e) => updateChannel(index, { eq: { ...localMixer[index].eq, mid: parseInt(e.target.value) } })}
                    className="w-full"
                  />
                  <span className="text-xs">{localMixer[index].eq.mid}dB</span>
                </div>
                <div className="flex-1">
                  <label className="text-xs block mb-1">High</label>
                  <input
                    type="range"
                    min="-12"
                    max="12"
                    value={localMixer[index].eq.high}
                    onChange={(e) => updateChannel(index, { eq: { ...localMixer[index].eq, high: parseInt(e.target.value) } })}
                    className="w-full"
                  />
                  <span className="text-xs">{localMixer[index].eq.high}dB</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
