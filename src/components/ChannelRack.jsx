// src/components/ChannelRack.jsx
import React, { useState } from "react";
import * as Tone from "tone";
import ChannelEditor from "./ChannelEditor";

const CHANNEL_TYPES = ["Pattern", "Voice", "Uploaded Audio", "Music Link"];

export default function ChannelRack({ rack, onChannelUpdate, onDeleteRack, allRacks }) {
  const [editingChannel, setEditingChannel] = useState(null);

  // Add a new rack
  const addRack = () => {
    const newRack = {
      id: allRacks.length + 1,
      name: `Rack ${allRacks.length + 1}`,
      channels: [],
    };
    onChannelUpdate(newRack); // This will be handled by parent
  };

  // Delete a rack
  const deleteRack = (id) => {
    onDeleteRack(); // Use the prop passed from parent
  };

  // Rename a rack
  const renameRack = (id, newName) => {
    const updatedRack = { ...rack, name: newName };
    onChannelUpdate(updatedRack);
  };

// Add a channel (Pattern, Voice, Uploaded Audio, Music Link)
const addChannel = async (rackId, type) => {
  // Find current rack
  const currentRack = allRacks.find((r) => r.id === rackId);

  // Count how many channels of this type already exist
  const existingCount = currentRack.channels.filter((ch) => ch.type === type).length;
  const nextNumber = existingCount + 1;

  // Create the new channel with orderly name
  let newChannel = {
    id: Date.now(),
    name: `${type} ${nextNumber}`,
    type,
    data: {},
  };

  if (type === "Uploaded Audio") {
    // Prompt file picker
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "audio/*";
    input.onchange = async (event) => {
      const file = event.target.files[0];
      if (!file) return;
      try {
        const arrayBuffer = await file.arrayBuffer();
        const audioBuffer = await Tone.getContext().rawContext.decodeAudioData(arrayBuffer);
        newChannel = {
          ...newChannel,
          name: `${type} ${nextNumber}`, // keep same numbering
          data: { audioBuffer },
        };
        const updatedRack = {
          ...currentRack,
          channels: [...currentRack.channels, newChannel]
        };
        onChannelUpdate(updatedRack);
        setEditingChannel({ ...newChannel, rackId });
      } catch (err) {
        console.error("Error decoding audio:", err);
      }
    };
    input.click();
    return;
  }

  // For Pattern, Voice, Music Link
  const updatedRack = {
    ...currentRack,
    channels: [...currentRack.channels, newChannel]
  };
  onChannelUpdate(updatedRack);
  setEditingChannel({ ...newChannel, rackId });
};

  // Save edited data
  const handleSaveChannel = (data) => {
    const updatedRack = {
      ...rack,
      channels: rack.channels.map((c) =>
        c.id === editingChannel.id ? { ...c, data } : c
      ),
    };
    onChannelUpdate(updatedRack);
  };

  // Delete channel
  const deleteChannel = (rackId, channelId) => {
    const updatedRack = {
      ...rack,
      channels: rack.channels.filter((c) => c.id !== channelId)
    };
    onChannelUpdate(updatedRack);
    if (editingChannel?.id === channelId) setEditingChannel(null);
  };

  // Save YouTube or Spotify link
  const handleSaveMusicLink = (url) => {
    if (!url) return alert("Please enter a link.");
    const isYouTube = url.includes("youtube.com") || url.includes("youtu.be");
    const isSpotify = url.includes("spotify.com");

    if (!isYouTube && !isSpotify) {
      alert("Please enter a valid YouTube or Spotify link.");
      return;
    }

    const updated = {
      ...editingChannel,
      data: { url },
      name: isYouTube ? "YouTube Track" : "Spotify Track",
    };

    handleSaveChannel(editingChannel.rackId, editingChannel.id, updated.data);
    setEditingChannel(updated);
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white font-bungee-spice">
      {/* LEFT SIDE: RACKS */}
      <div className="w-72 border-r border-gray-700 p-3 overflow-y-auto">
        <h2 className="text-lg font-bold mb-3">Channel Racks</h2>

        <div key={rack.id} className="mb-4 bg-gray-800 p-3 rounded-lg shadow">
          <div className="flex justify-between items-center mb-2">
            <input
              type="text"
              value={rack.name}
              onChange={(e) => renameRack(rack.id, e.target.value)}
              className="bg-gray-700 text-sm px-2 py-1 rounded w-40 focus:outline-none focus:ring-1 focus:ring-blue-400"
            />
            {allRacks.length > 1 && (
              <button
                onClick={() => deleteRack(rack.id)}
                className="text-xs px-2 py-1 rounded bg-red-600 hover:bg-red-700"
              >
                X
              </button>
            )}
          </div>

            {/* ADD CHANNEL BUTTONS */}
            {CHANNEL_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => addChannel(rack.id, type)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-xs px-2 py-1 rounded mb-1"
              >
                + Add {type}
              </button>
            ))}

            {/* LIST CHANNELS */}
            <div className="mt-2 space-y-1">
              {rack.channels.map((ch) => (
                <div
                  key={ch.id}
                  onClick={() => setEditingChannel({ ...ch, rackId: rack.id })}
                  className={`p-2 rounded cursor-pointer ${
                    editingChannel?.id === ch.id
                      ? "bg-blue-600"
                      : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs truncate">{ch.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteChannel(rack.id, ch.id);
                      }}
                      className="text-xs px-1 rounded bg-red-600 hover:bg-red-700"
                    >
                      X
                    </button>
                  </div>
                  <div className="text-xs text-gray-400">{ch.type}</div>
                </div>
              ))}
            </div>
          </div>

        {/* ADD NEW RACK */}
        <button
          onClick={addRack}
          className="w-full bg-purple-600 hover:bg-purple-700 text-sm px-4 py-2 rounded mt-4"
        >
          + Add New Rack
        </button>
      </div>

      {/* RIGHT SIDE: EDITOR AREA */}
      <div className="flex-1 bg-gray-800 overflow-auto p-6">
        {!editingChannel ? (
          <div className="text-gray-500 text-sm text-center mt-20">
            Select or create a channel to start editing.
          </div>
        ) : editingChannel.type === "Music Link" ? (
          <div className="text-center space-y-4 p-6">
            <h3 className="text-lg font-semibold">Add a Music Link</h3>
            <p className="text-sm text-gray-400">
              Paste a YouTube or Spotify link below:
            </p>
            <input
              type="text"
              placeholder="https://youtube.com/... or https://open.spotify.com/..."
              value={editingChannel.data.url || ""}
              onChange={(e) =>
                setEditingChannel({
                  ...editingChannel,
                  data: { url: e.target.value },
                })
              }
              className="w-96 bg-gray-700 px-3 py-2 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
            />
            <div className="space-x-2">
              <button
                onClick={() => handleSaveMusicLink(editingChannel.data.url)}
                className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-sm"
              >
                Save Link
              </button>
              <button
                onClick={() => setEditingChannel(null)}
                className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded text-sm"
              >
                Cancel
              </button>
            </div>
            {editingChannel.data.url && (
              <iframe
                src={editingChannel.data.url.replace("watch?v=", "embed/")}
                width="560"
                height="315"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                allowFullScreen
                className="mx-auto rounded-lg mt-4"
                title="Music Link Embed"
              ></iframe>
            )}
          </div>
        ) : (
          <ChannelEditor
            channel={editingChannel}
            onClose={() => setEditingChannel(null)}
            onSave={handleSaveChannel}
          />
        )}
      </div>
    </div>
  );
}
