import {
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
} from "lucide";

const icons = {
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
export const fa = (s) => `<bdi lang="fa" dir="rtl">${esc(s)}</bdi>`;
export const num = (n) => String(n).padStart(2, "0");
export const button = (action, symbol, title, active = false) =>
  `<button class="tool ${active ? "active" : ""}" data-action="${action}" aria-label="${esc(title)}" title="${esc(title)}">${icon(symbol, 20)}</button>`;
export const play = (id) =>
  `<button class="hear tool" data-audio="${id}" aria-label="Play Persian" title="Play Persian">${icon("Volume2", 20)}</button>`;
export const plate = (c) => `./book/folio/${c + 1}.webp`;
export const arrow = icon("ArrowRight");
