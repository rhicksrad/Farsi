const RATE = 24000;
const FADE = Math.round(0.004 * RATE);
const GAP = new ArrayBuffer(Math.round(0.24 * RATE) * 2);
const MAX_DATA = 0xffffffff - 36;

// Encode each turn separately so that only one decoded AudioBuffer has to
// stay in memory. The WAV container below uses explicit little-endian PCM.
export function encodeTurn(channels) {
  const length = channels?.[0]?.length;
  if (
    !Array.isArray(channels) ||
    !length ||
    channels.some((c) => !(c instanceof Float32Array) || c.length !== length)
  ) {
    throw new TypeError("Expected matching, nonempty audio channels.");
  }

  const mono = channels.length === 1 ? channels[0] : new Float32Array(length);
  let peak = 0;
  for (let i = 0; i < length; i++) {
    if (channels.length > 1) {
      let sum = 0;
      for (const channel of channels) sum += channel[i];
      mono[i] = sum / channels.length;
    }
    if (!Number.isFinite(mono[i]))
      throw new RangeError("Invalid audio sample.");
    peak = Math.max(peak, Math.abs(mono[i]));
  }

  // Limit the lift on very quiet recordings to avoid amplifying room noise.
  const gain = peak === 0 ? 1 : Math.min(3, 0.88 / peak);
  const fade = Math.min(FADE, Math.floor((length - 1) / 2));
  const pcm = new DataView(new ArrayBuffer(length * 2));
  for (let i = 0; i < length; i++) {
    const edge = fade ? Math.min(i, length - 1 - i, fade) / fade : 1;
    pcm.setInt16(2 * i, Math.round(mono[i] * gain * edge * 32767), true);
  }
  return pcm.buffer;
}

export function assembleWave(turns) {
  if (!Array.isArray(turns) || !turns.length)
    throw new TypeError("A tape needs at least one turn.");
  const header = new DataView(new ArrayBuffer(44));
  const parts = [header.buffer];
  let bytes = (turns.length - 1) * GAP.byteLength;
  for (const pcm of turns) {
    if (!(pcm instanceof ArrayBuffer) || !pcm.byteLength || pcm.byteLength % 2)
      throw new TypeError("Expected a nonempty PCM16 turn.");
    bytes += pcm.byteLength;
    if (bytes > MAX_DATA)
      throw new RangeError("This tape is too long for WAV.");
    if (parts.length > 1) parts.push(GAP);
    parts.push(pcm);
  }
  function tag(offset, text) {
    for (let i = 0; i < text.length; i++)
      header.setUint8(offset + i, text.charCodeAt(i));
  }
  tag(0, "RIFF");
  header.setUint32(4, 36 + bytes, true);
  tag(8, "WAVEfmt ");
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true); // linear PCM
  header.setUint16(22, 1, true); // mono
  header.setUint32(24, RATE, true);
  header.setUint32(28, RATE * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  tag(36, "data");
  header.setUint32(40, bytes, true);
  return new Blob(parts, { type: "audio/wav" });
}

export async function mixTape(parts) {
  if (!Array.isArray(parts) || !parts.length)
    throw new TypeError("Choose at least one audio clip.");
  const clips = [...parts];
  if (clips.some((clip) => !(clip instanceof Blob) || !clip.size))
    throw new TypeError("One of the audio clips is empty or missing.");
  const Offline =
    globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!Offline) throw new Error("Audio export is unavailable in this browser.");

  // decodeAudioData resamples each clip to the context rate. Nothing is played.
  const context = new Offline(1, 1, RATE);
  const turns = [];
  for (const [index, clip] of clips.entries()) {
    try {
      const buffer = await context.decodeAudioData(await clip.arrayBuffer());
      if (buffer.sampleRate !== RATE)
        throw new Error("Unexpected sample rate.");
      const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) =>
        buffer.getChannelData(i),
      );
      turns.push(encodeTurn(channels));
    } catch (cause) {
      throw new Error(
        `Couldn’t read audio clip ${index + 1}. Try another recording or browser.`,
        { cause },
      );
    }
  }
  return assembleWave(turns);
}
