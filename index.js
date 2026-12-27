"use strict";

const siyuan = require("siyuan");
const { Plugin, showMessage, openTab, getActiveEditor } = siyuan;

/* ================================================================== *
 * 光影图库 Lumen Gallery · swc-gallery
 * 一个思源笔记的现代图库插件：相册 / 瀑布流 / 灯箱 / 收藏 / 标签 / 幻灯片
 * ================================================================== */

const ROOT = "/data/public/swc-gallery";        // 图片存储目录（对应工作空间 data/public/swc-gallery）
const URL_ROOT = "/public/swc-gallery";         // 浏览器访问前缀
const DEFAULT_ALBUM = "默认相册";
const META_NAME = "gallery-meta.json";
const TAB_TYPE = "swc-gallery-tab";

const IMG_RE = /\.(png|jpe?g|jfif|pjpeg|pjp|webp|avif|apng|gif|bmp|svg|tiff?|heic)$/i;
const VID_RE = /\.(mp4|m4v|webm|ogv|ogg|mov|mkv)$/i;

const ICON = {
    logo: `<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><circle cx="16.7" cy="7.1" r="2.5" fill="currentColor"/><path d="M2.3 19.8 8.4 9.2c.6-1.1 2.1-1.1 2.7 0l3.2 5.5 2.1-3.2c.6-1 2-1 2.6 0l4.9 8.3c.6 1-.1 2.2-1.3 2.2H3.6c-1.2 0-1.9-1.2-1.3-2.2z" fill="currentColor"/></svg>`,
    image: `<svg viewBox="0 0 24 24" fill="none"><rect x="3.2" y="4.5" width="17.6" height="15" rx="3" stroke="currentColor" stroke-width="1.8"/><circle cx="8.6" cy="9.6" r="1.7" fill="currentColor"/><path d="M4 17l4.6-4.2 3.6 3.1 3.2-3 4.6 4.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    video: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="5.5" width="13" height="13" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M16 10.2l4.6-2.6v8.8L16 13.8z" fill="currentColor"/></svg>`,
    folder: `<svg viewBox="0 0 24 24" fill="none"><path d="M3.5 7.2A2.2 2.2 0 0 1 5.7 5h3.8l2 2.2h6.8a2.2 2.2 0 0 1 2.2 2.2v7.4a2.2 2.2 0 0 1-2.2 2.2H5.7a2.2 2.2 0 0 1-2.2-2.2z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 20s-7.5-4.4-7.5-9.4A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.8C19.5 15.6 12 20 12 20z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>`,
    heartFill: `<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.4-7.5-9.4A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.8C19.5 15.6 12 20 12 20z" fill="currentColor"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    more: `<svg viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="18.5" cy="12" r="1.8" fill="currentColor"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2"/><path d="M16.3 16.3L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>`,
    left: `<svg viewBox="0 0 24 24" fill="none"><path d="M14.5 5.5L8 12l6.5 6.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    right: `<svg viewBox="0 0 24 24" fill="none"><path d="M9.5 5.5L16 12l-6.5 6.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    up: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 15l6-6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    down: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    upload: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 16V5M7.5 9.5L12 5l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 15.5v2.2A1.8 1.8 0 0 0 6.3 19.5h11.4a1.8 1.8 0 0 0 1.8-1.8v-2.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    paste: `<svg viewBox="0 0 24 24" fill="none"><rect x="5" y="4.5" width="14" height="16" rx="2.6" stroke="currentColor" stroke-width="1.8"/><path d="M9 4.5h6v2.6H9z" fill="currentColor"/><path d="M8.5 11h7M8.5 14.5h4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24"><path d="M13.2 2.8L5.4 13.6h5.2L9.6 21.2l8.6-11.4h-5.4z" fill="currentColor"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none"><path d="M20 12a8 8 0 1 1-2.6-5.9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M20 4v5h-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    play: `<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>`,
    pause: `<svg viewBox="0 0 24 24"><rect x="6.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor"/><rect x="13.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor"/></svg>`,
    masonry: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="7" height="10" rx="2" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="6" rx="2" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="16" width="7" height="4" rx="1.6" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="12" width="7" height="8" rx="2" stroke="currentColor" stroke-width="1.8"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="13" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.8"/></svg>`,
    list: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 6.5h16M4 12h16M4 17.5h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none"><path d="M5 12.6l4.4 4.4L19 7.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    select: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="4.5" stroke="currentColor" stroke-width="1.8"/><path d="M8 12.3l2.8 2.8L16.2 9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    info: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.6" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.9" r="1.2" fill="currentColor"/></svg>`,
    rotate: `<svg viewBox="0 0 24 24" fill="none"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M19.5 4.5v4.5h-4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 7h15M9.5 7V5h5v2M6.8 7l.9 11.3a1.8 1.8 0 0 0 1.8 1.7h5a1.8 1.8 0 0 0 1.8-1.7L17.2 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none"><rect x="8.5" y="8.5" width="11" height="11" rx="2.4" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 8.5V6.4A1.9 1.9 0 0 0 13.6 4.5H6.4a1.9 1.9 0 0 0-1.9 1.9v7.2a1.9 1.9 0 0 0 1.9 1.9h2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    link: `<svg viewBox="0 0 24 24" fill="none"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 20h4L19 9l-4-4L4 16v4z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>`,
    move: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.5v17M8 7.5l4-4 4 4M8 16.5l4 4 4-4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" transform="rotate(45 12 12)"/></svg>`,
    zoomIn: `<svg viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2"/><path d="M16.3 16.3L21 21M11 8.5v5M8.5 11h5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    zoomOut: `<svg viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2"/><path d="M16.3 16.3L21 21M8.5 11h5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 4l2.4 5 5.5.8-4 3.9.9 5.5L12 16.6 7.2 19.2 8.1 13.7 4.1 9.8l5.5-.8z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    palette: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.8c-4.5 0-8.2 3.3-8.2 7.4 0 4 3.6 7.3 8.2 7.3.9 0 1.7-.3 1.7-1.2 0-.7-.4-1.1-.4-1.8 0-.9.8-1.6 1.8-1.6h1.5c2.6 0 4.4-1.5 4.4-3.7 0-3.7-3.7-6.4-9-6.4z" stroke="currentColor" stroke-width="1.8"/><circle cx="8" cy="10.2" r="1.1" fill="currentColor"/><circle cx="12" cy="7.8" r="1.1" fill="currentColor"/><circle cx="16" cy="9.6" r="1.1" fill="currentColor"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.4L19 10.5l-5.1 2.1L12 18l-1.9-5.4L5 10.5l5.1-2.1z" fill="currentColor"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="currentColor" opacity=".7"/></svg>`,
    tag: `<svg viewBox="0 0 24 24" fill="none"><path d="M11.2 4.2H5.6a1.4 1.4 0 0 0-1.4 1.4v5.6c0 .4.1.7.4 1l7.4 7.4a1.6 1.6 0 0 0 2.3 0l5.3-5.3a1.6 1.6 0 0 0 0-2.3l-7.4-7.4a1.4 1.4 0 0 0-1-.4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8.3" cy="8.3" r="1.3" fill="currentColor"/></svg>`,
    side: `<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="4.5" width="17" height="15" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M9 4.5v15" stroke="currentColor" stroke-width="1.8"/></svg>`,
    fullscreen: `<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    filter: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    mapPin: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 21s6.5-5.6 6.5-11A6.5 6.5 0 0 0 5.5 10c0 5.4 6.5 11 6.5 11z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.3" stroke="currentColor" stroke-width="1.8"/></svg>`,
    note: `<svg viewBox="0 0 24 24" fill="none"><path d="M5 4.5h10l4 4v11H5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 4.5v4h4M8.5 13h7M8.5 16.5h4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4.5 19.5h15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    undo: `<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 9h9a5 5 0 0 1 0 10H8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M8 5L4 9l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    duplicate: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="10" height="10" rx="2.5" stroke="currentColor" stroke-width="1.8"/><rect x="10" y="10" width="10" height="10" rx="2.5" stroke="currentColor" stroke-width="1.8"/></svg>`,
    ai: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.5l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="currentColor"/></svg>`,
    clock2: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="5" width="16" height="15" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M4 9.5h16M8 3.5v3M16 3.5v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    crop: `<svg viewBox="0 0 24 24" fill="none"><path d="M7 3v14h14M3 7h14v14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    gear: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5v2.4M12 18.1v2.4M3.5 12h2.4M18.1 12h2.4M6 6l1.7 1.7M16.3 16.3L18 18M18 6l-1.7 1.7M7.7 16.3L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
};

const TOPBAR_ICON = `<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><circle cx="16.7" cy="7.1" r="2.5" fill="currentColor"/><path d="M2.3 19.8 8.4 9.2c.6-1.1 2.1-1.1 2.7 0l3.2 5.5 2.1-3.2c.6-1 2-1 2.6 0l4.9 8.3c.6 1-.1 2.2-1.3 2.2H3.6c-1.2 0-1.9-1.2-1.3-2.2z" fill="currentColor"/></svg>`;

const ICONS = ICON.logo.replace("<svg ", `<symbol id="swcGallery" `).replace("</svg>", "</symbol>") +
    `<symbol id="swcGalleryTop" viewBox="0 0 24 24">${TOPBAR_ICON.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</symbol>`;

/* ------------------------------------------------------------------ *
 * 小工具
 * ------------------------------------------------------------------ */

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => {
    try { if (window.Lute && window.Lute.NewNodeID) return window.Lute.NewNodeID(); } catch (e) { /* ignore */ }
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
};
const isImg = (n) => IMG_RE.test(n || "");
const isVid = (n) => VID_RE.test(n || "");
const baseName = (n) => String(n || "").replace(/\.[^.]+$/, "");
const extOf = (n) => { const m = /\.([^.]+)$/.exec(n || ""); return m ? m[1].toLowerCase() : ""; };
const pad2 = (n) => String(n).padStart(2, "0");
function fmtDate(ts, withTime) {
    if (!ts) return "—";
    const d = new Date(ts < 1e12 ? ts * 1000 : ts);
    if (isNaN(d.getTime())) return "—";
    const day = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    return withTime ? `${day} ${pad2(d.getHours())}:${pad2(d.getMinutes())}` : day;
}
function fmtSize(n) {
    if (n == null || isNaN(n)) return "—";
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
    if (n < 1024 * 1024 * 1024) return (n / 1024 / 1024).toFixed(2) + " MB";
    return (n / 1024 / 1024 / 1024).toFixed(2) + " GB";
}
const keyOf = (f) => (f && f.trashId ? "trash:" + f.trashId : (f.album ? f.album + "/" + f.name : f.name));
const diskPath = (f) => (f && f.trashId ? ROOT + "/_trash/" + f.trashFile : ROOT + "/" + (f.album ? f.album + "/" : "") + f.name);
const urlOf = (f) => (f && f.trashId
    ? URL_ROOT + "/_trash/" + encodeURIComponent(f.trashFile)
    : URL_ROOT + "/" + (f.album ? f.album.split("/").map(encodeURIComponent).join("/") + "/" : "") + encodeURIComponent(f.name));

let GX_LAST = null;

/* ---------------- 主题皮肤：与个人主页同一套配色，保留「极简黑白」为默认 ---------------- */
const GX_SKINS = [
    { key: "mono", name: "极简黑白", color: "#111112" },
    { key: "indigo", name: "靛紫", color: "#4b55c8" },
    { key: "teal", name: "青绿", color: "#0d9488" },
    { key: "ocean", name: "海蓝", color: "#0284c7" },
    { key: "amber", name: "琥珀", color: "#d97706" },
    { key: "rose", name: "玫红", color: "#e11d48" },
    { key: "slate", name: "石墨", color: "#475569" },
    { key: "violet", name: "紫藤", color: "#7c3aed" },
    { key: "forest", name: "松绿", color: "#16a34a" },
    { key: "pink", name: "桃粉", color: "#db2777" },
    { key: "mocha", name: "摩卡", color: "#8b5e3c" },
    { key: "fog", name: "雾蓝", color: "#6f8fa6" },
    { key: "sage", name: "豆绿", color: "#7f9a8a" },
    { key: "mauve", name: "藕紫", color: "#8d7f9e" },
    { key: "clay", name: "豆沙", color: "#a97b82" },
    { key: "oat", name: "燕麦", color: "#a89a82" }
];
const GX_THEME_MODES = [
    { key: "light", label: "浅色" },
    { key: "dark", label: "夜间" },
    { key: "auto", label: "跟随思源" }
];
const GX_SKIN_VARS = ["--gx-accent", "--gx-accent-2", "--gx-accent-3", "--gx-accent-4", "--gx-on-accent",
    "--gx-grad", "--gx-grad-hot", "--gx-grad-soft", "--gx-bg", "--gx-bg-2", "--gx-side", "--gx-panel",
    "--gx-panel-solid", "--gx-elev", "--gx-card", "--gx-card-hover", "--gx-glass", "--gx-glass-2",
    "--gx-line", "--gx-line-2", "--gx-pill", "--gx-pill-hov", "--gx-pill-on", "--gx-pill-div",
    "--gx-search-line", "--gx-range-track", "--gx-float", "--gx-viewer-bg", "--gx-skin-aura-rgb"];

const gxSkinsOf = (ui) => GX_SKINS.concat(
    Array.isArray(ui && ui.customSkins)
        ? ui.customSkins.filter((x) => x && x.key && /^#[0-9a-fA-F]{6}$/.test(x.color || "")).map((x) => Object.assign({ custom: true }, x))
        : []
);
const findGxSkin = (ui, key) => gxSkinsOf(ui).find((x) => x.key === key) || GX_SKINS[0];
const gxHexRgb = (hex) => {
    const h = String(hex || "").replace("#", "").trim();
    if (h.length === 3) return [0, 1, 2].map((i) => parseInt(h[i] + h[i], 16));
    if (h.length !== 6) return [17, 17, 18];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const gxHexLum = (hex) => {
    const [r, g, b] = gxHexRgb(hex);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

function clearGxSkinVars() {
    try {
        const root = document.documentElement;
        GX_SKIN_VARS.forEach((n) => root.style.removeProperty(n));
        root.removeAttribute("data-gx-skin");
    } catch (e) { /* ignore */ }
}

function applyGxSkinVars(ui, dark) {
    const root = document.documentElement;
    const skin = findGxSkin(ui, (ui && ui.skin) || "mono");
    root.setAttribute("data-gx-skin", skin.key);
    if (!skin || skin.key === "mono") {
        GX_SKIN_VARS.forEach((n) => root.style.removeProperty(n));
        return;
    }
    const c = /^#[0-9a-fA-F]{6}$/.test(skin.color || "") ? skin.color : "#4b55c8";
    const [r, g, b] = gxHexRgb(c);
    const set = (name, val) => root.style.setProperty(name, val);
    const mix = (pct, base) => `color-mix(in srgb, ${c} ${pct}%, ${base})`;
    const lum = gxHexLum(c);
    if (dark) {
        const accent = mix(72, "#ffffff");
        set("--gx-accent", accent);
        set("--gx-accent-2", mix(80, "#ffffff"));
        set("--gx-accent-3", mix(56, "#ffffff"));
        set("--gx-accent-4", accent);
        set("--gx-on-accent", "#21272b");
        set("--gx-grad", accent);
        set("--gx-grad-hot", accent);
        set("--gx-grad-soft", mix(16, "#2f3437"));
        set("--gx-bg", mix(5, "#2c3134"));
        set("--gx-bg-2", mix(8, "#282d30"));
        set("--gx-side", mix(5, "#2c3134"));
        set("--gx-panel", mix(5, "#30353a"));
        set("--gx-panel-solid", mix(6, "#30363a"));
        set("--gx-elev", mix(9, "#30363a"));
        set("--gx-card", mix(6, "#2f3438"));
        set("--gx-card-hover", mix(9, "#363c40"));
        set("--gx-glass", `rgba(${r}, ${g}, ${b}, .08)`);
        set("--gx-glass-2", `rgba(${r}, ${g}, ${b}, .14)`);
        set("--gx-line", `rgba(${r}, ${g}, ${b}, .17)`);
        set("--gx-line-2", `rgba(${r}, ${g}, ${b}, .30)`);
        set("--gx-pill", mix(8, "#33383c"));
        set("--gx-pill-hov", `rgba(${r}, ${g}, ${b}, .10)`);
        set("--gx-pill-on", mix(15, "#3a4044"));
        set("--gx-pill-div", `rgba(${r}, ${g}, ${b}, .20)`);
        set("--gx-search-line", `rgba(${r}, ${g}, ${b}, .14)`);
        set("--gx-range-track", `rgba(${r}, ${g}, ${b}, .22)`);
        set("--gx-float", mix(5, "#343a3e"));
        root.style.removeProperty("--gx-viewer-bg");
    } else {
        set("--gx-accent", c);
        set("--gx-accent-2", mix(82, "#1f2529"));
        set("--gx-accent-3", mix(45, "#ffffff"));
        set("--gx-accent-4", c);
        set("--gx-on-accent", lum > 0.62 ? "#1f2529" : "#ffffff");
        set("--gx-grad", c);
        set("--gx-grad-hot", c);
        set("--gx-grad-soft", mix(7, "#ffffff"));
        set("--gx-bg", mix(4, "#fbfbfc"));
        set("--gx-bg-2", mix(7, "#f2f3f6"));
        set("--gx-side", mix(4, "#fbfbfc"));
        set("--gx-panel", mix(2, "#ffffff"));
        set("--gx-panel-solid", mix(2, "#ffffff"));
        set("--gx-elev", mix(2, "#ffffff"));
        set("--gx-card", mix(4, "#f9fafb"));
        set("--gx-card-hover", mix(7, "#f2f3f6"));
        set("--gx-glass", `rgba(${r}, ${g}, ${b}, .07)`);
        set("--gx-glass-2", `rgba(${r}, ${g}, ${b}, .13)`);
        set("--gx-line", `rgba(${r}, ${g}, ${b}, .16)`);
        set("--gx-line-2", `rgba(${r}, ${g}, ${b}, .28)`);
        set("--gx-pill", mix(8, "#f1f2f5"));
        set("--gx-pill-hov", `rgba(${r}, ${g}, ${b}, .09)`);
        set("--gx-pill-on", mix(16, "#dfe2e6"));
        set("--gx-pill-div", `rgba(${r}, ${g}, ${b}, .18)`);
        set("--gx-search-line", `rgba(${r}, ${g}, ${b}, .12)`);
        set("--gx-range-track", `rgba(${r}, ${g}, ${b}, .22)`);
        set("--gx-float", mix(2, "#ffffff"));
        set("--gx-viewer-bg", mix(5, "#f2f3f6"));
    }
    if (dark) {
        const ar = Math.round(r + (255 - r) * .55), ag = Math.round(g + (255 - g) * .55), ab = Math.round(b + (255 - b) * .55);
        set("--gx-skin-aura-rgb", `${ar}, ${ag}, ${ab}`);
    } else {
        set("--gx-skin-aura-rgb", `${r}, ${g}, ${b}`);
    }
}

/* ---------------- 通用：EXIF / 压缩包 / 下载 / 图片工具 ---------------- */

function downloadBlob(blob, filename) {
    try {
        const a = document.createElement("a");
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = filename || "download";
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { try { a.remove(); URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 1500);
        return true;
    } catch (e) { return false; }
}

function blobToDataURL(blob) {
    return new Promise((resolve, reject) => {
        try {
            const fr = new FileReader();
            fr.onload = () => resolve(String(fr.result || ""));
            fr.onerror = () => reject(new Error("读取失败"));
            fr.readAsDataURL(blob);
        } catch (e) { reject(e); }
    });
}

function loadImageEl(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("图片加载失败"));
        img.src = src;
    });
}

function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve) => {
        try { canvas.toBlob((b) => resolve(b), type || "image/jpeg", quality); }
        catch (e) { resolve(null); }
    });
}

async function sha256Hex(buffer) {
    try {
        if (window.crypto && window.crypto.subtle) {
            const d = await window.crypto.subtle.digest("SHA-256", buffer);
            return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
        }
    } catch (e) { /* ignore */ }
    // 兜底：FNV-1a 64 位（非加密但可用于判重）
    let h1 = 0x811c9dc5, h2 = 0x01000193;
    const u = new Uint8Array(buffer);
    for (let i = 0; i < u.length; i++) { h1 = Math.imul(h1 ^ u[i], 16777619) >>> 0; h2 = Math.imul(h2 + u[i], 2246822519) >>> 0; }
    return "fnv" + h1.toString(16) + h2.toString(16);
}

/* JPEG EXIF 解析（不依赖第三方库） */
function parseExifBuffer(buffer) {
    try {
        const u8 = new Uint8Array(buffer);
        const view = new DataView(buffer);
        if (u8.length < 20 || u8[0] !== 0xFF || u8[1] !== 0xD8) return null;
        let off = 2;
        let tiff = -1;
        while (off + 4 < u8.length) {
            if (u8[off] !== 0xFF) { off++; continue; }
            const marker = u8[off + 1];
            if (marker === 0xDA || marker === 0xD9) break;
            if (marker === 0x01 || (marker >= 0xD0 && marker <= 0xD8)) { off += 2; continue; }
            const len = view.getUint16(off + 2, false);
            if (len < 2) break;
            if (marker === 0xE1) {
                const p = off + 4;
                if (u8[p] === 0x45 && u8[p + 1] === 0x78 && u8[p + 2] === 0x69 && u8[p + 3] === 0x66 && u8[p + 4] === 0 && u8[p + 5] === 0) { tiff = p + 6; break; }
            }
            off += 2 + len;
        }
        if (tiff < 0 || tiff + 8 > u8.length) return null;
        const le = view.getUint16(tiff, false) === 0x4949;
        const u16 = (o) => view.getUint16(o, le);
        const u32 = (o) => view.getUint32(o, le);
        const i32 = (o) => view.getInt32(o, le);
        if (u16(tiff + 2) !== 0x002A) return null;
        const typeSize = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
        function readVal(entry, type, count, rawOff) {
            const size = (typeSize[type] || 1) * count;
            const dataOff = size <= 4 ? entry + 8 : tiff + rawOff;
            if (type === 2) {
                let s = "";
                for (let i = 0; i < count && dataOff + i < u8.length; i++) { const c = u8[dataOff + i]; if (c === 0) break; s += String.fromCharCode(c); }
                return s.trim();
            }
            if (type === 3) return count === 1 ? u16(dataOff) : Array.from({ length: count }, (_, i) => u16(dataOff + i * 2));
            if (type === 4) return count === 1 ? u32(dataOff) : Array.from({ length: count }, (_, i) => u32(dataOff + i * 4));
            if (type === 5 || type === 10) {
                const arr = [];
                for (let i = 0; i < count; i++) {
                    const a = type === 5 ? u32(dataOff + i * 8) : i32(dataOff + i * 8);
                    const b = type === 5 ? u32(dataOff + i * 8 + 4) : i32(dataOff + i * 8 + 4);
                    arr.push(b ? a / b : 0);
                }
                return count === 1 ? arr[0] : arr;
            }
            if (type === 1 || type === 7) return u8[dataOff];
            if (type === 9) return i32(dataOff);
            return null;
        }
        function readIFD(ifdOff) {
            const map = {};
            if (!ifdOff || ifdOff + 2 > u8.length) return map;
            const n = u16(ifdOff);
            for (let i = 0; i < n; i++) {
                const e = ifdOff + 2 + i * 12;
                if (e + 12 > u8.length) break;
                const tag = u16(e), type = u16(e + 2), count = u32(e + 4);
                const rawOff = u32(e + 8);
                try { map[tag] = readVal(e, type, count, rawOff); } catch (err) { /* ignore */ }
            }
            return map;
        }
        const ifd0Off = tiff + u32(tiff + 4);
        const ifd0 = readIFD(ifd0Off);
        const res = {};
        const make = ifd0[0x010F] || "", model = ifd0[0x0110] || "";
        if (make || model) res.camera = [make, model].filter(Boolean).join(" ").trim();
        let taken = ifd0[0x0132] || "";
        if (ifd0[0x8769]) {
            const ex = readIFD(tiff + ifd0[0x8769]);
            if (ex[0x9003]) taken = ex[0x9003];
            if (ex[0xA434]) res.lens = String(ex[0xA434]);
            if (ex[0x829A] != null) { const t = Number(ex[0x829A]); if (t > 0) res.shutter = t < 1 ? `1/${Math.round(1 / t)}s` : `${Math.round(t * 10) / 10}s`; }
            if (ex[0x829D] != null) res.aperture = `f/${Math.round(Number(ex[0x829D]) * 10) / 10}`;
            if (ex[0x8827] != null) res.iso = Array.isArray(ex[0x8827]) ? ex[0x8827][0] : Number(ex[0x8827]);
            if (ex[0x920A] != null) res.focal = `${Math.round(Number(ex[0x920A]) * 10) / 10}mm`;
        }
        if (taken) {
            const m = /^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(String(taken));
            if (m) {
                const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6]));
                if (!isNaN(d.getTime())) res.taken = d.getTime();
            }
        }
        if (ifd0[0x8825]) {
            const g = readIFD(tiff + ifd0[0x8825]);
            const latArr = g[0x0002], lngArr = g[0x0004];
            if (Array.isArray(latArr) && latArr.length >= 3 && Array.isArray(lngArr) && lngArr.length >= 3) {
                let lat = Number(latArr[0]) + Number(latArr[1]) / 60 + Number(latArr[2]) / 3600;
                let lng = Number(lngArr[0]) + Number(lngArr[1]) / 60 + Number(lngArr[2]) / 3600;
                if (String(g[0x0001] || "").toUpperCase().startsWith("S")) lat = -lat;
                if (String(g[0x0003] || "").toUpperCase().startsWith("W")) lng = -lng;
                if (isFinite(lat) && isFinite(lng) && (lat || lng)) res.gps = { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6, alt: g[0x0006] != null ? Math.round(Number(g[0x0006]) || 0) : null };
            }
        }
        return Object.keys(res).length ? res : null;
    } catch (e) { return null; }
}

/* 生成 ZIP（store 无压缩，浏览器端直接产出 Blob） */
function buildZipBlob(entries) {
    const enc = new TextEncoder();
    const crcTable = (() => {
        const t = new Uint32Array(256);
        for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; }
        return t;
    })();
    const crc32 = (u8) => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = crcTable[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    const parts = [];
    const central = [];
    let offset = 0;
    const now = new Date();
    const dosTime = ((now.getHours() & 0x1F) << 11) | ((now.getMinutes() & 0x3F) << 5) | ((now.getSeconds() / 2) & 0x1F);
    const dosDate = (((now.getFullYear() - 1980) & 0x7F) << 9) | (((now.getMonth() + 1) & 0x0F) << 5) | (now.getDate() & 0x1F);
    entries.forEach((ent) => {
        const nameBytes = enc.encode(ent.name);
        const data = ent.data instanceof Uint8Array ? ent.data : enc.encode(String(ent.data));
        const crc = crc32(data);
        const lh = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(lh.buffer);
        lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true); lv.setUint16(8, 0, true);
        lv.setUint16(10, dosTime, true); lv.setUint16(12, dosDate, true); lv.setUint32(14, crc, true);
        lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true); lv.setUint16(26, nameBytes.length, true); lv.setUint16(28, 0, true);
        lh.set(nameBytes, 30);
        parts.push(lh, data);
        const cd = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(cd.buffer);
        cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true); cv.setUint16(12, dosTime, true); cv.setUint16(14, dosDate, true);
        cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
        cv.setUint16(28, nameBytes.length, true); cv.setUint32(42, offset, true);
        cd.set(nameBytes, 46);
        central.push(cd);
        offset += lh.length + data.length;
    });
    const cdSize = central.reduce((a, b) => a + b.length, 0);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, entries.length, true); ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true); ev.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [end]), { type: "application/zip" });
}

async function fetchFileBuffer(url, maxBytes) {
    const headers = {};
    if (maxBytes) headers.Range = `bytes=0-${maxBytes - 1}`;
    const res = await fetch(url, { headers });
    if (!res.ok && res.status !== 206) throw new Error("读取失败");
    const buf = await res.arrayBuffer();
    return maxBytes ? buf.slice(0, maxBytes) : buf;
}

async function postJSON(url, payload) {
    try {
        const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload || {}) });
        return await res.json();
    } catch (e) {
        return { code: -1, msg: (e && e.message) || "网络错误" };
    }
}

async function apiReadDir(path) {
    const j = await postJSON("/api/file/readDir", { path });
    if (!j || j.code !== 0 || !Array.isArray(j.data)) return null;
    return j.data.filter((it) => it && it.name && !String(it.name).startsWith(".")).map((it) => ({
        name: typeof it.name === "string" ? it.name : String(it.name),
        isDir: !!it.isDir,
        updated: Number(it.updated) || 0
    }));
}

async function apiMkdir(path) {
    const fd = new FormData();
    fd.append("path", path);
    fd.append("isDir", "true");
    try {
        const res = await fetch("/api/file/putFile", { method: "POST", body: fd });
        const j = await res.json().catch(() => null);
        return !!(j && j.code === 0);
    } catch (e) { return false; }
}

async function apiPutFile(path, file, name) {
    const fd = new FormData();
    fd.append("path", path);
    fd.append("isDir", "false");
    fd.append("file", file, name || file.name || "image");
    try {
        const res = await fetch("/api/file/putFile", { method: "POST", body: fd });
        const j = await res.json().catch(() => null);
        return j && j.code === 0 ? { ok: true } : { ok: false, msg: (j && j.msg) || "上传失败" };
    } catch (e) { return { ok: false, msg: (e && e.message) || "上传失败" }; }
}

async function apiRemove(path) {
    const j = await postJSON("/api/file/removeFile", { path });
    return j && j.code === 0;
}

async function apiRename(path, newPath) {
    const j = await postJSON("/api/file/renameFile", { path, newPath });
    return j && j.code === 0;
}

async function apiExists(path) {
    const list = await apiReadDir(path);
    return !!list && list.length >= 0;
}

function pickUniqueName(existingLower, name) {
    if (!existingLower.has(name.toLowerCase())) return name;
    const ext = extOf(name);
    const base = baseName(name);
    for (let i = 2; i < 10000; i++) {
        const n = `${base}-${i}${ext ? "." + ext : ""}`;
        if (!existingLower.has(n.toLowerCase())) return n;
    }
    return `${base}-${uid().slice(-4)}${ext ? "." + ext : ""}`;
}

function siyuanIsDark() {
    try {
        const root = document.documentElement;
        const attr = (root.getAttribute("data-theme-mode") || "").toLowerCase();
        if (attr === "dark") return true;
        if (attr === "light") return false;
        const bg = getComputedStyle(root).getPropertyValue("--b3-theme-background").trim();
        const m = /rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(bg);
        if (m) {
            const lum = (0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3])) / 255;
            return lum < 0.45;
        }
        const body = document.body ? getComputedStyle(document.body).backgroundColor : "";
        const m2 = /rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(body || "");
        if (m2) {
            const lum = (0.2126 * Number(m2[1]) + 0.7152 * Number(m2[2]) + 0.0722 * Number(m2[3])) / 255;
            return lum < 0.45;
        }
        return false;
    } catch (e) { return false; }
}

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (e) {
        try {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand("copy");
            ta.remove();
            return ok;
        } catch (e2) { return false; }
    }
}

/* ------------------------------------------------------------------ *
 * 浮层：toast / 下拉 / 弹窗
 * ------------------------------------------------------------------ */

function ensureToastHost() {
    let host = document.querySelector(".gx-toasts");
    if (!host) {
        host = document.createElement("div");
        host.className = "gx-toasts";
        document.body.appendChild(host);
    }
    return host;
}

function toast(msg, tone) {
    const host = ensureToastHost();
    const el = document.createElement("div");
    el.className = "gx-toast" + (tone ? " is-" + tone : "");
    el.innerHTML = `<span class="gx-toast__dot"></span><span>${esc(msg)}</span>`;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add("is-in"));
    setTimeout(() => {
        el.classList.remove("is-in");
        el.classList.add("is-out");
        setTimeout(() => el.remove(), 260);
    }, 2300);
}

function closeGxPop() {
    document.querySelectorAll(".gx-pop").forEach((n) => n.remove());
    document.querySelectorAll(".gx-pop-anchor").forEach((n) => n.classList.remove("gx-pop-anchor"));
    if (window.__gxPopOff) {
        try { window.__gxPopOff(); } catch (e) { /* ignore */ }
        window.__gxPopOff = null;
    }
}

function gxPop(anchor, items, opts) {
    closeGxPop();
    const at = opts && opts.at;
    if (!anchor && !at) return;
    const pop = document.createElement("div");
    pop.className = "gx-pop";
    pop.innerHTML = items.map((it, i) => {
        if (it.sep) return `<div class="gx-pop__sep"></div>`;
        if (it.title) return `<div class="gx-pop__title">${esc(it.title)}</div>`;
        return `<button type="button" class="gx-pop__item${it.danger ? " is-danger" : ""}${it.on ? " is-on" : ""}" data-i="${i}">
            ${it.icon ? `<span class="gx-pop__ico">${it.icon}</span>` : ""}
            <span class="gx-pop__label">${esc(it.label)}</span>
            ${it.hint ? `<span class="gx-pop__hint">${esc(it.hint)}</span>` : ""}
            ${it.on ? `<span class="gx-pop__tick">${ICON.check}</span>` : ""}
        </button>`;
    }).join("");
    document.body.appendChild(pop);
    const pr = pop.getBoundingClientRect();
    let left, top;
    if (at) {
        // 右键菜单：直接出现在鼠标位置，贴边时自动往里收
        left = Math.min(Math.max(8, at.x), Math.max(8, window.innerWidth - pr.width - 8));
        top = Math.min(Math.max(8, at.y), Math.max(8, window.innerHeight - pr.height - 8));
    } else {
        anchor.classList.add("gx-pop-anchor");
        const r = anchor.getBoundingClientRect();
        left = r.right - pr.width;
        if (left < 8) left = r.left;
        left = Math.min(Math.max(8, left), Math.max(8, window.innerWidth - pr.width - 8));
        top = r.bottom + 6;
        if (top + pr.height > window.innerHeight - 8) top = Math.max(8, r.top - pr.height - 6);
    }
    pop.style.left = left + "px";
    pop.style.top = top + "px";
    const onDown = (ev) => {
        if (pop.contains(ev.target) || (anchor && !at && anchor.contains(ev.target))) return;
        closeGxPop();
    };
    const onKey = (ev) => {
        if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); closeGxPop(); }
    };
    setTimeout(() => {
        document.addEventListener("mousedown", onDown, true);
        document.addEventListener("keydown", onKey, true);
    }, 0);
    window.__gxPopOff = () => {
        document.removeEventListener("mousedown", onDown, true);
        document.removeEventListener("keydown", onKey, true);
    };
    pop.addEventListener("click", (ev) => {
        const btn = ev.target.closest ? ev.target.closest("[data-i]") : null;
        if (!btn) return;
        const it = items[Number(btn.dataset.i)];
        closeGxPop();
        if (it && it.run) it.run();
    });
}

function gxModal(opts) {
    // 同一时间只保留一个弹窗：先卸掉旧弹窗的全局键盘监听，避免遗留处理器
    if (typeof window.__gxModalOff === "function") { try { window.__gxModalOff(); } catch (e) { /* ignore */ } }
    window.__gxModalOff = null;
    document.querySelectorAll(".gx-modal").forEach((n) => n.remove());
    const root = document.createElement("div");
    root.className = "gx-modal";
    root.innerHTML = `
<div class="gx-modal__mask"></div>
<div class="gx-modal__card" style="${opts.width ? "width:" + opts.width : ""}">
    <div class="gx-modal__head">
        <div class="gx-modal__titlewrap">
            ${opts.icon ? `<span class="gx-modal__ico">${opts.icon}</span>` : ""}
            <div>
                <div class="gx-modal__title">${esc(opts.title || "")}</div>
                ${opts.sub ? `<div class="gx-modal__sub">${esc(opts.sub)}</div>` : ""}
            </div>
        </div>
        <button type="button" class="gx-modal__x" data-m="cancel">${ICON.close}</button>
    </div>
    <div class="gx-modal__body">${opts.body || ""}</div>
    <div class="gx-modal__foot">
        ${(opts.actions || []).map((a, i) => `<button type="button" class="gx-btn ${a.cls || ""}" data-m="act" data-i="${i}">${esc(a.label)}</button>`).join("")}
    </div>
</div>`;
    document.body.appendChild(root);
    requestAnimationFrame(() => root.classList.add("is-in"));
    let closed = false;
    const onKey = (ev) => {
        if (closed || !root.isConnected) return;
        const target = ev.target;
        if (ev.key === "Escape") {
            ev.preventDefault(); ev.stopPropagation();
            close();
            if (opts.onCancel) opts.onCancel();
            return;
        }
        if (ev.key !== "Enter" || opts.enterSubmit === false) return;
        // 输入框里回车 = 提交；多行文本框/按钮/下拉/其它输入控件保留自己的回车行为
        if (target && target.closest) {
            if (target.closest("textarea, button, select, a, [contenteditable='true']")) return;
            if (target.matches && target.matches("input") && !target.classList.contains("gx-input")) return;
        }
        const acts = opts.actions || [];
        const mainIdx = acts.findIndex((a) => (a.cls || "").includes("--primary"));
        if (mainIdx < 0) return;
        const main = acts[mainIdx];
        const btn = root.querySelector(`[data-m="act"][data-i="${mainIdx}"]`);
        if (btn && btn.disabled) return;
        ev.preventDefault();
        const keep = main.onClick ? main.onClick(root, close) : false;
        if (!keep) close();
    };
    const off = () => {
        document.removeEventListener("keydown", onKey, true);
        if (window.__gxModalOff === off) window.__gxModalOff = null;
    };
    const close = () => {
        if (closed) return;
        closed = true;
        off();
        root.classList.remove("is-in");
        setTimeout(() => root.remove(), 170);
    };
    window.__gxModalOff = off;
    // 键盘监听挂在 document 上：没有输入框的确认框/主题弹窗也能用 Esc 取消
    document.addEventListener("keydown", onKey, true);
    root.addEventListener("click", (ev) => {
        if (closed) return;
        if (ev.target.classList.contains("gx-modal__mask")) { close(); if (opts.onCancel) opts.onCancel(); return; }
        const t = ev.target.closest ? ev.target.closest("[data-m]") : null;
        if (!t) return;
        if (t.dataset.m === "cancel") { close(); if (opts.onCancel) opts.onCancel(); return; }
        if (t.dataset.m === "act") {
            const a = (opts.actions || [])[Number(t.dataset.i)];
            if (!a) return;
            const keep = a.onClick ? a.onClick(root, close) : false;
            if (!keep) close();
        }
    });
    setTimeout(() => {
        if (!root.isConnected) return;
        const inp = root.querySelector("input.gx-input");
        if (inp) { try { inp.focus(); inp.select(); } catch (e) { /* ignore */ } return; }
        const card = root.querySelector(".gx-modal__card");
        if (card) { card.tabIndex = -1; try { card.focus({ preventScroll: true }); } catch (e) { try { card.focus(); } catch (e2) { /* ignore */ } } }
    }, 40);
    return { root, close };
}

function confirmDialog(opts) {
    return new Promise((resolve) => {
        gxModal({
            title: opts.title || "确认操作",
            sub: opts.sub || "",
            icon: opts.icon || ICON.trash,
            width: opts.width || "420px",
            body: `<div class="gx-confirm"><p>${opts.html || esc(opts.text || "")}</p></div>`,
            actions: [
                { label: "取消", cls: "gx-btn--ghost", onClick: () => resolve(false) },
                { label: opts.okLabel || "确定", cls: opts.danger === false ? "gx-btn--primary" : "gx-btn--danger", onClick: () => { resolve(true); } }
            ],
            onCancel: () => resolve(false)
        });
    });
}

function promptDialog(opts) {
    return new Promise((resolve) => {
        let done = false;
        const finish = (v) => { if (done) return; done = true; resolve(v); };
        const check = (root) => {
            const inp = root.querySelector(".gx-input");
            const v = (inp && inp.value || "").trim();
            if (!v) { inp && inp.classList.add("is-err"); return null; }
            if (opts.validate) {
                const vr = opts.validate(v);
                if (vr !== true) { toast(typeof vr === "string" && vr ? vr : (opts.validateMsg || "名称不合法"), "error"); inp && inp.classList.add("is-err"); return null; }
            }
            return v;
        };
        gxModal({
            title: opts.title,
            sub: opts.sub || "",
            icon: opts.icon || ICON.folder,
            body: `<div class="gx-field">
                <label class="gx-field__label">${esc(opts.label || "")}</label>
                <input class="gx-input" type="text" value="${esc(opts.value || "")}" placeholder="${esc(opts.placeholder || "")}" maxlength="48" spellcheck="false">
                ${opts.hint ? `<div class="gx-field__hint">${esc(opts.hint)}</div>` : ""}
            </div>`,
            actions: [
                { label: "取消", cls: "gx-btn--ghost", onClick: () => finish(null) },
                {
                    label: opts.okLabel || "确定", cls: "gx-btn--primary", onClick: (root) => {
                        const v = check(root);
                        if (v == null) return true;
                        finish(v);
                    }
                }
            ],
            onCancel: () => finish(null)
        });
    });
}

/* ================================================================== *
 * GalleryApp：图库面板
 * ================================================================== */

class GalleryApp {
    constructor(plugin, el) {
        this.plugin = plugin;
        this.el = el;
        this.meta = plugin.meta;
        this.ui = this.meta.ui;
        const cached = GX_LAST;
        this.albums = cached ? cached.albums : [];
        this.all = cached ? cached.all : [];
        this.list = [];
        this.view = { type: "all", album: "" };
        this.activeTag = "";
        this.search = "";
        this.loading = !cached;
        this.error = "";
        this.selection = new Set();
        this.selectMode = false;
        this.dims = {};
        this.viewer = null;
        this.uploading = 0;
        this._searchTimer = null;
        this._bound = {};
        this.filter = { from: "", to: "", format: "", dim: "", favOnly: false, tag: "any" };
        this.exifBusy = false;
        this.mount();
        this.bindEvents();
        this.applyTheme();
        if (cached) {
            this.renderAll();
            this.refresh(true, true);
        } else {
            this.refresh();
        }
    }

    dataSig() {
        return this.albums.map((a) => a.name + ":" + a.files.map((f) => f.name + "@" + f.updated).join(",")).join("|");
    }

    /* ---------------- 主题 ---------------- */

    resolveTheme() {
        const t = this.ui.theme || "auto";
        if (t === "dark") return "dark";
        if (t === "light") return "light";
        return siyuanIsDark() ? "dark" : "light";
    }

    /** 页签被拖出成独立窗口时，面板紧贴窗口顶部（0px），macOS 左上角红绿灯会盖住关闭按钮。 */
    isPopout() {
        try {
            if (!this.el || !this.el.isConnected) return false;
            const r = this.el.getBoundingClientRect();
            return r.top < 12;
        } catch (e) { return false; }
    }

    syncPopout() {
        const p = this.isPopout();
        if (this.el) this.el.classList.toggle("is-popout", p);
        const v = document.querySelector(".gx-viewer");
        if (v) v.classList.toggle("is-popout", p);
        return p;
    }

    applyTheme() {
        this.syncPopout();
        const theme = this.resolveTheme();
        const skin = (this.ui && this.ui.skin) || "mono";
        if (this.el) {
            this.el.setAttribute("data-gx-theme", theme);
            this.el.setAttribute("data-gx-skin", skin);
        }
        try {
            document.documentElement.setAttribute("data-gx-theme", theme);
            applyGxSkinVars(this.ui, theme === "dark");
        } catch (e) { /* ignore */ }
        const v = document.querySelector(".gx-viewer");
        if (v) v.setAttribute("data-gx-theme", theme);
    }

    /* ---------------- 骨架 ---------------- */

    mount() {
        this.el.className = "gx-app";
        const uid = "gx" + Math.random().toString(36).slice(2, 7);
        this.el.innerHTML = `
<div class="gx-aurora" aria-hidden="true">
    <i class="gx-aurora__b gx-aurora__b--1"></i>
    <i class="gx-aurora__b gx-aurora__b--2"></i>
    <i class="gx-aurora__b gx-aurora__b--3"></i>
</div>
<aside class="gx-side">
    <div class="gx-brand">
        <span class="gx-brand__badge"><i class="gx-brand__aura" aria-hidden="true"></i><span class="gx-brand__mark" data-role="brandmark"><svg class="gx-brand__svg" viewBox="-8 8 116 100" aria-hidden="true"><g stroke-linejoin="round" fill="none"><path d="M55 44 L78 72 L37 72 Z" fill="rgba(255,255,255,.55)" stroke="rgba(255,255,255,.55)" stroke-width="9"/><path d="M41 40 L63 72 L21 72 Z" fill="#fff" stroke="#fff" stroke-width="10"/><circle cx="65" cy="30" r="8.5" fill="#fff"/></g></svg></span></span>
        <span class="gx-brand__txt">
            <span class="gx-brand__name">光影图库</span>
        </span>
    </div>
    <div class="gx-side__scroll">
        <nav class="gx-nav" data-role="nav"></nav>
        <div class="gx-side__label">
            <span>相册</span>
            <button type="button" class="gx-mini" data-act="album-add" title="新建相册">${ICON.plus}</button>
        </div>
        <div class="gx-albums" data-role="albums"></div>
        <div class="gx-side__label" data-role="smart-label">
            <span>智能相册</span>
            <button type="button" class="gx-mini" data-act="smart-add" title="新建智能相册">${ICON.plus}</button>
        </div>
        <div class="gx-smart" data-role="smart"></div>
        <div class="gx-side__label" data-role="tags-label">
            <span>标签</span>
        </div>
        <div class="gx-tagcloud" data-role="tags"></div>
    </div>
    <div class="gx-side__foot">
        <div class="gx-scene" aria-hidden="true">
            <svg class="gx-scene__art" viewBox="0 0 228 64" preserveAspectRatio="xMidYMid slice" fill="none">
                <defs>
                    <clipPath id="${uid}Clip"><rect width="228" height="64"/></clipPath>
                </defs>
                <g clip-path="url(#${uid}Clip)">
                    <g class="gx-scene__sun">
                        <g class="gx-scene__rays">
                            <path d="M42 5v3"/><path d="M42 30v3"/><path d="M28 19h3"/><path d="M53 19h3"/>
                            <path d="M50.1 10.9l2.1-2.1"/><path d="M50.1 27.1l2.1 2.1"/><path d="M33.9 27.1l-2.1 2.1"/><path d="M33.9 10.9l-2.1-2.1"/>
                        </g>
                        <circle class="gx-scene__sunbody" cx="42" cy="19" r="8"/>
                        <circle class="gx-scene__face" cx="39.2" cy="18" r="1.05"/>
                        <circle class="gx-scene__face" cx="44.8" cy="18" r="1.05"/>
                        <path class="gx-scene__smile" d="M39.2 22.8c1.6 1.8 4 1.8 5.6 0"/>
                    </g>
                    <g class="gx-scene__cloud">
                        <circle class="gx-scene__cloudbody" cx="166" cy="20" r="7.5"/>
                        <circle class="gx-scene__cloudbody" cx="175" cy="15.5" r="8.5"/>
                        <circle class="gx-scene__cloudbody" cx="184" cy="20" r="7"/>
                        <rect class="gx-scene__cloudbody" x="158.5" y="19" width="32.5" height="10" rx="5"/>
                    </g>
                    <g class="gx-scene__drop gx-scene__drop--1"><path d="M166 28c1.1 1.8 1.7 2.7 1.7 3.5a1.7 1.7 0 0 1-3.4 0c0-.8.6-1.7 1.7-3.5z"/></g>
                    <g class="gx-scene__drop gx-scene__drop--2"><path d="M174 30c1 1.6 1.5 2.4 1.5 3.1a1.5 1.5 0 0 1-3 0c0-.7.5-1.5 1.5-3.1z"/></g>
                    <g class="gx-scene__drop gx-scene__drop--3"><path d="M183 28c1.1 1.8 1.7 2.7 1.7 3.5a1.7 1.7 0 0 1-3.4 0c0-.8.6-1.7 1.7-3.5z"/></g>
                    <g class="gx-scene__birds"><path d="M106 15q2.8-2.8 5.6 0q2.8-2.8 5.6 0"/><path d="M121 21q2-2 4 0q2-2 4 0" opacity=".75"/></g>
                    <path class="gx-scene__hill--far" d="M-10 46Q6 40 18 35Q22 33 26 35Q38 41 50 46Q62 40 74 30Q78 27 82 30Q96 40 112 46Q120 43 130 45L130 46Z"/>
                    <path class="gx-scene__hill--mid" d="M2 46Q16 41 26 33Q31 29.5 36 33Q48 41 62 46Z"/>
                    <path class="gx-scene__snow" d="M26 33Q31 29.5 36 33Q33.5 35.5 31 34.5Q28.5 35.5 26 33Z"/>
                    <path class="gx-scene__hill--near" d="M58 46Q72 40 84 33Q88 30 92 33Q104 40 120 46Z"/>
                    <path class="gx-scene__snow" d="M84 33Q88 30 92 33Q89.5 35.5 88 34.5Q86.5 35.5 84 33Z"/>
                    <rect class="gx-scene__sea" x="0" y="43" width="228" height="21"/>
                    <rect class="gx-scene__mist" x="22" y="39.5" width="26" height="3" rx="1.5"/>
                    <g class="gx-scene__boat"><path class="gx-scene__sail" d="M146 44L146 33L155 43Z"/><path class="gx-scene__hull" d="M139 44h18l-2.8 4h-12.4z"/></g>
                    <g class="gx-scene__wave gx-scene__wave--back"><path d="M-40 49 q9 -4.5 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0"/></g>
                    <g class="gx-scene__wave gx-scene__wave--mid"><path d="M-40 54 q9 -4.5 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0"/></g>
                    <g class="gx-scene__wave gx-scene__wave--front"><path d="M-40 59 q9 -4.5 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0"/></g>
                </g>
            </svg>
        </div>
        <div class="gx-side__body">
            <div class="gx-side__stats" data-role="stats"></div>
            <div class="gx-side__tools">
                <button type="button" class="gx-mini" data-act="dupes" title="查找重复图片">${ICON.duplicate}</button>
                <button type="button" class="gx-mini" data-act="ai-settings" title="AI 与文字识别设置">${ICON.gear}</button>
                <button type="button" class="gx-mini" data-act="theme" title="外观：模式与主题">${ICON.palette}</button>
            </div>
        </div>
    </div>
</aside>
<main class="gx-main">
    <header class="gx-top">
        <label class="gx-search">
            ${ICON.search}
            <input type="text" data-role="search" placeholder="搜索文件名、相册、标签…" spellcheck="false" autocomplete="off">
            <kbd class="gx-search__kbd" aria-hidden="true">⌘F</kbd>
            <button type="button" class="gx-search__clear" data-act="search-clear" hidden>${ICON.close}</button>
        </label>
        <div class="gx-top__actions">
            <div class="gx-seg" data-role="viewseg">
                <button type="button" data-act="view" data-view="masonry" title="瀑布流">${ICON.masonry}</button>
                <button type="button" data-act="view" data-view="grid" title="网格">${ICON.grid}</button>
                <button type="button" data-act="view" data-view="list" title="列表">${ICON.list}</button>
                <button type="button" data-act="view" data-view="timeline" title="时间线">${ICON.clock2}</button>
            </div>
            <button type="button" class="gx-btn gx-btn--icon gx-btn--bare" data-act="sort" title="排序"><span class="gx-sortico">${ICON.up}${ICON.down}</span></button>
            <div class="gx-pill">
                <button type="button" class="gx-btn gx-btn--icon" data-act="upload" title="上传图片 / 视频">${ICON.upload}</button>
                <button type="button" class="gx-btn gx-btn--icon" data-act="paste" title="粘贴剪贴板图片">${ICON.paste}</button>
                <button type="button" class="gx-btn gx-btn--icon gx-btn--auto${this.ui.autoPaste ? " is-on" : ""}" data-act="auto-paste" aria-pressed="${this.ui.autoPaste ? "true" : "false"}" title="自动粘贴模式：复制图片后自动存进图库">${ICON.bolt}</button>
            </div>
            <div class="gx-pill">
                <button type="button" class="gx-btn gx-btn--icon" data-act="slideshow" title="幻灯片放映">${ICON.play}</button>
                <button type="button" class="gx-btn gx-btn--icon" data-act="select" title="批量选择">${ICON.select}</button>
                <button type="button" class="gx-btn gx-btn--icon" data-act="refresh" title="刷新">${ICON.refresh}</button>
            </div>
        </div>
    </header>
    <div class="gx-strip" data-role="strip"></div>
    <section class="gx-stage">
        <div class="gx-head">
            <div class="gx-head__text" data-role="headtext"></div>
            <div class="gx-head__tools">
                <div class="gx-pill gx-head__toolpill">
                    <button type="button" class="gx-btn gx-head__tool" data-act="filter" title="多条件筛选">${ICON.filter}<span>筛选</span></button>
                    <button type="button" class="gx-btn gx-head__tool" data-act="export" title="导出相册 / 当前列表">${ICON.download}<span>导出</span></button>
                </div>
                <div class="gx-slider" title="卡片大小">
                    <span class="gx-slider__ico">${ICON.image}</span>
                    <input type="range" min="1" max="5" step="1" data-role="size">
                </div>
            </div>
        </div>
        <div class="gx-selbar" data-role="selbar" hidden></div>
        <div class="gx-content" data-role="content"></div>
    </section>
</main>
<div class="gx-drop" data-role="drop">
    <div class="gx-drop__card">
        <span class="gx-drop__ico">${ICON.upload}</span>
        <div class="gx-drop__title">松手即上传</div>
        <div class="gx-drop__sub" data-role="droptext"></div>
    </div>
</div>
<input type="file" accept="image/*,video/*" multiple hidden data-role="file">
`;
        this.$ = (sel) => this.el.querySelector(sel);
        this.$$ = (sel) => Array.from(this.el.querySelectorAll(sel));
        this.sizeRange = this.$('[data-role="size"]');
        this.sizeRange.value = String(this.sizeLevel());
        this.syncViewSeg();
    }

    sizeLevel() {
        const w = Number(this.ui.size) || 240;
        const levels = [160, 220, 280, 360, 460];
        let best = 0;
        levels.forEach((v, i) => { if (Math.abs(v - w) < Math.abs(levels[best] - w)) best = i; });
        return best + 1;
    }

    cardWidth() {
        const levels = [160, 220, 280, 360, 460];
        const idx = Math.min(5, Math.max(1, Number(this.sizeRange && this.sizeRange.value) || this.sizeLevel()));
        return levels[idx - 1];
    }

    syncViewSeg() {
        if (!this.el) return;
        this.$$('[data-act="view"]').forEach((b) => b.classList.toggle("is-on", b.dataset.view === this.ui.view));
    }

    /* ---------------- 数据 ---------------- */

    async refresh(silent, skipIfSame) {
        const prevSig = this.dataSig();
        if (!silent) { this.loading = true; this.renderContent(); }
        let dirs = await apiReadDir(ROOT);
        if (dirs === null) {
            await apiMkdir(ROOT);
            dirs = [];
        }
        let albumNames = dirs.filter((d) => d.isDir && d.name !== "_trash").map((d) => d.name).sort((a, b) => a.localeCompare(b, "zh-CN"));
        if (!albumNames.length) {
            await apiMkdir(ROOT + "/" + DEFAULT_ALBUM);
            albumNames = [DEFAULT_ALBUM];
        }
        let readFailed = false;
        const albums = await Promise.all(albumNames.map(async (name) => {
            const items = await apiReadDir(ROOT + "/" + name);
            if (items === null) readFailed = true;
            const files = (items || []).filter((it) => !it.isDir && (isImg(it.name) || isVid(it.name)))
                .map((it) => ({ name: it.name, album: name, updated: it.updated }));
            return { name, files };
        }));
        this.albums = albums;
        this.all = [].concat(...albums.map((a) => a.files));
        GX_LAST = { albums, all: this.all };
        if (!readFailed) this.pruneMeta();
        if (this.view.type === "album" && !albums.some((a) => a.name === this.view.album)) {
            this.view = { type: "all", album: "" };
        }
        this.loading = false;
        if (skipIfSame && prevSig === this.dataSig()) return;
        this.renderAll();
        if (this.view.type === "map" || this.ui.view === "timeline") this.preloadExif();
    }

    albumOf(name) {
        return this.albums.find((a) => a.name === name);
    }

    currentAlbumName() {
        if (this.view.type === "album" && this.view.album) return this.view.album;
        return this.albums.length ? this.albums[0].name : DEFAULT_ALBUM;
    }

    isFav(f) {
        return !!(this.meta.favorites && this.meta.favorites[keyOf(f)]);
    }

    tagsOf(f) {
        const t = this.meta.tags && this.meta.tags[keyOf(f)];
        return Array.isArray(t) ? t : [];
    }

    allTags() {
        const map = {};
        this.all.forEach((f) => {
            this.tagsOf(f).forEach((t) => { map[t] = (map[t] || 0) + 1; });
        });
        return Object.keys(map).sort((a, b) => a.localeCompare(b, "zh-CN")).map((name) => ({ name, count: map[name] }));
    }

    /** 清掉外部删除/改名后残留的收藏与标签记录（读取目录失败时跳过，避免误删） */
    pruneMeta() {
        const keys = new Set(this.all.map(keyOf));
        (this.meta.trash || []).forEach((t) => {
            if (!t) return;
            // 新版本把回收站条目的元数据迁到 trash:<id>，旧版本可能还留在 原相册/文件名 下，两种都保留
            if (t.id) keys.add("trash:" + t.id);
            if (t.album && t.name) keys.add(t.album + "/" + t.name);
        });
        let changed = false;
        ["favorites", "tags", "sizes", "descriptions", "ocr", "exif", "fileSizes", "hashes"].forEach((field) => {
            const map = this.meta[field];
            if (!map || typeof map !== "object") return;
            Object.keys(map).forEach((k) => { if (!keys.has(k)) { delete map[k]; changed = true; } });
        });
        if (this.meta.covers && typeof this.meta.covers === "object") {
            Object.keys(this.meta.covers).forEach((al) => {
                const a = this.albums.find((x) => x.name === al);
                const k = this.meta.covers[al];
                if (!a || !a.files.some((f) => keyOf(f) === k)) { delete this.meta.covers[al]; changed = true; }
            });
        }
        if (changed) this.plugin.saveMeta();
    }

    saveMetaDebounced() {
        clearTimeout(this._metaTimer);
        this._metaTimer = setTimeout(() => this.plugin.saveMeta(), 250);
    }

    setUi(patch) {
        Object.assign(this.ui, patch);
        this.plugin.saveMeta();
    }

    /* ---------------- 视图计算 ---------------- */

    dateOf(f) {
        const ex = this.meta.exif && this.meta.exif[keyOf(f)];
        return (ex && ex.taken) || f.updated || 0;
    }

    formatOf(f) {
        const e = extOf(f.name);
        return e === "jpeg" ? "jpg" : e;
    }

    trashList() {
        return (Array.isArray(this.meta.trash) ? this.meta.trash : []).slice()
            .sort((a, b) => (b.at || 0) - (a.at || 0))
            .map((t) => ({ name: t.name, album: t.album, updated: t.at || 0, trashId: t.id, trashFile: t.file, isTrash: true }));
    }

    smartFiles(sa) {
        if (!sa) return [];
        const r = sa.rules || {};
        const tagNeed = (r.tags || []).map((t) => String(t).trim()).filter(Boolean);
        const tagMode = r.tagMode === "all" ? "all" : "any";
        const fromTs = r.from ? new Date(r.from + "T00:00:00").getTime() : 0;
        const toTs = r.to ? new Date(r.to + "T23:59:59").getTime() : 0;
        const fmt = String(r.format || "").toLowerCase();
        return this.all.filter((f) => {
            const tags = this.tagsOf(f);
            if (tagNeed.length) {
                if (tagMode === "all" ? !tagNeed.every((t) => tags.includes(t)) : !tagNeed.some((t) => tags.includes(t))) return false;
            }
            if (r.untagged && tags.length) return false;
            if (r.fav && !this.isFav(f)) return false;
            if (r.album && f.album !== r.album) return false;
            if (fmt) {
                const fo = this.formatOf(f);
                if (fmt === "video" ? !isVid(f.name) : fmt === "image" ? !isImg(f.name) : fo !== fmt) return false;
            }
            const d = this.dateOf(f);
            if (fromTs && d < fromTs) return false;
            if (toTs && d > toTs) return false;
            return true;
        });
    }

    filterActiveCount() {
        const fl = this.filter || {};
        let n = 0;
        ["from", "to", "format", "dim", "tag"].forEach((k) => { if (fl[k] && !(k === "tag" && fl[k] === "any")) n++; });
        if (fl.favOnly) n++;
        return n;
    }

    matchesFilter(f) {
        const fl = this.filter || {};
        if (fl.from || fl.to) {
            const d = this.dateOf(f);
            if (fl.from && d < new Date(fl.from + "T00:00:00").getTime()) return false;
            if (fl.to && d > new Date(fl.to + "T23:59:59").getTime()) return false;
        }
        if (fl.format) {
            const fo = this.formatOf(f);
            if (fl.format === "video" ? !isVid(f.name) : fl.format === "image" ? !isImg(f.name) : fl.format === "jpg" ? !(fo === "jpg" || fo === "jpeg") : fo !== fl.format) return false;
        }
        if (fl.dim) {
            const sz = this.meta.sizes && this.meta.sizes[keyOf(f)];
            const maxW = Array.isArray(sz) ? Math.max(sz[0], sz[1]) : 0;
            if (fl.dim === "big" && !(maxW >= 2400)) return false;
            if (fl.dim === "mid" && !(maxW >= 1200 && maxW < 2400)) return false;
            if (fl.dim === "small" && !(maxW > 0 && maxW < 1200)) return false;
        }
        if (fl.favOnly && !this.isFav(f)) return false;
        if (fl.tag === "tagged" && !this.tagsOf(f).length) return false;
        if (fl.tag === "untagged" && this.tagsOf(f).length) return false;
        return true;
    }

    computeList() {
        const v = this.view;
        let arr = v.type === "trash" ? this.trashList() : this.all.slice();
        if (v.type === "album") arr = arr.filter((f) => f.album === v.album);
        else if (v.type === "fav") arr = arr.filter((f) => this.isFav(f));
        else if (v.type === "recent") {
            arr.sort((a, b) => b.updated - a.updated);
            arr = arr.slice(0, 60);
        } else if (v.type === "smart") {
            const sa = (this.meta.smartAlbums || []).find((x) => x.id === v.album);
            arr = sa ? this.smartFiles(sa) : [];
        } else if (v.type === "map") {
            arr = arr.filter((f) => isImg(f.name) && !!(this.meta.exif && this.meta.exif[keyOf(f)] && this.meta.exif[keyOf(f)].gps));
        }
        if (this.activeTag) arr = arr.filter((f) => this.tagsOf(f).includes(this.activeTag));
        if (this.filterActiveCount() && v.type !== "map") arr = arr.filter((f) => this.matchesFilter(f));
        const q = this.search.trim().toLowerCase();
        if (q) {
            arr = arr.filter((f) => {
                const k = keyOf(f);
                const extra = [
                    (this.meta.descriptions && this.meta.descriptions[k]) || "",
                    (this.meta.ocr && this.meta.ocr[k]) || "",
                    (this.meta.exif && this.meta.exif[k] && this.meta.exif[k].camera) || ""
                ].join(" ");
                return f.name.toLowerCase().includes(q) || f.album.toLowerCase().includes(q) || this.tagsOf(f).join(" ").toLowerCase().includes(q) || extra.toLowerCase().includes(q);
            });
        }
        const sort = this.ui.sort || "new";
        const cmpName = (a, b) => a.name.localeCompare(b.name, "zh-CN", { numeric: true });
        if (sort === "name") arr.sort(cmpName);
        else if (sort === "nameDesc") arr.sort((a, b) => cmpName(b, a));
        else if (sort === "old") arr.sort((a, b) => a.updated - b.updated || cmpName(a, b));
        else if (sort === "shotNew") arr.sort((a, b) => this.dateOf(b) - this.dateOf(a) || cmpName(a, b));
        else if (sort === "shotOld") arr.sort((a, b) => this.dateOf(a) - this.dateOf(b) || cmpName(a, b));
        else if (v.type === "recent") { /* 已按时间截取 */ }
        else if (this.ui.view === "timeline" && v.type !== "near") arr.sort((a, b) => this.dateOf(b) - this.dateOf(a) || cmpName(a, b));
        else arr.sort((a, b) => b.updated - a.updated || cmpName(a, b));
        return arr;
    }

    viewTitle() {
        const v = this.view;
        if (v.type === "album") return v.album || "全部照片";
        if (v.type === "fav") return "收藏";
        if (v.type === "recent") return "最近添加";
        if (v.type === "trash") return "回收站";
        if (v.type === "map") return "照片地图";
        if (v.type === "smart") {
            const sa = (this.meta.smartAlbums || []).find((x) => x.id === v.album);
            return sa ? sa.name : "智能相册";
        }
        return "全部照片";
    }

    /* ---------------- 渲染：侧栏 ---------------- */

    renderSide() {
        const favCount = this.all.filter((f) => this.isFav(f)).length;
        const gpsCount = this.all.filter((f) => { const ex = this.meta.exif && this.meta.exif[keyOf(f)]; return !!(ex && ex.gps); }).length;
        const trashN = Array.isArray(this.meta.trash) ? this.meta.trash.length : 0;
        const nav = [
            { key: "all", label: "全部照片", icon: ICON.image, count: this.all.length },
            { key: "fav", label: "收藏", icon: ICON.heart, count: favCount },
            { key: "recent", label: "最近添加", icon: ICON.clock, count: Math.min(this.all.length, 60) },
            { key: "map", label: "照片地图", icon: ICON.mapPin, count: gpsCount },
            { key: "trash", label: "回收站", icon: ICON.trash, count: trashN }
        ];
        this.$('[data-role="nav"]').innerHTML = nav.map((n) => `
<button type="button" class="gx-nav__item${this.view.type === n.key && !this.activeTag ? " is-on" : ""}${this.view.type === n.key ? " is-active" : ""}${n.key === "trash" ? " gx-nav__item--trash" : ""}" data-nav="${n.key}">
    <span class="gx-nav__ico">${n.icon}</span>
    <span class="gx-nav__label">${esc(n.label)}</span>
    <span class="gx-nav__count">${n.count}</span>
</button>`).join("");

        this.$('[data-role="albums"]').innerHTML = this.albums.map((a) => {
            const on = this.view.type === "album" && this.view.album === a.name;
            const coverKey = this.meta.covers && this.meta.covers[a.name];
            const cover = (coverKey && a.files.find((f) => keyOf(f) === coverKey)) || a.files.find((f) => isImg(f.name));
            const coverHTML = cover
                ? `<img src="${urlOf(cover)}" loading="eager" decoding="async" alt="">`
                : `<span class="gx-album__ph">${ICON.folder}</span>`;
            return `<div class="gx-album${on ? " is-on" : ""}" data-album="${esc(a.name)}" data-album-drop="${esc(a.name)}" role="button" tabindex="0" title="${esc(a.name)}">
    <span class="gx-album__cover">${coverHTML}</span>
    <span class="gx-album__txt">
        <span class="gx-album__name">${esc(a.name)}</span>
        <span class="gx-album__count">${a.files.length} 项</span>
    </span>
    <button type="button" class="gx-album__more" data-act="album-more" data-album="${esc(a.name)}" title="相册操作">${ICON.more}</button>
</div>`;
        }).join("");

        const smarts = Array.isArray(this.meta.smartAlbums) ? this.meta.smartAlbums : [];
        this.$('[data-role="smart"]').innerHTML = smarts.map((sa) => {
            const on = this.view.type === "smart" && this.view.album === sa.id;
            return `<div class="gx-smart__item${on ? " is-on" : ""}" data-smart="${esc(sa.id)}" role="button" tabindex="0" title="${esc(sa.name)}">
    <span class="gx-nav__ico">${ICON.sparkle}</span>
    <span class="gx-nav__label">${esc(sa.name)}</span>
    <span class="gx-nav__count">${this.smartFiles(sa).length}</span>
    <button type="button" class="gx-album__more" data-act="smart-more" data-smart="${esc(sa.id)}" title="智能相册操作">${ICON.more}</button>
</div>`;
        }).join("");

        const tags = this.allTags();
        const tagBox = this.$('[data-role="tags"]');
        const labelBox = this.$('[data-role="tags-label"]');
        tagBox.innerHTML = tags.length
            ? tags.map((t) => `<button type="button" class="gx-tag${this.activeTag === t.name ? " is-on" : ""}" data-tag="${esc(t.name)}">#${esc(t.name)}<em>${t.count}</em></button>`).join("")
            : `<div class="gx-side__hint">在灯箱信息栏给照片加标签</div>`;
        labelBox.style.display = tags.length ? "" : "none";

        const photoN = this.all.filter((f) => isImg(f.name)).length;
        const videoN = this.all.length - photoN;
        this.$('[data-role="stats"]').innerHTML = `<span class="gx-stat"><b>${photoN}</b> 张照片</span>${videoN ? `<span class="gx-stat"><b>${videoN}</b> 个视频</span>` : ""}<span class="gx-stat"><b>${this.albums.length}</b> 个相册</span>`;
    }

    renderStrip() {
        const items = [
            `<button type="button" class="gx-chip${this.view.type === "all" && !this.activeTag ? " is-on" : ""}" data-nav="all">全部 ${this.all.length}</button>`,
            `<button type="button" class="gx-chip${this.view.type === "fav" ? " is-on" : ""}" data-nav="fav">收藏 ${this.all.filter((f) => this.isFav(f)).length}</button>`,
            `<button type="button" class="gx-chip${this.view.type === "recent" ? " is-on" : ""}" data-nav="recent">最近</button>`
        ].concat(this.albums.map((a) => `<button type="button" class="gx-chip${this.view.type === "album" && this.view.album === a.name ? " is-on" : ""}" data-album="${esc(a.name)}">${esc(a.name)} <em>${a.files.length}</em></button>`));
        if (this.allTags().length && this.activeTag) {
            items.push(`<button type="button" class="gx-chip gx-chip--tag is-on" data-act="clear-tag">#${esc(this.activeTag)} ${ICON.close}</button>`);
        }
        if (this.view.type === "smart") {
            const sa = (this.meta.smartAlbums || []).find((x) => x.id === this.view.album);
            if (sa) items.push(`<button type="button" class="gx-chip gx-chip--tag is-on" data-act="smart-edit-cur">智能：${esc(sa.name)} ${ICON.edit}</button>`);
        }
        this.$('[data-role="strip"]').innerHTML = items.join("");
    }

    /* ---------------- 渲染：内容区 ---------------- */

    renderAll() {
        this.list = this.computeList();
        this.renderSide();
        this.renderStrip();
        this.renderHead();
        this.renderSelbar();
        this.renderContent();
        this.syncViewSeg();
        this.applyTheme();
        this.syncDropText();
    }

    renderHead() {
        const n = this.list.length;
        const parts = [`<span class="gx-head__title">${esc(this.viewTitle())}</span>`];
        parts.push(`<span class="gx-head__count">${n} 项</span>`);
        if (this.activeTag) parts.push(`<button type="button" class="gx-head__pill" data-act="clear-tag">#${esc(this.activeTag)} ${ICON.close}</button>`);
        if (this.search.trim()) parts.push(`<button type="button" class="gx-head__pill" data-act="search-clear">搜索：${esc(this.search.trim())} ${ICON.close}</button>`);
        const fn = this.filterActiveCount();
        if (fn) parts.push(`<button type="button" class="gx-head__pill" data-act="filter-clear" title="清除筛选">筛选 ${fn} 项 ${ICON.close}</button>`);
        if (this.view.type === "trash" && n) parts.push(`<button type="button" class="gx-head__pill gx-head__pill--danger" data-act="trash-empty">清空回收站</button>`);
        if (this.view.type === "smart") {
            const sa = (this.meta.smartAlbums || []).find((x) => x.id === this.view.album);
            if (sa) parts.push(`<button type="button" class="gx-head__pill" data-act="smart-edit-cur" title="编辑智能相册规则">编辑规则 ${ICON.edit}</button>`);
        }
        if (this.selectMode) parts.push(`<span class="gx-head__pill gx-head__pill--sel">已选 ${this.selection.size} 项</span>`);
        this.$('[data-role="headtext"]').innerHTML = parts.join("");
        const fbtn = this.$('[data-act="filter"]');
        if (fbtn) fbtn.classList.toggle("is-on", !!fn);
    }

    renderSelbar() {
        const bar = this.$('[data-role="selbar"]');
        if (!this.selectMode) { bar.hidden = true; bar.innerHTML = ""; return; }
        bar.hidden = false;
        const n = this.selection.size;
        bar.innerHTML = `
<span class="gx-selbar__n">已选 <b>${n}</b> 项</span>
<span class="gx-selbar__sep"></span>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="sel-all">全选本页</button>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="sel-none">清空</button>
<span class="gx-selbar__sep"></span>
${this.view.type === "trash" ? "" : `<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="sel-fav">${ICON.heart}收藏</button>
`}${this.view.type === "trash" ? "" : `<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="sel-tag">${ICON.tag}标签</button>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="sel-rename">${ICON.edit}重命名</button>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="sel-move">${ICON.move}移动到…</button>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="sel-export">${ICON.download}导出</button>
<span class="gx-selbar__sep"></span>`}
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm gx-btn--danger-ghost" data-act="sel-del">${ICON.trash}${this.view.type === "trash" ? "彻底删除" : "移入回收站"}</button>
<span class="gx-selbar__sp"></span>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="select">完成</button>`;
    }

    cardHTML(f, idx) {
        const key = keyOf(f);
        const fav = this.isFav(f);
        const sel = this.selection.has(key);
        const vid = isVid(f.name);
        const tags = this.tagsOf(f);
        const sz = this.meta.sizes ? this.meta.sizes[key] : null;
        const dimAttr = (Array.isArray(sz) && sz[0] > 0 && sz[1] > 0) ? ` width="${Math.round(sz[0])}" height="${Math.round(sz[1])}"` : "";
        const eager = idx < 16;
        const media = vid
            ? `<video class="gx-card__img" src="${urlOf(f)}" muted preload="metadata" playsinline></video><span class="gx-card__play">${ICON.play}</span>`
            : `<img class="gx-card__img" src="${urlOf(f)}"${dimAttr} loading="${eager ? "eager" : "lazy"}" decoding="${eager ? "sync" : "async"}" draggable="false" alt="${esc(f.name)}">`;
        return `<figure class="gx-card${sel ? " is-sel" : ""}${vid ? " is-video" : ""}" data-key="${esc(key)}" data-idx="${idx}" draggable="${f.isTrash ? "false" : "true"}">
    ${media}
    <div class="gx-card__shade"></div>
    ${f.isTrash ? "" : `<button type="button" class="gx-card__fav${fav ? " is-on" : ""}" data-act="fav" title="${fav ? "取消收藏" : "收藏"}">${fav ? ICON.heartFill : ICON.heart}</button>`}
    <span class="gx-card__tick">${ICON.check}</span>
    <figcaption class="gx-card__cap">
        <span class="gx-card__name">${esc(f.name)}</span>
        <span class="gx-card__meta">${esc(f.album)}${vid ? " · 视频" : ""}${tags.length ? " · " + tags.map((t) => "#" + t).join(" ") : ""}</span>
    </figcaption>
</figure>`;
    }

    rowHTML(f, idx) {
        const key = keyOf(f);
        const fav = this.isFav(f);
        const sel = this.selection.has(key);
        const vid = isVid(f.name);
        const sz = this.meta.sizes ? this.meta.sizes[key] : null;
        const dimAttr = (Array.isArray(sz) && sz[0] > 0 && sz[1] > 0) ? ` width="${Math.round(sz[0])}" height="${Math.round(sz[1])}"` : "";
        const eager = idx < 16;
        const media = vid
            ? `<video src="${urlOf(f)}" muted preload="metadata" playsinline></video><span class="gx-row__play">${ICON.play}</span>`
            : `<img src="${urlOf(f)}"${dimAttr} loading="${eager ? "eager" : "lazy"}" decoding="${eager ? "sync" : "async"}" alt="">`;
        return `<div class="gx-row${sel ? " is-sel" : ""}" data-key="${esc(key)}" data-idx="${idx}" draggable="${f.isTrash ? "false" : "true"}">
    <span class="gx-row__thumb">${media}</span>
    <span class="gx-row__main">
        <span class="gx-row__name">${esc(f.name)}</span>
        <span class="gx-row__meta">${esc(f.album)}${vid ? " · 视频" : ""} · ${fmtDate(f.updated)}${this.tagsOf(f).length ? " · " + this.tagsOf(f).map((t) => "#" + t).join(" ") : ""}</span>
    </span>
    ${f.isTrash ? "" : `<button type="button" class="gx-row__fav${fav ? " is-on" : ""}" data-act="fav" title="${fav ? "取消收藏" : "收藏"}">${fav ? ICON.heartFill : ICON.heart}</button>`}
    <span class="gx-row__tick">${ICON.check}</span>
</div>`;
    }

    renderContent() {
        const box = this.el && this.$('[data-role="content"]');
        if (!box) return;
        const view = this.ui.view || "masonry";
        const isMap = this.view.type === "map";
        box.setAttribute("data-view", isMap ? "map" : view);
        box.style.setProperty("--gx-card-w", this.cardWidth() + "px");
        if (this.loading) {
            box.innerHTML = `<div class="gx-grid gx-grid--skeleton">${Array.from({ length: 10 }).map((_, i) => `<div class="gx-skel" style="height:${120 + ((i * 53) % 160)}px"></div>`).join("")}</div>`;
            return;
        }
        if (isMap) { box.innerHTML = this.mapHTML(); return; }
        const list = this.list;
        if (!list.length) {
            box.innerHTML = this.emptyHTML();
            return;
        }
        let inner;
        if (view === "list") {
            inner = `<div class="gx-list">${list.map((f, i) => this.rowHTML(f, i)).join("")}</div>`;
        } else if (view === "timeline") {
            const groups = [];
            const idxMap = new Map();
            list.forEach((f, i) => {
                const d = new Date(this.dateOf(f) || Date.now());
                const key = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
                if (!idxMap.has(key)) { const g = { key, label: `${d.getFullYear()}年${d.getMonth() + 1}月`, items: [] }; idxMap.set(key, g); groups.push(g); }
                idxMap.get(key).items.push({ f, i });
            });
            inner = `<div class="gx-timeline">${groups.map((g) => `
<section class="gx-tlgroup">
    <div class="gx-tlgroup__head"><span class="gx-tlgroup__dot"></span><b>${esc(g.label)}</b><em>${g.items.length} 项</em></div>
    <div class="gx-grid gx-grid--masonry">${g.items.map((x) => this.cardHTML(x.f, x.i)).join("")}</div>
</section>`).join("")}</div>`;
        } else {
            inner = `<div class="gx-grid gx-grid--${view === "grid" ? "grid" : "masonry"}">${list.map((f, i) => this.cardHTML(f, i)).join("")}</div>`;
        }
        box.innerHTML = inner;
        this.trackDims(box);
    }

    mapHTML() {
        const list = this.list;
        if (!list.length) {
            return `<div class="gx-empty">
    <div class="gx-empty__art"><span class="gx-empty__ico">${ICON.mapPin}</span></div>
    <div class="gx-empty__title">${this.exifBusy ? "正在读取照片位置…" : "还没有带位置信息的照片"}</div>
    <div class="gx-empty__sub">${this.exifBusy ? "正在扫描 EXIF 里的 GPS 信息，稍等片刻" : "拍照时开启定位、且保留 EXIF 的 JPEG 照片会显示在这里；也可以先点下面扫描已有照片"}</div>
    <div class="gx-empty__actions">
        <button type="button" class="gx-btn gx-btn--primary" data-act="exif-scan"${this.exifBusy ? " disabled" : ""}>${ICON.mapPin}${this.exifBusy ? "扫描中…" : "扫描照片位置"}</button>
    </div>
</div>`;
        }
        const dots = list.map((f, i) => {
            const ex = this.meta.exif[keyOf(f)] || {};
            const g = ex.gps || { lat: 0, lng: 0 };
            const x = Math.max(1, Math.min(99, ((g.lng + 180) / 360) * 100));
            const y = Math.max(1, Math.min(99, ((90 - g.lat) / 180) * 100));
            return `<button type="button" class="gx-map__dot" data-mapidx="${i}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" title="${esc(f.name)} · ${g.lat}, ${g.lng}">${ICON.mapPin}</button>`;
        }).join("");
        const cards = list.map((f, i) => {
            const ex = this.meta.exif[keyOf(f)] || {};
            const g = ex.gps || {};
            return `<button type="button" class="gx-map__card" data-mapidx="${i}">
    <span class="gx-map__thumb"><img src="${urlOf(f)}" loading="lazy" decoding="async" alt=""></span>
    <span class="gx-map__txt"><b>${esc(baseName(f.name))}</b><em>${esc(f.album)} · ${Number(g.lat).toFixed(4)}, ${Number(g.lng).toFixed(4)}</em></span>
</button>`;
        }).join("");
        return `<div class="gx-mapview">
    <div class="gx-map__board">
        <div class="gx-map__grid"></div>
        <div class="gx-map__label gx-map__label--nw">90°N</div>
        <div class="gx-map__label gx-map__label--sw">180°W</div>
        <div class="gx-map__label gx-map__label--se">180°E</div>
        ${dots}
        <div class="gx-map__hint">${list.length} 张带位置的照片 · 点圆点看大图</div>
    </div>
    <div class="gx-map__list">${cards}</div>
</div>`;
    }

    trackDims(box) {
        if (!this.meta.sizes) this.meta.sizes = {};
        const imgs = box.querySelectorAll(".gx-card__img, .gx-row__thumb img");
        imgs.forEach((img) => {
            if (img.tagName !== "IMG") return;
            const done = () => this.recordImgSize(img);
            if (img.complete && img.naturalWidth) done();
            else img.addEventListener("load", done, { once: true });
        });
    }

    recordImgSize(img) {
        try {
            const card = img.closest(".gx-card");
            const row = card ? null : img.closest(".gx-row");
            const key = card ? card.dataset.key : (row ? row.dataset.key : "");
            if (!key) return;
            const w = img.naturalWidth, h = img.naturalHeight;
            if (!w || !h) return;
            const prev = this.meta.sizes[key];
            if (prev && prev[0] === w && prev[1] === h) return;
            this.meta.sizes[key] = [w, h];
            if (!img.getAttribute("width") && !img.getAttribute("height")) {
                img.setAttribute("width", String(w));
                img.setAttribute("height", String(h));
            }
            this.saveMetaDebounced();
        } catch (e) { /* ignore */ }
    }

    emptyHTML() {
        const hasAny = this.all.length > 0;
        const searching = !!(this.search.trim() || this.activeTag || this.filterActiveCount());
        const isTrash = this.view.type === "trash";
        let title, sub, actions;
        if (searching) {
            title = "没有找到匹配的照片";
            sub = "换个关键词，或清掉筛选条件试试";
            actions = `<button type="button" class="gx-btn gx-btn--primary" data-act="clear-all">清掉筛选</button>`;
        } else if (isTrash) {
            title = "回收站是空的";
            sub = "删除的文件会先放到这里，可以随时还原";
            actions = `<button type="button" class="gx-btn gx-btn--primary" data-nav="all">查看全部照片</button>`;
        } else {
            title = this.view.type === "fav" ? "还没有收藏" : "这里还没有照片";
            sub = "把图片或视频拖进窗口，或点下面的按钮上传；也可以直接 Ctrl/⌘+V 粘贴截图";
            actions = `<button type="button" class="gx-btn gx-btn--primary" data-act="upload">${ICON.upload}上传图片</button>
               <button type="button" class="gx-btn gx-btn--ghost" data-act="paste">${ICON.paste}粘贴剪贴板</button>`;
        }
        return `<div class="gx-empty">
    <div class="gx-empty__art">
        <span class="gx-empty__orb gx-empty__orb--1"></span>
        <span class="gx-empty__orb gx-empty__orb--2"></span>
        <span class="gx-empty__ico">${searching ? ICON.search : (isTrash ? ICON.trash : ICON.image)}</span>
    </div>
    <div class="gx-empty__title">${title}</div>
    <div class="gx-empty__sub">${sub}</div>
    <div class="gx-empty__actions">${actions}</div>
    ${hasAny || isTrash ? "" : `<div class="gx-empty__tip">当前相册：${esc(this.currentAlbumName())}（也可以把文件拖到左侧某个相册上）</div>`}
</div>`;
    }

    syncDropText() {
        const t = this.$ && this.$('[data-role="droptext"]');
        if (t) t.textContent = `将保存到相册「${this.currentAlbumName()}」`;
    }

    /* ---------------- 灯箱 ---------------- */

    openViewer(list, index) {
        this.closeViewer();
        const arr = (list && list.length ? list : this.list).slice();
        if (!arr.length) return;
        this.viewer = {
            list: arr, index: Math.max(0, Math.min(arr.length - 1, Number(index) || 0)),
            zoom: 1, tx: 0, ty: 0, rot: 0, info: true, slideshow: false, timer: null, size: null, dims: null
        };
        this.buildViewer();
        this.showViewerItem();
    }

    buildViewer() {
        this.closeViewerDom();
        const v = this.viewer;
        const root = document.createElement("div");
        root.className = "gx-viewer" + (this.isPopout() ? " is-popout" : "");
        root.setAttribute("data-gx-theme", this.resolveTheme());
        root.innerHTML = `
<div class="gx-viewer__stage" data-role="vstage">
    <div class="gx-viewer__top">
        <button type="button" class="gx-vbtn" data-v="close" title="关闭 (Esc)">${ICON.close}</button>
        <div class="gx-viewer__title"><span class="gx-viewer__name" data-role="vname"></span><span class="gx-viewer__counter" data-role="vcounter"></span></div>
        <div class="gx-viewer__tools">
            <button type="button" class="gx-vbtn" data-v="slideshow" title="幻灯片 (空格)">${ICON.play}</button>
            <button type="button" class="gx-vbtn" data-v="zoomout" title="缩小 (-)">${ICON.zoomOut}</button>
            <button type="button" class="gx-vbtn" data-v="zoomin" title="放大 (+)">${ICON.zoomIn}</button>
            <button type="button" class="gx-vbtn" data-v="rotate" title="旋转 (R)">${ICON.rotate}</button>
            <button type="button" class="gx-vbtn" data-v="fav" title="收藏 (L)">${ICON.heart}</button>
            <button type="button" class="gx-vbtn" data-v="info" title="信息 (I)">${ICON.info}</button>
            <button type="button" class="gx-vbtn gx-vbtn--danger" data-v="del" title="删除 (Delete)">${ICON.trash}</button>
        </div>
    </div>
    <div class="gx-viewer__canvas" data-role="vcanvas">
        <div class="gx-viewer__frame" data-role="vframe"></div>
        <div class="gx-viewer__cap" data-role="vcap"></div>
    </div>
    <button type="button" class="gx-viewer__nav gx-viewer__nav--prev" data-v="prev" title="上一张 (←)">${ICON.left}</button>
    <button type="button" class="gx-viewer__nav gx-viewer__nav--next" data-v="next" title="下一张 (→)">${ICON.right}</button>
    <div class="gx-viewer__film" data-role="vfilm"></div>
</div>
<aside class="gx-viewer__info" data-role="vinfo"></aside>`;
        document.body.appendChild(root);
        this.vroot = root;

        root.addEventListener("click", (ev) => {
            const t = ev.target;
            const film = t.closest ? t.closest("[data-vfilm]") : null;
            if (film) { this.goTo(Number(film.dataset.vfilm)); return; }
            const tagDel = t.closest ? t.closest("[data-vtag-del]") : null;
            if (tagDel) { this.removeTagFromViewer(tagDel.dataset.vtagDel); return; }
            const mv = t.closest ? t.closest("[data-vmove]") : null;
            if (mv) { this.moveInViewer(mv.dataset.vmove); return; }
            const btn = t.closest ? t.closest("[data-v]") : null;
            if (btn) { this.handleViewerAction(btn.dataset.v); return; }
        });

        root.addEventListener("keydown", (ev) => {
            const inp = ev.target.closest ? ev.target.closest('[data-role="taginput"]') : null;
            if (inp && ev.key === "Enter") {
                ev.preventDefault(); ev.stopPropagation();
                this.addTagFromViewer(inp);
            }
        });

        // 灯箱里右键图片：复制 / 收藏 / 重命名 / 删除
        root.addEventListener("contextmenu", (ev) => {
            const t = ev.target;
            if (!t || !t.closest) return;
            if (!t.closest('[data-role="vcanvas"]')) return;
            const f = this.curViewerFile();
            if (!f) return;
            ev.preventDefault();
            if (f.isTrash) {
                gxPop(null, [
                    { icon: ICON.undo, label: "还原到原相册", run: () => this.restoreTrash(f) },
                    { icon: ICON.trash, label: "彻底删除", danger: true, run: () => this.permanentDelete(f) }
                ], { at: { x: ev.clientX, y: ev.clientY } });
                return;
            }
            const fav = this.isFav(f);
            gxPop(null, [
                { icon: ICON.note, label: "插入当前笔记", run: () => this.insertToNote(f) },
                { icon: ICON.link, label: "复制图片链接", run: () => { copyText(urlOf(f)).then((ok) => toast(ok ? "已复制图片链接（相对路径）" : "复制失败", ok ? "" : "error")); } },
                { icon: ICON.copy, label: "复制 Markdown", run: () => { copyText(`![${baseName(f.name)}](${urlOf(f)})`).then((ok) => toast(ok ? "已复制 Markdown" : "复制失败", ok ? "" : "error")); } },
                { icon: ICON.folder, label: "打开所在文件夹", run: () => this.openInFolder(f) },
                { icon: fav ? ICON.heartFill : ICON.heart, label: fav ? "取消收藏" : "收藏", run: () => { this.toggleFav(f); this.renderViewerInfo(); } },
                { sep: true },
                { icon: ICON.crop, label: "编辑图片…", run: () => this.openImageEditor(f) },
                { icon: ICON.edit, label: "重命名…", run: () => this.renameInViewer() },
                { icon: ICON.trash, label: "移入回收站", danger: true, run: () => this.viewerDelete() }
            ], { at: { x: ev.clientX, y: ev.clientY } });
        });

        const canvas = root.querySelector('[data-role="vcanvas"]');
        canvas.addEventListener("wheel", (ev) => {
            ev.preventDefault();
            const vv = this.viewer; if (!vv) return;
            const factor = ev.deltaY < 0 ? 1.16 : 1 / 1.16;
            vv.zoom = Math.min(12, Math.max(0.3, vv.zoom * factor));
            if (vv.zoom <= 1.02) { vv.zoom = 1; vv.tx = 0; vv.ty = 0; }
            this.applyViewerTransform();
        }, { passive: false });

        let dragging = null;
        canvas.addEventListener("pointerdown", (ev) => {
            const vv = this.viewer; if (!vv || vv.zoom <= 1) return;
            if (ev.button !== 0) return;
            dragging = { x: ev.clientX, y: ev.clientY, tx: vv.tx, ty: vv.ty };
            try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
            canvas.classList.add("is-drag");
        });
        canvas.addEventListener("pointermove", (ev) => {
            if (!dragging || !this.viewer) return;
            this.viewer.tx = dragging.tx + (ev.clientX - dragging.x);
            this.viewer.ty = dragging.ty + (ev.clientY - dragging.y);
            this.applyViewerTransform();
        });
        const endDrag = () => {
            dragging = null;
            canvas.classList.remove("is-drag");
        };
        canvas.addEventListener("pointerup", endDrag);
        canvas.addEventListener("pointercancel", endDrag);
        canvas.addEventListener("dblclick", (ev) => {
            if (!ev.target.closest(".gx-viewer__media")) return;
            const vv = this.viewer; if (!vv) return;
            if (vv.zoom > 1) { vv.zoom = 1; vv.tx = 0; vv.ty = 0; }
            else { vv.zoom = 2.4; vv.tx = 0; vv.ty = 0; }
            this.applyViewerTransform();
        });

        this.vKeyHandler = (ev) => {
            if (!this.viewer || !this.vroot || !this.vroot.isConnected) return;
            if (document.querySelector(".gx-modal, .gx-pop")) return;
            const tag = (ev.target && ev.target.tagName) || "";
            const typing = tag === "INPUT" || tag === "TEXTAREA";
            if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); if (typing && ev.target.blur) ev.target.blur(); this.closeViewer(); return; }
            if (typing) return;
            if (ev.metaKey || ev.ctrlKey || ev.altKey) return; // 带修饰键的组合（如 ⌘F）不当作灯箱单键快捷键
            if (ev.key === "ArrowLeft") { ev.preventDefault(); this.goTo(this.viewer.index - 1); }
            else if (ev.key === "ArrowRight") { ev.preventDefault(); this.goTo(this.viewer.index + 1); }
            else if (ev.key === " ") { ev.preventDefault(); this.handleViewerAction("slideshow"); }
            else if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); this.handleViewerAction("del"); }
            else if (ev.key === "i" || ev.key === "I") { this.handleViewerAction("info"); }
            else if (ev.key === "r" || ev.key === "R") { this.handleViewerAction("rotate"); }
            else if (ev.key === "l" || ev.key === "L") { this.handleViewerAction("fav"); }
            else if (ev.key === "+" || ev.key === "=") { this.handleViewerAction("zoomin"); }
            else if (ev.key === "-" || ev.key === "_") { this.handleViewerAction("zoomout"); }
            else if (ev.key === "0") { const vv = this.viewer; vv.zoom = 1; vv.tx = 0; vv.ty = 0; vv.rot = 0; this.applyViewerTransform(); }
            else if (ev.key === "f" || ev.key === "F") { this.toggleViewerFullscreen(); }
        };
        document.addEventListener("keydown", this.vKeyHandler, true);
    }

    closeViewerDom() {
        if (this.vKeyHandler) {
            document.removeEventListener("keydown", this.vKeyHandler, true);
            this.vKeyHandler = null;
        }
        if (this.vroot && this.vroot.isConnected) this.vroot.remove();
        if (this._vPreload) {
            for (const im of this._vPreload.values()) { try { im.src = ""; } catch (e) { /* ignore */ } }
            this._vPreload.clear();
        }
        this._filmListRef = null;
        this._filmIdx = -1;
        this.vroot = null;
    }

    closeViewer() {
        const v = this.viewer;
        if (v) clearInterval(v.timer);
        this.closeViewerDom();
        this.viewer = null;
    }

    toggleViewerFullscreen() {
        try {
            if (document.fullscreenElement) document.exitFullscreen();
            else if (this.vroot) this.vroot.requestFullscreen();
        } catch (e) { /* ignore */ }
    }

    curViewerFile() {
        const v = this.viewer;
        return v && v.list[v.index] ? v.list[v.index] : null;
    }

    goTo(i) {
        const v = this.viewer;
        if (!v || !v.list.length) return;
        v.index = (i % v.list.length + v.list.length) % v.list.length;
        this.showViewerItem();
    }

    showViewerItem() {
        const v = this.viewer;
        if (!v || !this.vroot) return;
        const f = v.list[v.index];
        if (!f) { this.closeViewer(); return; }
        v.zoom = 1; v.tx = 0; v.ty = 0; v.rot = 0;
        const fk = keyOf(f);
        v.size = (this.meta.fileSizes && this.meta.fileSizes[fk]) || null;
        const csz = this.meta.sizes && this.meta.sizes[fk];
        v.dims = (Array.isArray(csz) && csz[0] > 0 && csz[1] > 0) ? { w: csz[0], h: csz[1] } : null;
        const nameEl = this.vroot.querySelector('[data-role="vname"]');
        const cntEl = this.vroot.querySelector('[data-role="vcounter"]');
        if (nameEl) nameEl.textContent = f.name;
        if (cntEl) cntEl.textContent = `${v.index + 1} / ${v.list.length}`;
        const frame = this.vroot.querySelector('[data-role="vframe"]');
        let media;
        if (isVid(f.name)) {
            frame.innerHTML = `<video class="gx-viewer__media" src="${urlOf(f)}" controls autoplay playsinline></video>`;
            media = frame.firstElementChild;
        } else {
            media = this.viewerImageEl(f);
            if (frame.firstElementChild !== media) frame.replaceChildren(media);
        }
        if (media) {
            const onMeta = () => {
                const cur = this.curViewerFile();
                if (cur !== f) return;
                const w = media.naturalWidth || media.videoWidth || 0;
                const h = media.naturalHeight || media.videoHeight || 0;
                if (w && h) {
                    const prev = v.dims;
                    const changed = !prev || prev.w !== w || prev.h !== h;
                    v.dims = { w, h };
                    if (changed) this.renderViewerInfo();
                }
            };
            if (media.tagName === "VIDEO") {
                media.addEventListener("loadedmetadata", onMeta);
                media.addEventListener("ended", () => {
                    const vv = this.viewer;
                    if (vv && vv.slideshow) this.goTo(vv.index + 1);
                });
            } else {
                media.onload = onMeta;
                if (media.complete && media.naturalWidth) onMeta();
            }
        }
        const cap = this.vroot.querySelector('[data-role="vcap"]');
        if (cap) cap.innerHTML = `<span class="gx-viewer__capname">${esc(baseName(f.name))}</span><span class="gx-viewer__capmeta">${esc(f.album)}${isVid(f.name) ? " · 视频" : ""} · ${fmtDate(f.updated, true)}</span>`;
        this.renderFilm();
        this.renderViewerInfo();
        this.applyViewerTransform();
        this.fetchViewerSize(f);
        this.syncViewerFavIcon();
        const hasExif = this.meta.exif && Object.prototype.hasOwnProperty.call(this.meta.exif, fk);
        if (!f.isTrash && isImg(f.name) && !hasExif) {
            this.ensureExif(f).then((ex) => {
                if (this.curViewerFile() === f && ex && Object.keys(ex).length) this.renderViewerInfo();
            });
        }
        this.preloadViewerAround();
    }

    /** 灯箱图片复用已预加载/已解码的 <img>，切下一张时直接换元素，不再重新建 DOM 和请求。 */
    viewerImageEl(f) {
        const u = urlOf(f);
        if (!this._vPreload) this._vPreload = new Map();
        let img = this._vPreload.get(u);
        if (!img) {
            img = new Image();
            img.decoding = "async";
            img.src = u;
            this._vPreload.set(u, img);
        }
        img.className = "gx-viewer__media";
        img.alt = f.name;
        img.draggable = false;
        img.style.transform = "";
        return img;
    }

    /** 后台预取当前张前后各 2 张并提前解码，同时释放远处缓存，切换即时。 */
    preloadViewerAround() {
        const v = this.viewer;
        if (!v || !v.list.length) return;
        if (!this._vPreload) this._vPreload = new Map();
        const len = v.list.length;
        const keep = new Set();
        const addIdx = (i) => {
            const f = v.list[i];
            if (!f || !isImg(f.name)) return;
            const u = urlOf(f);
            keep.add(u);
            let im = this._vPreload.get(u);
            if (!im) {
                im = new Image();
                im.decoding = "async";
                im.src = u;
                this._vPreload.set(u, im);
            }
            if (!im.complete && im.decode) im.decode().catch(() => {});
        };
        for (let d = -2; d <= 2; d++) {
            let i = v.index + d;
            if (i < 0) i = len + i;
            if (i >= len) i %= len;
            addIdx(i);
        }
        for (const [u, im] of Array.from(this._vPreload.entries())) {
            if (!keep.has(u)) {
                try { im.src = ""; } catch (e) { /* ignore */ }
                this._vPreload.delete(u);
            }
        }
    }

    async fetchViewerSize(f) {
        const v0 = this.viewer;
        if (!f || (v0 && v0.size != null)) return;
        try {
            const r = await fetch(urlOf(f), { method: "HEAD" });
            const len = r.headers.get("content-length");
            const v = this.viewer;
            if (v && v.list[v.index] === f && len) {
                v.size = Number(len);
                if (!this.meta.fileSizes) this.meta.fileSizes = {};
                this.meta.fileSizes[keyOf(f)] = Number(len);
                this.saveMetaDebounced();
                this.renderViewerInfo();
            }
        } catch (e) { /* ignore */ }
    }

    applyViewerTransform() {
        const v = this.viewer;
        if (!v || !this.vroot) return;
        const m = this.vroot.querySelector(".gx-viewer__media");
        if (m) {
            m.style.transform = `translate(${v.tx}px, ${v.ty}px) scale(${v.zoom}) rotate(${v.rot}deg)`;
            m.style.cursor = v.zoom > 1 ? "grab" : "default";
        }
        const canvas = this.vroot.querySelector('[data-role="vcanvas"]');
        if (canvas) canvas.classList.toggle("is-zoomed", v.zoom > 1);
    }

    syncViewerFavIcon() {
        const f = this.curViewerFile();
        if (!f || !this.vroot) return;
        const fav = this.isFav(f);
        const btn = this.vroot.querySelector('.gx-viewer__tools [data-v="fav"]');
        if (btn) {
            btn.innerHTML = fav ? ICON.heartFill : ICON.heart;
            btn.classList.toggle("is-on", fav);
            btn.title = fav ? "取消收藏 (L)" : "收藏 (L)";
        }
    }

    renderFilm() {
        const v = this.viewer;
        if (!v || !this.vroot) return;
        const film = this.vroot.querySelector('[data-role="vfilm"]');
        if (!film) return;
        if (this._filmListRef !== v.list || !film.firstElementChild) {
            film.innerHTML = v.list.map((f, i) => `<button type="button" class="gx-film__it${i === v.index ? " is-on" : ""}" data-vfilm="${i}" title="${esc(f.name)}">
    ${isVid(f.name) ? `<span class="gx-film__vid">${ICON.play}</span>` : `<img src="${urlOf(f)}" loading="lazy" decoding="async" alt="">`}
</button>`).join("");
            this._filmListRef = v.list;
            this._filmIdx = v.index;
        } else if (this._filmIdx !== v.index) {
            const old = film.querySelector(".gx-film__it.is-on");
            if (old) old.classList.remove("is-on");
            const now = film.querySelector(`[data-vfilm="${v.index}"]`);
            if (now) now.classList.add("is-on");
            this._filmIdx = v.index;
        }
        const cur = film.querySelector(".gx-film__it.is-on");
        if (cur && cur.scrollIntoView) {
            try { cur.scrollIntoView({ inline: "center", block: "nearest", behavior: "auto" }); } catch (e) { cur.scrollIntoView(); }
        }
    }

    renderViewerInfo() {
        const v = this.viewer;
        if (!v || !this.vroot) return;
        const f = v.list[v.index];
        if (!f) return;
        const box = this.vroot.querySelector('[data-role="vinfo"]');
        if (!box) return;
        const fav = this.isFav(f);
        const tags = this.tagsOf(f);
        const k = keyOf(f);
        const dims = v.dims ? `${v.dims.w} × ${v.dims.h}` : "读取中…";
        const isTrash = !!f.isTrash;
        const ex = (this.meta.exif && this.meta.exif[k]) || {};
        const desc = (this.meta.descriptions && this.meta.descriptions[k]) || "";
        const ocrText = (this.meta.ocr && this.meta.ocr[k]) || "";
        const exRows = [];
        if (ex.camera) exRows.push(`<dt>相机</dt><dd>${esc(ex.camera)}</dd>`);
        if (ex.lens) exRows.push(`<dt>镜头</dt><dd>${esc(ex.lens)}</dd>`);
        if (ex.taken) exRows.push(`<dt>拍摄时间</dt><dd>${fmtDate(ex.taken, true)}</dd>`);
        if (ex.aperture || ex.shutter || ex.iso) exRows.push(`<dt>曝光</dt><dd>${esc([ex.aperture, ex.shutter, ex.iso ? "ISO " + ex.iso : ""].filter(Boolean).join(" · "))}</dd>`);
        if (ex.focal) exRows.push(`<dt>焦距</dt><dd>${esc(ex.focal)}</dd>`);
        if (ex.gps) exRows.push(`<dt>位置</dt><dd>${Number(ex.gps.lat).toFixed(5)}, ${Number(ex.gps.lng).toFixed(5)}</dd>`);
        const jpgLike = /\.(jpe?g|jfif)$/i.test(f.name);
        const exHtml = exRows.length
            ? `<dl class="gx-info__dl">${exRows.join("")}</dl>`
            : `<div class="gx-info__bodyhint">${jpgLike ? "读取中，或这张照片没有 EXIF 信息" : "该格式不含拍摄信息"}</div>`;
        const metaBlocks = `
<div class="gx-info__sec">
    <div class="gx-info__label">描述 <span class="gx-info__hint">可编辑</span></div>
    <div class="gx-info__desc">${desc ? esc(desc) : `<span class="gx-info__muted">还没有描述</span>`}</div>
    <div class="gx-info__miniact">
        <button type="button" class="gx-tagpill" data-v="edit-desc">${ICON.edit}<span>编辑描述</span></button>
        <button type="button" class="gx-tagpill" data-v="ai-analyze">${ICON.ai}<span>AI 识别</span></button>
    </div>
</div>
<div class="gx-info__sec">
    <div class="gx-info__label">图片文字 <span class="gx-info__hint">OCR 可搜索</span></div>
    <div class="gx-info__ocr">${ocrText ? esc(ocrText) : `<span class="gx-info__muted">还没有识别文字</span>`}</div>
    <div class="gx-info__miniact">
        <button type="button" class="gx-tagpill" data-v="ocr">${ICON.ai}<span>识别文字</span></button>
        <button type="button" class="gx-tagpill" data-v="edit-ocr">${ICON.edit}<span>手动编辑</span></button>
    </div>
</div>`;
        const trashBlock = isTrash ? `
<div class="gx-info__sec">
    <div class="gx-info__label">回收站</div>
    <div class="gx-info__bodyhint">删除于 ${fmtDate(f.updated, true)}，原相册「${esc(f.album)}」</div>
    <div class="gx-info__actions">
        <button type="button" class="gx-ibtn" data-v="restore">${ICON.undo}<span>还原</span></button>
        <button type="button" class="gx-ibtn gx-ibtn--danger" data-v="del-perm">${ICON.trash}<span>彻底删除</span></button>
    </div>
</div>` : "";
        box.innerHTML = `
<div class="gx-info__head">
    <div class="gx-info__title" title="${esc(f.name)}">${esc(baseName(f.name))}</div>
    <div class="gx-info__ext">${esc(extOf(f.name).toUpperCase() || "FILE")}</div>
</div>
<div class="gx-info__sec">
    <div class="gx-info__label">文件信息</div>
    <dl class="gx-info__dl">
        <dt>相册</dt><dd>${esc(f.album)}${isTrash ? "（回收站）" : ""}</dd>
        <dt>类型</dt><dd>${isVid(f.name) ? "视频" : "图片"}</dd>
        <dt>尺寸</dt><dd>${dims}</dd>
        <dt>大小</dt><dd>${v.size != null ? fmtSize(v.size) : "—"}</dd>
        <dt>修改时间</dt><dd>${fmtDate(f.updated, true)}</dd>
        <dt>路径</dt><dd class="gx-info__path" title="${esc(diskPath(f))}">${esc(diskPath(f))}</dd>
    </dl>
</div>
<div class="gx-info__sec">
    <div class="gx-info__label">拍摄信息 <span class="gx-info__hint">EXIF</span></div>
    ${exHtml}
    ${ex.gps ? `<div class="gx-info__miniact"><button type="button" class="gx-tagpill" data-v="open-map">${ICON.mapPin}<span>在地图中查看</span></button></div>` : ""}
</div>
${trashBlock}
${isTrash ? "" : `
<div class="gx-info__sec">
    <div class="gx-info__label">标签 <span class="gx-info__hint">回车添加</span></div>
    <div class="gx-info__tags">
        ${tags.map((t) => `<span class="gx-tagpill">#${esc(t)}<button type="button" data-vtag-del="${esc(t)}" title="移除标签">×</button></span>`).join("")}
        <input class="gx-info__taginput" data-role="taginput" type="text" placeholder="+ 添加标签" maxlength="24" spellcheck="false" autocomplete="off">
    </div>
</div>
${metaBlocks}
<div class="gx-info__sec">
    <div class="gx-info__label">移动到相册</div>
    <div class="gx-info__albums">
        ${this.albums.map((a) => `<button type="button" class="gx-tagpill gx-tagpill--album${a.name === f.album ? " is-on" : ""}" data-vmove="${esc(a.name)}">${a.name === f.album ? ICON.check : ""}<span>${esc(a.name)}</span></button>`).join("")}
    </div>
</div>
<div class="gx-info__sec">
    <div class="gx-info__label">操作</div>
    <div class="gx-info__actions">
        <button type="button" class="gx-ibtn" data-v="insert-note">${ICON.note}<span>插入笔记</span></button>
        <button type="button" class="gx-ibtn" data-v="copy-link">${ICON.link}<span>复制链接</span></button>
        <button type="button" class="gx-ibtn" data-v="copy-md">${ICON.copy}<span>复制 MD</span></button>
        <button type="button" class="gx-ibtn${fav ? " is-on" : ""}" data-v="fav">${fav ? ICON.heartFill : ICON.heart}<span>${fav ? "已收藏" : "收藏"}</span></button>
        ${isVid(f.name) ? "" : `<button type="button" class="gx-ibtn" data-v="edit">${ICON.crop}<span>编辑</span></button>`}
        <button type="button" class="gx-ibtn" data-v="rename">${ICON.edit}<span>重命名</span></button>
        <button type="button" class="gx-ibtn" data-v="open-new">${ICON.fullscreen}<span>原图</span></button>
        <button type="button" class="gx-ibtn gx-ibtn--danger" data-v="del">${ICON.trash}<span>删除</span></button>
    </div>
</div>`}
<div class="gx-info__tip">← → 切换 · 滚轮缩放 · 双击放大 · 空格幻灯片</div>`;
    }

    handleViewerAction(action) {
        const v = this.viewer;
        const f = this.curViewerFile();
        if (!v || !f) return;
        if (action === "close") return this.closeViewer();
        if (action === "prev") return this.goTo(v.index - 1);
        if (action === "next") return this.goTo(v.index + 1);
        if (action === "zoomin") { v.zoom = Math.min(12, v.zoom * 1.25); this.applyViewerTransform(); return; }
        if (action === "zoomout") {
            v.zoom = Math.max(0.3, v.zoom / 1.25);
            if (v.zoom <= 1.02) { v.zoom = 1; v.tx = 0; v.ty = 0; }
            this.applyViewerTransform(); return;
        }
        if (action === "rotate") { v.rot = (v.rot + 90) % 360; this.applyViewerTransform(); return; }
        if (action === "info") {
            v.info = !v.info;
            if (this.vroot) this.vroot.classList.toggle("is-noinfo", !v.info);
            return;
        }
        if (action === "slideshow") { this.setSlideshow(!v.slideshow); return; }
        if (action === "fav") { this.toggleFav(f); this.syncViewerFavIcon(); this.renderViewerInfo(); return; }
        if (action === "del") { this.viewerDelete(); return; }
        if (action === "copy-link") {
            // 只复制相对路径（/public/swc-gallery/…）：思源内核端口会变，带 127.0.0.1:端口 的绝对地址换端口/换设备就失效
            const rel = urlOf(f);
            copyText(rel).then((ok) => toast(ok ? "已复制图片链接（相对路径）" : "复制失败", ok ? "" : "error"));
            return;
        }
        if (action === "copy-md") {
            copyText(`![${baseName(f.name)}](${urlOf(f)})`).then((ok) => toast(ok ? "已复制 Markdown" : "复制失败", ok ? "" : "error"));
            return;
        }
        if (action === "open-new") { try { window.open(location.origin + urlOf(f), "_blank"); } catch (e) { /* ignore */ } return; }
        if (action === "rename") { this.renameInViewer(); return; }
        if (action === "insert-note") { this.insertToNote(f); return; }
        if (action === "edit") { this.openImageEditor(f); return; }
        if (action === "ai-analyze") { this.aiAnalyze(f, { silent: false }); return; }
        if (action === "ocr") { this.runOcr(f); return; }
        if (action === "edit-desc") { this.editDescription(f); return; }
        if (action === "edit-ocr") { this.editOcr(f); return; }
        if (action === "open-map") { const ex = this.meta.exif && this.meta.exif[keyOf(f)]; if (ex && ex.gps) window.open(`https://www.openstreetmap.org/?mlat=${ex.gps.lat}&mlon=${ex.gps.lng}#map=15/${ex.gps.lat}/${ex.gps.lng}`, "_blank"); return; }
        if (action === "restore") { this.restoreTrash(f); return; }
        if (action === "del-perm") { this.permanentDelete(f); return; }
    }

    setSlideshow(on) {
        const v = this.viewer;
        if (!v || !this.vroot) return;
        v.slideshow = !!on;
        clearInterval(v.timer);
        v.timer = null;
        const btn = this.vroot.querySelector('[data-v="slideshow"]');
        if (btn) {
            btn.innerHTML = on ? ICON.pause : ICON.play;
            btn.classList.toggle("is-on", !!on);
            btn.title = on ? "暂停幻灯片 (空格)" : "幻灯片 (空格)";
        }
        this.vroot.classList.toggle("is-playing", !!on);
        if (on) {
            v.timer = setInterval(() => {
                const vv = this.viewer;
                if (!vv) return;
                const cur = vv.list[vv.index];
                if (cur && isVid(cur.name) && this.vroot) {
                    const vid = this.vroot.querySelector("video");
                    if (vid && !vid.paused && !vid.ended) return;
                }
                this.goTo(vv.index + 1);
            }, 3200);
        }
    }

    addTagFromViewer(input) {
        const f = this.curViewerFile();
        if (!f || !input) return;
        const raw = (input.value || "").replace(/^#+/, "").trim();
        if (!raw) return;
        const parts = raw.split(/[\s,，、]+/).map((s) => s.replace(/^#+/, "").trim()).filter(Boolean);
        if (!parts.length) return;
        const tags = this.tagsOf(f).slice();
        parts.forEach((p) => { if (!tags.includes(p)) tags.push(p); });
        input.value = "";
        this.setTags(f, tags);
        this.renderViewerInfo();
        const again = this.vroot && this.vroot.querySelector('[data-role="taginput"]');
        if (again) again.focus();
    }

    removeTagFromViewer(tag) {
        const f = this.curViewerFile();
        if (!f) return;
        this.setTags(f, this.tagsOf(f).filter((t) => t !== tag));
        this.renderViewerInfo();
    }

    setTags(f, tags) {
        const k = keyOf(f);
        if (!this.meta.tags) this.meta.tags = {};
        if (tags && tags.length) this.meta.tags[k] = tags;
        else delete this.meta.tags[k];
        this.saveMetaDebounced();
        if (this.activeTag && !this.allTags().some((t) => t.name === this.activeTag)) {
            this.activeTag = "";
            this.renderAll();
        } else {
            this.renderSide();
            this.renderHead();
            this.renderContent();
        }
    }

    /* ---------------- 文件操作 ---------------- */

    async moveFile(f, toAlbum) {
        if (!toAlbum || f.album === toAlbum) return { ok: false, same: true };
        const target = this.albumOf(toAlbum);
        const existing = new Set((target ? target.files : []).map((x) => x.name.toLowerCase()));
        const actual = (await apiReadDir(ROOT + "/" + toAlbum)) || [];
        actual.forEach((it) => existing.add(it.name.toLowerCase()));
        const name = pickUniqueName(existing, f.name);
        const ok = await apiRename(diskPath(f), ROOT + "/" + toAlbum + "/" + name);
        if (!ok) return { ok: false };
        const oldKey = keyOf(f);
        const newKey = toAlbum + "/" + name;
        this.moveMetaKey(oldKey, newKey);
        this.plugin.saveMeta();
        f.album = toAlbum;
        f.name = name;
        return { ok: true, key: newKey, name };
    }

    async moveInViewer(toAlbum) {
        const v = this.viewer;
        const f = this.curViewerFile();
        if (!v || !f || f.album === toAlbum) return;
        const r = await this.moveFile(f, toAlbum);
        if (!r.ok) { toast(r.same ? "已经在这个相册里了" : "移动失败", r.same ? "warn" : "error"); return; }
        toast(`已移动到「${toAlbum}」`);
        const leavingAlbum = this.view.type === "album" && this.view.album !== toAlbum;
        if (leavingAlbum) {
            // 当前就在原相册里看图：移走后它不再属于当前列表，留在灯箱继续看下一张，而不是关掉
            const i = Math.max(0, v.list.indexOf(f));
            await this.refresh(true);
            const vv = this.viewer;
            if (!vv) return;
            vv.list = vv.list.filter((x) => x !== f);
            if (!vv.list.length) { this.closeViewer(); return; }
            vv.index = Math.min(i, vv.list.length - 1);
            this.showViewerItem();
            return;
        }
        await this.afterViewerChange(r.key, r.key);
    }

    async renameInViewer() {
        const f = this.curViewerFile();
        if (!f) return;
        if (f.isTrash) { toast("回收站里的文件先还原再重命名", "warn"); return; }
        const ext = extOf(f.name);
        const stripExt = (v) => {
            let clean = String(v || "").replace(/[\\/:*?"<>|]/g, "_").trim();
            if (ext && clean.toLowerCase().endsWith("." + ext)) clean = clean.slice(0, -(ext.length + 1)).trim();
            return clean;
        };
        const next = await promptDialog({
            title: "重命名",
            icon: ICON.edit,
            label: "新文件名（不含扩展名）",
            value: baseName(f.name),
            okLabel: "保存",
            hint: ext ? `扩展名 .${ext} 保持不变` : "",
            validate: (v) => this.validFileNameBase(stripExt(v)) || true
        });
        if (next == null) return;
        const clean = stripExt(next);
        const nameErr = this.validFileNameBase(clean);
        if (nameErr) { toast(nameErr, "error"); return; }
        if (clean === baseName(f.name)) return;
        if (document.querySelector(".gx-viewer")) this.reopenViewerAfterModal(f, async () => {
            const newName = clean + (ext ? "." + ext : "");
            if (this.nameTaken(f.album, newName, f.name)) { toast("同一相册里已有同名文件", "warn"); return; }
            const ok = await apiRename(diskPath(f), ROOT + "/" + f.album + "/" + newName);
            if (!ok) { toast("重命名失败（可能格式不支持）", "error"); return; }
            const oldKey = keyOf(f);
            const newKey = f.album + "/" + newName;
            this.moveMetaKey(oldKey, newKey);
            this.plugin.saveMeta();
            f.name = newName;
            toast("已重命名");
            await this.afterViewerChange(newKey);
        });
    }

    /* 打开系统弹窗/自定义弹窗前，浏览器会丢焦点，这里不需要重建；保留钩子用于刷新 */
    reopenViewerAfterModal(f, task) {
        this._afterModalTask = task;
        Promise.resolve().then(async () => {
            const t = this._afterModalTask;
            this._afterModalTask = null;
            if (t) await t();
        });
    }

    async viewerDelete() {
        const v = this.viewer;
        const f = this.curViewerFile();
        if (!v || !f) return;
        if (f.isTrash) { await this.permanentDelete(f); return; }
        const ok = await confirmDialog({
            title: "移入回收站？",
            text: `「${f.name}」会先移到回收站，需要时还可以还原。`,
            okLabel: "移入回收站",
            danger: true
        });
        if (!ok) return;
        const done = await this.trashFile(f);
        if (!done) { toast("删除失败", "error"); return; }
        v.list.splice(v.index, 1);
        if (!v.list.length) {
            this.closeViewer();
        } else {
            v.index = Math.min(v.index, v.list.length - 1);
            this.showViewerItem();
        }
        toast("已移入回收站");
        await this.refresh(true);
    }

    async afterViewerChange(newKey) {
        await this.refresh(true);
        const v = this.viewer;
        if (!v) return;
        const idx = this.list.findIndex((x) => keyOf(x) === newKey);
        if (idx < 0) { this.closeViewer(); return; }
        v.list = this.list.slice();
        v.index = idx;
        this.showViewerItem();
    }

    /* ---------------- 上传 ---------------- */

    stampName(ext) {
        const d = new Date();
        const s = `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`;
        return `粘贴-${s}.${ext}`;
    }

    sanitizeName(n) {
        let s = String(n || "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim();
        // 思源读取目录时会忽略 . 开头的隐藏文件，上传的文件不能以点开头
        s = s.replace(/^\.+/, "").replace(/[. ]+$/, "");
        if (!s) s = "未命名";
        if (s.length > 120) {
            const ext = extOf(s);
            s = s.slice(0, 110) + (ext ? "." + ext : "");
        }
        return s;
    }

    normalizeIncoming(file) {
        const name = file.name || "";
        const type = (file.type || "").toLowerCase();
        let ext = extOf(name);
        if (!ext) {
            if (type.includes("png")) ext = "png";
            else if (type.includes("jpeg") || type.includes("jpg")) ext = "jpg";
            else if (type.includes("webp")) ext = "webp";
            else if (type.includes("gif")) ext = "gif";
            else if (type.includes("bmp")) ext = "bmp";
            else if (type.includes("svg")) ext = "svg";
            else if (type.includes("mp4")) ext = "mp4";
            else if (type.includes("webm")) ext = "webm";
            else if (type.includes("quicktime")) ext = "mov";
            else if (type.startsWith("image/")) ext = "png";
            else if (type.startsWith("video/")) ext = "mp4";
        }
        const finalName = ext ? (name && extOf(name) ? name : this.stampName(ext)) : (name || this.stampName("png"));
        return { file, name: finalName };
    }

    async uploadFiles(fileList, albumName) {
        const list = Array.from(fileList || []);
        const album = albumName && this.albumOf(albumName) ? albumName : this.currentAlbumName();
        const accepted = list.filter((f) => f && (isImg(f.name) || isVid(f.name) || /^(image|video)\//i.test(f.type || "")));
        const skipped = list.length - accepted.length;
        if (!accepted.length) {
            toast(list.length ? "只支持图片和视频文件" : "没有可上传的文件", list.length ? "warn" : "error");
            return;
        }
        const dir = ROOT + "/" + album;
        const existing = new Set(((await apiReadDir(dir)) || []).map((it) => it.name.toLowerCase()));
        let ok = 0;
        let firstFail = "";
        const uploadedKeys = [];
        this.showUploading(0, accepted.length, album);
        for (let i = 0; i < accepted.length; i++) {
            this.showUploading(i + 1, accepted.length, album);
            const inc = this.normalizeIncoming(accepted[i]);
            const name = pickUniqueName(existing, this.sanitizeName(inc.name));
            existing.add(name.toLowerCase());
            const r = await apiPutFile(dir + "/" + name, inc.file, name);
            if (r.ok) { ok++; uploadedKeys.push(album + "/" + name); }
            else if (!firstFail) firstFail = r.msg || name;
        }
        this.hideUploading();
        if (ok) toast(`已上传 ${ok} 个文件到「${album}」`);
        else toast("上传失败：" + (firstFail || "未知错误"), "error");
        if (skipped > 0 && ok > 0) toast(`已跳过 ${skipped} 个不支持的文件`, "warn");
        await this.refresh(true);
        const ai = this.meta.ai || {};
        if (ai.auto && this.aiReady()) {
            const targets = uploadedKeys.map((k) => this.findByKey(k)).filter((f) => f && isImg(f.name)).slice(0, 12);
            if (targets.length) {
                toast(`AI 正在后台识别 ${targets.length} 张新图片…`);
                (async () => { for (const f of targets) await this.aiAnalyze(f, { silent: true }); this.renderSide(); if (this.viewer) this.renderViewerInfo(); toast("新图片 AI 识别完成"); })();
            }
        }
    }

    showUploading(done, total, album) {
        if (!this.el) return;
        let box = this.el.querySelector(".gx-uploading");
        if (!box) {
            box = document.createElement("div");
            box.className = "gx-uploading";
            this.el.appendChild(box);
        }
        const pct = total ? Math.round((done / total) * 100) : 0;
        box.innerHTML = `<div class="gx-uploading__card">
            <span class="gx-uploading__spin"></span>
            <div class="gx-uploading__txt">正在上传 ${done}/${total} 到「${esc(album)}」…</div>
            <div class="gx-uploading__bar"><i style="width:${pct}%"></i></div>
        </div>`;
    }

    hideUploading() {
        if (this.el) {
            const box = this.el.querySelector(".gx-uploading");
            if (box) box.remove();
        }
    }

    /** 主进程侧剪贴板探针（clip-bridge.cjs）：主进程读剪贴板，只回传可序列化的指纹。 */
    autoPasteBridge() {
        if (this._clipBridge !== undefined) return this._clipBridge;
        try {
            const req = window.require || (typeof require === "function" ? require : null);
            if (!req) { this._clipBridge = null; return null; }
            const remote = req("@electron/remote");
            const sys = (window.siyuan && window.siyuan.config && window.siyuan.config.system) || {};
            const dataDir = sys.dataDir || "";
            if (!remote || !remote.require || !dataDir) { this._clipBridge = null; return null; }
            const p = remote.require("node:path");
            const mod = remote.require(p.join(dataDir, "plugins", "swc-gallery", "clip-bridge.cjs"));
            this._clipBridge = mod && typeof mod.peek === "function" ? mod : null;
            return this._clipBridge;
        } catch (e) { this._clipBridge = null; return null; }
    }

    /** 读取当前剪贴板图片的指纹：图片/视频文件优先，其次位图（浏览器复制图片/截图）。 */
    async clipboardSig() {
        const bridge = this.autoPasteBridge();
        if (!bridge) return { sig: "", kind: "none" };
        const settle = (v) => (v && typeof v.then === "function") ? v : Promise.resolve(v);
        const read = async () => {
            let info = null;
            try { info = await settle(bridge.peek()); } catch (e) { info = null; }
            if (typeof info === "string") { try { info = JSON.parse(info); } catch (e) { info = null; } }
            return info || {};
        };
        // 主进程探针是异步读剪贴板的，首次调用/刚换图时可能还没刷新完：等一小会儿再读一次，避免把「还没读到」当成「剪贴板空了」
        let info = await read();
        if (!info.sig) { await new Promise((r) => setTimeout(r, 320)); info = await read(); }
        if (!info.sig) return { sig: "", kind: "none" };
        return { sig: String(info.sig), kind: info.kind === "file" ? "file" : "image", text: info.name || "" };
    }

    async toggleAutoPaste() {
        const on = !this.ui.autoPaste;
        this.setUi({ autoPaste: on });
        const btn = this.$('[data-act="auto-paste"]');
        if (btn) {
            btn.classList.toggle("is-on", on);
            btn.setAttribute("aria-pressed", on ? "true" : "false");
        }
        if (on) {
            let info = null;
            try { info = await this.clipboardSig(); } catch (e) { info = null; }
            this._autoSig = info && info.sig ? info.sig : null; // 忽略开启前剪贴板里已有的内容，只响应之后新复制的
            toast(this.autoPasteBridge() ? "自动粘贴已开启：复制图片后自动存进图库" : "自动粘贴已开启（当前环境不支持读取剪贴板）");
        } else {
            this._autoSig = "";
            toast("自动粘贴已关闭");
        }
    }

    async autoPasteTick() {
        if (!this.ui.autoPaste) return;
        if (this.viewer) return;
        if (document.querySelector(".gx-modal, .gx-pop")) return;
        // 多个图库页签同时存在时，只让当前可见的那个页签响应剪贴板，避免重复入库
        if (this.plugin && this.plugin._apps && this.plugin._apps.size > 1) {
            for (const g of this.plugin._apps.values()) { if (g && g !== this && g.isVisible()) return; }
        }
        const ae = document.activeElement;
        const tag = (ae && ae.tagName) || "";
        // 只有思源窗口在前台、且焦点在输入框/编辑器里时才当作「正在打字」，后台时 activeElement 是旧焦点不算
        if (document.hasFocus && document.hasFocus() && (tag === "INPUT" || tag === "TEXTAREA" || (ae && ae.isContentEditable))) return;
        if (!this.autoPasteBridge()) return;
        let info = null;
        try { info = await this.clipboardSig(); } catch (e) { return; }
        // 第一次 tick（刚打开面板/刚重载插件）：只记下当前剪贴板，不把之前就存在的内容误粘进来
        if (this._autoSig === undefined || this._autoSig === null) { this._autoSig = info.sig || ""; return; }
        if (!info.sig) { this._autoSig = ""; return; }
        if (info.sig === this._autoSig) return;
        this._autoSig = info.sig;
        // 文件与位图都走系统原生粘贴：拿到原始文件（访达原图 / 剪贴板位图），交给 paste 事件统一入库
        await this.triggerNativePaste();
    }

    async pasteFromClipboard() {
        // 1) 先走系统真实粘贴：访达里 ⌘C 复制的图片文件（public.file-url）只有这条路径能拿到原始 File，
        //    直接读 clipboard.readImage() 拿到的只是文件图标而不是照片本身。
        if (await this.triggerNativePaste()) return;
        // 2) 退回浏览器剪贴板 API（浏览器/聊天软件里「复制图片」）
        let files = [];
        try {
            if (navigator.clipboard && navigator.clipboard.read) {
                const items = await navigator.clipboard.read();
                for (const it of items) {
                    const type = (it.types || []).find((t) => t.startsWith("image/"));
                    if (type) {
                        const blob = await it.getType(type);
                        const ext = type.split("/")[1].replace("jpeg", "jpg");
                        files.push(new File([blob], this.stampName(ext), { type }));
                        break;
                    }
                }
            }
        } catch (e) { /* 继续尝试 electron */ }
        if (!files.length) { toast("剪贴板里没有图片", "warn"); return; }
        await this.uploadFiles(files, this.currentAlbumName());
    }

    /** 触发 webContents 原生粘贴，让系统剪贴板里的文件/图片以 paste 事件进入（支持访达复制的文件）。 */
    triggerNativePaste() {
        return new Promise((resolve) => {
            let done = false;
            let timer = null;
            const finish = (ok) => {
                if (done) return;
                done = true;
                if (timer) clearTimeout(timer);
                if (this._pasteProbe === finish) this._pasteProbe = null;
                resolve(ok);
            };
            try {
                const req = window.require || (typeof require === "function" ? require : null);
                if (!req) { finish(false); return; }
                let wc = null;
                try {
                    const remote = req("@electron/remote");
                    const win = remote && remote.getCurrentWindow ? remote.getCurrentWindow() : null;
                    wc = win && win.webContents ? win.webContents : null;
                    if (!wc && remote && remote.getCurrentWebContents) wc = remote.getCurrentWebContents();
                } catch (e) { /* 试 electron */ }
                if (!wc || typeof wc.paste !== "function") { finish(false); return; }
                this._pasteProbe = finish;
                const ae = document.activeElement;
                if (ae && ae.blur) { try { ae.blur(); } catch (e) { /* ignore */ } }
                wc.paste();
            } catch (e) { finish(false); return; }
            timer = setTimeout(() => finish(false), 600);
        });
    }

    /* ---------------- 相册操作 ---------------- */

    validAlbumName(name) {
        if (!name || !name.trim()) return "相册名不能为空";
        if (/[\\/:*?"<>|]/.test(name)) return "不能包含 \\ / : * ? \" < > | 等字符";
        if (/^\./.test(name)) return "不能以点开头";
        if (/^_trash$/i.test(name.trim())) return "「_trash」是回收站专用名，换一个吧";
        if (name.length > 40) return "相册名太长了（最多 40 字）";
        return "";
    }

    async addAlbum() {
        const check = (v) => this.validAlbumName(v) || (this.albums.some((a) => a.name.toLowerCase() === v.toLowerCase()) ? "已存在同名相册" : "");
        const name = await promptDialog({
            title: "新建相册", icon: ICON.folder, label: "相册名称", placeholder: "例如：项目现场 / 效果图 / 素材", okLabel: "创建",
            validate: (v) => check(v) || true
        });
        if (name == null) return;
        const err = check(name);
        if (err) { toast(err, "error"); return; }
        const ok = await apiMkdir(ROOT + "/" + name);
        if (!ok) { toast("创建失败", "error"); return; }
        toast(`已创建相册「${name}」`);
        this.view = { type: "album", album: name };
        this.activeTag = "";
        await this.refresh();
    }

    async renameAlbum(album) {
        const check = (v) => this.validAlbumName(v) || (this.albums.some((a) => a.name !== album && a.name.toLowerCase() === v.toLowerCase()) ? "已存在同名相册" : "");
        const next = await promptDialog({
            title: "重命名相册", icon: ICON.edit, label: "新相册名称", value: album, okLabel: "保存",
            validate: (v) => check(v) || true
        });
        if (next == null || next === album) return;
        const err = check(next);
        if (err) { toast(err, "error"); return; }
        const ok = await apiRename(ROOT + "/" + album, ROOT + "/" + next);
        if (!ok) { toast("重命名失败", "error"); return; }
        const prefix = album + "/";
        const nextPrefix = next + "/";
        // 收藏、标签、尺寸、描述、OCR、EXIF、文件大小、哈希都要跟着迁走，否则下次清理元数据时会被当成孤儿删掉
        ["favorites", "tags", "sizes", "descriptions", "ocr", "exif", "fileSizes", "hashes"].forEach((field) => {
            const map = this.meta[field];
            if (!map || typeof map !== "object") return;
            Object.keys(map).forEach((k) => {
                if (k.startsWith(prefix)) { map[nextPrefix + k.slice(prefix.length)] = map[k]; delete map[k]; }
            });
        });
        if (this.meta.covers && typeof this.meta.covers === "object") {
            if (Object.prototype.hasOwnProperty.call(this.meta.covers, album)) {
                this.meta.covers[next] = this.meta.covers[album];
                delete this.meta.covers[album];
            }
            Object.keys(this.meta.covers).forEach((al) => {
                const v = this.meta.covers[al];
                if (typeof v === "string" && v.startsWith(prefix)) this.meta.covers[al] = nextPrefix + v.slice(prefix.length);
            });
        }
        (this.meta.smartAlbums || []).forEach((sa) => {
            if (sa && sa.rules && sa.rules.album === album) sa.rules.album = next;
        });
        (this.meta.trash || []).forEach((t) => { if (t && t.album === album) t.album = next; });
        this.plugin.saveMeta();
        if (this.view.type === "album" && this.view.album === album) this.view = { type: "album", album: next };
        toast("已重命名相册");
        await this.refresh(true);
    }

    async deleteAlbum(album) {
        const a = this.albumOf(album);
        if (!a) return;
        const ok = await confirmDialog({
            title: `删除相册「${album}」？`,
            html: `相册里的 <b>${a.files.length}</b> 个文件会移入回收站，需要时可以还原；相册本身会被删除。`,
            okLabel: "删除相册",
            danger: true
        });
        if (!ok) return;
        const files = a.files.slice();
        let fail = 0;
        for (const f of files) {
            const done = await this.trashFile(f);
            if (!done) fail++;
        }
        if (fail) { toast(`有 ${fail} 个文件移入回收站失败，相册保留`, "error"); await this.refresh(true); return; }
        await apiRemove(ROOT + "/" + album);
        if (this.meta.covers) delete this.meta.covers[album];
        this.plugin.saveMeta();
        if (this.view.type === "album" && this.view.album === album) this.view = { type: "all", album: "" };
        toast("已删除相册");
        // 目录被删后，若没有相册了 refresh 会自动重建默认相册
        await this.refresh(true);
    }

    /* ---------------- 收藏 / 批量 / 视图切换 ---------------- */

    findByKey(key) {
        return this.all.find((f) => keyOf(f) === key) || null;
    }

    isVisible() {
        return !!(this.el && this.el.isConnected && (this.el.offsetWidth || this.el.offsetHeight));
    }

    relist(keepScroll) {
        const box = this.el ? this.$('[data-role="content"]') : null;
        const st = keepScroll && box ? box.scrollTop : 0;
        this.list = this.computeList();
        this.renderSide();
        this.renderStrip();
        this.renderHead();
        this.renderSelbar();
        this.renderContent();
        if (keepScroll && box) box.scrollTop = st;
    }

    resetSelection() {
        if (this.selection.size) this.selection.clear();
    }

    openNav(key) {
        this.view = { type: key, album: "" };
        this.activeTag = "";
        this.resetSelection();
        this.relist(false);
        this.scrollTop();
        if (key === "map") this.preloadExif();
    }

    openAlbum(name) {
        if (!this.albumOf(name)) return;
        this.view = { type: "album", album: name };
        this.activeTag = "";
        this.resetSelection();
        this.relist(false);
        this.scrollTop();
    }

    scrollTop() {
        const box = this.el && this.$('[data-role="content"]');
        if (box) box.scrollTop = 0;
    }

    setActiveTag(tag) {
        this.activeTag = this.activeTag === tag ? "" : tag;
        this.resetSelection();
        this.relist(false);
        this.scrollTop();
    }

    clearSearch() {
        clearTimeout(this._searchTimer);
        this.resetSelection();
        this.search = "";
        const inp = this.el && this.$('[data-role="search"]');
        if (inp) inp.value = "";
        const clr = this.el && this.$(".gx-search__clear");
        if (clr) clr.hidden = true;
        this.relist(false);
    }

    clearAllQuery() {
        clearTimeout(this._searchTimer);
        this.resetSelection();
        this.search = "";
        this.activeTag = "";
        this.filter = { from: "", to: "", format: "", dim: "", favOnly: false, tag: "any" };
        const inp = this.el && this.$('[data-role="search"]');
        if (inp) inp.value = "";
        const clr = this.el && this.$(".gx-search__clear");
        if (clr) clr.hidden = true;
        this.relist(false);
        this.scrollTop();
    }

    setSelectMode(on) {
        this.selectMode = !!on;
        if (!this.selectMode) this.selection.clear();
        const box = this.$('[data-role="content"]');
        if (box) box.classList.toggle("is-selectmode", this.selectMode);
        if (!this.selectMode) this.$$("[data-key].is-sel").forEach((n) => n.classList.remove("is-sel"));
        const btn = this.el.querySelector('.gx-top__actions [data-act="select"]');
        if (btn) btn.classList.toggle("is-on", this.selectMode);
        this.renderSelbar();
        this.renderHead();
    }

    toggleFav(f) {
        if (f && f.isTrash) { toast("回收站里的文件先还原再收藏", "warn"); return; }
        if (!this.meta.favorites) this.meta.favorites = {};
        const k = keyOf(f);
        const was = !!this.meta.favorites[k];
        if (was) delete this.meta.favorites[k]; else this.meta.favorites[k] = true;
        this.saveMetaDebounced();
        if ((this.view.type === "fav" || this.activeTag) && was) {
            this.relist(true);
        } else {
            this.$$("[data-key]").forEach((node) => {
                if (node.dataset.key === k) {
                    const isRow = node.classList.contains("gx-row");
                    const btn = node.querySelector(isRow ? ".gx-row__fav" : ".gx-card__fav");
                    if (btn) { btn.classList.toggle("is-on", !was); btn.innerHTML = !was ? ICON.heartFill : ICON.heart; btn.title = !was ? "取消收藏" : "收藏"; }
                }
            });
            this.renderSide();
            this.renderStrip();
            this.renderHead();
        }
        this.syncViewerFavIcon();
        return !was;
    }

    batchFav() {
        const keys = Array.from(this.selection);
        if (!keys.length) { toast("还没有选择照片", "warn"); return; }
        if (!this.meta.favorites) this.meta.favorites = {};
        keys.forEach((k) => { this.meta.favorites[k] = true; });
        this.saveMetaDebounced();
        toast(`已收藏 ${keys.length} 项`);
        if (this.view.type === "fav") this.relist(true);
        else {
            keys.forEach((k) => this.$$("[data-key]").forEach((node) => {
                if (node.dataset.key !== k) return;
                const isRow = node.classList.contains("gx-row");
                const btn = node.querySelector(isRow ? ".gx-row__fav" : ".gx-card__fav");
                if (btn) { btn.classList.add("is-on"); btn.innerHTML = ICON.heartFill; btn.title = "取消收藏"; }
            }));
            this.renderSide();
            this.renderStrip();
            this.renderHead();
        }
    }

    async batchMove() {
        const keys = Array.from(this.selection);
        if (!keys.length) { toast("还没有选择照片", "warn"); return; }
        const to = await pickAlbumDialog(this, { title: "移动到相册", sub: `已选 ${keys.length} 项` });
        if (!to) return;
        let ok = 0;
        const items = this.all.filter((f) => this.selection.has(keyOf(f)));
        for (const f of items) {
            if (f.album === to) continue;
            const r = await this.moveFile(f, to);
            if (r.ok) ok++;
        }
        toast(ok ? `已移动 ${ok} 项到「${to}」` : "没有需要移动的项目", ok ? "" : "warn");
        this.selection.clear();
        this.setSelectMode(false);
        await this.refresh(true);
    }

    async batchDelete() {
        const inTrash = this.view.type === "trash";
        const items = (inTrash ? this.list : this.all).filter((f) => this.selection.has(keyOf(f)));
        if (!items.length) { toast("还没有选择照片", "warn"); return; }
        if (inTrash) {
            const ok = await confirmDialog({ title: `彻底删除 ${items.length} 项？`, text: "回收站里的这些文件会被永久删除，无法恢复。", okLabel: "彻底删除", danger: true });
            if (!ok) return;
            let done = 0;
            const removed = new Set();
            for (const f of items) {
                if (!f.isTrash) continue;
                const rec = (this.meta.trash || []).find((t) => t.id === f.trashId);
                if (!rec) continue;
                if (await apiRemove(ROOT + "/_trash/" + rec.file)) {
                    done++;
                    removed.add(rec.id);
                    this.deleteTrashMeta(rec);
                }
            }
            this.meta.trash = (this.meta.trash || []).filter((t) => !removed.has(t.id));
            this.plugin.saveMeta();
            this.selection.clear();
            this.setSelectMode(false);
            if (done === items.length) toast(`已彻底删除 ${done} 项`);
            else toast(`已删除 ${done} 项，还有 ${items.length - done} 项删除失败`, "warn");
            await this.refresh(true);
            return;
        }
        const ok = await confirmDialog({
            title: `移入回收站 ${items.length} 项？`,
            text: "这些文件会先移到回收站，需要时可以还原。",
            okLabel: "移入回收站",
            danger: true
        });
        if (!ok) return;
        let done = 0;
        for (const f of items) { if (await this.trashFile(f)) done++; }
        this.selection.clear();
        this.setSelectMode(false);
        toast(`已移入回收站 ${done} 项`, done ? "" : "error");
        await this.refresh(true);
    }

    openSortMenu(anchor) {
        const cur = this.ui.sort || "new";
        const opts = [["new", "最新添加"], ["old", "最早添加"], ["shotNew", "拍摄时间 新→旧"], ["shotOld", "拍摄时间 旧→新"], ["name", "名称 A→Z"], ["nameDesc", "名称 Z→A"]];
        gxPop(anchor, opts.map(([k, label]) => ({
            label, on: cur === k,
            run: () => {
                if ((this.ui.sort || "new") === k) return;
                this.setUi({ sort: k });
                this.relist(false);
                if (k === "shotNew" || k === "shotOld") this.preloadExif();
                toast("排序：" + label);
            }
        })));
    }

    themeDialogBody() {
        const mode = this.ui.theme || "auto";
        const curSkin = (this.ui && this.ui.skin) || "mono";
        const skins = gxSkinsOf(this.ui);
        const skinChips = skins.map((sk) => `<span class="gx-skin-item">
    <button type="button" class="gx-skin${curSkin === sk.key ? " is-on" : ""}" data-skin="${esc(sk.key)}" title="${esc(sk.name)} ${esc(sk.color)}"><i style="background:${esc(sk.color)}"></i><span>${esc(sk.name)}</span></button>
    ${sk.custom ? `<button type="button" class="gx-skin__edit" data-skin-rename="${esc(sk.key)}" title="重命名「${esc(sk.name)}」">${ICON.edit}</button><button type="button" class="gx-skin__del" data-skin-del="${esc(sk.key)}" title="删除「${esc(sk.name)}」">${ICON.close}</button>` : ""}
</span>`).join("");
        const curDef = findGxSkin(this.ui, curSkin);
        return `<div class="gx-look">
    <div class="gx-look__row">
        <span class="gx-look__label">模式</span>
        <div class="gx-look__seg">${GX_THEME_MODES.map((m) => `<button type="button" class="gx-look__mode${mode === m.key ? " is-on" : ""}" data-look-mode="${m.key}">${m.label}</button>`).join("")}</div>
    </div>
    <div class="gx-look__row">
        <span class="gx-look__label">主题</span>
        <div class="gx-skins">${skinChips}<label class="gx-skin-add" title="自定义一种主题色"><span>＋ 自定义</span><input type="color" value="${esc(curDef.color || "#4b55c8")}" data-skin-color aria-label="自定义主题色"></label></div>
    </div>
</div>`;
    }

    openThemeDialog() {
        const modal = gxModal({
            title: "外观",
            sub: "模式与主题；「极简黑白」保留原来的黑白风格",
            icon: ICON.palette,
            width: "540px",
            body: this.themeDialogBody(),
            actions: [{ label: "完成", cls: "gx-btn--primary" }]
        });
        const body = modal.root.querySelector(".gx-modal__body");
        const rerender = () => { body.innerHTML = this.themeDialogBody(); };
        modal.root.addEventListener("click", (ev) => {
            const t = ev.target;
            if (!t || !t.closest) return;
            const modeBtn = t.closest("[data-look-mode]");
            if (modeBtn) {
                const m = modeBtn.dataset.lookMode;
                if (!GX_THEME_MODES.some((x) => x.key === m) || this.ui.theme === m) return;
                this.setUi({ theme: m });
                this.applyTheme();
                modal.root.querySelectorAll("[data-look-mode]").forEach((b) => b.classList.toggle("is-on", b.dataset.lookMode === m));
                return;
            }
            const skinBtn = t.closest("[data-skin]");
            if (skinBtn) {
                const k = skinBtn.dataset.skin;
                if (!k || this.ui.skin === k) return;
                this.ui.skin = k;
                this.applyTheme();
                this.saveMetaDebounced();
                rerender();
                return;
            }
            const delBtn = t.closest("[data-skin-del]");
            if (delBtn) {
                const k = delBtn.dataset.skinDel;
                const list = Array.isArray(this.ui.customSkins) ? this.ui.customSkins : [];
                const i = list.findIndex((x) => x.key === k);
                if (i < 0) return;
                list.splice(i, 1);
                if (this.ui.skin === k) this.ui.skin = "mono";
                this.applyTheme();
                this.saveMetaDebounced();
                rerender();
                return;
            }
            const renBtn = t.closest("[data-skin-rename]");
            if (renBtn) {
                const k = renBtn.dataset.skinRename;
                const item = renBtn.closest(".gx-skin-item");
                const chip = item && item.querySelector(".gx-skin");
                const def = (this.ui.customSkins || []).find((x) => x.key === k);
                if (!item || !chip || !def) return;
                const input = document.createElement("input");
                input.type = "text";
                input.className = "gx-skin-rename";
                input.value = def.name;
                input.maxLength = 16;
                input.setAttribute("aria-label", "主题名称");
                input.setAttribute("spellcheck", "false");
                chip.style.display = "none";
                item.classList.add("is-editing");
                item.appendChild(input);
                requestAnimationFrame(() => { input.focus(); input.select(); });
                let done = false;
                const finish = (save) => {
                    if (done) return;
                    done = true;
                    if (save) {
                        const name = (input.value || "").trim().slice(0, 16);
                        if (name && name !== def.name) {
                            const taken = new Set(gxSkinsOf(this.ui).filter((x) => x.key !== k).map((x) => x.name));
                            let finalName = name;
                            if (taken.has(finalName)) {
                                let n = 2;
                                while (taken.has(`${name} ${n}`)) n += 1;
                                finalName = `${name} ${n}`;
                            }
                            def.name = finalName;
                            this.saveMetaDebounced();
                        }
                    }
                    rerender();
                };
                input.addEventListener("keydown", (e2) => {
                    e2.stopPropagation();
                    if (e2.key === "Enter") { e2.preventDefault(); finish(true); }
                    else if (e2.key === "Escape") { e2.preventDefault(); e2.stopImmediatePropagation(); finish(false); }
                });
                input.addEventListener("blur", () => finish(true));
                input.addEventListener("click", (e2) => e2.stopPropagation());
                input.addEventListener("mousedown", (e2) => e2.stopPropagation());
            }
        });
        modal.root.addEventListener("change", (ev) => {
            const inp = ev.target && ev.target.matches && ev.target.matches("[data-skin-color]") ? ev.target : null;
            if (!inp) return;
            const color = /^#[0-9a-fA-F]{6}$/.test(inp.value || "") ? inp.value : "#4b55c8";
            if (!Array.isArray(this.ui.customSkins)) this.ui.customSkins = [];
            let n = 1;
            while (this.ui.customSkins.some((x) => x.name === `自定义 ${n}`)) n += 1;
            const key = "custom-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1000);
            this.ui.customSkins.push({ key, name: `自定义 ${n}`, color, custom: true });
            this.ui.skin = key;
            this.applyTheme();
            this.saveMetaDebounced();
            rerender();
        });
    }

    triggerUpload(album) {
        this._uploadTarget = album || "";
        if (!this.fileInput) this.fileInput = this.$('[data-role="file"]');
        this.fileInput.value = "";
        this.fileInput.click();
    }

    /** 图片右键菜单（卡片 / 列表行通用） */
    itemMenu(f, x, y) {
        if (!f) return;
        const fav = this.isFav(f);
        const vid = isVid(f.name);
        const idx = this.list.findIndex((it) => keyOf(it) === keyOf(f));
        if (f.isTrash) {
            gxPop(null, [
                { icon: ICON.image, label: "查看", run: () => this.openViewer(this.list, Math.max(0, idx)) },
                { sep: true },
                { icon: ICON.undo, label: "还原到原相册", run: () => this.restoreTrash(f) },
                { icon: ICON.trash, label: "彻底删除", danger: true, run: () => this.permanentDelete(f) }
            ], { at: { x, y } });
            return;
        }
        const menu = [
            { icon: ICON.image, label: vid ? "播放视频" : "打开查看", run: () => this.openViewer(this.list, Math.max(0, idx)) },
            { icon: fav ? ICON.heartFill : ICON.heart, label: fav ? "取消收藏" : "收藏", run: () => this.toggleFav(f) },
            { sep: true },
            { icon: ICON.note, label: "插入当前笔记", run: () => this.insertToNote(f) },
            { icon: ICON.link, label: "复制图片链接", run: () => { copyText(urlOf(f)).then((ok) => toast(ok ? "已复制图片链接（相对路径）" : "复制失败", ok ? "" : "error")); } },
            { icon: ICON.copy, label: "复制 Markdown", run: () => { copyText(`![${baseName(f.name)}](${urlOf(f)})`).then((ok) => toast(ok ? "已复制 Markdown" : "复制失败", ok ? "" : "error")); } },
            { icon: ICON.folder, label: "打开所在文件夹", run: () => this.openInFolder(f) }
        ];
        if (!vid) {
            menu.push({ sep: true });
            menu.push({ icon: ICON.crop, label: "编辑图片（裁剪/水印/压缩）…", run: () => this.openImageEditor(f) });
            menu.push({ icon: ICON.ai, label: "AI 识别（标签/描述/文字）", run: () => this.aiAnalyze(f, { silent: false }) });
            menu.push({ icon: ICON.image, label: "设为相册封面", run: () => this.setAlbumCover(f.album, f) });
        }
        menu.push({ sep: true });
        menu.push({ icon: ICON.edit, label: "重命名…", run: () => this.renameFile(f) });
        menu.push({ icon: ICON.move, label: "移动到…", run: () => this.moveFileDialog(f) });
        menu.push({ sep: true });
        menu.push({ icon: ICON.trash, label: "移入回收站", danger: true, run: () => this.deleteFile(f) });
        gxPop(null, menu, { at: { x, y } });
    }

    /** 在系统文件管理器里显示该图片（macOS 访达 / Windows 资源管理器） */
    openInFolder(f) {
        if (!f) return;
        try {
            const req = window.require || (typeof require === "function" ? require : null);
            const remote = req ? req("@electron/remote") : (window.electron && window.electron.remote);
            const shell = remote && (remote.shell || (remote.require && remote.require("electron").shell));
            const sys = (window.siyuan && window.siyuan.config && window.siyuan.config.system) || {};
            const ws = sys.workspaceDir || (this.plugin && this.plugin.app && this.plugin.app.workspaceDir) || "";
            if (!shell || typeof shell.showItemInFolder !== "function" || !ws) { toast("无法定位文件夹", "error"); return; }
            const p = remote.require("node:path");
            const abs = p.join(ws, "data", "public", "swc-gallery", f.album || "", f.name);
            shell.showItemInFolder(abs);
        } catch (e) {
            toast("打开文件夹失败", "error");
        }
    }

    nameTaken(album, name, exceptName) {
        const a = this.albumOf(album);
        const low = String(name).toLowerCase();
        return !!a && a.files.some((x) => x.name !== exceptName && x.name.toLowerCase() === low);
    }

    validFileNameBase(clean) {
        const v = String(clean || "").trim();
        if (!v) return "文件名不能为空";
        if (/^\./.test(v)) return "文件名不能以点开头（会变成隐藏文件）";
        if (/[. ]$/.test(v)) return "文件名结尾不能是点或空格";
        if (/[\\/:*?"<>|]/.test(v)) return "不能包含 \\ / : * ? \" < > | 等字符";
        if (v.length > 80) return "文件名太长了（最多 80 字）";
        return "";
    }

    async renameFile(f) {
        if (!f) return;
        const ext = extOf(f.name);
        const stripExt = (v) => {
            let clean = String(v || "").replace(/[\\/:*?"<>|]/g, "_").trim();
            if (ext && clean.toLowerCase().endsWith("." + ext)) clean = clean.slice(0, -(ext.length + 1)).trim();
            return clean;
        };
        const next = await promptDialog({
            title: "重命名",
            icon: ICON.edit,
            label: "新文件名（不含扩展名）",
            value: baseName(f.name),
            okLabel: "保存",
            hint: ext ? `扩展名 .${ext} 保持不变` : "",
            validate: (v) => this.validFileNameBase(stripExt(v)) || true
        });
        if (next == null) return;
        const clean = stripExt(next);
        const nameErr = this.validFileNameBase(clean);
        if (nameErr) { toast(nameErr, "error"); return; }
        if (clean === baseName(f.name)) return;
        const newName = clean + (ext ? "." + ext : "");
        if (this.nameTaken(f.album, newName, f.name)) { toast("同一相册里已有同名文件", "warn"); return; }
        const ok = await apiRename(diskPath(f), ROOT + "/" + f.album + "/" + newName);
        if (!ok) { toast("重命名失败（可能格式不支持）", "error"); return; }
        const oldKey = keyOf(f);
        const newKey = f.album + "/" + newName;
        this.moveMetaKey(oldKey, newKey);
        this.plugin.saveMeta();
        f.name = newName;
        toast("已重命名");
        await this.refresh(true);
    }

    async moveFileDialog(f) {
        if (!f) return;
        const to = await pickAlbumDialog(this, { title: "移动到相册", sub: f.name });
        if (!to) return;
        const r = await this.moveFile(f, to);
        if (!r.ok) { toast(r.same ? "已经在这个相册里了" : "移动失败", r.same ? "warn" : "error"); return; }
        toast(`已移动到「${to}」`);
        await this.refresh(true);
    }

    async deleteFile(f) {
        if (!f) return;
        if (f.isTrash) { await this.permanentDelete(f); return; }
        const ok = await confirmDialog({
            title: "移入回收站？",
            text: `「${f.name}」会先移到回收站，需要时还可以还原。`,
            okLabel: "移入回收站",
            danger: true
        });
        if (!ok) return;
        const done = await this.trashFile(f);
        if (!done) { toast("删除失败", "error"); return; }
        this.selection.delete(keyOf(f));
        toast("已移入回收站");
        await this.refresh(true);
    }

    albumMenu(album, anchor) {
        gxPop(anchor, [
            { icon: ICON.folder, label: "打开相册", run: () => this.openAlbum(album) },
            { icon: ICON.upload, label: "上传到此相册", run: () => this.triggerUpload(album) },
            { icon: ICON.image, label: "更换封面…", run: () => this.pickAlbumCover(album) },
            { sep: true },
            { icon: ICON.edit, label: "重命名相册", run: () => this.renameAlbum(album) },
            { icon: ICON.trash, label: "删除相册", danger: true, run: () => this.deleteAlbum(album) }
        ]);
    }

    startSlideshow() {
        if (!this.list.length) { toast("当前没有照片可以放映", "warn"); return; }
        this.openViewer(this.list, 0);
        if (this.viewer) this.setSlideshow(true);
    }

    onItemClick(cardEl) {
        const key = cardEl.dataset.key;
        if (this.selectMode) {
            if (this.selection.has(key)) this.selection.delete(key); else this.selection.add(key);
            cardEl.classList.toggle("is-sel", this.selection.has(key));
            this.renderSelbar();
            this.renderHead();
            return;
        }
        const idx = Number(cardEl.dataset.idx);
        this.openViewer(this.list, isNaN(idx) ? 0 : idx);
    }

    /* ---------------- 新增：EXIF / 回收站 / AI / 编辑 / 导出 等 ---------------- */

    async ensureExif(f) {
        if (!f || !isImg(f.name)) return {};
        const k = keyOf(f);
        if (!this.meta.exif) this.meta.exif = {};
        if (Object.prototype.hasOwnProperty.call(this.meta.exif, k)) return this.meta.exif[k] || {};
        if (!/\.(jpe?g|jfif)$/i.test(f.name)) { this.meta.exif[k] = {}; return {}; }
        if (!this._exifPending) this._exifPending = new Map();
        if (this._exifPending.has(k)) return this._exifPending.get(k);
        const p = (async () => {
            try {
                const buf = await fetchFileBuffer(urlOf(f), 262144);
                const ex = parseExifBuffer(buf) || {};
                this.meta.exif[k] = ex;
                this.saveMetaDebounced();
                return ex;
            } catch (e) { return {}; }
            finally { this._exifPending.delete(k); }
        })();
        this._exifPending.set(k, p);
        return p;
    }

    async preloadExif(force) {
        if (this._exifPromise) return this._exifPromise;
        if (!this.meta.exif) this.meta.exif = {};
        const targets = this.all.filter((f) => isImg(f.name) && /\.(jpe?g|jfif)$/i.test(f.name) && (force || !Object.prototype.hasOwnProperty.call(this.meta.exif, keyOf(f))));
        if (!targets.length) {
            const sort = this.ui.sort || "new";
            if (this.view.type === "map" || this.ui.view === "timeline" || sort === "shotNew" || sort === "shotOld") this.relist(true);
            return;
        }
        this.exifBusy = true;
        if (this.view.type === "map") this.renderContent();
        if (this.view.type === "map" && !this.list.length) this.renderContent();
        showMessage(`正在读取 ${targets.length} 张照片的 EXIF…`);
        let done = 0;
        this._exifPromise = (async () => {
            const queue = targets.slice();
            const worker = async () => {
                while (queue.length) {
                    const f = queue.shift();
                    await this.ensureExif(f);
                    done++;
                    if (done % 4 === 0) this.saveMetaDebounced();
                }
            };
            await Promise.all([worker(), worker(), worker(), worker()]);
        })().catch(() => {}).finally(async () => {
            this.exifBusy = false;
            this._exifPromise = null;
            this.plugin.saveMeta();
            toast(`已读取 ${targets.length} 张照片的拍摄信息`);
            const sort = this.ui.sort || "new";
            if (this.view.type === "map" || this.ui.view === "timeline" || sort === "shotNew" || sort === "shotOld") this.relist(true);
            else this.renderSide();
            this.renderViewerInfo();
        });
        return this._exifPromise;
    }

    moveMetaKey(oldKey, newKey) {
        if (!oldKey || !newKey || oldKey === newKey) return;
        ["favorites", "tags", "sizes", "descriptions", "ocr", "exif", "fileSizes", "hashes"].forEach((field) => {
            const m = this.meta[field];
            if (m && Object.prototype.hasOwnProperty.call(m, oldKey)) { m[newKey] = m[oldKey]; delete m[oldKey]; }
        });
        if (this.meta.covers && typeof this.meta.covers === "object") {
            Object.keys(this.meta.covers).forEach((al) => { if (this.meta.covers[al] === oldKey) this.meta.covers[al] = newKey; });
        }
    }

    /* ---------------- 回收站 ---------------- */
    /** 把元数据从回收站的 trash:<id> 迁回相册文件（兼容旧版本留在原相册/文件名下的记录） */
    moveTrashMeta(rec, newKey) {
        if (!rec) return;
        const tk = "trash:" + rec.id;
        const fields = ["favorites", "tags", "sizes", "descriptions", "ocr", "exif", "fileSizes", "hashes"];
        const hasTk = fields.some((field) => this.meta[field] && Object.prototype.hasOwnProperty.call(this.meta[field], tk));
        if (hasTk) { this.moveMetaKey(tk, newKey); return; }
        const oldKey = (rec.album || "") + "/" + rec.name;
        // 旧记录：如果现在相册里已经有同名文件，就别去抢它的元数据
        if (!this.all.some((f) => keyOf(f) === oldKey)) this.moveMetaKey(oldKey, newKey);
    }

    /** 彻底删除回收站条目时清理它的收藏/标签/描述/EXIF 等元数据 */
    deleteTrashMeta(rec) {
        if (!rec) return;
        const tk = "trash:" + rec.id;
        const oldKey = (rec.album || "") + "/" + rec.name;
        const oldTaken = this.all.some((f) => keyOf(f) === oldKey);
        ["favorites", "tags", "sizes", "descriptions", "ocr", "exif", "fileSizes", "hashes"].forEach((field) => {
            const map = this.meta[field];
            if (!map || typeof map !== "object") return;
            delete map[tk];
            if (!oldTaken) delete map[oldKey];
        });
        if (this.meta.covers && typeof this.meta.covers === "object") {
            Object.keys(this.meta.covers).forEach((al) => {
                const v = this.meta.covers[al];
                if (v === tk || (!oldTaken && v === oldKey)) delete this.meta.covers[al];
            });
        }
    }

    async trashFile(f) {
        if (!f || f.isTrash) return false;
        const trashDir = ROOT + "/_trash";
        await apiMkdir(trashDir);
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const file = id + "__" + f.name;
        const src = diskPath(f);
        const dst = trashDir + "/" + file;
        let ok = await apiRename(src, dst);
        if (!ok) {
            // 某些情况下 renameFile 不支持跨目录/被占用，改为复制后删除
            try {
                const res = await fetch(urlOf(f));
                if (res.ok) {
                    const blob = await res.blob();
                    const up = await apiPutFile(dst, blob, f.name);
                    if (up.ok) { await apiRemove(src); ok = true; }
                }
            } catch (e) { /* ignore */ }
        }
        if (!ok) return false;
        if (!Array.isArray(this.meta.trash)) this.meta.trash = [];
        const oldKey = f.album + "/" + f.name;
        this.meta.trash = this.meta.trash.filter((t) => !(t.album === f.album && t.name === f.name));
        this.meta.trash.push({ id, file, name: f.name, album: f.album, at: Date.now() });
        // 元数据挪到 trash:<id>，避免和之后新上传的同名文件串数据
        const tk = "trash:" + id;
        this.moveMetaKey(oldKey, tk);
        if (this.meta.covers) Object.keys(this.meta.covers).forEach((al) => { if (this.meta.covers[al] === tk) delete this.meta.covers[al]; });
        this.plugin.saveMeta();
        return true;
    }

    async restoreTrash(f) {
        if (!f || !f.isTrash) return;
        const list = Array.isArray(this.meta.trash) ? this.meta.trash : [];
        const rec = list.find((t) => t.id === f.trashId);
        if (!rec) { toast("回收站里找不到这个文件", "error"); return; }
        const album = rec.album || "未分类";
        await apiMkdir(ROOT + "/" + album);
        const existingDir = (await apiReadDir(ROOT + "/" + album)) || [];
        const existing = new Set(existingDir.filter((it) => !it.isDir).map((it) => it.name.toLowerCase()));
        const name = pickUniqueName(existing, rec.name);
        const from = ROOT + "/_trash/" + rec.file;
        const to = ROOT + "/" + album + "/" + name;
        let ok = await apiRename(from, to);
        if (!ok) {
            try {
                const res = await fetch(urlOf(f));
                if (res.ok) {
                    const blob = await res.blob();
                    const up = await apiPutFile(to, blob, name);
                    if (up.ok) { await apiRemove(from); ok = true; }
                }
            } catch (e) { /* ignore */ }
        }
        if (!ok) { toast("还原失败", "error"); return; }
        this.meta.trash = list.filter((t) => t.id !== rec.id);
        this.moveTrashMeta(rec, album + "/" + name);
        // 清掉指向回收站键的备注封面（如果有）
        if (this.meta.covers && typeof this.meta.covers === "object") {
            const tk = "trash:" + rec.id;
            Object.keys(this.meta.covers).forEach((al) => { if (this.meta.covers[al] === tk) delete this.meta.covers[al]; });
        }
        this.plugin.saveMeta();
        toast(`已还原到「${album}」`);
        if (this.viewer) this.closeViewer();
        await this.refresh(true);
    }

    async permanentDelete(f) {
        if (!f || !f.isTrash) return;
        const ok = await confirmDialog({ title: "彻底删除？", text: `「${f.name}」将被永久删除，无法恢复。`, okLabel: "彻底删除", danger: true });
        if (!ok) return;
        const list = Array.isArray(this.meta.trash) ? this.meta.trash : [];
        const rec = list.find((t) => t.id === f.trashId);
        if (!rec) return;
        const done = await apiRemove(ROOT + "/_trash/" + rec.file);
        if (!done) { toast("删除失败", "error"); return; }
        this.meta.trash = list.filter((t) => t.id !== rec.id);
        this.deleteTrashMeta(rec);
        this.plugin.saveMeta();
        toast("已彻底删除");
        if (this.viewer) this.closeViewer();
        await this.refresh(true);
    }

    async emptyTrash() {
        const list = Array.isArray(this.meta.trash) ? this.meta.trash.slice() : [];
        if (!list.length) { toast("回收站已经是空的"); return; }
        const ok = await confirmDialog({ title: "清空回收站？", text: `将永久删除回收站里的 ${list.length} 个文件，无法恢复。`, okLabel: "清空", danger: true });
        if (!ok) return;
        let n = 0;
        const removed = new Set();
        for (const rec of list) {
            if (await apiRemove(ROOT + "/_trash/" + rec.file)) {
                n++;
                removed.add(rec.id);
                this.deleteTrashMeta(rec);
            }
        }
        // 删除失败的条目留在回收站里，别让文件变成看不见的孤儿
        this.meta.trash = list.filter((rec) => !removed.has(rec.id));
        this.plugin.saveMeta();
        if (n === list.length) toast(`已清空回收站（${n} 项）`);
        else toast(`已删除 ${n} 项，还有 ${list.length - n} 项删除失败`, "warn");
        await this.refresh(true);
    }

    /* ---------------- 插入当前笔记 ---------------- */
    async insertToNote(f) {
        if (!f) return;
        const md = `![${baseName(f.name)}](${urlOf(f)})`;
        try {
            let ed = null;
            try { ed = (typeof getActiveEditor === "function") ? getActiveEditor() : null; } catch (e) { ed = null; }
            if (!ed) {
                // 兜底：找一个可见的编辑器容器
                const w = document.querySelector(".layout__center .protyle:not(.fn__none) .protyle-wysiwyg[data-node-id]");
                if (w && w.dataset.nodeId) {
                    const r = await postJSON("/api/block/appendBlock", { dataType: "markdown", data: md, parentID: w.dataset.nodeId });
                    if (r && r.code === 0) { toast("已插入到当前笔记"); return; }
                }
            }
            const rootID = ed && ed.protyle && ed.protyle.block && ed.protyle.block.rootID;
            if (rootID) {
                const r = await postJSON("/api/block/appendBlock", { dataType: "markdown", data: md, parentID: rootID });
                if (r && r.code === 0) { toast("已插入到当前笔记末尾"); return; }
            }
        } catch (e) { /* ignore */ }
        const ok = await copyText(md);
        toast(ok ? "没有找到正在编辑的笔记，已复制 Markdown 可直接粘贴" : "没有找到正在编辑的笔记", ok ? "warn" : "error");
    }

    askText(opts) {
        return new Promise((resolve) => {
            let done = false;
            const finish = (v) => { if (done) return; done = true; resolve(v); };
            gxModal({
                title: opts.title || "编辑",
                sub: opts.sub || "",
                icon: opts.icon || ICON.edit,
                width: "480px",
                body: `<div class="gx-field">
    <label class="gx-field__label">${esc(opts.label || "")}</label>
    ${opts.multiline
        ? `<textarea class="gx-input gx-textarea" rows="${opts.rows || 5}" placeholder="${esc(opts.placeholder || "")}">${esc(opts.value || "")}</textarea>`
        : `<input class="gx-input" type="text" value="${esc(opts.value || "")}" placeholder="${esc(opts.placeholder || "")}" spellcheck="false">`}
    ${opts.hint ? `<div class="gx-field__hint">${esc(opts.hint)}</div>` : ""}
</div>`,
                actions: [
                    { label: "取消", cls: "gx-btn--ghost", onClick: () => finish(null) },
                    { label: opts.okLabel || "保存", cls: "gx-btn--primary", onClick: (root) => {
                        const el = root.querySelector(".gx-input");
                        finish((el && el.value != null) ? el.value : "");
                    } }
                ],
                onCancel: () => finish(null)
            });
        });
    }

    async editDescription(f) {
        const k = keyOf(f);
        const cur = (this.meta.descriptions && this.meta.descriptions[k]) || "";
        const v = await this.askText({ title: "编辑描述", icon: ICON.note, label: "图片描述", value: cur, multiline: true, rows: 5, placeholder: "写点描述，搜索时可以搜到…" });
        if (v == null) return;
        if (!this.meta.descriptions) this.meta.descriptions = {};
        if (v.trim()) this.meta.descriptions[k] = v.trim(); else delete this.meta.descriptions[k];
        this.plugin.saveMeta();
        this.renderViewerInfo();
        toast("已保存描述");
    }

    async editOcr(f) {
        const k = keyOf(f);
        const cur = (this.meta.ocr && this.meta.ocr[k]) || "";
        const v = await this.askText({ title: "编辑图片文字", icon: ICON.ai, label: "OCR 文字（会参与搜索）", value: cur, multiline: true, rows: 6, placeholder: "手动填/校正图片里的文字…" });
        if (v == null) return;
        if (!this.meta.ocr) this.meta.ocr = {};
        if (v.trim()) this.meta.ocr[k] = v.trim(); else delete this.meta.ocr[k];
        this.plugin.saveMeta();
        this.renderViewerInfo();
        toast("已保存文字");
    }

    /* ---------------- AI 与 OCR ---------------- */
    openAISettings() {
        const ai = Object.assign({}, DEFAULT_AI, this.meta.ai || {});
        const modal = gxModal({
            title: "AI 与文字识别",
            sub: "可选：接入 OpenAI 兼容接口后，可自动打标签、写描述、识别图片文字",
            icon: ICON.gear,
            width: "560px",
            body: `<div class="gx-form">
    <div class="gx-field"><label class="gx-field__label">接口地址（OpenAI 兼容）</label>
        <input class="gx-input" data-ai="endpoint" type="text" value="${esc(ai.endpoint)}" placeholder="https://api.openai.com/v1" spellcheck="false">
        <div class="gx-field__hint">也可以填本地 Ollama / 中转接口，末尾带 /v1 即可</div></div>
    <div class="gx-field"><label class="gx-field__label">API Key</label>
        <input class="gx-input" data-ai="key" type="password" value="${esc(ai.key)}" placeholder="sk-..." autocomplete="off"></div>
    <div class="gx-field"><label class="gx-field__label">模型</label>
        <input class="gx-input" data-ai="model" type="text" value="${esc(ai.model)}" placeholder="gpt-4o-mini" spellcheck="false">
        <div class="gx-field__hint">需支持图片输入（vision），例如 gpt-4o-mini、qwen-vl 等</div></div>
    <label class="gx-check"><input type="checkbox" data-ai="auto"${ai.auto ? " checked" : ""}><span>上传新图片后自动识别标签、描述和文字（默认关闭）</span></label>
    <div class="gx-field__hint">不配置也不影响其他功能；描述与文字都可手动编辑，搜索会同时匹配描述和 OCR 文字。</div>
</div>`,
            actions: [
                { label: "取消", cls: "gx-btn--ghost" },
                { label: "保存", cls: "gx-btn--primary", onClick: (root) => {
                    const get = (k) => { const el = root.querySelector(`[data-ai="${k}"]`); return el ? el.value : ""; };
                    const endpoint = get("endpoint").trim() || DEFAULT_AI.endpoint;
                    if (!/^https?:\/\//i.test(endpoint)) { toast("接口地址需要以 http(s):// 开头", "error"); return true; }
                    this.meta.ai = { endpoint, key: get("key").trim(), model: get("model").trim() || DEFAULT_AI.model, auto: !!root.querySelector('[data-ai="auto"]').checked };
                    this.plugin.saveMeta();
                    toast("AI 设置已保存");
                } }
            ]
        });
        return modal;
    }

    aiReady() {
        const ai = this.meta.ai || {};
        if (!ai.endpoint || !ai.model) return false;
        if (ai.key) return true;
        return /(^|\/\/)(localhost|127\.0\.0\.1)(:|\/|$)/i.test(String(ai.endpoint));
    }

    async aiRequest(messages, maxTokens) {
        const ai = Object.assign({}, DEFAULT_AI, this.meta.ai || {});
        const endpoint = String(ai.endpoint || "").replace(/\/+$/, "");
        if (!endpoint) throw new Error("还没有配置 AI 接口");
        const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) { /* ignore */ } }, 90000) : null;
        try {
            const res = await fetch(`${endpoint}/chat/completions`, {
                method: "POST",
                headers: Object.assign({ "Content-Type": "application/json" }, ai.key ? { "Authorization": `Bearer ${ai.key}` } : {}),
                body: JSON.stringify({ model: ai.model, messages, temperature: 0.2, max_tokens: maxTokens || 800 }),
                signal: ctrl ? ctrl.signal : undefined
            });
            const j = await res.json().catch(() => null);
            if (!res.ok) throw new Error((j && j.error && j.error.message) || (j && j.message) || `接口返回 ${res.status}`);
            const content = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
            if (Array.isArray(content)) return content.map((c) => (typeof c === "string" ? c : (c && c.text) || "")).join("");
            if (typeof content !== "string") throw new Error("接口返回内容为空");
            return content;
        } finally { if (timer) clearTimeout(timer); }
    }

    parseAiJson(text) {
        let t = String(text || "").trim();
        t = t.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
        const a = t.indexOf("{"), b = t.lastIndexOf("}");
        if (a >= 0 && b > a) t = t.slice(a, b + 1);
        try { return JSON.parse(t); } catch (e) { /* ignore */ }
        return null;
    }

    async aiAnalyze(f, opts) {
        opts = opts || {};
        if (!f || !isImg(f.name)) { if (!opts.silent) toast("只支持图片", "warn"); return null; }
        if (!this.aiReady()) {
            if (!opts.silent) { toast("先配置 AI 接口", "warn"); this.openAISettings(); }
            return null;
        }
        const k = keyOf(f);
        try {
            if (!opts.silent) toast(opts.ocrOnly ? "正在识别图片文字…" : "AI 正在识别图片…");
            const res = await fetch(urlOf(f));
            if (!res.ok) throw new Error("读取图片失败");
            const blob = await res.blob();
            if (blob.size > 12 * 1024 * 1024) throw new Error("图片太大（超过 12MB），先压缩后再试");
            const dataURL = await blobToDataURL(blob);
            const prompt = opts.ocrOnly
                ? "请逐行原样提取这张图片里的所有文字，只返回 JSON：{\"ocr\":\"提取到的文字，没有就是空字符串\"}"
                : "请用中文分析这张图片，只返回一个 JSON 对象，不要 Markdown 代码块，格式：{\"tags\":[\"3到8个简短中文标签\"],\"description\":\"一句不超过60字的中文描述\",\"ocr\":\"图中所有文字，没有就空字符串\"}";
            const reply = await this.aiRequest([
                { role: "system", content: "你是图片整理助手，只输出 JSON。" },
                { role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: dataURL } }] }
            ], 900);
            const data = this.parseAiJson(reply);
            if (!data) throw new Error("AI 返回的不是 JSON");
            if (!this.meta.tags) this.meta.tags = {};
            if (!this.meta.descriptions) this.meta.descriptions = {};
            if (!this.meta.ocr) this.meta.ocr = {};
            if (Array.isArray(data.tags) && !opts.ocrOnly) {
                const cur = this.tagsOf(f).slice();
                data.tags.map((t) => String(t || "").trim().slice(0, 20)).filter(Boolean).forEach((t) => { if (!cur.includes(t) && cur.length < 20) cur.push(t); });
                if (cur.length) this.meta.tags[k] = cur;
            }
            if (typeof data.description === "string" && data.description.trim() && !opts.ocrOnly) this.meta.descriptions[k] = data.description.trim().slice(0, 200);
            if (typeof data.ocr === "string") {
                if (data.ocr.trim()) this.meta.ocr[k] = data.ocr.trim().slice(0, 4000);
                else if (opts.ocrOnly) delete this.meta.ocr[k];
            }
            this.plugin.saveMeta();
            if (this.viewer && this.curViewerFile() === f) this.renderViewerInfo();
            this.renderSide();
            if (!opts.silent) toast(opts.ocrOnly ? "文字识别完成" : "AI 识别完成，已更新标签、描述和文字");
            return data;
        } catch (e) {
            if (!opts.silent) toast("识别失败：" + ((e && e.message) || "网络错误"), "error");
            return null;
        }
    }

    async runOcr(f) {
        if (!f || !isImg(f.name)) { toast("只支持图片", "warn"); return; }
        // 优先用浏览器本地文字识别（若环境支持）
        try {
            if (typeof window !== "undefined" && typeof window.TextDetector === "function") {
                const blob = await fetch(urlOf(f)).then((r) => r.blob());
                const bmp = await createImageBitmap(blob);
                const det = new window.TextDetector();
                const items = await det.detect(bmp);
                try { bmp.close && bmp.close(); } catch (e) { /* ignore */ }
                const text = (items || []).map((it) => it.rawText || "").filter(Boolean).join("\n");
                if (text) {
                    if (!this.meta.ocr) this.meta.ocr = {};
                    this.meta.ocr[keyOf(f)] = text;
                    this.plugin.saveMeta();
                    if (this.viewer && this.curViewerFile() === f) this.renderViewerInfo();
                    toast("文字识别完成");
                    return;
                }
            }
        } catch (e) { /* 回退到 AI */ }
        if (this.aiReady()) { await this.aiAnalyze(f, { ocrOnly: true }); return; }
        toast("当前环境不支持本地 OCR，请在设置里配置 AI 接口，或手动编辑文字", "warn");
        this.openAISettings();
    }

    /* ---------------- 筛选弹窗 ---------------- */
    openFilterDialog() {
        const fl = Object.assign({ from: "", to: "", format: "", dim: "", favOnly: false, tag: "any" }, this.filter || {});
        gxModal({
            title: "筛选照片",
            sub: "多条件组合，筛选会叠加在当前视图和标签上",
            icon: ICON.filter,
            width: "520px",
            body: `<div class="gx-form gx-form--filter">
    <div class="gx-form__row">
        <div class="gx-field"><label class="gx-field__label">日期从</label><input class="gx-input" type="date" data-fl="from" value="${esc(fl.from)}"></div>
        <div class="gx-field"><label class="gx-field__label">到</label><input class="gx-input" type="date" data-fl="to" value="${esc(fl.to)}"></div>
    </div>
    <div class="gx-form__row">
        <div class="gx-field"><label class="gx-field__label">格式</label><select class="gx-input" data-fl="format">
            ${[["", "全部格式"], ["image", "全部图片"], ["video", "全部视频"], ["jpg", "JPG"], ["png", "PNG"], ["webp", "WEBP"], ["gif", "GIF"], ["heic", "HEIC"], ["mp4", "MP4"]].map(([k, l]) => `<option value="${k}"${fl.format === k ? " selected" : ""}>${l}</option>`).join("")}
        </select></div>
        <div class="gx-field"><label class="gx-field__label">图片尺寸</label><select class="gx-input" data-fl="dim">
            ${[["", "不限"], ["big", "大图（≥2400px）"], ["mid", "中图（1200–2399px）"], ["small", "小图（<1200px）"]].map(([k, l]) => `<option value="${k}"${fl.dim === k ? " selected" : ""}>${l}</option>`).join("")}
        </select></div>
    </div>
    <div class="gx-form__row">
        <div class="gx-field"><label class="gx-field__label">标签状态</label><select class="gx-input" data-fl="tag">
            ${[["any", "不限"], ["tagged", "已有标签"], ["untagged", "还没有标签"]].map(([k, l]) => `<option value="${k}"${fl.tag === k ? " selected" : ""}>${l}</option>`).join("")}
        </select></div>
        <label class="gx-check gx-check--inline"><input type="checkbox" data-fl="fav"${fl.favOnly ? " checked" : ""}><span>只看收藏</span></label>
    </div>
    <div class="gx-field__hint">日期按照片的拍摄时间（EXIF）优先，没有则按文件时间。</div>
</div>`,
            actions: [
                { label: "清除筛选", cls: "gx-btn--ghost", onClick: () => { this.filter = { from: "", to: "", format: "", dim: "", favOnly: false, tag: "any" }; this.resetSelection(); this.relist(false); this.scrollTop(); toast("已清除筛选"); } },
                { label: "应用筛选", cls: "gx-btn--primary", onClick: (root) => {
                    const g = (k) => { const el = root.querySelector(`[data-fl="${k}"]`); return el ? el.value : ""; };
                    const from = g("from"), to = g("to");
                    if (from && to && from > to) { toast("开始日期不能晚于结束日期", "error"); return true; }
                    this.filter = { from, to, format: g("format"), dim: g("dim"), favOnly: !!root.querySelector('[data-fl="fav"]').checked, tag: g("tag") || "any" };
                    this.resetSelection();
                    this.relist(false);
                    this.scrollTop();
                    toast(this.filterActiveCount() ? "已应用筛选" : "未设置筛选条件");
                } }
            ]
        });
    }

    /* ---------------- 智能相册 ---------------- */
    openSmartDialog(existing) {
        const sa = existing || { id: "", name: "", rules: { tags: [], tagMode: "any", fav: false, album: "", format: "", from: "", to: "", untagged: false } };
        const r = sa.rules || {};
        gxModal({
            title: existing ? "编辑智能相册" : "新建智能相册",
            sub: "按规则自动聚合照片，不用手动移动文件",
            icon: ICON.sparkle,
            width: "560px",
            body: `<div class="gx-form">
    <div class="gx-field"><label class="gx-field__label">名称</label>
        <input class="gx-input" data-sa="name" type="text" value="${esc(sa.name)}" placeholder="例如：近期精选 / 待整理" maxlength="24" spellcheck="false"></div>
    <div class="gx-form__row">
        <div class="gx-field"><label class="gx-field__label">包含标签（逗号分隔）</label>
            <input class="gx-input" data-sa="tags" type="text" value="${esc((r.tags || []).join(", "))}" placeholder="例如：风景, 现场" spellcheck="false"></div>
        <div class="gx-field"><label class="gx-field__label">标签匹配</label>
            <select class="gx-input" data-sa="tagMode"><option value="any"${r.tagMode !== "all" ? " selected" : ""}>命中任一标签</option><option value="all"${r.tagMode === "all" ? " selected" : ""}>同时包含全部标签</option></select></div>
    </div>
    <div class="gx-form__row">
        <div class="gx-field"><label class="gx-field__label">限定相册</label>
            <select class="gx-input" data-sa="album"><option value="">不限相册</option>${this.albums.map((a) => `<option value="${esc(a.name)}"${r.album === a.name ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select></div>
        <div class="gx-field"><label class="gx-field__label">格式</label>
            <select class="gx-input" data-sa="format"><option value="">不限</option>${[["image", "全部图片"], ["video", "全部视频"], ["jpg", "JPG"], ["png", "PNG"], ["webp", "WEBP"]].map(([k, l]) => `<option value="${k}"${r.format === k ? " selected" : ""}>${l}</option>`).join("")}</select></div>
    </div>
    <div class="gx-form__row">
        <div class="gx-field"><label class="gx-field__label">日期从</label><input class="gx-input" type="date" data-sa="from" value="${esc(r.from || "")}"></div>
        <div class="gx-field"><label class="gx-field__label">到</label><input class="gx-input" type="date" data-sa="to" value="${esc(r.to || "")}"></div>
    </div>
    <div class="gx-checkrow">
        <label class="gx-check"><input type="checkbox" data-sa="fav"${r.fav ? " checked" : ""}><span>仅收藏</span></label>
        <label class="gx-check"><input type="checkbox" data-sa="untagged"${r.untagged ? " checked" : ""}><span>仅没有标签的</span></label>
    </div>
</div>`,
            actions: [
                { label: "取消", cls: "gx-btn--ghost" },
                { label: existing ? "保存" : "创建", cls: "gx-btn--primary", onClick: (root) => {
                    const g = (k) => { const el = root.querySelector(`[data-sa="${k}"]`); return el ? el.value : ""; };
                    const name = g("name").trim();
                    if (!name) { toast("先给智能相册起个名字", "error"); return true; }
                    if ((this.meta.smartAlbums || []).some((x) => x.name === name && (!existing || x.id !== existing.id))) { toast("已经有同名智能相册了", "error"); return true; }
                    const from = g("from"), to = g("to");
                    if (from && to && from > to) { toast("开始日期不能晚于结束日期", "error"); return true; }
                    const rules = {
                        tags: g("tags").split(/[,，\s]+/).map((x) => x.trim()).filter(Boolean),
                        tagMode: g("tagMode") === "all" ? "all" : "any",
                        album: g("album"), format: g("format"), from, to,
                        fav: !!root.querySelector('[data-sa="fav"]').checked,
                        untagged: !!root.querySelector('[data-sa="untagged"]').checked
                    };
                    if (!Array.isArray(this.meta.smartAlbums)) this.meta.smartAlbums = [];
                    if (existing) {
                        existing.name = name; existing.rules = rules;
                    } else {
                        const item = { id: "sa-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, rules };
                        this.meta.smartAlbums.push(item);
                        this.view = { type: "smart", album: item.id };
                        this.activeTag = "";
                    }
                    this.plugin.saveMeta();
                    this.resetSelection();
                    this.relist(false);
                    toast(existing ? "智能相册已更新" : `已创建智能相册「${name}」`);
                } }
            ]
        });
    }

    smartMenu(id, anchor) {
        const sa = (this.meta.smartAlbums || []).find((x) => x.id === id);
        if (!sa) return;
        gxPop(anchor, [
            { icon: ICON.sparkle, label: "打开智能相册", run: () => { this.view = { type: "smart", album: id }; this.activeTag = ""; this.resetSelection(); this.relist(false); this.scrollTop(); } },
            { icon: ICON.edit, label: "编辑规则…", run: () => this.openSmartDialog(sa) },
            { sep: true },
            { icon: ICON.trash, label: "删除智能相册", danger: true, run: async () => {
                const ok = await confirmDialog({ title: "删除智能相册？", text: `只删除规则「${sa.name}」，不会删除照片。`, okLabel: "删除", danger: true });
                if (!ok) return;
                this.meta.smartAlbums = (this.meta.smartAlbums || []).filter((x) => x.id !== id);
                this.plugin.saveMeta();
                if (this.view.type === "smart" && this.view.album === id) this.view = { type: "all", album: "" };
                this.relist(false);
                toast("已删除智能相册");
            } }
        ]);
    }

    /* ---------------- 批量标签 / 重命名 ---------------- */
    async batchTag() {
        const keys = Array.from(this.selection);
        if (!keys.length) { toast("还没有选择照片", "warn"); return; }
        gxModal({
            title: "批量标签",
            sub: `已选 ${keys.length} 项`,
            icon: ICON.tag,
            width: "460px",
            body: `<div class="gx-form">
    <div class="gx-field"><label class="gx-field__label">标签（逗号分隔）</label><input class="gx-input" type="text" placeholder="例如：现场, 验收" spellcheck="false"></div>
    <div class="gx-field"><label class="gx-field__label">操作</label>
        <select class="gx-input" data-bt-mode><option value="add">添加这些标签</option><option value="remove">移除这些标签</option><option value="replace">替换成这些标签</option></select></div>
</div>`,
            actions: [
                { label: "取消", cls: "gx-btn--ghost" },
                { label: "应用", cls: "gx-btn--primary", onClick: (root) => {
                    const raw = root.querySelector(".gx-input").value || "";
                    const tags = raw.split(/[,，\n]+/).map((x) => x.trim().slice(0, 24)).filter(Boolean);
                    const mode = root.querySelector("[data-bt-mode]").value;
                    if (!tags.length && mode !== "replace") { toast("先填标签", "warn"); return true; }
                    if (!this.meta.tags) this.meta.tags = {};
                    keys.forEach((k) => {
                        const cur = (this.meta.tags[k] || []).slice();
                        let next;
                        if (mode === "add") next = cur.concat(tags.filter((t) => !cur.includes(t)));
                        else if (mode === "remove") next = cur.filter((t) => !tags.includes(t));
                        else next = Array.from(new Set(tags));
                        if (next.length) this.meta.tags[k] = next; else delete this.meta.tags[k];
                    });
                    this.plugin.saveMeta();
                    this.relist(true);
                    // 标签变化可能让当前智能相册/标签视图的成员变化，清掉已经不在列表里的选中项
                    const validKeys = new Set(this.list.map(keyOf));
                    Array.from(this.selection).forEach((k) => { if (!validKeys.has(k)) this.selection.delete(k); });
                    this.renderSelbar();
                    if (this.viewer) this.renderViewerInfo();
                    toast(`已更新 ${keys.length} 项的标签`);
                } }
            ]
        });
    }

    async batchRename() {
        const items = this.all.filter((f) => this.selection.has(keyOf(f)));
        if (!items.length) { toast("还没有选择照片", "warn"); return; }
        gxModal({
            title: "批量重命名",
            sub: `已选 ${items.length} 项 · 可用 {n} 代表序号、{name} 代表原文件名`,
            icon: ICON.edit,
            width: "480px",
            body: `<div class="gx-form">
    <div class="gx-field"><label class="gx-field__label">命名模板</label>
        <input class="gx-input" type="text" data-br-tpl value="照片-{n}" placeholder="例如：现场-{n} 或 {name}-{n}" spellcheck="false">
        <div class="gx-field__hint">模板里必须包含 {n} 或 {name}，扩展名保持不变</div></div>
    <div class="gx-form__row">
        <div class="gx-field"><label class="gx-field__label">起始序号</label><input class="gx-input" type="number" data-br-start value="1" min="0" max="99999"></div>
        <div class="gx-field"><label class="gx-field__label">序号位数</label><select class="gx-input" data-br-pad><option value="2">2 位（01）</option><option value="3" selected>3 位（001）</option><option value="4">4 位（0001）</option></select></div>
    </div>
</div>`,
            actions: [
                { label: "取消", cls: "gx-btn--ghost" },
                { label: "开始重命名", cls: "gx-btn--primary", onClick: async (root, close) => {
                    const tpl = (root.querySelector("[data-br-tpl]").value || "").trim();
                    const start = Math.max(0, Number(root.querySelector("[data-br-start]").value) || 0);
                    const pad = Number(root.querySelector("[data-br-pad]").value) || 3;
                    if (!/\{n\}|\{name\}/.test(tpl)) { toast("模板里需要包含 {n} 或 {name}", "error"); return true; }
                    const btn = root.querySelector('[data-m="act"][data-i="1"]');
                    if (btn) { btn.disabled = true; btn.textContent = "处理中…"; }
                    const byAlbum = new Map();
                    items.forEach((f) => { if (!byAlbum.has(f.album)) byAlbum.set(f.album, []); byAlbum.get(f.album).push(f); });
                    let done = 0, idx = start;
                    for (const [album, files] of byAlbum) {
                        files.sort((a, b) => a.name.localeCompare(b.name, "zh-CN", { numeric: true }));
                        for (const f of files) {
                            const ext = extOf(f.name);
                            const n = String(idx++).padStart(pad, "0");
                            let base = tpl.replace(/\{n\}/g, n).replace(/\{name\}/g, baseName(f.name)).replace(/[\\/:*?"<>|]/g, "_").trim();
                            if (ext && base.toLowerCase().endsWith("." + ext)) base = base.slice(0, -(ext.length + 1)).trim();
                            base = base.replace(/^\.+/, "").replace(/[. ]+$/g, "");
                            if (!base) base = "照片-" + n;
                            // 每次都按磁盘当前文件名判重（排除自己），避免两个被选中的文件互相覆盖
                            const dir = (await apiReadDir(ROOT + "/" + album)) || [];
                            const taken = new Set(dir.filter((it) => !it.isDir && it.name !== f.name).map((it) => it.name.toLowerCase()));
                            let newName = base + (ext ? "." + ext : "");
                            let finalBase = base, tryN = 1;
                            while (taken.has(newName.toLowerCase())) { tryN++; finalBase = `${base}-${tryN}`; newName = finalBase + (ext ? "." + ext : ""); }
                            if (newName === f.name) continue;
                            const oldKey = keyOf(f);
                            const ok = await apiRename(diskPath(f), ROOT + "/" + album + "/" + newName);
                            if (!ok) continue;
                            const newKey = album + "/" + newName;
                            this.moveMetaKey(oldKey, newKey);
                            f.name = newName;
                            done++;
                            if (this.selection.has(oldKey)) { this.selection.delete(oldKey); this.selection.add(newKey); }
                        }
                    }
                    this.plugin.saveMeta();
                    toast(`已重命名 ${done} 项`);
                    if (this.viewer) this.closeViewer();
                    await this.refresh(true);
                    close();
                    return true;
                } }
            ]
        });
    }

    /* ---------------- 重复图片检测 ---------------- */
    async openDuplicates() {
        const modal = gxModal({
            title: "查找重复图片",
            sub: "按文件内容判重，找出完全相同的图片",
            icon: ICON.duplicate,
            width: "620px",
            body: `<div class="gx-dup" data-role="dupbody"><div class="gx-dup__scanning"><span class="gx-spin"></span><span data-role="dupprog">正在读取图片并计算指纹…</span></div></div>`,
            actions: [{ label: "关闭", cls: "gx-btn--ghost" }]
        });
        const body = modal.root.querySelector('[data-role="dupbody"]');
        const imgs = this.all.filter((f) => isImg(f.name));
        if (!imgs.length) { body.innerHTML = `<div class="gx-dup__empty">图库里还没有图片</div>`; return; }
        const hashMap = new Map();
        let done = 0;
        const targets = imgs.slice();
        const worker = async () => {
            while (targets.length) {
                const f = targets.shift();
                try {
                    const r = await fetch(urlOf(f));
                    if (r.ok) {
                        const buf = await r.arrayBuffer();
                        const hash = buf.byteLength + ":" + await sha256Hex(buf);
                        if (!hashMap.has(hash)) hashMap.set(hash, []);
                        hashMap.get(hash).push(f);
                        if (!this.meta.hashes) this.meta.hashes = {};
                        if (!this.meta.fileSizes) this.meta.fileSizes = {};
                        this.meta.hashes[keyOf(f)] = hash;
                        this.meta.fileSizes[keyOf(f)] = buf.byteLength;
                    }
                } catch (e) { /* ignore */ }
                done++;
                const prog = modal.root.querySelector('[data-role="dupprog"]');
                if (prog) prog.textContent = `正在扫描 ${done} / ${imgs.length}…`;
            }
        };
        await Promise.all([worker(), worker(), worker()]);
        this.saveMetaDebounced();
        let groups = Array.from(hashMap.values()).filter((g) => g.length > 1);
        const renderGroups = () => {
            if (!body.isConnected) return;
            if (!groups.length) { body.innerHTML = `<div class="gx-dup__empty">没有发现重复图片，很干净</div>`; return; }
            const total = groups.reduce((n, g) => n + g.length - 1, 0);
            body.innerHTML = `<div class="gx-dup__top"><span>发现 <b>${groups.length}</b> 组重复，共可清理 <b>${total}</b> 张</span><button type="button" class="gx-btn gx-btn--primary gx-btn--sm" data-dup-all>每组保留第一张，其余移入回收站</button></div>
<div class="gx-dup__list">${groups.map((g, gi) => `<div class="gx-dup__group">
    <div class="gx-dup__ghead"><b>第 ${gi + 1} 组</b><span>${g.length} 张相同</span><button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-dup-group="${gi}">保留第一张，其余移入回收站</button></div>
    <div class="gx-dup__items">${g.map((f, fi) => `<div class="gx-dup__item${fi === 0 ? " is-keep" : ""}">
        <span class="gx-dup__thumb"><img src="${urlOf(f)}" loading="lazy" alt=""></span>
        <span class="gx-dup__name" title="${esc(f.name)}">${esc(f.name)}</span>
        <span class="gx-dup__meta">${esc(f.album)}${fi === 0 ? " · 保留" : ""}</span>
        ${fi === 0 || !body.isConnected ? "" : `<button type="button" class="gx-dup__del" data-dup-one="${gi}:${fi}" title="移入回收站">${ICON.trash}</button>`}
    </div>`).join("")}</div>
</div>`).join("")}</div>`;
        };
        renderGroups();
        body.addEventListener("click", async (ev) => {
            const t = ev.target;
            if (!t || !t.closest) return;
            const doGroups = async (targetsG) => {
                let n = 0;
                for (const entries of targetsG) {
                    for (let i = 1; i < entries.length; i++) {
                        if (await this.trashFile(entries[i])) n++;
                    }
                    entries.splice(1);
                }
                this.plugin.saveMeta();
                groups = groups.filter((g) => g.length > 1);
                renderGroups();
                toast(n ? `已移入回收站 ${n} 张重复图片` : "没有可清理的重复项");
                await this.refresh(true);
            };
            if (t.closest("[data-dup-all]")) { await doGroups(groups); return; }
            const gb = t.closest("[data-dup-group]");
            if (gb) { const g = groups[Number(gb.dataset.dupGroup)]; if (g) await doGroups([g]); return; }
            const ob = t.closest("[data-dup-one]");
            if (ob) {
                const [gi, fi] = String(ob.dataset.dupOne).split(":").map(Number);
                const g = groups[gi]; if (!g || !g[fi]) return;
                if (await this.trashFile(g[fi])) { g.splice(fi, 1); groups = groups.filter((x) => x.length > 1); renderGroups(); toast("已移入回收站"); await this.refresh(true); }
            }
        });
    }

    /* ---------------- 相册封面 ---------------- */
    setAlbumCover(album, f) {
        if (!this.meta.covers) this.meta.covers = {};
        this.meta.covers[album] = keyOf(f);
        this.plugin.saveMeta();
        this.renderSide();
        toast(`已把「${baseName(f.name)}」设为相册封面`);
    }

    pickAlbumCover(album) {
        const a = this.albumOf(album);
        if (!a || !a.files.length) { toast("相册里还没有图片", "warn"); return; }
        const modal = gxModal({
            title: `更换封面 · ${album}`,
            sub: "点一张图片设为相册封面",
            icon: ICON.image,
            width: "620px",
            body: `<div class="gx-coverpick">${a.files.filter((f) => isImg(f.name)).map((f) => `<button type="button" class="gx-coverpick__it${this.meta.covers && this.meta.covers[album] === keyOf(f) ? " is-on" : ""}" data-cover-key="${esc(keyOf(f))}" title="${esc(f.name)}"><img src="${urlOf(f)}" loading="lazy" alt=""></button>`).join("")}</div>`,
            actions: [{ label: "取消", cls: "gx-btn--ghost" }]
        });
        modal.root.addEventListener("click", (ev) => {
            const b = ev.target.closest ? ev.target.closest("[data-cover-key]") : null;
            if (!b) return;
            const f = a.files.find((x) => keyOf(x) === b.dataset.coverKey);
            if (f) { this.setAlbumCover(album, f); modal.close(); }
        });
    }

    /* ---------------- 灯箱编辑：裁剪 / 旋转 / 压缩 / 水印 ---------------- */
    async openImageEditor(f) {
        if (!f || !isImg(f.name)) { toast("只支持图片", "warn"); return; }
        let srcBlob;
        try {
            const r = await fetch(urlOf(f));
            if (!r.ok) throw new Error("读取失败");
            srcBlob = await r.blob();
        } catch (e) { toast("图片读取失败", "error"); return; }
        const objUrl = URL.createObjectURL(srcBlob);
        let img;
        try { img = await loadImageEl(objUrl); } catch (e) { URL.revokeObjectURL(objUrl); toast("图片加载失败", "error"); return; }
        const origType = /\.(png)$/i.test(f.name) ? "image/png" : /\.(webp)$/i.test(f.name) ? "image/webp" : "image/jpeg";
        let replaceArmed = false, replaceTimer = null;
        const modal = gxModal({
            title: "编辑图片",
            sub: f.name,
            icon: ICON.crop,
            width: "780px",
            enterSubmit: false,
            body: `<div class="gx-ed">
    <div class="gx-ed__stage"><div class="gx-ed__wrap" data-ed-wrap>
        <canvas data-ed-view></canvas>
        <div class="gx-ed__crop" data-ed-crop><i data-ed-handle="se"></i></div>
    </div></div>
    <div class="gx-ed__bar">
        <button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-ed-rot="-90">${ICON.undo}<span>左转 90°</span></button>
        <button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-ed-rot="90">${ICON.undo}<span>右转 90°</span></button>
        <label class="gx-ed__mini">比例 <select class="gx-input" data-ed-ratio><option value="">自由裁剪</option><option value="1">1 : 1</option><option value="0.75">3 : 4</option><option value="1.333333">4 : 3</option><option value="1.777778">16 : 9</option></select></label>
        <button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-ed-reset>重置裁剪</button>
    </div>
    <div class="gx-ed__opts">
        <label class="gx-ed__opt">压缩质量 <input type="range" data-ed-q min="50" max="100" value="90"><em data-ed-qv>90</em></label>
        <label class="gx-ed__opt">格式 <select class="gx-input" data-ed-fmt><option value="image/jpeg"${origType === "image/jpeg" ? " selected" : ""}>JPG</option><option value="image/png"${origType === "image/png" ? " selected" : ""}>PNG</option><option value="image/webp">WEBP</option></select></label>
        <label class="gx-ed__opt gx-ed__opt--wm">水印文字 <input class="gx-input" type="text" data-ed-wm placeholder="留空不加" maxlength="40" spellcheck="false"></label>
        <label class="gx-ed__opt">位置 <select class="gx-input" data-ed-wmp><option value="br">右下角</option><option value="bl">左下角</option><option value="tr">右上角</option><option value="center">居中</option></select></label>
    </div>
    <div class="gx-ed__hint">拖动裁剪框可移动，拖右下角圆点可调整大小；图片不会自动上传，点保存后生效。</div>
</div>`,
            actions: [
                { label: "取消", cls: "gx-btn--ghost", onClick: () => { URL.revokeObjectURL(objUrl); } },
                { label: "替换原图", cls: "gx-btn--ghost", onClick: async (root, close) => {
                    if (!/\.(jpe?g|png|webp)$/i.test(f.name)) { toast("该格式不支持替换原图，请保存为副本", "warn"); return true; }
                    const btn = root.querySelector('[data-m="act"][data-i="1"]');
                    if (!replaceArmed) {
                        replaceArmed = true;
                        if (btn) btn.textContent = "再点一次确认替换";
                        clearTimeout(replaceTimer);
                        replaceTimer = setTimeout(() => { replaceArmed = false; if (btn && btn.isConnected) btn.textContent = "替换原图"; }, 3500);
                        return true;
                    }
                    clearTimeout(replaceTimer);
                    if (btn) { btn.disabled = true; btn.textContent = "替换中…"; }
                    const done = await renderAndSave("replace");
                    if (done) { try { URL.revokeObjectURL(objUrl); } catch (e) {} close(); }
                    else if (btn) { btn.disabled = false; btn.textContent = "替换原图"; replaceArmed = false; }
                    return true;
                } },
                { label: "保存副本", cls: "gx-btn--primary", onClick: async (root, close) => {
                    const btn = root.querySelector('[data-m="act"][data-i="2"]'); if (btn) { btn.disabled = true; btn.textContent = "保存中…"; }
                    const done = await renderAndSave("copy");
                    if (done) { try { URL.revokeObjectURL(objUrl); } catch (e) {} close(); }
                    else if (btn) { btn.disabled = false; btn.textContent = "保存副本"; }
                    return true;
                } }
            ],
            onCancel: () => { try { URL.revokeObjectURL(objUrl); } catch (e) { /* ignore */ } }
        });
        const root = modal.root;
        const view = root.querySelector("[data-ed-view]");
        const cropEl = root.querySelector("[data-ed-crop]");
        const wrap = root.querySelector("[data-ed-wrap]");
        const base = document.createElement("canvas");
        let rot = 0, scale = 1, crop = { x: 0, y: 0, w: 1, h: 1 }, baseW = img.naturalWidth, baseH = img.naturalHeight;

        const rebuildBase = () => {
            const w = img.naturalWidth, h = img.naturalHeight;
            const swap = rot % 180 !== 0;
            baseW = swap ? h : w; baseH = swap ? w : h;
            base.width = baseW; base.height = baseH;
            const bctx = base.getContext("2d");
            bctx.clearRect(0, 0, baseW, baseH);
            bctx.save();
            bctx.translate(baseW / 2, baseH / 2);
            bctx.rotate(rot * Math.PI / 180);
            bctx.drawImage(img, -w / 2, -h / 2);
            bctx.restore();
        };
        const resetCrop = () => { crop = { x: 0, y: 0, w: baseW, h: baseH }; };
        const fit = () => {
            const maxW = 700, maxH = 360;
            scale = Math.min(maxW / baseW, maxH / baseH, 1.5);
            view.width = Math.max(1, Math.round(baseW * scale));
            view.height = Math.max(1, Math.round(baseH * scale));
            const vctx = view.getContext("2d");
            vctx.clearRect(0, 0, view.width, view.height);
            vctx.drawImage(base, 0, 0, view.width, view.height);
            wrap.style.width = view.width + "px";
            wrap.style.height = view.height + "px";
        };
        const syncCrop = () => {
            crop.w = Math.max(20, Math.min(crop.w, baseW));
            crop.h = Math.max(20, Math.min(crop.h, baseH));
            crop.x = Math.max(0, Math.min(crop.x, baseW - crop.w));
            crop.y = Math.max(0, Math.min(crop.y, baseH - crop.h));
            cropEl.style.left = (crop.x * scale) + "px";
            cropEl.style.top = (crop.y * scale) + "px";
            cropEl.style.width = (crop.w * scale) + "px";
            cropEl.style.height = (crop.h * scale) + "px";
        };
        const redraw = () => { fit(); syncCrop(); };
        rebuildBase(); resetCrop(); redraw();

        // 拖动裁剪框
        let drag = null;
        cropEl.addEventListener("pointerdown", (ev) => {
            ev.preventDefault(); ev.stopPropagation();
            const resize = ev.target && ev.target.dataset && ev.target.dataset.edHandle === "se";
            drag = { mode: resize ? "resize" : "move", sx: ev.clientX, sy: ev.clientY, crop: Object.assign({}, crop) };
            try { cropEl.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
        });
        cropEl.addEventListener("pointermove", (ev) => {
            if (!drag) return;
            const dx = (ev.clientX - drag.sx) / scale, dy = (ev.clientY - drag.sy) / scale;
            if (drag.mode === "move") { crop.x = drag.crop.x + dx; crop.y = drag.crop.y + dy; }
            else { crop.w = Math.max(20, drag.crop.w + dx); crop.h = Math.max(20, drag.crop.h + dy); }
            syncCrop();
        });
        const endDrag = () => { drag = null; };
        cropEl.addEventListener("pointerup", endDrag);
        cropEl.addEventListener("pointercancel", endDrag);

        root.addEventListener("click", (ev) => {
            const t = ev.target;
            if (!t || !t.closest) return;
            const rb = t.closest("[data-ed-rot]");
            if (rb) {
                const delta = Number(rb.dataset.edRot) || 0;
                rot = (rot + delta + 360) % 360;
                rebuildBase(); resetCrop(); redraw();
                return;
            }
            if (t.closest("[data-ed-reset]")) { resetCrop(); syncCrop(); return; }
        });
        root.addEventListener("input", (ev) => {
            const t = ev.target;
            if (t && t.matches && t.matches("[data-ed-q]")) {
                const qv = root.querySelector("[data-ed-qv]");
                if (qv) qv.textContent = t.value;
            }
        });
        root.addEventListener("change", (ev) => {
            const t = ev.target;
            if (t && t.matches && t.matches("[data-ed-ratio]")) {
                const ratio = Number(t.value) || 0;
                if (!ratio) return;
                // 在 base 里取面积最大的居中比例框
                let w = baseW, h = Math.round(w / ratio);
                if (h > baseH) { h = baseH; w = Math.round(h * ratio); }
                crop = { x: Math.round((baseW - w) / 2), y: Math.round((baseH - h) / 2), w, h };
                syncCrop();
            }
        });

        const renderAndSave = async (mode) => {
            const wm = (root.querySelector("[data-ed-wm]").value || "").trim();
            const wmp = root.querySelector("[data-ed-wmp]").value || "br";
            const q = Math.max(50, Math.min(100, Number(root.querySelector("[data-ed-q]").value) || 90)) / 100;
            let mime = root.querySelector("[data-ed-fmt]").value || origType;
            let extOut = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
            if (mode === "replace") {
                mime = origType; extOut = origType === "image/png" ? "png" : origType === "image/webp" ? "webp" : "jpg";
                const fmtSel = root.querySelector("[data-ed-fmt]");
                if (fmtSel) { fmtSel.value = mime; fmtSel.disabled = true; }
            }
            const sx = Math.max(0, Math.round(crop.x)), sy = Math.max(0, Math.round(crop.y));
            const sw = Math.max(1, Math.min(baseW - sx, Math.round(crop.w)));
            const sh = Math.max(1, Math.min(baseH - sy, Math.round(crop.h)));
            const out = document.createElement("canvas");
            out.width = sw; out.height = sh;
            const ctx = out.getContext("2d");
            if (mime === "image/jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, sw, sh); }
            ctx.drawImage(base, sx, sy, sw, sh, 0, 0, sw, sh);
            if (wm) {
                const fs = Math.max(14, Math.round(Math.min(sw, sh) * 0.045));
                ctx.save();
                ctx.font = `600 ${fs}px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`;
                ctx.textBaseline = "middle";
                const tw = ctx.measureText(wm).width;
                const pad = Math.round(fs * 0.7);
                let tx = sw - tw - pad, ty = sh - pad - fs * 0.5;
                if (wmp === "bl") { tx = pad; }
                else if (wmp === "tr") { tx = sw - tw - pad; ty = pad + fs * 0.5; }
                else if (wmp === "center") { tx = (sw - tw) / 2; ty = sh / 2; }
                ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = Math.max(4, fs * 0.35); ctx.shadowOffsetY = 1;
                ctx.fillStyle = "rgba(255,255,255,.9)";
                ctx.fillText(wm, tx, ty);
                ctx.restore();
            }
            const blob = await canvasToBlob(out, mime, mime === "image/png" ? undefined : q);
            if (!blob) { toast("导出图片失败", "error"); return false; }
            try {
                if (mode === "replace") {
                    const up = await apiPutFile(diskPath(f), blob, f.name);
                    if (!up.ok) throw new Error(up.msg || "写入失败");
                    // 保留 v 更新，避免部分图片缓存
                    const oldKey = keyOf(f);
                    ["sizes", "exif", "hashes", "fileSizes"].forEach((field) => { if (this.meta[field]) delete this.meta[field][oldKey]; });
                    f.updated = Date.now();
                    this.plugin.saveMeta();
                    toast("已替换原图");
                } else {
                    const existing = new Set();
                    ((await apiReadDir(ROOT + "/" + f.album)) || []).forEach((it) => existing.add(it.name.toLowerCase()));
                    const newName = pickUniqueName(existing, `${baseName(f.name)}-编辑.${extOut}`);
                    const up = await apiPutFile(ROOT + "/" + f.album + "/" + newName, blob, newName);
                    if (!up.ok) throw new Error(up.msg || "保存失败");
                    toast(`已保存副本：${newName}`);
                }
                if (this.viewer) this.closeViewer();
                GX_LAST = null;
                await this.refresh(true);
                return true;
            } catch (e) {
                toast("保存失败：" + ((e && e.message) || "未知错误"), "error");
                return false;
            }
        };
    }

    /* ---------------- 导出：HTML 相册 / 报告附图 ZIP ---------------- */
    openExportDialog(presetFiles) {
        const scope = presetFiles && presetFiles.length ? presetFiles : this.list;
        if (!scope.length) { toast("当前没有可导出的内容", "warn"); return; }
        const imgs = scope.filter((f) => isImg(f.name) && !f.isTrash);
        if (!imgs.length) { toast("当前列表里没有图片可导出", "warn"); return; }
        const defName = `${this.viewTitle()}-${new Date().toISOString().slice(0, 10)}`;
        let etype = "html";
        const modal = gxModal({
            title: "导出",
            sub: `当前列表 ${scope.length} 项，其中可导出图片 ${imgs.length} 张`,
            icon: ICON.download,
            width: "580px",
            body: `<div class="gx-form gx-export">
    <div class="gx-field"><label class="gx-field__label">导出方式</label>
        <div class="gx-seg gx-export__seg">
            <button type="button" class="gx-seg__it is-on" data-exp-type="html">${ICON.image}<span>HTML 相册（单个文件）</span></button>
            <button type="button" class="gx-seg__it" data-exp-type="report">${ICON.note}<span>报告附图 ZIP</span></button>
        </div>
    </div>
    <div class="gx-field"><label class="gx-field__label">文件名</label>
        <input class="gx-input" data-exp-name type="text" value="${esc(defName)}" spellcheck="false"></div>
    <div class="gx-export__panel" data-exp-panel="html">
        <div class="gx-field__hint">生成一个可直接双击打开、离线分享的 HTML 相册：内含缩略图网格、大图灯箱、相册名、描述和标签，图片已内嵌，不依赖思源。</div>
    </div>
    <div class="gx-export__panel" data-exp-panel="report" hidden>
        <div class="gx-form__row">
            <div class="gx-field"><label class="gx-field__label">统一宽度（px）</label><input class="gx-input" type="number" data-exp-width value="1400" min="320" max="8000" step="100"></div>
            <div class="gx-field"><label class="gx-field__label">输出格式</label><select class="gx-input" data-exp-fmt><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WEBP</option></select></div>
        </div>
        <div class="gx-form__row">
            <div class="gx-field"><label class="gx-field__label">画质 <em data-exp-qv>88</em></label><input type="range" data-exp-q min="50" max="100" value="88"></div>
            <div class="gx-field"><label class="gx-field__label">水印文字</label><input class="gx-input" type="text" data-exp-wm placeholder="留空不加" maxlength="40" spellcheck="false"></div>
        </div>
        <div class="gx-checkrow">
            <label class="gx-check"><input type="checkbox" data-exp-caption checked><span>图片下方加文件名说明</span></label>
            <label class="gx-check"><input type="checkbox" data-exp-num checked><span>按顺序编号命名 001_xxx</span></label>
        </div>
        <div class="gx-field__hint">适合直接插进报告/方案：统一宽度、统一水印、自动编号，打包成 ZIP 下载（含清单.txt）。</div>
    </div>
    <div class="gx-export__status" data-role="export-status"></div>
</div>`,
            actions: [
                { label: "取消", cls: "gx-btn--ghost" },
                { label: "开始导出", cls: "gx-btn--primary", onClick: async (root, close) => {
                    const name = (root.querySelector("[data-exp-name]").value || defName).trim().replace(/[\\/:*?"<>|]/g, "_") || defName;
                    const q = Number(root.querySelector("[data-exp-q]")?.value) || 88;
                    const opts = {
                        name,
                        width: Math.max(320, Math.min(8000, Number(root.querySelector("[data-exp-width]")?.value) || 1400)),
                        quality: Math.max(50, Math.min(100, q)),
                        format: root.querySelector("[data-exp-fmt]")?.value || "image/jpeg",
                        watermark: (root.querySelector("[data-exp-wm]")?.value || "").trim(),
                        caption: !!root.querySelector("[data-exp-caption]")?.checked,
                        number: !!root.querySelector("[data-exp-num]")?.checked
                    };
                    const btns = root.querySelectorAll('[data-m="act"]');
                    btns.forEach((b) => { b.disabled = true; });
                    const main = root.querySelector('[data-m="act"][data-i="1"]');
                    if (main) main.textContent = "导出中…";
                    try {
                        await this.doExport(etype, imgs, opts, root);
                        close();
                    } catch (e) {
                        toast("导出失败：" + ((e && e.message) || "未知错误"), "error");
                        btns.forEach((b) => { b.disabled = false; });
                        if (main) main.textContent = "开始导出";
                    }
                    return true;
                } }
            ]
        });
        const root = modal.root;
        const status = root.querySelector('[data-role="export-status"]');
        root.addEventListener("click", (ev) => {
            const b = ev.target && ev.target.closest ? ev.target.closest("[data-exp-type]") : null;
            if (!b) return;
            etype = b.dataset.expType;
            root.querySelectorAll("[data-exp-type]").forEach((x) => x.classList.toggle("is-on", x === b));
            root.querySelectorAll("[data-exp-panel]").forEach((p) => { p.hidden = p.dataset.expPanel !== etype; });
        });
        root.addEventListener("input", (ev) => {
            if (ev.target && ev.target.matches && ev.target.matches("[data-exp-q]")) {
                const qv = root.querySelector("[data-exp-qv]");
                if (qv) qv.textContent = ev.target.value;
            }
        });
        modal.exportRoot = root;
        modal.setStatus = (t) => { if (status) status.textContent = t; };
    }

    async doExport(type, files, opts, root) {
        const setStatus = (t) => { const s = root && root.querySelector('[data-role="export-status"]'); if (s) s.textContent = t; };
        // 用户自己带 .html / .zip 后缀时不重复拼接
        const cleanName = String(opts.name || "光影图库").replace(/\.(html?|zip)$/i, "").trim() || "光影图库";
        if (type === "html") {
            const cards = [];
            let total = 0;
            const maxTotal = 120 * 1024 * 1024;
            for (let i = 0; i < files.length; i++) {
                const f = files[i];
                setStatus(`正在打包图片 ${i + 1} / ${files.length}…`);
                try {
                    const r = await fetch(urlOf(f));
                    if (!r.ok) continue;
                    const blob = await r.blob();
                    if (total + blob.size > maxTotal) throw new Error("图片总体积超过 120MB，请改用「报告附图 ZIP」或先筛选部分导出");
                    total += blob.size;
                    const dataURL = await blobToDataURL(blob);
                    const k = keyOf(f);
                    const desc = (this.meta.descriptions && this.meta.descriptions[k]) || "";
                    const tags = this.tagsOf(f);
                    const date = fmtDate(this.dateOf(f), false);
                    cards.push(`<figure class="it" data-i="${cards.length}"><img src="${dataURL}" loading="lazy" alt="${esc(f.name)}"><figcaption><b>${esc(baseName(f.name))}</b><span>${esc(f.album)}${date ? " · " + esc(date) : ""}</span>${desc ? `<p>${esc(desc)}</p>` : ""}${tags.length ? `<div class="tags">${tags.map((t) => `<i>#${esc(t)}</i>`).join("")}</div>` : ""}</figcaption></figure>`);
                } catch (e) { throw e; }
            }
            if (!cards.length) throw new Error("没有成功读取到图片");
            const title = cleanName;
            const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>
*{box-sizing:border-box}body{margin:0;background:#f6f7f9;color:#1e2430;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
header{padding:36px 28px 18px;text-align:center}h1{margin:0 0 6px;font-size:24px}header p{margin:0;color:#7b8494;font-size:13px}
main{max-width:1240px;margin:0 auto;padding:18px 20px 60px;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}
figure{margin:0;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 10px rgba(20,30,50,.06);cursor:zoom-in;transition:transform .2s,box-shadow .2s}
figure:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(20,30,50,.12)}
figure img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:#eef0f4}
figcaption{padding:10px 12px 12px;font-size:12px;line-height:1.5}figcaption b{display:block;font-size:13px;word-break:break-all}figcaption span{color:#8a93a3}figcaption p{margin:6px 0 0;color:#4d5666}figcaption .tags{margin-top:6px;display:flex;flex-wrap:wrap;gap:4px}figcaption .tags i{font-style:normal;background:#eef0f6;color:#5b6477;border-radius:99px;padding:1px 7px}
#lb{position:fixed;inset:0;background:rgba(12,15,22,.92);display:none;align-items:center;justify-content:center;z-index:9;padding:28px}
#lb.on{display:flex}#lb img{max-width:94vw;max-height:88vh;border-radius:8px;box-shadow:0 12px 50px rgba(0,0,0,.5)}
#lb .cap{position:absolute;bottom:16px;left:0;right:0;text-align:center;color:#dfe5ef;font-size:13px;pointer-events:none}
#lb .x{position:absolute;top:14px;right:22px;background:none;border:0;color:#fff;font-size:30px;cursor:pointer}
#lb .nav{position:absolute;top:50%;transform:translateY(-50%);background:rgba(255,255,255,.12);border:0;color:#fff;font-size:26px;width:44px;height:64px;border-radius:10px;cursor:pointer}
#lb .prev{left:14px}#lb .next{right:14px}
</style></head><body><header><h1>${esc(title)}</h1><p>共 ${cards.length} 张照片 · 导出自思源光影图库</p></header><main>${cards.join("")}</main>
<div id="lb"><button class="x" aria-label="关闭">×</button><button class="nav prev" aria-label="上一张">‹</button><img alt=""><button class="nav next" aria-label="下一张">›</button><div class="cap"></div></div>
<script type="application/json" id="capdata">${JSON.stringify(files.map((f) => ({ n: f.name, a: f.album, d: (this.meta.descriptions && this.meta.descriptions[keyOf(f)]) || "" }))).replace(/</g, "\\u003c")}<\/script>
<script>
(function(){var figs=[].slice.call(document.querySelectorAll("main figure")),lb=document.getElementById("lb"),im=lb.querySelector("img"),cap=lb.querySelector(".cap"),cur=0;
function show(i){if(!figs.length)return;cur=(i+figs.length)%figs.length;im.src=figs[cur].querySelector("img").src;cap.textContent=figs[cur].querySelector("figcaption").innerText.replace(/\\n+/g," · ");lb.classList.add("on");}
figs.forEach(function(f,i){f.addEventListener("click",function(){show(i)})});
lb.querySelector(".x").addEventListener("click",function(){lb.classList.remove("on")});
lb.querySelector(".prev").addEventListener("click",function(e){e.stopPropagation();show(cur-1)});
lb.querySelector(".next").addEventListener("click",function(e){e.stopPropagation();show(cur+1)});
lb.addEventListener("click",function(e){if(e.target===lb)lb.classList.remove("on")});
document.addEventListener("keydown",function(e){if(!lb.classList.contains("on"))return;if(e.key==="Escape")lb.classList.remove("on");if(e.key==="ArrowLeft")show(cur-1);if(e.key==="ArrowRight")show(cur+1)});})();
<\/script></body></html>`;
            downloadBlob(new Blob([html], { type: "text/html;charset=utf-8" }), `${cleanName}.html`);
            toast(`已导出 HTML 相册（${cards.length} 张）`);
            return;
        }
        // 报告附图 ZIP
        const entries = [];
        const extOut = opts.format === "image/png" ? "png" : opts.format === "image/webp" ? "webp" : "jpg";
        const manifest = [`${cleanName} 附图清单`, `导出时间：${new Date().toLocaleString()}`, `图片数量：${files.length}`, ""];
        const usedNames = new Set(["清单.txt"]);
        for (let i = 0; i < files.length; i++) {
            const f = files[i];
            setStatus(`正在处理图片 ${i + 1} / ${files.length}…`);
            try {
                const r = await fetch(urlOf(f));
                if (!r.ok) continue;
                const blob = await r.blob();
                const objUrl = URL.createObjectURL(blob);
                let img;
                try { img = await loadImageEl(objUrl); } finally { URL.revokeObjectURL(objUrl); }
                const scale = Math.min(1, opts.width / img.naturalWidth);
                const w = Math.max(1, Math.round(img.naturalWidth * scale));
                const h = Math.max(1, Math.round(img.naturalHeight * scale));
                const capH = opts.caption ? Math.max(34, Math.round(w * 0.04)) : 0;
                const cv = document.createElement("canvas");
                cv.width = w; cv.height = h + capH;
                const ctx = cv.getContext("2d");
                ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, cv.width, cv.height);
                ctx.drawImage(img, 0, 0, w, h);
                if (opts.watermark) {
                    const fs = Math.max(14, Math.round(Math.min(w, h) * 0.045));
                    ctx.save();
                    ctx.font = `600 ${fs}px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif`;
                    ctx.textBaseline = "middle";
                    const tw = ctx.measureText(opts.watermark).width;
                    const pad = Math.round(fs * 0.7);
                    const tx = w - tw - pad, ty = h - pad - fs * 0.5;
                    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = Math.max(4, fs * 0.35); ctx.shadowOffsetY = 1;
                    ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillText(opts.watermark, tx, ty);
                    ctx.restore();
                }
                let outName = `${baseName(f.name)}.${extOut}`;
                const seqNow = entries.length + 1;
                if (opts.caption) {
                    const fs = Math.max(14, Math.round(capH * 0.42));
                    ctx.save();
                    ctx.fillStyle = "#25303c";
                    ctx.font = `500 ${fs}px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif`;
                    ctx.textBaseline = "middle";
                    ctx.fillText(`图 ${seqNow}  ${f.name}`, Math.round(fs * 0.8), h + capH / 2);
                    ctx.restore();
                }
                const outBlob = await canvasToBlob(cv, opts.format, opts.quality / 100);
                if (!outBlob) continue;
                const prefix = opts.number ? String(seqNow).padStart(3, "0") + "_" : "";
                // 不同相册可能有同名图片，打包前统一去重，避免解压时互相覆盖
                let fileName = `${prefix}${outName}`;
                if (usedNames.has(fileName.toLowerCase())) {
                    const e2 = extOf(fileName);
                    fileName = pickUniqueName(usedNames, e2 ? `${baseName(fileName)}.${e2}` : fileName);
                }
                usedNames.add(fileName.toLowerCase());
                entries.push({ name: fileName, data: new Uint8Array(await outBlob.arrayBuffer()) });
                const k = keyOf(f);
                manifest.push(`${seqNow}. ${fileName}  （相册：${f.album}${(this.meta.descriptions && this.meta.descriptions[k]) ? "，描述：" + this.meta.descriptions[k] : ""}）`);
            } catch (e) { /* 跳过失败的单张 */ }
        }
        if (!entries.length) throw new Error("没有成功导出的图片");
        manifest.push("", "由思源光影图库导出");
        entries.push({ name: "清单.txt", data: new TextEncoder().encode("\uFEFF" + manifest.join("\r\n")) });
        const zip = buildZipBlob(entries);
        downloadBlob(zip, `${cleanName}.zip`);
        toast(`已导出 ${entries.length - 1} 张附图（ZIP）`);
    }

    /* ---------------- 事件绑定 ---------------- */

    bindEvents() {
        const el = this.el;

        this._onClick = (ev) => {
            const t = ev.target;
            if (!t || !t.closest) return;
            const actEl = t.closest("[data-act]");
            if (actEl && el.contains(actEl)) {
                const act = actEl.dataset.act;
                if (act === "fav") {
                    ev.stopPropagation();
                    const card = actEl.closest("[data-key]");
                    const f = card ? this.findByKey(card.dataset.key) : null;
                    if (f) this.toggleFav(f);
                    return;
                }
                if (act === "view") {
                    this.setUi({ view: actEl.dataset.view });
                    this.syncViewSeg();
                    this.renderContent();
                    if (actEl.dataset.view === "timeline") this.preloadExif();
                    return;
                }
                if (act === "sort") { this.openSortMenu(actEl); return; }
                if (act === "theme") { this.openThemeDialog(); return; }
                if (act === "filter") { this.openFilterDialog(); return; }
                if (act === "filter-clear") { this.filter = { from: "", to: "", format: "", dim: "", favOnly: false, tag: "any" }; this.resetSelection(); this.relist(false); this.scrollTop(); toast("已清除筛选"); return; }
                if (act === "export") { this.openExportDialog(); return; }
                if (act === "dupes") { this.openDuplicates(); return; }
                if (act === "ai-settings") { this.openAISettings(); return; }
                if (act === "smart-add") { this.openSmartDialog(null); return; }
                if (act === "smart-more") { ev.stopPropagation(); this.smartMenu(actEl.dataset.smart, actEl); return; }
                if (act === "smart-edit-cur") { const sa = (this.meta.smartAlbums || []).find((x) => x.id === this.view.album); if (sa) this.openSmartDialog(sa); return; }
                if (act === "trash-empty") { this.emptyTrash(); return; }
                if (act === "exif-scan") { this.preloadExif(true); return; }
                if (act === "sel-tag") { this.batchTag(); return; }
                if (act === "sel-rename") { this.batchRename(); return; }
                if (act === "sel-export") { this.openExportDialog(this.all.filter((f) => this.selection.has(keyOf(f)))); return; }
                if (act === "upload") { this.triggerUpload(); return; }
                if (act === "paste") { this.pasteFromClipboard(); return; }
                if (act === "auto-paste") { this.toggleAutoPaste(); return; }
                if (act === "slideshow") { this.startSlideshow(); return; }
                if (act === "select") { this.setSelectMode(!this.selectMode); return; }
                if (act === "refresh") { this.refresh(); toast("已刷新"); return; }
                if (act === "album-add") { this.addAlbum(); return; }
                if (act === "album-more") { ev.stopPropagation(); this.albumMenu(actEl.dataset.album, actEl); return; }
                if (act === "search-clear") { this.clearSearch(); return; }
                if (act === "clear-all") { this.clearAllQuery(); return; }
                if (act === "clear-tag") { this.activeTag = ""; this.relist(false); return; }
                if (act === "sel-all") { this.list.forEach((f) => this.selection.add(keyOf(f))); this.renderSelbar(); this.renderHead(); this.$$("[data-key]").forEach((n) => n.classList.add("is-sel")); return; }
                if (act === "sel-none") { this.selection.clear(); this.renderSelbar(); this.renderHead(); this.$$("[data-key].is-sel").forEach((n) => n.classList.remove("is-sel")); return; }
                if (act === "sel-fav") { this.batchFav(); return; }
                if (act === "sel-move") { this.batchMove(); return; }
                if (act === "sel-del") { this.batchDelete(); return; }
                return;
            }
            const smartEl = t.closest("[data-smart]");
            if (smartEl && el.contains(smartEl)) {
                const id = smartEl.dataset.smart;
                if (!(this.view.type === "smart" && this.view.album === id)) {
                    this.view = { type: "smart", album: id };
                    this.activeTag = "";
                    this.resetSelection();
                    this.relist(false);
                    this.scrollTop();
                }
                return;
            }
            const mapIdxEl = t.closest("[data-mapidx]");
            if (mapIdxEl && el.contains(mapIdxEl)) {
                this.openViewer(this.list, Number(mapIdxEl.dataset.mapidx) || 0);
                return;
            }
            const tagEl = t.closest("[data-tag]");
            if (tagEl && el.contains(tagEl)) { this.setActiveTag(tagEl.dataset.tag); return; }
            const albumEl = t.closest("[data-album]");
            if (albumEl && el.contains(albumEl)) { this.openAlbum(albumEl.dataset.album); return; }
            const navEl = t.closest("[data-nav]");
            if (navEl && el.contains(navEl)) { this.openNav(navEl.dataset.nav); return; }
            const card = t.closest("[data-key]");
            if (card && el.contains(card)) { this.onItemClick(card); return; }
        };
        el.addEventListener("click", this._onClick);

        this._onInput = (ev) => {
            const t = ev.target;
            if (!t || !t.matches) return;
            if (t.matches('[data-role="search"]')) {
                this.search = t.value;
                const clr = this.$(".gx-search__clear");
                if (clr) clr.hidden = !this.search;
                clearTimeout(this._searchTimer);
                this._searchTimer = setTimeout(() => { this.resetSelection(); this.relist(false); this.scrollTop(); }, 130);
            } else if (t.matches('[data-role="size"]')) {
                this.setUi({ size: this.cardWidth() });
                const box = this.$('[data-role="content"]');
                if (box) box.style.setProperty("--gx-card-w", this.cardWidth() + "px");
            }
        };
        el.addEventListener("input", this._onInput);

        this._onKeyIn = (ev) => {
            const t = ev.target;
            if (!t || !t.matches) return;
            if (ev.key === "Escape" && t.matches('[data-role="search"]')) { ev.preventDefault(); this.clearSearch(); t.blur(); }
            if (ev.key === "Enter" && t.matches('[data-album]')) { this.openAlbum(t.dataset.album); }
            if (ev.key === "Enter" && t.matches("[data-smart]")) {
                this.view = { type: "smart", album: t.dataset.smart };
                this.activeTag = "";
                this.resetSelection();
                this.relist(false);
                this.scrollTop();
            }
        };
        el.addEventListener("keydown", this._onKeyIn);

        this._onCtx = (ev) => {
            const card = ev.target && ev.target.closest ? ev.target.closest("[data-key]") : null;
            if (!card || !el.contains(card)) return;
            ev.preventDefault();
            // 回收站的条目不在 this.all 里，按当前列表兜底查找
            const k = card.dataset.key;
            const f = this.findByKey(k) || (this.view.type === "trash" ? this.list.find((x) => keyOf(x) === k) : null);
            if (f) this.itemMenu(f, ev.clientX, ev.clientY);
        };
        el.addEventListener("contextmenu", this._onCtx);

        this._onFileChange = () => {
            const inp = this.fileInput || this.$('[data-role="file"]');
            const files = inp && inp.files ? Array.from(inp.files) : [];
            const target = this._uploadTarget || "";
            this._uploadTarget = "";
            if (inp) inp.value = "";
            if (files.length) this.uploadFiles(files, target || this.currentAlbumName());
        };
        this.fileInput = this.$('[data-role="file"]');
        if (this.fileInput) this.fileInput.addEventListener("change", this._onFileChange);

        /* 拖拽：外部文件上传 + 卡片拖到相册移动 */
        this._dragDepth = 0;
        this._dragKey = "";
        const hasFiles = (ev) => !!(ev.dataTransfer && Array.from(ev.dataTransfer.types || []).includes("Files"));
        const dropEl = this.$('[data-role="drop"]');
        const dropText = this.$('[data-role="droptext"]');
        const clearAlbumHi = () => this.$$("[data-album-drop].is-drophi").forEach((n) => n.classList.remove("is-drophi"));

        this._onDragStart = (ev) => {
            const card = ev.target.closest ? ev.target.closest("[data-key]") : null;
            if (!card || card.getAttribute("draggable") === "false") return;
            if (!this.findByKey(card.dataset.key)) return;
            this._dragKey = card.dataset.key;
            try {
                ev.dataTransfer.effectAllowed = "move";
                ev.dataTransfer.setData("text/plain", this._dragKey);
            } catch (e) { /* ignore */ }
        };
        el.addEventListener("dragstart", this._onDragStart);

        this._onDragEnter = (ev) => {
            if (hasFiles(ev)) {
                this._dragDepth++;
                if (dropEl) dropEl.classList.add("is-on");
                const a = ev.target.closest ? ev.target.closest("[data-album-drop]") : null;
                if (dropText) dropText.textContent = `将保存到相册「${a ? a.dataset.albumDrop : this.currentAlbumName()}」`;
            }
        };
        el.addEventListener("dragenter", this._onDragEnter);

        this._onDragOver = (ev) => {
            if (hasFiles(ev)) {
                ev.preventDefault();
                try { ev.dataTransfer.dropEffect = "copy"; } catch (e) { /* ignore */ }
                const a = ev.target.closest ? ev.target.closest("[data-album-drop]") : null;
                clearAlbumHi();
                if (a) a.classList.add("is-drophi");
                if (dropText) dropText.textContent = `将保存到相册「${a ? a.dataset.albumDrop : this.currentAlbumName()}」`;
            } else if (this._dragKey) {
                ev.preventDefault();
                try { ev.dataTransfer.dropEffect = "move"; } catch (e) { /* ignore */ }
                const a = ev.target.closest ? ev.target.closest("[data-album-drop]") : null;
                clearAlbumHi();
                if (a) a.classList.add("is-drophi");
            }
        };
        el.addEventListener("dragover", this._onDragOver);

        this._onDragLeave = (ev) => {
            if (hasFiles(ev)) {
                this._dragDepth = Math.max(0, this._dragDepth - 1);
                if (!this._dragDepth) {
                    if (dropEl) dropEl.classList.remove("is-on");
                    clearAlbumHi();
                }
            } else if (this._dragKey) {
                const a = ev.target.closest ? ev.target.closest("[data-album-drop]") : null;
                if (a) a.classList.remove("is-drophi");
            }
        };
        el.addEventListener("dragleave", this._onDragLeave);

        this._onDrop = async (ev) => {
            const a = ev.target.closest ? ev.target.closest("[data-album-drop]") : null;
            if (hasFiles(ev)) {
                ev.preventDefault();
                this._dragDepth = 0;
                if (dropEl) dropEl.classList.remove("is-on");
                clearAlbumHi();
                const files = ev.dataTransfer.files;
                if (files && files.length) await this.uploadFiles(files, a ? a.dataset.albumDrop : this.currentAlbumName());
                return;
            }
            if (this._dragKey) {
                ev.preventDefault();
                const key = this._dragKey;
                this._dragKey = "";
                clearAlbumHi();
                if (!a) return;
                const f = this.findByKey(key);
                const to = a.dataset.albumDrop;
                if (!f || f.album === to) return;
                const r = await this.moveFile(f, to);
                if (r.ok) { toast(`已移动到「${to}」`); await this.refresh(true); }
                else toast("移动失败", "error");
            }
        };
        el.addEventListener("drop", this._onDrop);

        this._onDragEnd = () => {
            this._dragKey = "";
            clearAlbumHi();
            const dd = this.$('[data-role="drop"]');
            if (dd) dd.classList.remove("is-on");
        };
        el.addEventListener("dragend", this._onDragEnd);

        /* 粘贴上传 */
        this._onPaste = (ev) => {
            if ((!this.isVisible() && !this.ui.autoPaste) || this.viewer) return;
            const t = ev.target;
            if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
            const cd = ev.clipboardData;
            if (!cd) return;
            const files = [];
            if (cd.files && cd.files.length) {
                for (const f of cd.files) files.push(f);
            } else if (cd.items) {
                for (const it of cd.items) {
                    if (it.kind === "file") { const f = it.getAsFile(); if (f) files.push(f); }
                }
            }
            const imgs = files.filter((f) => /^(image|video)\//i.test(f.type || "") || isImg(f.name || "") || isVid(f.name || ""));
            if (!imgs.length) return;
            ev.preventDefault();
            if (this._pasteProbe) this._pasteProbe(true);
            const named = imgs.map((f) => {
                const nm = f.name || "";
                const ext = extOf(nm) || ((f.type || "image/png").split("/")[1] || "png").replace("jpeg", "jpg");
                // 剪贴板位图被 Chromium 叫成 image.png / blob 这类通用名：换成带时间戳的名字，避免一堆 image.png、image (1).png
                const generic = !nm || !extOf(nm) || /^(image|blob|clipboard|clip)([-_ ]?\d+)?\.[a-z0-9]+$/i.test(nm);
                if (!generic) return f;
                try { return new File([f], this.stampName(ext.replace("jpeg", "jpg")), { type: f.type || "image/png" }); } catch (e) { return f; }
            });
            this.uploadFiles(named, this.currentAlbumName());
        };
        window.addEventListener("paste", this._onPaste);
        // 窗口尺寸变化时（例如把页签拖出成独立窗口）重新判断是否要避开红绿灯
        this._onResize = () => this.syncPopout();
        window.addEventListener("resize", this._onResize);
        // 自动粘贴：轮询系统剪贴板，发现新的图片/图片文件就自动入库
        this._autoTimer = setInterval(() => { this.autoPasteTick(); }, 1100);

        /* 应用快捷键（灯箱未打开时） */
        this._onKey = (ev) => {
            if (!this.isVisible() || this.viewer) return;
            const t = ev.target;
            const tag = (t && t.tagName) || "";
            const typing = tag === "INPUT" || tag === "TEXTAREA" || (t && t.isContentEditable);
            if (ev.key === "Escape") {
                if (typing) return;
                if (this.selectMode) { this.setSelectMode(false); return; }
                return;
            }
            if ((ev.metaKey || ev.ctrlKey) && !ev.altKey && (ev.key === "f" || ev.key === "F")) {
                ev.preventDefault();
                ev.stopPropagation();
                const inp = this.$('[data-role="search"]');
                if (inp) { inp.focus(); try { inp.select(); } catch (e) { /* ignore */ } }
                return;
            }
            if (typing) return;
            if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
            if (ev.key === "/" ) {
                ev.preventDefault();
                const inp = this.$('[data-role="search"]');
                if (inp) inp.focus();
                return;
            }
            if ((ev.key === "Delete" || ev.key === "Backspace") && this.selectMode && this.selection.size) {
                ev.preventDefault();
                this.batchDelete();
            }
        };
        document.addEventListener("keydown", this._onKey);
    }

    destroy() {
        try { this.closeViewer(); } catch (e) { /* ignore */ }
        clearTimeout(this._searchTimer);
        if (this._metaTimer) { clearTimeout(this._metaTimer); this._metaTimer = null; try { this.plugin.saveMeta(); } catch (e) { /* ignore */ } }
        if (this._onPaste) window.removeEventListener("paste", this._onPaste);
        if (this._onKey) document.removeEventListener("keydown", this._onKey);
        if (this._onResize) window.removeEventListener("resize", this._onResize);
        if (this._autoTimer) clearInterval(this._autoTimer);
        try { closeGxPop(); } catch (e) { /* ignore */ }
        this.el.innerHTML = "";
    }
}

/* ------------------------------------------------------------------ *
 * 小弹窗：选择目标相册
 * ------------------------------------------------------------------ */

function pickAlbumDialog(gal, opts) {
    return new Promise((resolve) => {
        let settled = false;
        const finish = (v) => { if (settled) return; settled = true; resolve(v); };
        const list = gal.albums.filter((a) => a.name !== opts.exclude);
        const body = `<div class="gx-pickalbums">${list.length
            ? list.map((a) => `<button type="button" class="gx-pickalbum" data-pick="${esc(a.name)}">${ICON.folder}<span>${esc(a.name)}</span><em>${a.files.length}</em></button>`).join("")
            : `<div class="gx-side__hint">没有其他相册了，先在左侧新建一个相册</div>`}</div>`;
        const modal = gxModal({
            title: opts.title || "选择相册",
            sub: opts.sub || "",
            icon: ICON.move,
            body,
            actions: [{ label: "取消", cls: "gx-btn--ghost", onClick: () => finish(null) }],
            onCancel: () => finish(null)
        });
        modal.root.addEventListener("click", (ev) => {
            const b = ev.target.closest ? ev.target.closest("[data-pick]") : null;
            if (!b) return;
            finish(b.dataset.pick);
            modal.close();
        });
    });
}

/* ================================================================== *
 * Plugin：SwcGallery
 * ================================================================== */

const DEFAULT_AI = { endpoint: "https://api.openai.com/v1", key: "", model: "gpt-4o-mini", auto: false };
const DEFAULT_META = {
    favorites: {},
    tags: {},
    sizes: {},
    trash: [],
    smartAlbums: [],
    covers: {},
    descriptions: {},
    ocr: {},
    exif: {},
    fileSizes: {},
    hashes: {},
    ai: { endpoint: DEFAULT_AI.endpoint, key: "", model: DEFAULT_AI.model, auto: false },
    ui: { view: "masonry", size: 240, sort: "new", theme: "auto", skin: "mono", customSkins: [] }
};

class SwcGallery extends Plugin {
    async onload() {
        this.meta = {
            favorites: {},
            tags: {},
            sizes: {},
            trash: [],
            smartAlbums: [],
            covers: {},
            descriptions: {},
            ocr: {},
            exif: {},
            fileSizes: {},
            hashes: {},
            ai: Object.assign({}, DEFAULT_AI),
            ui: Object.assign({}, DEFAULT_META.ui, { customSkins: [] })
        };
        try {
            const saved = await this.loadData(META_NAME);
            if (saved && typeof saved === "object") {
                ["favorites", "tags", "sizes", "covers", "descriptions", "ocr", "exif", "fileSizes", "hashes"].forEach((k) => {
                    if (saved[k] && typeof saved[k] === "object" && !Array.isArray(saved[k])) this.meta[k] = saved[k];
                });
                ["trash", "smartAlbums"].forEach((k) => { if (Array.isArray(saved[k])) this.meta[k] = saved[k]; });
                if (saved.ai && typeof saved.ai === "object") this.meta.ai = Object.assign({}, DEFAULT_AI, saved.ai);
                if (saved.ui && typeof saved.ui === "object") this.meta.ui = Object.assign({}, DEFAULT_META.ui, saved.ui);
            }
        } catch (e) { /* 首次使用无数据 */ }
        if (!Array.isArray(this.meta.ui.customSkins)) this.meta.ui.customSkins = [];
        if (!this.meta.ui.skin || !gxSkinsOf(this.meta.ui).some((x) => x.key === this.meta.ui.skin)) this.meta.ui.skin = "mono";
        this.gallery = null;
        this._apps = new Map();

        try { this.addIcons(ICONS); } catch (e) { console.warn("[swc-gallery] addIcons", e); }

        this.addCommand({
            id: "open-gallery",
            langKey: "openGallery",
            langText: "打开光影图库",
            hotkey: "⌥⇧G",
            callback: () => this.openGallery()
        });

        this.addTopBar({
            icon: TOPBAR_ICON,
            title: "光影图库",
            position: "right",
            callback: () => this.openGallery()
        });

        this.addTab({
            type: TAB_TYPE,
            init: (model) => {
                // 思源会把 Tab 模型对象传进来，真正的容器是 model.element（panelElement）
                const el = model && model.element ? model.element : model;
                const app = new GalleryApp(this, el);
                this._apps.set(el, app);
                this.gallery = app;
            },
            destroy: (model) => {
                const el = model && model.element ? model.element : null;
                let app = el ? this._apps.get(el) : null;
                let keyEl = el;
                if (!app) {
                    // 有些版本销毁回调不传 model：优先找已经脱离文档的容器，其次只剩一个实例时直接按它处理
                    for (const [k, a] of this._apps) { if (a && a.el && !a.el.isConnected) { app = a; keyEl = k; break; } }
                    if (!app && this._apps.size === 1) { keyEl = this._apps.keys().next().value; app = this._apps.get(keyEl); }
                }
                if (app) {
                    try { app.destroy(); } catch (e) { /* ignore */ }
                    this._apps.delete(keyEl);
                    if (this.gallery === app) this.gallery = Array.from(this._apps.values()).pop() || null;
                }
            }
        });

        this._themeTimer = setInterval(() => {
            const apps = this._apps && this._apps.size ? Array.from(this._apps.values()) : (this.gallery ? [this.gallery] : []);
            apps.forEach((g) => {
                if (!g || !g.el) return;
                const want = g.resolveTheme();
                const wantSkin = (g.ui && g.ui.skin) || "mono";
                if (g.el.getAttribute("data-gx-theme") !== want || g.el.getAttribute("data-gx-skin") !== wantSkin) g.applyTheme();
            });
        }, 800);
    }

    async saveMeta() {
        try {
            await this.saveData(META_NAME, this.meta);
        } catch (e) { console.warn("[swc-gallery] saveData", e); }
    }

    openGallery() {
        openTab({
            app: this.app,
            custom: { id: this.name + TAB_TYPE, icon: "swcGallery", title: "光影图库", data: {} },
            removeCurrentTab: false
        });
    }

    onunload() {
        clearInterval(this._themeTimer);
        const apps = this._apps ? Array.from(this._apps.values()) : (this.gallery ? [this.gallery] : []);
        apps.forEach((app) => { try { app.destroy(); } catch (e) { /* ignore */ } });
        if (this._apps) this._apps.clear();
        this.gallery = null;
        // 清掉可能残留的灯箱 / 弹窗，避免重载后还浮在界面上
        try {
            document.querySelectorAll(".gx-viewer, .gx-modal, .gx-pop").forEach((n) => n.remove());
            if (typeof window.__gxModalOff === "function") { window.__gxModalOff(); window.__gxModalOff = null; }
            if (typeof window.__gxPopOff === "function") { window.__gxPopOff(); window.__gxPopOff = null; }
        } catch (e) { /* ignore */ }
        clearGxSkinVars();
    }
}

module.exports = SwcGallery;
