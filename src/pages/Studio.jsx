import {useState} from "react";
import PianoRoll from "../components/PianoRoll";
import DrumMachine from "../components/DrumMachine";
import TransportControls from "../components/TransportControls";
import Mixer from "../components/Mixer";

 
export default function Studio() {
  return (
    <div className="studio flex flex-col h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white relative overflow-hidden">
      {/* Musical Notes Background */}
      <div className="musical-note" style={{ top: '5%', left: '5%' }}>♪</div>
      <div className="musical-note" style={{ top: '15%', right: '10%' }}>♫</div>
      <div className="musical-note" style={{ bottom: '20%', left: '15%' }}>♪</div>
      <div className="musical-note" style={{ bottom: '5%', right: '5%' }}>♫</div>
      {/* Transport Controls */}
      <TransportControls />

      {/* Main workspace */}
      <div className="flex flex-1">
        {/* Piano Roll */}
        <div className="flex-1 border-r border-gray-700">
          <PianoRoll />
        </div>

        {/* Drum Machine */}
        <div className="w-1/3 border-l border-gray-700">
          <DrumMachine />
        </div>
      </div> 
      
      {/* Mixer */}
      <Mixer />
    </div>
  );
}