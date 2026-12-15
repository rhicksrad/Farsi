import { align, phonetic } from "./readings.js";
import {
  Network,
  Send,
  Trophy,
  BookOpen,
  NotebookPen,
  Bookmark,
  Search,
  Sun,
  Moon,
  AudioLines,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  X,
  LayoutGrid,
  List,
  Volume2,
  Pause,
  Play,
  Mic,
  Square,
  RotateCcw,
  Pencil,
  Eye,
  EyeOff,
  Lightbulb,
  Printer,
  ClipboardCopy,
  ExternalLink,
  ArrowUpRight,
  CircleCheck,
  Repeat2,
  LibraryBig,
  BookA,
  MessageCircle,
  Download,
  Upload,
  Languages,
  CassetteTape,
  Headphones,
  Camera,
  Cloud,
  SkipBack,
  SkipForward,
  Rewind,
  Trash2,
  ImagePlus,
  Maximize2,
  ListMusic,
  AudioWaveform,
  Disc3,
  ChevronUp,
} from "lucide";

const icons = {
  Network,
  Send,
  Trophy,
  BookOpen,
  NotebookPen,
  Bookmark,
  Search,
  Sun,
  Moon,
  AudioLines,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  X,
  LayoutGrid,
  List,
  Volume2,
  Pause,
  Play,
  Mic,
  Square,
  RotateCcw,
  Pencil,
  Eye,
  EyeOff,
  Lightbulb,
  Printer,
  ClipboardCopy,
  ExternalLink,
  ArrowUpRight,
  CircleCheck,
  Repeat2,
  LibraryBig,
  BookA,
  MessageCircle,
  Download,
  Upload,
  Languages,
  CassetteTape,
  Headphones,
  Camera,
  Cloud,
  SkipBack,
  SkipForward,
  Rewind,
  Trash2,
  ImagePlus,
  Maximize2,
  ListMusic,
  AudioWaveform,
  Disc3,
  ChevronUp,
};
export const icon = (name, size = 19) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[
    name
  ]
    .map(
      ([tag, values]) =>
        `<${tag} ${Object.entries(values)
          .map(([k, v]) => `${k}="${v}"`)
          .join(" ")}/>`,
    )
    .join("")}</svg>`;
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function fa(s, reading) {
  const pairs = align(s, reading);
  const content = pairs.length
    ? pairs
        .map(
          ([word, sound]) =>
            `<ruby>${esc(word)}<rt lang="en" dir="ltr">${esc(phonetic(sound))}</rt></ruby>`,
        )
        .join(" ")
    : esc(s);
  return `<bdi lang="fa" dir="rtl">${content}</bdi>`;
}
export const annotated = (text) =>
  esc(text).replace(
    /[\p{Script=Arabic}\u200c]+(?: [\p{Script=Arabic}\u200c]+)*/gu,
    (script) => fa(script),
  );
export const num = (n) => String(n).padStart(2, "0");
export const button = (action, symbol, title, active = false) =>
  `<button class="tool ${active ? "active" : ""}" data-action="${action}" aria-label="${esc(title)}" title="${esc(title)}">${icon(symbol, 20)}</button>`;
export const play = (id, model = false) =>
  `<button class="hear tool" ${model ? "data-model" : ""} data-audio="${id}" aria-label="Play Persian" title="Play Persian">${icon("Volume2", 20)}</button>`;
export const plate = (c) => `./book/folio/${c + 1}.webp`;
export const arrow = icon("ArrowRight");
