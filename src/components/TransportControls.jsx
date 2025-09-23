import React from "react";

export default function TransportControls() {
  return (
    <div className="flex items-center gap-4 p-4 border-b border-gray-700">
      <button className="px-4 py-2 bg-green-600 rounded">Play</button>
      <button className="px-4 py-2 bg-red-600 rounded">Stop</button>
      <button className="px-4 py-2 bg-blue-600 rounded">Record</button>
    </div>
  );
}
