import { saveAs } from "file-saver";
import lamejs from "lamejs";

const { MPEGMode } = lamejs;

/**
 * Convert AudioBuffer to WAV Blob
 * @param {AudioBuffer} audioBuffer
 * @returns {Blob} WAV blob
 */
export function audioBufferToWAV(audioBuffer) {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const length = audioBuffer.length * numChannels * 2 + 44;
  const buffer = new ArrayBuffer(length);
  const view = new DataView(buffer);

  let offset = 0;

  function setUint16(data) {
    view.setUint16(offset, data, true);
    offset += 2;
  }

  function setUint32(data) {
    view.setUint32(offset, data, true);
    offset += 4;
  }

  // RIFF header
  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8); // file length - 8
  setUint32(0x45564157); // "WAVE"

  // fmt chunk
  setUint32(0x20746d66); // "fmt "
  setUint32(16);         // PCM chunk size
  setUint16(1);          // PCM format
  setUint16(numChannels);
  setUint32(sampleRate);
  setUint32(sampleRate * numChannels * 2);
  setUint16(numChannels * 2);
  setUint16(16);

  // data chunk
  setUint32(0x61746164); // "data"
  setUint32(audioBuffer.length * numChannels * 2);

  // PCM samples
  for (let i = 0; i < audioBuffer.length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, audioBuffer.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: "audio/wav" });
}

/**
 * Export WAV safely
 * @param {AudioBuffer} audioBuffer
 * @param {string} filenameBase
 */
export async function exportAsWAV(audioBuffer, filenameBase = "track") {
  try {
    if (!audioBuffer || audioBuffer.length === 0) {
      console.error("AudioBuffer is empty, cannot export WAV");
      return false;
    }
    const wavBlob = audioBufferToWAV(audioBuffer);
    console.log(`📁 Downloading WAV file: ${filenameBase}.wav (${(wavBlob.size / 1024 / 1024).toFixed(2)} MB)`);
    saveAs(wavBlob, `${filenameBase}.wav`);
    console.log("✅ WAV download initiated");
    return true;
  } catch (err) {
    console.error("Failed to export WAV:", err);
    return false;
  }
}

/**
 * Convert Float32Array to Int16Array for lamejs
 * @param {Float32Array} float32Array
 * @returns {Int16Array}
 */
function Float32ArrayToInt16(float32Array) {
  const buffer = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    let s = Math.max(-1, Math.min(1, float32Array[i]));
    buffer[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return buffer;
}

/**
 * Export MP3 from AudioBuffer safely using lamejs
 * @param {AudioBuffer} audioBuffer
 * @param {string} filenameBase
 * @returns {Blob|null} MP3 blob or null on failure
 */
export async function exportAsMP3(audioBuffer, filenameBase = "track") {
  try {
    if (!audioBuffer || audioBuffer.length === 0) {
      console.error("AudioBuffer is empty, cannot convert to MP3");
      return null;
    }

    const channels = audioBuffer.numberOfChannels;
    const sampleRate = audioBuffer.sampleRate;
    const length = audioBuffer.length;

    const left = audioBuffer.getChannelData(0);
    const right = channels > 1 ? audioBuffer.getChannelData(1) : left;

    // Use appropriate mode based on channels
    const mode = channels === 1 ? MPEGMode.MONO : MPEGMode.STEREO;
    const mp3Encoder = new lamejs.Mp3Encoder(channels, sampleRate, 128, mode); // 128 kbps
    const blockSize = 1152;
    const mp3Data = [];

    for (let i = 0; i < length; i += blockSize) {
      const leftChunk = Float32ArrayToInt16(left.subarray(i, i + blockSize));
      const rightChunk = channels > 1 ? Float32ArrayToInt16(right.subarray(i, i + blockSize)) : leftChunk;
      const mp3buf = mp3Encoder.encodeBuffer(leftChunk, rightChunk);
      if (mp3buf.length > 0) mp3Data.push(mp3buf);
    }

    const flushBuf = mp3Encoder.flush();
    if (flushBuf.length > 0) mp3Data.push(flushBuf);

    const mp3Blob = new Blob(mp3Data, { type: "audio/mp3" });
    console.log(`📁 Downloading MP3 file: ${filenameBase}.mp3 (${(mp3Blob.size / 1024 / 1024).toFixed(2)} MB)`);
    saveAs(mp3Blob, `${filenameBase}.mp3`);
    console.log("✅ MP3 download initiated");
    return mp3Blob;
  } catch (err) {
    console.error("Failed to export MP3:", err);
    return null;
  }
}
