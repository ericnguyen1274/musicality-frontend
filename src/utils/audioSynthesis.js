import * as Tone from "tone";

/**
 * Helper: sleep
 */
function sleep(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

/**
 * Synthesize full project audio
 */
export async function synthesizeProjectAudio(channelRacks, mixerState, defaultDuration = 8) {
  try {
    await Tone.start();

    const duration = getProjectDuration(channelRacks) || defaultDuration;
    console.log(`🎧 Estimated duration: ${duration}s`);

    // If no channels, create a simple test tone
    if (!channelRacks || channelRacks.length === 0 || channelRacks.every(r => r.channels.length === 0)) {
      console.log("⚠️ No channels found, creating test tone...");
      return await createTestTone(duration);
    }

    // Recorder setup
    const recorder = new Tone.Recorder();
    Tone.Destination.connect(recorder);

    // Reset Tone Transport
    Tone.Transport.stop();
    Tone.Transport.cancel(); // Clear all scheduled events
    Tone.Transport.seconds = 0;

    // Track all sources for cleanup
    const activeSources = [];

    // Generate playable sounds
    const stepDuration = Tone.Time("16n").toSeconds(); // Duration of one step in seconds

    // Collect all pattern notes from all channels
    const allPatternNotes = [];
    const channelVolumes = [];

    for (let rackIndex = 0; rackIndex < channelRacks.length; rackIndex++) {
      const rack = channelRacks[rackIndex];
      const rackMixer = mixerState?.[rackIndex] || null;

      for (let chIndex = 0; chIndex < rack.channels.length; chIndex++) {
        const ch = rack.channels[chIndex];
        const mixCh = rackMixer ? rackMixer[chIndex] : null;

        const volume = mixCh?.volume ?? 100;
        const muted = mixCh?.muted ?? false;

        // Pattern channel
        if (ch.type === "Pattern" && !muted) {
          const notes = ch?.data?.notes || [];
          if (notes && notes.length > 0) {
            notes.forEach((n) => {
              allPatternNotes.push({
                ...n,
                volume: volume / 100,
              });
            });
          }
        }

        // Voice channel (uploaded audio)
        if (ch.type === "Voice" && ch.data?.audioUrl && !muted) {
          try {
            const gain = new Tone.Gain(volume / 100).toDestination();
            activeSources.push(gain);

            const player = new Tone.Player({
              url: ch.data.audioUrl,
              autostart: false,
            }).connect(gain);

            // Don't wait for loading - schedule immediately and let it load asynchronously
            player.onload = () => {
              console.log(`🎤 Loaded voice: ${ch.name}`);
            };
            player.onerror = (err) => {
              console.warn("⚠️ Could not load voice file:", err);
            };

            Tone.Transport.schedule((time) => {
              player.start(time);
            }, 0);
            activeSources.push(player);
          } catch (err) {
            console.warn("⚠️ Could not load voice file:", err);
          }
        }
      }
    }

    // Sort all pattern notes by start time
    allPatternNotes.sort((a, b) => (a.start || 0) - (b.start || 0));

    // Create one poly synth for all pattern notes
    if (allPatternNotes.length > 0) {
      const masterGain = new Tone.Gain(1).toDestination();
      activeSources.push(masterGain);

      const synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "square" },
        envelope: { attack: 0.02, decay: 0.1, sustain: 0.4, release: 0.8 },
      }).connect(masterGain);

      allPatternNotes.forEach((n) => {
        const scheduleTime = n.start * stepDuration;
        const noteDurationSeconds = n.duration * stepDuration;
        Tone.Transport.schedule((time) => {
          synth.triggerAttackRelease(n.pitch || "C4", noteDurationSeconds, time, n.volume);
        }, scheduleTime);
      });

      activeSources.push(synth);
    }

    // Start recording
    await recorder.start();
    Tone.Transport.start();
    console.log("🎙️ Recording started...");

    await sleep(duration * 1000 + 100); // Add small buffer

    const recordingBlob = await recorder.stop();
    Tone.Transport.stop();
    console.log("✅ Recording stopped!");

    if (!recordingBlob || recordingBlob.size === 0) {
      throw new Error("⚠️ Recording empty or invalid.");
    }

    // Convert to AudioBuffer
    const arrayBuffer = await recordingBlob.arrayBuffer();
    const audioCtx = Tone.getContext().rawContext;
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

    // Cleanup
    Tone.Destination.disconnect(recorder);
    activeSources.forEach((src) => src.dispose());
    recorder.dispose();

    return audioBuffer;
  } catch (err) {
    console.error("❌ synthesizeProjectAudio failed:", err);
    throw err;
  }
}

/**
 * Create a simple test tone when no channels exist
 */
async function createTestTone(duration = 2) {
  try {
    console.log("🎵 Creating test tone...");
    const sampleRate = 44100;
    const numSamples = sampleRate * duration;
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    const audioBuffer = audioCtx.createBuffer(2, numSamples, sampleRate);

    for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
      const channelData = audioBuffer.getChannelData(channel);
      for (let i = 0; i < numSamples; i++) {
        // Generate a simple sine wave at 440Hz (A4 note)
        const t = i / sampleRate;
        channelData[i] = Math.sin(2 * Math.PI * 440 * t) * 0.1; // Low volume
      }
    }

    return audioBuffer;
  } catch (err) {
    console.error("❌ Failed to create test tone:", err);
    throw err;
  }
}





/**
 * Estimate total duration
 */
function getProjectDuration(channelRacks) {
  const stepDuration = Tone.Time("16n").toSeconds(); // Duration of one step in seconds
  let maxTime = 0;
  for (const rack of channelRacks) {
    for (const ch of rack.channels) {
      const notes = ch?.data?.notes || [];
      if (notes.length > 0) {
        const last = notes[notes.length - 1];
        const noteStart = last.start * stepDuration;
        const noteDuration = last.duration * stepDuration;
        const end = noteStart + noteDuration;
        if (end > maxTime) maxTime = end;
      }
    }
  }
  return Math.max(2, Math.ceil(maxTime));
}


