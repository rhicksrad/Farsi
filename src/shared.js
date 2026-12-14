import { state as s } from "./store.js";
import { silence } from "./media.js";
import { button } from "./ui.js";

export function bookmark(n) {
  const active = s.saved.includes(n);
  return button(
    "save/" + n,
    "Bookmark",
    active ? "Remove from phrasebook" : "Save to phrasebook",
    active,
  );
}

export function openDialog(title, body) {
  silence();
  const dialog = document.querySelector("dialog");
  dialog.innerHTML = `<div class="dialoghead"><h3 id="dialogTitle">${title}</h3>${button("close", "X", "Close")}</div>${body}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
