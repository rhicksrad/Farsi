import { prepareClip, playable } from "./speech-cache.js";
import { audioSource } from "./corrections.js";
import { state, toast } from "./store.js";
import { icon } from "./ui.js";

let run = 0,
  track,
  current,
  gap,
  queue = [];
export function prepareWord(id) {
  prepareClip(audioSource(id));
}
function display() {
  document.querySelectorAll("[data-example]").forEach((el) => {
    const playing = +el.dataset.example === current;
    el.classList.toggle("playing", playing);
    const symbol = el.querySelector(".listen-icon");
    if (symbol) symbol.innerHTML = icon(playing ? "AudioLines" : "Volume2", 18);
  });
  const count = document.querySelector('[data-action="countRange"]');
  if (count) {
    const running = queue.length && queue[0] >= 1265 && queue[0] < 1366;
    count.innerHTML = running
      ? icon("Square", 16) + " Stop"
      : icon("Play", 16) + " " + count.dataset.label;
  }
  document.querySelectorAll("[data-audio]").forEach((el) => {
    const playing = current === +el.dataset.audio;
    el.classList.toggle("playing", playing);
    el.innerHTML = icon(playing ? "Pause" : "Volume2", 20);
    el.setAttribute("aria-label", playing ? "Stop playback" : "Play Persian");
    el.closest(".line")?.classList.toggle("playing", playing);
  });
  document.querySelectorAll("[data-compare]").forEach((el) => {
    el.classList.toggle(
      "playing",
      current === (state.george ? "audio/" : "george/") + el.dataset.compare,
    );
    if (current === (state.george ? "audio/" : "george/") + el.dataset.compare)
      el.closest(".line")?.classList.add("playing");
  });
  for (const pair of document.querySelectorAll(".play-duo")) {
    const active =
      queue.length === 2 &&
      +pair.dataset.next === queue[1] &&
      pair.dataset.action === "aside/" + queue[0];
    pair.innerHTML = active
      ? icon("Square", 17) + " Stop"
      : icon("Play", 17) + " " + pair.dataset.label;
  }
  const all = document.querySelector("[data-action=listen]");
  if (all)
    all.innerHTML =
      queue.length && queue[0] < 480
        ? icon("Pause") + " Stop"
        : icon("Play") + " Listen";
}
function clearTrack() {
  if (!track) return;
  track.onended = null;
  track.onerror = null;
  track.pause();
  if (track.src.startsWith("blob:")) URL.revokeObjectURL(track.src);
  track.removeAttribute("src");
}
function stopModel() {
  run++;
  clearTimeout(gap);
  document.dispatchEvent(new Event("ketab-stop"));
  clearTrack();
  current = null;
  queue = [];
  display();
}
export function silence() {
  stopModel();
  document.querySelector("#replay audio")?.pause();
}
// A speaking exercise can request a gap between clips. Keep the same audio
// element and cancellation token so interrupting a pause also stops the queue.
export function speak(ids, model = false, replay = false, onEnd, pace) {
  const stop =
    !replay && (Array.isArray(ids) ? queue[0] === ids[0] : current === ids);
  silence();
  if (stop) return;
  queue = Array.isArray(ids) ? ids : [];
  track ??= new Audio();
  const token = run;
  function next(i) {
    if (i > 0) clearTrack();
    current = queue.length ? queue[i] : ids;
    pace?.start(i);
    const path =
      typeof current === "number"
        ? audioSource(current, model)
        : `./book/${current}.mp3`;
    // Start inside the tap handler, including on iOS. Never delay a first
    // play waiting for a pending preload. A second tap supersedes this one.
    function start(source) {
      const speed = state.slow ? 0.75 : 1;
      track.defaultPlaybackRate = speed;
      track.src = source;
      track.preservesPitch = true;
      track.playbackRate = speed;
      track.onended = () => {
        if (run !== token) return;
        if (i + 1 < queue.length) {
          const wait = pace?.pause(i, track.duration / speed);
          if (!wait) return next(i + 1);
          gap = setTimeout(() => {
            if (token === run) next(i + 1);
          }, wait);
        } else {
          silence();
          onEnd?.();
        }
      };
      track.play().catch((err) => {
        if (token !== run || err.name === "AbortError") return;
        if (source !== path) {
          clearTrack();
          return start(path);
        }
        silence();
        toast("Audio unavailable. Check your connection and try again.");
      });
    }
    start(playable(path));
    display();
  }
  next(0);
}
export function compareTake(id) {
  const audio = document.querySelector("#replay audio");
  if (!audio) return;
  speak(id, false, true, () => {
    if (!audio.isConnected) return;
    audio.currentTime = 0;
    audio.play().catch(() => audio.focus());
  });
}

let recording,
  url,
  session = 0;
export const isRecording = () =>
  !!recording || !!document.querySelector('[data-action="record"]:disabled');
export function release() {
  session++;
  recording?.stream.getTracks().forEach((t) => t.stop());
  recording = null;
  const button = document.querySelector('[data-action="record"]');
  if (button) {
    button.disabled = false;
    button.innerHTML = icon("Mic", 18) + " Record yourself";
  }
  if (url) {
    const host = document.querySelector("#replay");
    host?.querySelector("audio")?.pause();
    host?.replaceChildren();
    URL.revokeObjectURL(url);
  }
  url = null;
}
export async function record(btn) {
  if (recording) {
    recording.stop();
    btn.disabled = true;
    return;
  }
  silence();
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
    return toast("This browser can’t record. Try saying the lines aloud.");
  const host = document.querySelector("#replay");
  if (!host) return;
  release();
  host.replaceChildren();
  const token = ++session;
  btn.disabled = true;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (token !== session || !host.isConnected)
      return stream.getTracks().forEach((t) => t.stop());
    const chunks = [];
    const recorder = (recording = new MediaRecorder(stream));
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (token !== session) return;
      release();
      if (!host.isConnected) return;
      url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
      host.innerHTML = `<audio src="${url}" controls></audio>`;
      host.querySelector("audio").addEventListener("play", stopModel);
      btn.innerHTML = icon("Mic") + " Record again";
      btn.disabled = false;
    };
    recorder.start();
    setTimeout(() => {
      if (recording === recorder && recorder.state === "recording")
        recorder.stop();
    }, 60000);
    btn.innerHTML = icon("Square") + " Stop recording";
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    if (token !== session) return;
    release();
    toast("Microphone unavailable. You can still practise aloud.");
  } finally {
    if (token === session) btn.disabled = false;
  }
}

window.addEventListener("pagehide", () => {
  silence();
  release();
});
