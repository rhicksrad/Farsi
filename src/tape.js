import { askableLine } from "./word-map.js";
import { audioSource, correction } from "./corrections.js";
import { state as s, save, toast } from "./store.js";
import { tracks, labels, tapeLines } from "./tracks.js";
import { esc, fa, icon, num, play } from "./ui.js";
import { bookmark } from "./shared.js";
import { mixTape } from "./mix.js";
import { privateSite, putTape } from "./album.js";
import { silence } from "./media.js";

const $ = (sel) => document.querySelector(sel);
const deck = new Audio();
let trackIndex = 0,
  playlist = [],
  position = 0,
  run = 0,
  recorder,
  recordToken = 0,
  busy = false;
const clips = new Map();
const lines = () => tapeLines.slice(trackIndex * 8, trackIndex * 8 + 8);
const audioPath = audioSource;

const cue = (n) => `./book/foley/${n}.mp3`;
function sequence(mode) {
  const parts = [{ src: cue(trackIndex) }];
  for (const w of lines()) {
    const take = clips.get(w.id);
    if (w.turn % 2 && mode === "dub" && take)
      parts.push({ src: take.url, blob: take.blob, id: w.id });
    else {
      parts.push({ id: w.id, src: audioPath(w.id) });
    }
  }
  if (trackIndex === 5) parts.push({ src: cue("end") });
  return parts;
}
function markPlaying() {
  const btn = $("#transport");
  if (!btn) return;
  const active = playlist[position];
  const running = active && !deck.paused;
  btn.innerHTML =
    icon(running ? "Pause" : "Play") +
    (running ? "Pause" : active ? "Resume" : "Play track");
  $(".console").classList.toggle("spinning", !!running);
  $(".tapeprogress").value = active ? (position + 1) / playlist.length : 0;
  document.querySelectorAll(".turn").forEach((el) => {
    const current = Number(el.dataset.turn) === active?.id;
    el.classList.toggle("now", current);
  });
  const el = $(".turn.now");
  const pane = $(".turns");
  if (el && pane) {
    const top = el.offsetTop - 14;
    if (
      top < pane.scrollTop ||
      top + el.offsetHeight > pane.scrollTop + pane.clientHeight
    )
      pane.scrollTop = top;
  }
}
function stopPlayback() {
  run++;
  deck.pause();
  deck.onended = null;
  playlist = [];
  position = 0;
  markPlaying();
}
document.addEventListener("ketab-stop", stopPlayback);
function stopMic() {
  recordToken++;
  recorder?.stream.getTracks().forEach((t) => t.stop());
  recorder = null;
}
export function exitTape() {
  stopPlayback();
  stopMic();
  for (const take of clips.values()) URL.revokeObjectURL(take.url);
  clips.clear();
}
window.addEventListener("pagehide", exitTape);
async function startClip(resume = false) {
  const token = ++run;
  const part = playlist[position];
  if (!part) return;
  if (!resume) deck.src = part.src;
  deck.playbackRate = s.slow ? 0.75 : 1;
  deck.onended = () => {
    if (token !== run) return;
    if (++position < playlist.length) startClip();
    else {
      if (playlist.length >= 9 && !s.heard.includes(trackIndex)) {
        s.heard.push(trackIndex);
        save();
        $(".tracks a.selected .number").innerHTML = icon("CircleCheck");
      }
      stopPlayback();
    }
  };
  try {
    await deck.play();
    if (token === run) markPlaying();
  } catch (err) {
    if (token === run) {
      stopPlayback();
      toast("Couldn’t play this clip. Try again.");
    }
  }
}
function transport() {
  if (playlist.length) {
    if (deck.paused) startClip(true);
    else {
      deck.pause();
      markPlaying();
    }
    return;
  }
  silence();
  playlist = sequence($("#mixmode").value);
  startClip();
}
export function tape(index) {
  if (trackIndex !== index) exitTape();
  trackIndex = index;
  s.tape = index;
  save();
  const t = tracks[index];
  $("main").innerHTML = `<section class="wrap studio">
 <div class="sleeve"><div class="eyebrow">Side B · Six conversations</div>
 <h1>Ryan’s <em>mixtape</em></h1><p>Two glasses of tea. Three games.<br>One language to bring home.</p></div>
 <div class="workbench">
 <aside><div class="tracks">${tracks.map((tr, i) => `<a href="#tape/${i + 1}" class="${index === i ? "selected" : ""}"><span class="number">${s.heard.includes(i) ? icon("CircleCheck") : num(i + 1)}</span><span>${esc(tr.title)}<small>${esc(labels[i])}</small></span>${index === i ? icon("AudioLines") : ""}</a>`).join("")}</div>
 <div class="cut"><h3>Cut your own tape</h3><p>Record any of Ryan’s lines in Farsi. Play “My mix” to hear yourself in the scene. The model fills in any lines you skip.</p>
 <p class="help">Takes last up to 20 seconds. Keep a copy before changing tracks or leaving this page.</p>
 <div class="row"><button class="secondary" data-deck="download">${icon("Download")} Download WAV</button>
 ${privateSite ? `<button class="secondary" data-deck="cloud">${icon("Cloud")} Save to album</button>` : ""}</div>
 <small class="mix-status" role="status"></small></div>
 </aside>
 <section class="script">
 <div class="between"><span class="eyebrow">Track ${num(index + 1)} · ${labels[index]}</span><div class="tools">
 <a class="tool" href="#tape/${((index + 5) % 6) + 1}" aria-label="Previous track">${icon("SkipBack")}</a>
 <a class="tool" href="#tape/${((index + 1) % 6) + 1}" aria-label="Next track">${icon("SkipForward")}</a></div></div>
 <h2>${esc(t.title)} ${fa(t.fa)}</h2>
 <p>${esc(t.intro)}</p>
 <div class="console">
 <div class="row">
 <button id="transport" data-deck="play">${icon("Play")} Play track</button>
 <button class="rewind" data-deck="rewind" aria-label="Rewind to start">${icon("Rewind")}</button>
 <label class="select"><select id="mixmode" aria-label="Playback mode">
 <option value="persian">Original cast</option><option value="dub">My mix</option></select>${icon("ChevronDown", 16)}</label>
 <span class="reels" aria-hidden="true">${icon("Disc3", 23)}${icon("Disc3", 23)}</span>
 </div>
 <progress class="tapeprogress" aria-label="Track progress" max="1" value="0"></progress></div>
 <div class="turns" tabindex="0" aria-label="Transcript">${lines()
   .map((w) => turn(w))
   .join("")}</div>
 <div class="note"><h4>${icon("MessageCircle")} Your version</h4>${esc(t.tryIt)}
 <a class="text" href="#lesson/${t.lesson}">Try lesson ${t.lesson}</a></div>
 ${index === 5 ? `<p class="help">One more thing on the B side. Search the textbook for ${fa("بازی")}.</p>` : ""}
 </section></div>
 <p class="help">These are fictional scenes inspired by your work. All dialogue is in Farsi. On tracks 3 to 5, Arash takes the other part.</p></section>`;
  $("#mixmode").onchange = silence;
  $(".tracks").scrollLeft = $(".tracks .selected").offsetLeft;
  showCount();
}
function turn(w) {
  const ryan = w.turn % 2 === 1;
  return `<article class="turn ${ryan ? "ryan" : ""}" data-turn="${w.id}">
   <div class="between"><div class="row"><small>${ryan ? "Ryan" : trackIndex < 2 || trackIndex === 5 ? "Family" : "Arash"}</small></div>
   <div class="tools">${ryan ? recButton(w.id) : ""}${play(w.id)}${correction(w.id)}${bookmark(w.id)}</div></div>
   <div class="script-copy"><strong>${esc(w.en)}</strong><div>${askableLine(w)}${s.roman ? `<small>${esc(w.say)}</small>` : ""}</div></div>
   ${ryan ? `<details><summary>${icon("Lightbulb", 15)} Language note</summary><p>${esc(tracks[w.track].notes[(w.turn - 1) / 2])}</p></details>` : ""}
   </article>`;
}
function recButton(id) {
  const has = clips.has(id);
  return `<button data-deck="mic" data-id="${id}" class="take" title="Record this reply">${icon("Mic", 16)} ${has ? "Retake" : "Record"}</button>`;
}
function showCount() {
  const status = $(".mix-status");
  if (!status) return;
  status.textContent = clips.size ? `${clips.size} of 4 replies recorded` : "";
}
async function capture(btn) {
  if (recorder) {
    if (recorder.state === "recording") recorder.stop();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
    return toast("Microphone unavailable in this browser.");
  silence();
  const id = Number(btn.dataset.id);
  const token = ++recordToken;
  document
    .querySelectorAll("[data-deck]")
    .forEach((el) => (el.disabled = true));
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (token !== recordToken || !btn.isConnected) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    const rec = (recorder = new MediaRecorder(stream));
    const parts = [];
    rec.ondataavailable = (e) => parts.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (token !== recordToken) return;
      recorder = null;
      const blob = new Blob(parts, { type: rec.mimeType });
      if (blob.size) {
        if (clips.has(id)) URL.revokeObjectURL(clips.get(id).url);
        clips.set(id, { blob, url: URL.createObjectURL(blob) });
        $("#mixmode").value = "dub";
        showCount();
        toast("Take added to My mix");
      }
      btn.outerHTML = recButton(id);
      document
        .querySelectorAll("[data-deck]")
        .forEach((el) => (el.disabled = false));
    };
    rec.start();
    btn.disabled = false;
    btn.classList.add("live");
    btn.innerHTML = icon("Square", 15) + " Stop";
    setTimeout(() => {
      if (rec.state === "recording") rec.stop();
    }, 20000);
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    if (token !== recordToken) return;
    recorder = null;
    document
      .querySelectorAll("[data-deck]")
      .forEach((el) => (el.disabled = false));
    toast("Microphone unavailable. Check your permission settings.");
  }
}
async function exportMix(cloud) {
  if (busy) return;
  const index = trackIndex;
  const status = $(".mix-status");
  if (cloud && !clips.size) {
    toast("Record a reply first to save your personal mix.");
    return;
  }
  const parts = sequence(clips.size ? "dub" : $("#mixmode").value);
  busy = true;
  status.textContent = "Mixing your tape…";
  try {
    const blob = await mixTape(
      await Promise.all(
        parts.map(async (p) => {
          if (p.blob) return p.blob;
          const r = await fetch(p.src);
          if (!r.ok) throw Error("A clip didn’t load. Try again.");
          return r.blob();
        }),
      ),
    );
    if (!status.isConnected) return;
    if (cloud) await putTape(index, blob);
    else {
      const a = document.createElement("a");
      a.download = `Ketab-B${num(index + 1)}.wav`;
      a.href = URL.createObjectURL(blob);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 15000);
    }
    showCount();
  } catch (e) {
    status.textContent = e.message;
  } finally {
    busy = false;
  }
}
document.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-deck]");
  if (!btn) return;
  switch (btn.dataset.deck) {
    case "mic":
      capture(btn);
      break;
    case "play":
      transport();
      break;
    case "rewind":
      silence();
      $(".turns").scrollTop = 0;
      break;
    case "cloud":
    case "download":
      exportMix(btn.dataset.deck === "cloud");
      break;
  }
});
