"use strict";

const siyuan = require("siyuan");
const { Plugin, showMessage, openTab } = siyuan;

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
    fullscreen: `<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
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
const keyOf = (f) => (f.album ? f.album + "/" + f.name : f.name);
const diskPath = (f) => ROOT + "/" + (f.album ? f.album + "/" : "") + f.name;
const urlOf = (f) => URL_ROOT + "/" + (f.album ? f.album.split("/").map(encodeURIComponent).join("/") + "/" : "") + encodeURIComponent(f.name);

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
    const close = () => {
        root.classList.remove("is-in");
        setTimeout(() => root.remove(), 170);
    };
    root.addEventListener("click", (ev) => {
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
    const onKey = (ev) => {
        if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); close(); if (opts.onCancel) opts.onCancel(); }
        else if (ev.key === "Enter") {
            const acts = opts.actions || [];
            const main = acts.find((a) => (a.cls || "").includes("--primary"));
            if (main && root.isConnected) { ev.preventDefault(); const keep = main.onClick ? main.onClick(root, close) : false; if (!keep) close(); }
        }
    };
    root.addEventListener("keydown", onKey);
    setTimeout(() => {
        const inp = root.querySelector("input.gx-input");
        if (inp) { try { inp.focus(); inp.select(); } catch (e) { /* ignore */ } }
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
        const modal = gxModal({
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
                        const v = (root.querySelector(".gx-input").value || "").trim();
                        if (!v) { root.querySelector(".gx-input").classList.add("is-err"); return true; }
                        if (opts.validate && !opts.validate(v)) { toast(opts.validateMsg || "名称不合法", "error"); root.querySelector(".gx-input").classList.add("is-err"); return true; }
                        finish(v);
                    }
                }
            ],
            onCancel: () => finish(null)
        });
        modal.root.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter") {
                ev.preventDefault(); ev.stopPropagation();
                const v = (modal.root.querySelector(".gx-input").value || "").trim();
                if (!v) return;
                if (opts.validate && !opts.validate(v)) { toast(opts.validateMsg || "名称不合法", "error"); return; }
                finish(v);
                modal.close();
            }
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
        this.albums = [];
        this.all = [];
        this.list = [];
        this.view = { type: "all", album: "" };
        this.activeTag = "";
        this.search = "";
        this.loading = true;
        this.error = "";
        this.selection = new Set();
        this.selectMode = false;
        this.dims = {};
        this.viewer = null;
        this.uploading = 0;
        this._searchTimer = null;
        this._bound = {};
        this.mount();
        this.bindEvents();
        this.applyTheme();
        this.refresh();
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
        if (this.el) this.el.setAttribute("data-gx-theme", theme);
        try { document.documentElement.setAttribute("data-gx-theme", theme); } catch (e) { /* ignore */ }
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
        <span class="gx-brand__badge"><i class="gx-brand__aura" aria-hidden="true"></i><span class="gx-brand__mark" data-role="brandmark"><img class="gx-brand__still" src="/plugins/swc-gallery/brand-camera.png" alt=""><img class="gx-brand__gif" data-src="/plugins/swc-gallery/brand-camera.gif" alt=""></span></span>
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
                <button type="button" class="gx-mini" data-act="theme" title="切换外观（跟随思源 / 深色 / 浅色）">${ICON.palette}</button>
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

    async refresh(silent) {
        if (!silent) { this.loading = true; this.renderContent(); }
        let dirs = await apiReadDir(ROOT);
        if (dirs === null) {
            await apiMkdir(ROOT);
            dirs = [];
        }
        let albumNames = dirs.filter((d) => d.isDir).map((d) => d.name).sort((a, b) => a.localeCompare(b, "zh-CN"));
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
        if (!readFailed) this.pruneMeta();
        if (this.view.type === "album" && !albums.some((a) => a.name === this.view.album)) {
            this.view = { type: "all", album: "" };
        }
        this.loading = false;
        this.renderAll();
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
        Object.keys(this.meta.tags || {}).forEach((k) => {
            (this.meta.tags[k] || []).forEach((t) => { map[t] = (map[t] || 0) + 1; });
        });
        return Object.keys(map).sort((a, b) => a.localeCompare(b, "zh-CN")).map((name) => ({ name, count: map[name] }));
    }

    /** 清掉外部删除/改名后残留的收藏与标签记录（读取目录失败时跳过，避免误删） */
    pruneMeta() {
        const keys = new Set(this.all.map(keyOf));
        let changed = false;
        ["favorites", "tags"].forEach((field) => {
            const map = this.meta[field];
            if (!map || typeof map !== "object") return;
            Object.keys(map).forEach((k) => { if (!keys.has(k)) { delete map[k]; changed = true; } });
        });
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

    computeList() {
        let arr = this.all.slice();
        const v = this.view;
        if (v.type === "album") arr = arr.filter((f) => f.album === v.album);
        else if (v.type === "fav") arr = arr.filter((f) => this.isFav(f));
        else if (v.type === "recent") {
            arr.sort((a, b) => b.updated - a.updated);
            arr = arr.slice(0, 60);
        }
        if (this.activeTag) arr = arr.filter((f) => this.tagsOf(f).includes(this.activeTag));
        const q = this.search.trim().toLowerCase();
        if (q) {
            arr = arr.filter((f) => f.name.toLowerCase().includes(q) || f.album.toLowerCase().includes(q) || this.tagsOf(f).join(" ").toLowerCase().includes(q));
        }
        const sort = this.ui.sort || "new";
        const cmpName = (a, b) => a.name.localeCompare(b.name, "zh-CN", { numeric: true });
        if (sort === "new") arr.sort((a, b) => b.updated - a.updated || cmpName(a, b));
        else if (sort === "old") arr.sort((a, b) => a.updated - b.updated || cmpName(a, b));
        else if (sort === "name") arr.sort(cmpName);
        else if (sort === "nameDesc") arr.sort((a, b) => cmpName(b, a));
        return arr;
    }

    viewTitle() {
        const v = this.view;
        if (v.type === "album") return v.album || "全部照片";
        if (v.type === "fav") return "收藏";
        if (v.type === "recent") return "最近添加";
        return "全部照片";
    }

    /* ---------------- 渲染：侧栏 ---------------- */

    renderSide() {
        const favCount = this.all.filter((f) => this.isFav(f)).length;
        const nav = [
            { key: "all", label: "全部照片", icon: ICON.image, count: this.all.length },
            { key: "fav", label: "收藏", icon: ICON.heart, count: favCount },
            { key: "recent", label: "最近添加", icon: ICON.clock, count: Math.min(this.all.length, 60) }
        ];
        this.$('[data-role="nav"]').innerHTML = nav.map((n) => `
<button type="button" class="gx-nav__item${this.view.type === n.key && !this.activeTag ? " is-on" : ""}${this.view.type === n.key ? " is-active" : ""}" data-nav="${n.key}">
    <span class="gx-nav__ico">${n.icon}</span>
    <span class="gx-nav__label">${esc(n.label)}</span>
    <span class="gx-nav__count">${n.count}</span>
</button>`).join("");

        this.$('[data-role="albums"]').innerHTML = this.albums.map((a) => {
            const on = this.view.type === "album" && this.view.album === a.name;
            const cover = a.files.find((f) => isImg(f.name));
            const coverHTML = cover
                ? `<img src="${urlOf(cover)}" loading="lazy" alt="">`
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
        if (this.selectMode) parts.push(`<span class="gx-head__pill gx-head__pill--sel">已选 ${this.selection.size} 项</span>`);
        this.$('[data-role="headtext"]').innerHTML = parts.join("");
    }

    renderSelbar() {
        const bar = this.$('[data-role="selbar"]');
        if (!this.selectMode) { bar.hidden = true; bar.innerHTML = ""; return; }
        bar.hidden = false;
        const n = this.selection.size;
        bar.innerHTML = `
<span class="gx-selbar__n">已选 <b>${n}</b> 项</span>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="sel-all">全选本页</button>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="sel-none">清空</button>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="sel-fav">${ICON.heart}收藏</button>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="sel-move">${ICON.move}移动到…</button>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm gx-btn--danger-ghost" data-act="sel-del">${ICON.trash}删除</button>
<span class="gx-selbar__sp"></span>
<button type="button" class="gx-btn gx-btn--ghost gx-btn--sm" data-act="select">完成</button>`;
    }

    cardHTML(f, idx) {
        const key = keyOf(f);
        const fav = this.isFav(f);
        const sel = this.selection.has(key);
        const vid = isVid(f.name);
        const tags = this.tagsOf(f);
        const media = vid
            ? `<video class="gx-card__img" src="${urlOf(f)}" muted preload="metadata" playsinline></video><span class="gx-card__play">${ICON.play}</span>`
            : `<img class="gx-card__img" src="${urlOf(f)}" loading="lazy" decoding="async" draggable="false" alt="${esc(f.name)}">`;
        return `<figure class="gx-card${sel ? " is-sel" : ""}${vid ? " is-video" : ""}" data-key="${esc(key)}" data-idx="${idx}" draggable="true">
    ${media}
    <div class="gx-card__shade"></div>
    <button type="button" class="gx-card__fav${fav ? " is-on" : ""}" data-act="fav" title="${fav ? "取消收藏" : "收藏"}">${fav ? ICON.heartFill : ICON.heart}</button>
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
        const media = vid
            ? `<video src="${urlOf(f)}" muted preload="metadata" playsinline></video><span class="gx-row__play">${ICON.play}</span>`
            : `<img src="${urlOf(f)}" loading="lazy" decoding="async" alt="">`;
        return `<div class="gx-row${sel ? " is-sel" : ""}" data-key="${esc(key)}" data-idx="${idx}" draggable="true">
    <span class="gx-row__thumb">${media}</span>
    <span class="gx-row__main">
        <span class="gx-row__name">${esc(f.name)}</span>
        <span class="gx-row__meta">${esc(f.album)}${vid ? " · 视频" : ""} · ${fmtDate(f.updated)}${this.tagsOf(f).length ? " · " + this.tagsOf(f).map((t) => "#" + t).join(" ") : ""}</span>
    </span>
    <button type="button" class="gx-row__fav${fav ? " is-on" : ""}" data-act="fav" title="${fav ? "取消收藏" : "收藏"}">${fav ? ICON.heartFill : ICON.heart}</button>
    <span class="gx-row__tick">${ICON.check}</span>
</div>`;
    }

    renderContent() {
        const box = this.el && this.$('[data-role="content"]');
        if (!box) return;
        const view = this.ui.view || "masonry";
        box.setAttribute("data-view", view);
        box.style.setProperty("--gx-card-w", this.cardWidth() + "px");
        if (this.loading) {
            box.innerHTML = `<div class="gx-grid gx-grid--skeleton">${Array.from({ length: 10 }).map((_, i) => `<div class="gx-skel" style="height:${120 + ((i * 53) % 160)}px"></div>`).join("")}</div>`;
            return;
        }
        const list = this.list;
        if (!list.length) {
            box.innerHTML = this.emptyHTML();
            return;
        }
        const inner = view === "list"
            ? `<div class="gx-list">${list.map((f, i) => this.rowHTML(f, i)).join("")}</div>`
            : `<div class="gx-grid gx-grid--${view}">${list.map((f, i) => this.cardHTML(f, i)).join("")}</div>`;
        box.innerHTML = inner;
    }

    emptyHTML() {
        const hasAny = this.all.length > 0;
        const searching = !!(this.search.trim() || this.activeTag);
        return `<div class="gx-empty">
    <div class="gx-empty__art">
        <span class="gx-empty__orb gx-empty__orb--1"></span>
        <span class="gx-empty__orb gx-empty__orb--2"></span>
        <span class="gx-empty__ico">${searching ? ICON.search : ICON.image}</span>
    </div>
    <div class="gx-empty__title">${searching ? "没有找到匹配的照片" : (this.view.type === "fav" ? "还没有收藏" : "这里还没有照片")}</div>
    <div class="gx-empty__sub">${searching ? "换个关键词，或清掉筛选条件试试" : "把图片或视频拖进窗口，或点下面的按钮上传；也可以直接 Ctrl/⌘+V 粘贴截图"}</div>
    <div class="gx-empty__actions">
        ${searching
            ? `<button type="button" class="gx-btn gx-btn--primary" data-act="search-clear">清掉筛选</button>`
            : `<button type="button" class="gx-btn gx-btn--primary" data-act="upload">${ICON.upload}上传图片</button>
               <button type="button" class="gx-btn gx-btn--ghost" data-act="paste">${ICON.paste}粘贴剪贴板</button>`}
    </div>
    ${hasAny ? "" : `<div class="gx-empty__tip">当前相册：${esc(this.currentAlbumName())}（也可以把文件拖到左侧某个相册上）</div>`}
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
            const fav = this.isFav(f);
            gxPop(null, [
                { icon: ICON.link, label: "复制图片链接", run: () => { copyText(urlOf(f)).then((ok) => toast(ok ? "已复制图片链接（相对路径）" : "复制失败", ok ? "" : "error")); } },
                { icon: ICON.copy, label: "复制 Markdown", run: () => { copyText(`![${baseName(f.name)}](${urlOf(f)})`).then((ok) => toast(ok ? "已复制 Markdown" : "复制失败", ok ? "" : "error")); } },
                { icon: ICON.folder, label: "打开所在文件夹", run: () => this.openInFolder(f) },
                { icon: fav ? ICON.heartFill : ICON.heart, label: fav ? "取消收藏" : "收藏", run: () => { this.toggleFav(f); this.renderViewerInfo(); } },
                { sep: true },
                { icon: ICON.edit, label: "重命名…", run: () => this.renameInViewer() },
                { icon: ICON.trash, label: "删除", danger: true, run: () => this.viewerDelete() }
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
            if (!this.viewer || !this.vroot) return;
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
        document.querySelectorAll(".gx-viewer").forEach((n) => n.remove());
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
        v.zoom = 1; v.tx = 0; v.ty = 0; v.rot = 0; v.size = null; v.dims = null;
        const nameEl = this.vroot.querySelector('[data-role="vname"]');
        const cntEl = this.vroot.querySelector('[data-role="vcounter"]');
        if (nameEl) nameEl.textContent = f.name;
        if (cntEl) cntEl.textContent = `${v.index + 1} / ${v.list.length}`;
        const frame = this.vroot.querySelector('[data-role="vframe"]');
        if (isVid(f.name)) {
            frame.innerHTML = `<video class="gx-viewer__media" src="${urlOf(f)}" controls autoplay playsinline></video>`;
        } else {
            frame.innerHTML = `<img class="gx-viewer__media" src="${urlOf(f)}" alt="${esc(f.name)}" draggable="false">`;
        }
        const media = frame.firstElementChild;
        if (media) {
            const onMeta = () => {
                const cur = this.curViewerFile();
                if (cur !== f) return;
                const w = media.naturalWidth || media.videoWidth || 0;
                const h = media.naturalHeight || media.videoHeight || 0;
                if (w && h) { v.dims = { w, h }; this.renderViewerInfo(); }
            };
            media.addEventListener("load", onMeta);
            media.addEventListener("loadedmetadata", onMeta);
            if (media.tagName === "VIDEO") {
                media.addEventListener("ended", () => {
                    const vv = this.viewer;
                    if (vv && vv.slideshow) this.goTo(vv.index + 1);
                });
            }
        }
        const cap = this.vroot.querySelector('[data-role="vcap"]');
        if (cap) cap.innerHTML = `<span class="gx-viewer__capname">${esc(baseName(f.name))}</span><span class="gx-viewer__capmeta">${esc(f.album)}${isVid(f.name) ? " · 视频" : ""} · ${fmtDate(f.updated, true)}</span>`;
        this.renderFilm();
        this.renderViewerInfo();
        this.applyViewerTransform();
        this.fetchViewerSize(f);
        this.syncViewerFavIcon();
    }

    async fetchViewerSize(f) {
        try {
            const r = await fetch(urlOf(f), { method: "HEAD" });
            const len = r.headers.get("content-length");
            const v = this.viewer;
            if (v && v.list[v.index] === f && len) {
                v.size = Number(len);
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
        film.innerHTML = v.list.map((f, i) => `<button type="button" class="gx-film__it${i === v.index ? " is-on" : ""}" data-vfilm="${i}" title="${esc(f.name)}">
    ${isVid(f.name) ? `<span class="gx-film__vid">${ICON.play}</span>` : `<img src="${urlOf(f)}" loading="lazy" alt="">`}
</button>`).join("");
        const cur = film.querySelector(".gx-film__it.is-on");
        if (cur && cur.scrollIntoView) {
            try { cur.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); } catch (e) { cur.scrollIntoView(); }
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
        const dims = v.dims ? `${v.dims.w} × ${v.dims.h}` : "读取中…";
        box.innerHTML = `
<div class="gx-info__head">
    <div class="gx-info__title" title="${esc(f.name)}">${esc(baseName(f.name))}</div>
    <div class="gx-info__ext">${esc(extOf(f.name).toUpperCase() || "FILE")}</div>
</div>
<div class="gx-info__sec">
    <div class="gx-info__label">文件信息</div>
    <dl class="gx-info__dl">
        <dt>相册</dt><dd>${esc(f.album)}</dd>
        <dt>类型</dt><dd>${isVid(f.name) ? "视频" : "图片"}</dd>
        <dt>尺寸</dt><dd>${dims}</dd>
        <dt>大小</dt><dd>${v.size != null ? fmtSize(v.size) : "—"}</dd>
        <dt>修改时间</dt><dd>${fmtDate(f.updated, true)}</dd>
        <dt>路径</dt><dd class="gx-info__path" title="${esc(diskPath(f))}">${esc(diskPath(f))}</dd>
    </dl>
</div>
<div class="gx-info__sec">
    <div class="gx-info__label">标签 <span class="gx-info__hint">回车添加</span></div>
    <div class="gx-info__tags">
        ${tags.map((t) => `<span class="gx-tagpill">#${esc(t)}<button type="button" data-vtag-del="${esc(t)}" title="移除标签">×</button></span>`).join("")}
        <input class="gx-info__taginput" data-role="taginput" type="text" placeholder="+ 添加标签" maxlength="24" spellcheck="false" autocomplete="off">
    </div>
</div>
<div class="gx-info__sec">
    <div class="gx-info__label">移动到相册</div>
    <div class="gx-info__albums">
        ${this.albums.map((a) => `<button type="button" class="gx-tagpill gx-tagpill--album${a.name === f.album ? " is-on" : ""}" data-vmove="${esc(a.name)}">${a.name === f.album ? ICON.check : ""}<span>${esc(a.name)}</span></button>`).join("")}
    </div>
</div>
<div class="gx-info__sec">
    <div class="gx-info__label">操作</div>
    <div class="gx-info__actions">
        <button type="button" class="gx-ibtn" data-v="copy-link">${ICON.link}<span>复制链接</span></button>
        <button type="button" class="gx-ibtn" data-v="copy-md">${ICON.copy}<span>复制 MD</span></button>
        <button type="button" class="gx-ibtn${fav ? " is-on" : ""}" data-v="fav">${fav ? ICON.heartFill : ICON.heart}<span>${fav ? "已收藏" : "收藏"}</span></button>
        <button type="button" class="gx-ibtn" data-v="rename">${ICON.edit}<span>重命名</span></button>
        <button type="button" class="gx-ibtn" data-v="open-new">${ICON.fullscreen}<span>原图</span></button>
        <button type="button" class="gx-ibtn gx-ibtn--danger" data-v="del">${ICON.trash}<span>删除</span></button>
    </div>
</div>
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
        if (this.meta.favorites && this.meta.favorites[oldKey]) { delete this.meta.favorites[oldKey]; this.meta.favorites[newKey] = true; }
        if (this.meta.tags && this.meta.tags[oldKey]) { this.meta.tags[newKey] = this.meta.tags[oldKey]; delete this.meta.tags[oldKey]; }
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
        const ext = extOf(f.name);
        const next = await promptDialog({
            title: "重命名",
            icon: ICON.edit,
            label: "新文件名（不含扩展名）",
            value: baseName(f.name),
            okLabel: "保存",
            hint: ext ? `扩展名 .${ext} 保持不变` : "",
            validate: (v) => !/[\\/:*?"<>|]/.test(v)
        });
        if (next == null) return;
        let clean = next.replace(/[\\/:*?"<>|]/g, "_").trim();
        if (ext && clean.toLowerCase().endsWith("." + ext)) clean = clean.slice(0, -(ext.length + 1));
        if (!clean || clean === baseName(f.name)) return;
        if (document.querySelector(".gx-viewer")) this.reopenViewerAfterModal(f, async () => {
            const newName = clean + (ext ? "." + ext : "");
            if (this.nameTaken(f.album, newName, f.name)) { toast("同一相册里已有同名文件", "warn"); return; }
            const ok = await apiRename(diskPath(f), ROOT + "/" + f.album + "/" + newName);
            if (!ok) { toast("重命名失败（可能格式不支持）", "error"); return; }
            const oldKey = keyOf(f);
            const newKey = f.album + "/" + newName;
            if (this.meta.favorites && this.meta.favorites[oldKey]) { delete this.meta.favorites[oldKey]; this.meta.favorites[newKey] = true; }
            if (this.meta.tags && this.meta.tags[oldKey]) { this.meta.tags[newKey] = this.meta.tags[oldKey]; delete this.meta.tags[oldKey]; }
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
        const ok = await confirmDialog({
            title: "删除这个文件？",
            text: `「${f.name}」将从相册「${f.album}」中移除，无法恢复。`,
            okLabel: "删除",
            danger: true
        });
        if (!ok) return;
        const done = await apiRemove(diskPath(f));
        if (!done) { toast("删除失败", "error"); return; }
        delete this.meta.favorites[keyOf(f)];
        delete this.meta.tags[keyOf(f)];
        this.plugin.saveMeta();
        v.list.splice(v.index, 1);
        if (!v.list.length) {
            this.closeViewer();
        } else {
            v.index = Math.min(v.index, v.list.length - 1);
            this.showViewerItem();
        }
        toast("已删除");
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
        this.showUploading(0, accepted.length, album);
        for (let i = 0; i < accepted.length; i++) {
            this.showUploading(i + 1, accepted.length, album);
            const inc = this.normalizeIncoming(accepted[i]);
            const name = pickUniqueName(existing, this.sanitizeName(inc.name));
            existing.add(name.toLowerCase());
            const r = await apiPutFile(dir + "/" + name, inc.file, name);
            if (r.ok) ok++;
            else if (!firstFail) firstFail = r.msg || name;
        }
        this.hideUploading();
        if (ok) toast(`已上传 ${ok} 个文件到「${album}」`);
        else toast("上传失败：" + (firstFail || "未知错误"), "error");
        if (skipped > 0 && ok > 0) toast(`已跳过 ${skipped} 个不支持的文件`, "warn");
        await this.refresh(true);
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
        if (name.length > 40) return "相册名太长了（最多 40 字）";
        return "";
    }

    async addAlbum() {
        const name = await promptDialog({
            title: "新建相册", icon: ICON.folder, label: "相册名称", placeholder: "例如：项目现场 / 效果图 / 素材", okLabel: "创建",
            validate: (v) => !this.validAlbumName(v) && !this.albums.some((a) => a.name.toLowerCase() === v.toLowerCase())
        });
        if (name == null) return;
        const err = this.validAlbumName(name);
        if (err) { toast(err, "error"); return; }
        if (this.albums.some((a) => a.name.toLowerCase() === name.toLowerCase())) { toast("已存在同名相册", "warn"); return; }
        const ok = await apiMkdir(ROOT + "/" + name);
        if (!ok) { toast("创建失败", "error"); return; }
        toast(`已创建相册「${name}」`);
        this.view = { type: "album", album: name };
        this.activeTag = "";
        await this.refresh();
    }

    async renameAlbum(album) {
        const next = await promptDialog({
            title: "重命名相册", icon: ICON.edit, label: "新相册名称", value: album, okLabel: "保存",
            validate: (v) => !this.validAlbumName(v) && !this.albums.some((a) => a.name !== album && a.name.toLowerCase() === v.toLowerCase())
        });
        if (next == null || next === album) return;
        const err = this.validAlbumName(next);
        if (err) { toast(err, "error"); return; }
        if (this.albums.some((a) => a.name !== album && a.name.toLowerCase() === next.toLowerCase())) { toast("已存在同名相册", "warn"); return; }
        const ok = await apiRename(ROOT + "/" + album, ROOT + "/" + next);
        if (!ok) { toast("重命名失败", "error"); return; }
        const prefix = album + "/";
        if (this.meta.favorites) Object.keys(this.meta.favorites).forEach((k) => { if (k.startsWith(prefix)) { this.meta.favorites[next + "/" + k.slice(prefix.length)] = this.meta.favorites[k]; delete this.meta.favorites[k]; } });
        if (this.meta.tags) Object.keys(this.meta.tags).forEach((k) => { if (k.startsWith(prefix)) { this.meta.tags[next + "/" + k.slice(prefix.length)] = this.meta.tags[k]; delete this.meta.tags[k]; } });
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
            html: `相册里的 <b>${a.files.length}</b> 个文件会被一并永久删除，无法恢复。`,
            okLabel: "删除相册",
            danger: true
        });
        if (!ok) return;
        const items = (await apiReadDir(ROOT + "/" + album)) || [];
        let fail = 0;
        for (const it of items) {
            if (it.isDir) continue;
            const done = await apiRemove(ROOT + "/" + album + "/" + it.name);
            if (!done) fail++;
        }
        if (fail) { toast(`有 ${fail} 个文件删除失败，相册保留`, "error"); await this.refresh(true); return; }
        await apiRemove(ROOT + "/" + album);
        const prefix = album + "/";
        if (this.meta.favorites) Object.keys(this.meta.favorites).forEach((k) => { if (k.startsWith(prefix)) delete this.meta.favorites[k]; });
        if (this.meta.tags) Object.keys(this.meta.tags).forEach((k) => { if (k.startsWith(prefix)) delete this.meta.tags[k]; });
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
        this.resetSelection();
        this.search = "";
        const inp = this.el && this.$('[data-role="search"]');
        if (inp) inp.value = "";
        const clr = this.el && this.$(".gx-search__clear");
        if (clr) clr.hidden = true;
        this.relist(false);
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
        const items = this.all.filter((f) => this.selection.has(keyOf(f)));
        if (!items.length) { toast("还没有选择照片", "warn"); return; }
        const ok = await confirmDialog({
            title: `删除 ${items.length} 个文件？`,
            text: "这些文件会被永久删除，无法恢复。",
            okLabel: "删除",
            danger: true
        });
        if (!ok) return;
        let done = 0;
        for (const f of items) {
            if (await apiRemove(diskPath(f))) {
                done++;
                delete this.meta.favorites[keyOf(f)];
                delete this.meta.tags[keyOf(f)];
            }
        }
        this.plugin.saveMeta();
        this.selection.clear();
        this.setSelectMode(false);
        toast(`已删除 ${done} 个文件`, done ? "" : "error");
        await this.refresh(true);
    }

    openSortMenu(anchor) {
        const cur = this.ui.sort || "new";
        const opts = [["new", "最新添加"], ["old", "最早添加"], ["name", "名称 A→Z"], ["nameDesc", "名称 Z→A"]];
        gxPop(anchor, opts.map(([k, label]) => ({
            label, on: cur === k,
            run: () => {
                if ((this.ui.sort || "new") === k) return;
                this.setUi({ sort: k });
                this.relist(false);
                toast("排序：" + label);
            }
        })));
    }

    cycleTheme() {
        const order = ["auto", "dark", "light"];
        const cur = this.ui.theme || "auto";
        const next = order[(order.indexOf(cur) + 1) % order.length];
        this.setUi({ theme: next });
        this.applyTheme();
        toast("外观：" + (next === "auto" ? "跟随思源" : next === "dark" ? "深色" : "浅色"));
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
        gxPop(null, [
            { icon: ICON.image, label: vid ? "播放视频" : "打开查看", run: () => this.openViewer(this.list, Math.max(0, idx)) },
            { icon: fav ? ICON.heartFill : ICON.heart, label: fav ? "取消收藏" : "收藏", run: () => this.toggleFav(f) },
            { sep: true },
            { icon: ICON.link, label: "复制图片链接", run: () => { copyText(urlOf(f)).then((ok) => toast(ok ? "已复制图片链接（相对路径）" : "复制失败", ok ? "" : "error")); } },
            { icon: ICON.copy, label: "复制 Markdown", run: () => { copyText(`![${baseName(f.name)}](${urlOf(f)})`).then((ok) => toast(ok ? "已复制 Markdown" : "复制失败", ok ? "" : "error")); } },
            { icon: ICON.folder, label: "打开所在文件夹", run: () => this.openInFolder(f) },
            { sep: true },
            { icon: ICON.edit, label: "重命名…", run: () => this.renameFile(f) },
            { icon: ICON.move, label: "移动到…", run: () => this.moveFileDialog(f) },
            { sep: true },
            { icon: ICON.trash, label: "删除", danger: true, run: () => this.deleteFile(f) }
        ], { at: { x, y } });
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

    async renameFile(f) {
        if (!f) return;
        const ext = extOf(f.name);
        const next = await promptDialog({
            title: "重命名",
            icon: ICON.edit,
            label: "新文件名（不含扩展名）",
            value: baseName(f.name),
            okLabel: "保存",
            hint: ext ? `扩展名 .${ext} 保持不变` : "",
            validate: (v) => !/[\\/:*?"<>|]/.test(v)
        });
        if (next == null) return;
        let clean = next.replace(/[\\/:*?"<>|]/g, "_").trim();
        if (ext && clean.toLowerCase().endsWith("." + ext)) clean = clean.slice(0, -(ext.length + 1));
        if (!clean || clean === baseName(f.name)) return;
        const newName = clean + (ext ? "." + ext : "");
        if (this.nameTaken(f.album, newName, f.name)) { toast("同一相册里已有同名文件", "warn"); return; }
        const ok = await apiRename(diskPath(f), ROOT + "/" + f.album + "/" + newName);
        if (!ok) { toast("重命名失败（可能格式不支持）", "error"); return; }
        const oldKey = keyOf(f);
        const newKey = f.album + "/" + newName;
        if (this.meta.favorites && this.meta.favorites[oldKey]) { delete this.meta.favorites[oldKey]; this.meta.favorites[newKey] = true; }
        if (this.meta.tags && this.meta.tags[oldKey]) { this.meta.tags[newKey] = this.meta.tags[oldKey]; delete this.meta.tags[oldKey]; }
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
        const ok = await confirmDialog({
            title: "删除这个文件？",
            text: `「${f.name}」将从相册「${f.album}」中移除，无法恢复。`,
            okLabel: "删除",
            danger: true
        });
        if (!ok) return;
        const done = await apiRemove(diskPath(f));
        if (!done) { toast("删除失败", "error"); return; }
        delete this.meta.favorites[keyOf(f)];
        delete this.meta.tags[keyOf(f)];
        this.plugin.saveMeta();
        this.selection.delete(keyOf(f));
        toast("已删除");
        await this.refresh(true);
    }

    albumMenu(album, anchor) {
        gxPop(anchor, [
            { icon: ICON.folder, label: "打开相册", run: () => this.openAlbum(album) },
            { icon: ICON.upload, label: "上传到此相册", run: () => this.triggerUpload(album) },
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
                if (act === "view") { this.setUi({ view: actEl.dataset.view }); this.syncViewSeg(); this.renderContent(); return; }
                if (act === "sort") { this.openSortMenu(actEl); return; }
                if (act === "theme") { this.cycleTheme(); return; }
                if (act === "upload") { this.triggerUpload(); return; }
                if (act === "paste") { this.pasteFromClipboard(); return; }
                if (act === "auto-paste") { this.toggleAutoPaste(); return; }
                if (act === "slideshow") { this.startSlideshow(); return; }
                if (act === "select") { this.setSelectMode(!this.selectMode); return; }
                if (act === "refresh") { this.refresh(); toast("已刷新"); return; }
                if (act === "album-add") { this.addAlbum(); return; }
                if (act === "album-more") { ev.stopPropagation(); this.albumMenu(actEl.dataset.album, actEl); return; }
                if (act === "search-clear") { this.clearSearch(); return; }
                if (act === "clear-tag") { this.activeTag = ""; this.relist(false); return; }
                if (act === "sel-all") { this.list.forEach((f) => this.selection.add(keyOf(f))); this.renderSelbar(); this.renderHead(); this.$$("[data-key]").forEach((n) => n.classList.add("is-sel")); return; }
                if (act === "sel-none") { this.selection.clear(); this.renderSelbar(); this.renderHead(); this.$$("[data-key].is-sel").forEach((n) => n.classList.remove("is-sel")); return; }
                if (act === "sel-fav") { this.batchFav(); return; }
                if (act === "sel-move") { this.batchMove(); return; }
                if (act === "sel-del") { this.batchDelete(); return; }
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
        };
        el.addEventListener("keydown", this._onKeyIn);

        const bm = el.querySelector('[data-role="brandmark"]');
        if (bm) {
            const gifImg = bm.querySelector(".gx-brand__gif");
            const stillImg = bm.querySelector(".gx-brand__still");
            bm.addEventListener("pointerenter", () => {
                if (!gifImg) return;
                gifImg.src = gifImg.dataset.src + "?t=" + Date.now();
                gifImg.classList.add("is-on");
                if (stillImg) stillImg.classList.add("is-off");
            });
            bm.addEventListener("pointerleave", () => {
                if (!gifImg) return;
                gifImg.classList.remove("is-on");
                if (stillImg) stillImg.classList.remove("is-off");
            });
        }

        this._onCtx = (ev) => {
            const card = ev.target && ev.target.closest ? ev.target.closest("[data-key]") : null;
            if (!card || !el.contains(card)) return;
            ev.preventDefault();
            const f = this.findByKey(card.dataset.key);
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
            if (!card) return;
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

const DEFAULT_META = {
    favorites: {},
    tags: {},
    ui: { view: "masonry", size: 240, sort: "new", theme: "auto" }
};

class SwcGallery extends Plugin {
    async onload() {
        this.meta = {
            favorites: {},
            tags: {},
            ui: Object.assign({}, DEFAULT_META.ui)
        };
        try {
            const saved = await this.loadData(META_NAME);
            if (saved && typeof saved === "object") {
                if (saved.favorites && typeof saved.favorites === "object") this.meta.favorites = saved.favorites;
                if (saved.tags && typeof saved.tags === "object") this.meta.tags = saved.tags;
                if (saved.ui && typeof saved.ui === "object") this.meta.ui = Object.assign({}, DEFAULT_META.ui, saved.ui);
            }
        } catch (e) { /* 首次使用无数据 */ }
        this.gallery = null;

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
                this.gallery = new GalleryApp(this, el);
            },
            destroy: () => {
                if (this.gallery) {
                    try { this.gallery.destroy(); } catch (e) { /* ignore */ }
                    this.gallery = null;
                }
            }
        });

        this._themeTimer = setInterval(() => {
            const g = this.gallery;
            if (!g || !g.el) return;
            const want = g.resolveTheme();
            if (g.el.getAttribute("data-gx-theme") !== want) g.applyTheme();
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
        if (this.gallery) {
            try { this.gallery.destroy(); } catch (e) { /* ignore */ }
            this.gallery = null;
        }
    }
}

module.exports = SwcGallery;
