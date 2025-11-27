// Utility functions for audio processing
import * as Tone from "tone";

// Simple pitch detection using autocorrelation
export function detectPitch(audioBuffer, sampleRate) {
  const channelData = audioBuffer.getChannelData(0);
  const bufferSize = 2048;
  let pitches = [];

  for (let i = 0; i < channelData.length - bufferSize; i += bufferSize) {
    const segment = channelData.slice(i, i + bufferSize);
    const pitch = getPitchFromSegment(segment, sampleRate);
    if (pitch > 0) pitches.push(pitch);
  }

  // Return average pitch or most common
  const avgPitch = pitches.reduce((a, b) => a + b, 0) / pitches.length;
  return avgPitch || 440; // Default to A4
}

function getPitchFromSegment(segment, sampleRate) {
  // Autocorrelation method
  let bestOffset = -1;
  let bestCorrelation = 0;
  const correlations = new Array(segment.length);

  for (let offset = 0; offset < segment.length; offset++) {
    let correlation = 0;
    for (let i = 0; i < segment.length - offset; i++) {
      correlation += segment[i] * segment[i + offset];
    }
    correlations[offset] = correlation;
  }

  // Find peak
  for (let i = 1; i < correlations.length; i++) {
    if (correlations[i] > correlations[i - 1] && correlations[i] > bestCorrelation) {
      bestCorrelation = correlations[i];
      bestOffset = i;
    }
  }

  if (bestOffset === -1) return 0;

  // Convert to frequency
  return sampleRate / bestOffset;
}

// Autotune function: snap pitch to nearest note in scale with adjustable amount
export function autotunePitch(pitch, scale = 'chromatic', amount = 1) {
  const notes = scale === 'chromatic' ? getChromaticScale() : getMajorScale();
  let closestNote = notes[0];
  let minDiff = Math.abs(pitch - closestNote);

  for (const note of notes) {
    const diff = Math.abs(pitch - note);
    if (diff < minDiff) {
      minDiff = diff;
      closestNote = note;
    }
  }

  // Blend between original pitch and tuned pitch based on amount (0-1)
  return pitch + (closestNote - pitch) * amount;
}

function getChromaticScale() {
  // Frequencies for chromatic scale starting from C4
  const base = 261.63; // C4
  const scale = [];
  for (let i = 0; i < 12; i++) {
    scale.push(base * Math.pow(2, i / 12));
  }
  return scale;
}

function getMajorScale() {
  // C major scale
  const base = 261.63; // C4
  const intervals = [0, 2, 4, 5, 7, 9, 11]; // Semitones
  return intervals.map(interval => base * Math.pow(2, interval / 12));
}

// Apply autotune to audio buffer using offline rendering
export async function applyAutotune(audioBuffer, targetPitch) {
  const currentPitch = detectPitch(audioBuffer, Tone.context.sampleRate);
  const semitones = 12 * Math.log2(targetPitch / currentPitch);

  // Use Tone.Offline to render the pitch-shifted buffer
  const pitchShiftedBuffer = await Tone.Offline(() => {
    const player = new Tone.Player(audioBuffer);
    const pitchShift = new Tone.PitchShift(semitones);
    player.connect(pitchShift);
    pitchShift.toDestination();
    player.start();
  }, audioBuffer.duration);

  return pitchShiftedBuffer;
}

// Convert AudioBuffer to WAV Blob
export function bufferToWave(abuffer) {
  const length = abuffer.length;
  const sampleRate = abuffer.sampleRate;
  const numChannels = abuffer.numberOfChannels;

  const arrayBuffer = new ArrayBuffer(44 + length * numChannels * 2);
  const view = new DataView(arrayBuffer);

  // WAV header
  const writeString = (offset, string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + length * numChannels * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, length * numChannels * 2, true);

  // Convert float samples to 16-bit PCM
  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let channel = 0; channel < numChannels; channel++) {
      const sample = Math.max(-1, Math.min(1, abuffer.getChannelData(channel)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}
