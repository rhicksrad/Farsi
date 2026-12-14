import { assembleWave } from "./mix.js";
// Only textbook clips are cached. A personal recording always wins, and
// stays out of both the network prefetch and this in-memory cache.
const prepared = new Map();
const inFlight = new Set();
const packs = new Set();
const packed = new Map();

export function preparePack(name) {
  if (packs.has(name)) return;
  packs.add(name);
  fetch("./book/packs/" + name + ".json", { redirect: "error" })
    .then((r) => {
      if (!r.ok) throw Error();
      return r.json();
    })
    .then((data) => {
      for (const [id, bytes] of Object.entries(data)) {
        packed.set(
          "./book/audio/" + id + ".mp3",
          "data:audio/mpeg;base64," + bytes,
        );
      }
    })
    .catch(() => packs.delete(name)); // The individual MP3 is still playable.
}

// Keep native playback (especially iOS tap permission and pitch control).
// The guide already has a lead-in. Older dialogue may start on sample zero.
let decoder;
export function protectOnset(pcm) {
  const target = Math.round(24000 * 0.145);
  let quiet = 0;
  while (quiet < target && quiet < pcm.length && Math.abs(pcm[quiet]) < 0.002)
    quiet++;
  if (quiet === target) return null;
  const pad = target - quiet;
  const turn = new DataView(new ArrayBuffer(2 * (pad + pcm.length)));
  for (let i = 0; i < pcm.length; i++) {
    turn.setInt16(
      2 * (pad + i),
      Math.max(-32768, Math.min(32767, Math.round(pcm[i] * 32768))),
      true,
    );
  }
  return assembleWave([turn.buffer]);
}
async function cushion(blob) {
  if (!globalThis.OfflineAudioContext) return blob;
  try {
    decoder ??= new OfflineAudioContext(1, 1, 24000);
    const clip = await decoder.decodeAudioData(await blob.arrayBuffer());
    if (clip.numberOfChannels !== 1 || clip.sampleRate !== 24000) return blob;
    return protectOnset(clip.getChannelData(0)) ?? blob;
  } catch {
    return blob;
  }
}

export function prepareClip(path) {
  if (
    !path.startsWith("./book/") ||
    packed.has(path) ||
    prepared.has(path) ||
    inFlight.has(path)
  )
    return;
  inFlight.add(path);
  fetch(path, { redirect: "error", signal: AbortSignal.timeout(8000) })
    .then((r) => {
      if (!r.ok) throw Error();
      return r.blob();
    })
    .then(cushion)
    .then((blob) => {
      if (!blob.size || !blob.type.startsWith("audio/")) return;
      if (prepared.size >= 24) prepared.delete(prepared.keys().next().value);
      prepared.set(path, blob);
    })
    .catch(() => {})
    .finally(() => inFlight.delete(path));
}

export function playable(path) {
  const blob = prepared.get(path);
  return packed.get(path) ?? (blob ? URL.createObjectURL(blob) : path);
}
