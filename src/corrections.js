// The private Sites gateway controls media access. No user clips go into Git.
import { esc, fa, icon } from "./ui.js";
import { isNima } from "./pronunciation.js";
import { state, toast } from "./store.js";
import { mixTape } from "./mix.js";
import { openDialog } from "./shared.js";

const custom = new Set();
export function audioSource(n, model = false) {
  if (custom.has(n)) return "/api/voice/" + n;
  return !model && isNima(n) && state.george
    ? "./book/george/" + n + ".mp3"
    : "./book/audio/" + n + ".mp3";
}
export function compare(n) {
  if (!isNima(n)) return "";
  const label = state.george ? "Compare" : "George";
  const title = state.george
    ? "Hear the Iranian Persian model"
    : "Hear Nima in George’s voice";
  return `<button data-compare="${n}" class="george" aria-label="${title}" title="${title}">${icon("AudioLines", 15)} ${label}</button>`;
}
export function loadVoices() {
  if (!__KETAB_CLOUD__) return;
  fetch("/api/album", { cache: "no-store", redirect: "error" })
    .then((r) => {
      if (!r.ok) throw Error();
      return r.json();
    })
    .then(({ voices }) => {
      for (const i of voices) custom.add(i);
      updateBadges();
    })
    .catch(() =>
      toast("Private recordings are unavailable. Using textbook audio."),
    );
}
function updateBadges() {
  document.querySelectorAll("[data-action^='correct/']").forEach((el) => {
    const active = custom.has(+el.dataset.action.split("/")[1]);
    el.classList.toggle("custom", active);
    el.title = active ? "Manage my recording" : "Correct pronunciation";
  });
}
export function correction(n, label = "") {
  if (!__KETAB_CLOUD__) return "";
  return `<button class="correct ${custom.has(n) ? "custom" : ""}" data-action="correct/${n}" title="${custom.has(n) ? "Manage my recording" : "Correct pronunciation"}" aria-label="Correct pronunciation">${icon("Mic", 14)}${esc(label)}</button>`;
}

export function editor(word) {
  const n = word.id;
  const original = "./book/audio/" + n + ".mp3";
  openDialog(
    "Pronunciation",
    `<p>${esc(word.en)}</p>
   <div class="quiz-intro">${fa(word.fa, word.say)}</div><p>${esc(word.say)}</p>
   <strong>Textbook audio</strong><audio controls src="${original}" preload="none"></audio>
   ${
     custom.has(n)
       ? `<strong>My version</strong><audio controls src="/api/voice/${n}" preload="none"></audio>
    <button class="text" id="undo-voice">Restore textbook audio</button>`
       : ""
   }
   <p class="help">Record a trusted speaker with their permission or choose an audio file. Listen first, then save it for this line in your private account.</p>
   <div class="row"><button id="capture" class="secondary">${icon("Mic")} Record</button>
   <label class="secondary">Choose audio<input class="hiddenfile" id="speech-file" type="file" accept="audio/*"></label></div>
   <p role="status" id="voice-msg"></p>
   <div id="candidate"></div>`,
  );
  const dialog = document.querySelector("dialog");
  const candidate = dialog.querySelector("#candidate");
  const capture = dialog.querySelector("#capture"),
    file = dialog.querySelector("#speech-file");
  const status = dialog.querySelector("#voice-msg");
  let rec, url;
  function cleanup() {
    rec?.stream.getTracks().forEach((t) => t.stop());
    if (url) URL.revokeObjectURL(url);
  }
  dialog.addEventListener("close", cleanup, { once: true });
  const active = () => dialog.open && candidate.isConnected;
  function lock(locked) {
    file.disabled = capture.disabled = locked;
    const undo = dialog.querySelector("#undo-voice");
    if (undo) undo.disabled = locked;
    const keep = candidate.querySelector("button");
    if (keep) keep.disabled = locked;
  }
  async function change(blob) {
    lock(true);
    try {
      const res = await fetch("/api/voice/" + n, {
        method: blob ? "PUT" : "DELETE",
        body: blob,
        redirect: "error",
      });
      if (!res.ok) throw Error();
      if (blob) custom.add(n);
      else custom.delete(n);
      updateBadges();
      if (active()) dialog.close();
      toast(
        blob
          ? "Your recording will play for this line."
          : "Textbook audio restored.",
      );
    } catch {
      status.textContent = "Couldn’t save this change. Please try again.";
    } finally {
      lock(false);
    }
  }
  const undo = dialog.querySelector("#undo-voice");
  if (undo)
    undo.onclick = () => {
      if (confirm("Remove the saved recording for this line?")) change(null);
    };
  async function preview(raw) {
    if (!active()) return;
    lock(true);
    status.textContent = "Preparing preview…";
    candidate.replaceChildren();
    try {
      if (!raw.size || raw.size > 8000000) throw Error();
      const blob = await mixTape([raw]);
      if (blob.size > 2097152) throw Error();
      if (!active()) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      status.textContent = "Listen to your new version";
      candidate.innerHTML = `<audio controls src="${url}"></audio><button class="primary">Save my pronunciation</button>`;
      candidate.querySelector("button").onclick = () => change(blob);
    } catch {
      status.textContent =
        "Try a short audio clip in another format, up to 40 seconds.";
    } finally {
      lock(false);
    }
  }
  file.onchange = () => {
    if (file.files[0]) preview(file.files[0]);
  };
  capture.onclick = async () => {
    if (rec?.state === "recording") {
      rec.stop();
      capture.disabled = true;
      return;
    }
    lock(true);
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active()) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const chunks = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        capture.textContent = "Record again";
        preview(new Blob(chunks, { type: rec.mimeType }));
      };
      rec.start();
      capture.textContent = "Stop";
      capture.disabled = false;
      status.textContent = "Recording · up to 20 seconds";
      const session = rec;
      setTimeout(() => {
        if (session.state === "recording") session.stop();
      }, 20000);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      lock(false);
      status.textContent =
        "Microphone unavailable. You can choose a file instead.";
    }
  };
}
