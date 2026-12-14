import { audioSource } from "./corrections.js";
import { state, toast } from "./store.js";
import { icon } from "./ui.js";

let track,
  current,
  queue = [];
function display() {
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
  const aside = document.querySelector("[data-action^='aside/']");
  if (aside)
    aside.innerHTML =
      queue.length && queue[0] >= 1216
        ? icon("Pause") + " Stop"
        : icon("Play") + " Play both";
  const all = document.querySelector("[data-action=listen]");
  if (all)
    all.innerHTML =
      queue.length && queue[0] < 480
        ? icon("Pause") + " Stop"
        : icon("Play") + " Listen";
}
export function silence() {
  document.dispatchEvent(new Event("ketab-stop"));
  if (track) {
    track.pause();
    track.onended = null;
    track.onerror = null;
  }
  current = null;
  queue = [];
  display();
}
export function speak(ids, model = false) {
  const stop = Array.isArray(ids) ? queue.length : current === ids;
  silence();
  if (stop) return;
  queue = Array.isArray(ids) ? ids : [];
  track ??= new Audio();
  function next(i) {
    current = queue.length ? queue[i] : ids;
    track.src =
      typeof current === "number"
        ? audioSource(current, model)
        : `./book/${current}.mp3`;
    track.playbackRate = state.slow ? 0.75 : 1;
    track.onended = () => (i + 1 < queue.length ? next(i + 1) : silence());
    track.play().catch((err) => {
      if (err.name !== "AbortError") {
        silence();
        toast("Audio unavailable. Check your connection and try again.");
      }
    });
    display();
  }
  next(0);
}
let recording,
  url,
  session = 0;
export function release() {
  session++;
  recording?.stream.getTracks().forEach((t) => t.stop());
  recording = null;
  if (url) URL.revokeObjectURL(url);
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
  const token = ++session;
  btn.disabled = true;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (token !== session) return stream.getTracks().forEach((t) => t.stop());
    const chunks = [];
    const recorder = (recording = new MediaRecorder(stream));
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (token !== session) return;
      release();
      url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
      document.querySelector("#replay").innerHTML =
        `<audio src="${url}" controls></audio>`;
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
    btn.disabled = false;
  }
}
