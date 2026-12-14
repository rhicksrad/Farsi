import { chapters } from "./course.js";
import { tracks } from "./tracks.js";
import { icon, fa, num, esc } from "./ui.js";
import { toast } from "./store.js";
import { openDialog } from "./shared.js";

// Only the Cloudflare build has an authenticated worker and private storage.
export const privateSite = __KETAB_CLOUD__;
let generation = 0;
const temporary = new Set();
function localUrl(blob) {
  const url = URL.createObjectURL(blob);
  temporary.add(url);
  return url;
}
export function closeAlbum() {
  generation++;
  for (const url of temporary) URL.revokeObjectURL(url);
  temporary.clear();
}
async function request(path, options = {}) {
  if (!privateSite) throw Error("The album requires the private edition.");
  const res = await fetch("/api/" + path, {
    ...options,
    cache: "no-store",
    mode: "same-origin",
    redirect: "error",
  });
  if (!res.ok)
    throw Error(
      res.status === 401
        ? "Sign in to your private edition."
        : res.status === 413
          ? "File is too large."
          : "Couldn’t access your private album. Try again.",
    );
  return res;
}
export async function putTape(track, blob) {
  const data = await (await request("album")).json();
  if (
    data.tapes.includes(track) &&
    !confirm("Replace your saved recording of this track?")
  )
    return;
  await request("tape/" + track, { method: "PUT", body: blob });
  toast("Recording saved to your private album");
}

async function loadPhoto(index) {
  const response = await request("photo/" + index);
  return {
    blob: await response.blob(),
    caption: decodeURIComponent(response.headers.get("X-Caption") || ""),
  };
}
export async function album() {
  closeAlbum();
  const version = generation;
  const main = document.querySelector("main");
  main.innerHTML = `<section class="narrow"><div class="pagehead"><div class="eyebrow">${icon("Cloud", 16)} Private edition</div>
   <h1>My album</h1><p>Make a page from a real memory. Add a picture to a chapter and write what you want to say about it in Persian.</p></div>
   <div id="shelf" role="status">Opening your album…</div></section>`;
  const shelf = main.querySelector("#shelf");
  try {
    const { photos, tapes } = await (await request("album")).json();
    if (generation !== version) return;
    shelf.innerHTML = `<div class="row"><select aria-label="Choose a chapter" id="photo-index">${chapters.map((chapter, i) => `<option value="${i}">${num(i + 1)} · ${esc(chapter.title)}${photos.includes(i) ? " ✓" : ""}</option>`).join("")}</select>
    <button class="primary" data-action="albumEdit">${icon("ImagePlus")} Add or edit photo</button></div>
    <p class="help">Photos, captions and saved mixes are stored in your signed-in Cloudflare album. They stay out of your textbook export and tutor prompts.</p>
    <div class="album-grid">${photos
      .map(
        (i) => `<article class="paper">
       <img alt="Chapter ${i + 1}" src="/api/photo/${i}" loading="lazy">
       <div><h3>${esc(chapters[i].title)}</h3>
       <div class="between"><a href="#lesson/${i * 5 + 1}" class="text">Open lesson</a><button class="text" data-action="editPhoto/${i}">Edit caption</button> <button class="tool" aria-label="Delete photo" data-action="deletePhoto/${i}">${icon("Trash2")}</button></div></div>
     </article>`,
      )
      .join("")}</div>
    <h2>My recordings</h2>
    ${
      tapes
        .map(
          (
            i,
          ) => `<div class="paper saved-tape"><div class="between"><a href="#tape/${i + 1}">${esc(tracks[i].title)}</a>
    <button class="tool" aria-label="Delete recording" data-action="deleteTape/${i}">${icon("Trash2")}</button></div>
    <audio controls preload="none" src="/api/tape/${i}"></audio></div>`,
        )
        .join("") ||
      '<p class="help">Record a reply on <a class="text" href="#tape">Side B</a> to make a mix you can keep here.</p>'
    }`;
  } catch (e) {
    shelf.textContent = e.message;
  }
}
export async function chapterPhoto(c) {
  if (!privateSite) return;
  const panel = document.querySelector("#memory");
  if (!panel) return;
  panel.innerHTML = `<button class="text" data-action="editPhoto/${c}">${icon("Camera")} Add a private photo</button>`;
  try {
    const data = await (await request("album")).json();
    if (!data.photos.includes(c) || !panel.isConnected) return;
    const { blob, caption } = await loadPhoto(c);
    if (!panel.isConnected) return;
    panel.innerHTML = `<details><summary>${icon("Camera")} Your memory ${icon("ChevronDown")}</summary>
  <img src="${localUrl(blob)}" alt="Personal chapter photo">
  <p>Describe this moment aloud. Who was there? What happened next?</p>
  ${caption ? `<details><summary>Show caption</summary><p class="caption" dir="auto">${esc(caption)}</p></details>` : ""}
  <button class="text" data-action="editPhoto/${c}">Edit photo</button></details>`;
  } catch {
    panel.innerHTML = '<a class="text" href="#album">Open private album</a>';
  }
}

async function resize(file) {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const ratio = Math.min(1, 1600 / Math.max(image.width, image.height));
    canvas.width = Math.round(image.width * ratio);
    canvas.height = Math.round(image.height * ratio);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.84),
    );
    if (!blob || blob.size > 2097152) throw Error();
    return blob;
  } finally {
    image.close();
  }
}
async function editPhoto(i, fromAlbum) {
  openDialog(
    esc(chapters[i].title),
    '<p id="loading-photo">Opening your album…</p>',
  );
  const marker = document.querySelector("#loading-photo");
  let blob,
    caption = "";
  try {
    const data = await (await request("album")).json();
    if (data.photos.includes(i)) ({ blob, caption } = await loadPhoto(i));
  } catch (e) {
    marker.textContent = e.message;
    return;
  }
  if (!marker.isConnected || !marker.closest("dialog").open) return;
  openDialog(
    esc(chapters[i].title),
    `<form id="editor">
   <img class="photo-preview" ${blob ? `src="${localUrl(blob)}"` : "hidden"} alt="Private preview">
   <label class="secondary">${icon("Camera")} Choose picture<input class="hiddenfile" type="file" accept="image/jpeg,image/png,image/webp"></label>
   <p class="help">Save one picture per chapter. A resized JPEG and caption go to your private album only when you save.</p>
   <label>Caption in English or Persian<textarea maxlength="280" dir="auto" placeholder="Who were you with? What do you remember?">${esc(caption)}</textarea></label>
   <p role="status"></p><button class="primary" ${blob ? "" : "disabled"}>Save to my album</button></form>`,
  );
  const form = document.querySelector("#editor");
  const button = form.querySelector("button");
  const msg = form.querySelector("[role=status]");
  const file = form.querySelector("input");
  file.onchange = async () => {
    if (!file.files[0]) return;
    button.disabled = file.disabled = true;
    try {
      blob = await resize(file.files[0]);
      const img = form.querySelector("img");
      img.src = localUrl(blob);
      img.hidden = false;
      msg.textContent = "";
      button.disabled = false;
    } catch {
      msg.textContent = "Choose a smaller JPEG, PNG or WebP.";
    } finally {
      file.disabled = false;
    }
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (button.disabled || !blob) return;
    button.disabled = file.disabled = true;
    try {
      const text = encodeURIComponent(
        form.querySelector("textarea").value.trim(),
      );
      if (text.length > 1900)
        throw Error("Please shorten the caption a little.");
      await request("photo/" + i, {
        method: "PUT",
        body: blob,
        headers: { "X-Caption": text },
      });
      if (!form.isConnected) return;
      document.querySelector("dialog").close();
      toast("Saved to your private album");
      if (fromAlbum) album();
      else chapterPhoto(i);
    } catch (err) {
      msg.textContent = err.message;
      button.disabled = file.disabled = false;
    }
  };
}
export async function albumAction(action, n, page) {
  if (!privateSite) return;
  if (action === "albumEdit")
    n = Number(document.querySelector("#photo-index").value);
  if (action === "editPhoto" || action === "albumEdit")
    return editPhoto(n, page === "album");
  const kind = action === "deletePhoto" ? "photo" : "tape";
  if (
    !confirm(
      "Permanently remove this " +
        (kind === "photo" ? "photo and caption" : "mix") +
        " from your album?",
    )
  )
    return;
  try {
    await request(kind + "/" + n, { method: "DELETE" });
    if (location.hash === "#album") album();
  } catch (e) {
    toast(e.message);
  }
}
