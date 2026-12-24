/*
 * 主进程侧剪贴板探针（swc-gallery 自动粘贴用）。
 *
 * 渲染进程 / @electron/remote 拿不到 NativeImage，思源里的 Electron clipboard 也没有 readImage，
 * 所以把读取放在主进程里，用 clipboard.read() → ClipboardItem 拿类型和字节，
 * 只回传给渲染进程一个可序列化的「指纹」字符串：
 *   - 访达 ⌘C 复制的图片/视频文件：text/uri-list / text/plain 里是文件名，kind=file，sig=f:路径
 *   - 浏览器「复制图片」/ 截图：item.getType("image/png") 的字节数 + 抽样哈希，kind=image，sig=i:image/png:大小:哈希
 * 真正入库时不在这里读内容：渲染进程发现指纹变化后触发一次 webContents.paste()（原生粘贴事件），
 * 由 Chromium 把原始 File 交给插件统一的 _onPaste 处理。
 * 注意：remote.require 在主进程有模块缓存，改了本文件内容必须换文件名或重启思源才会重新加载。
 */
const crypto = require("crypto");

const IMG_FILE_RE = /\.(png|jpe?g|jfif|pjpeg|pjp|webp|avif|apng|gif|bmp|svg|tiff?|heic)$/i;
const VID_FILE_RE = /\.(mp4|m4v|webm|ogv|ogg|mov|mkv)$/i;

let cache = { kind: "none", sig: "", name: "", at: 0, inflight: false };

function blobHash(blob) {
    return new Promise((resolve) => {
        const size = blob.size || 0;
        // 只取头 / 中 / 尾三段做哈希，避免每次轮询都整张图拷贝一遍
        const parts = [
            blob.slice(0, 4096),
            blob.slice(Math.max(0, Math.floor(size / 2) - 2048), Math.floor(size / 2) + 2048),
            blob.slice(Math.max(0, size - 4096))
        ];
        Promise.all(parts.map((b) => b.arrayBuffer().catch(() => new ArrayBuffer(0)))).then((bufs) => {
            const h = crypto.createHash("md5");
            bufs.forEach((b) => h.update(Buffer.from(b)));
            resolve(size + ":" + h.digest("hex").slice(0, 12));
        }).catch(() => resolve(size + ":err"));
    });
}

async function refresh() {
    if (cache.inflight) return;
    cache.inflight = true;
    const next = { kind: "none", sig: "", name: "" };
    try {
        const { clipboard } = require("electron");
        const items = await clipboard.read();
        const item = Array.isArray(items) && items[0] ? items[0] : null;
        if (item) {
            const types = item.types || [];
            let text = "";
            let uri = "";
            if (types.includes("text/plain")) {
                try { text = await (await item.getType("text/plain")).text(); } catch (e) { text = ""; }
            }
            if (types.includes("text/uri-list")) {
                try { uri = await (await item.getType("text/uri-list")).text(); } catch (e) { uri = ""; }
            }
            const tt = String(text || "").trim();
            let filePath = "";
            if (uri && /^file:\/\//m.test(uri)) {
                try { filePath = decodeURIComponent(uri.split(/\r?\n/)[0].replace(/^file:\/\//, "")); } catch (e) { filePath = ""; }
            }
            if (!filePath && tt && tt.length < 300) {
                const first = tt.split(/\r?\n/)[0].trim();
                if (IMG_FILE_RE.test(first) || VID_FILE_RE.test(first)) filePath = first;
            }
            if (filePath && (IMG_FILE_RE.test(filePath) || VID_FILE_RE.test(filePath))) {
                next.kind = "file";
                next.sig = "f:" + filePath;
                next.name = filePath.split("/").pop();
            } else {
                const t = types.includes("image/png") ? "image/png" : types.find((x) => /^image\//.test(x));
                if (t) {
                    const blob = await item.getType(t);
                    next.kind = "image";
                    next.sig = "i:" + t + ":" + (await blobHash(blob));
                }
            }
        }
    } catch (e) { /* 读取失败当没有图片处理 */ }
    cache = Object.assign(next, { at: Date.now(), inflight: false });
}

/** 同步返回最近一次指纹（JSON 字符串）；过期时在后台刷新，下一次轮询即可拿到新结果。 */
exports.peek = function peek() {
    if (!cache.inflight && Date.now() - cache.at > 400) refresh();
    return JSON.stringify({ kind: cache.kind, sig: cache.sig, name: cache.name });
};
