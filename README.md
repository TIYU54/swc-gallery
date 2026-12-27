# Lumen Gallery / 光影图库

![Lumen Gallery](./preview.png)

A modern flat gallery plugin for SiYuan: albums, masonry/grid/list/timeline views, lightbox, theme skins, favorites, tags, batch tools, smart albums, trash, EXIF, photo map, image editor and export. Supports light, dark and night themes.

## Open

- Image icon in the top bar
- Command palette: `Open Lumen Gallery` (`⌥ ⇧ G`)

## Features

| Module | Description |
| --- | --- |
| Albums | Create, rename, delete and upload to albums; album context menu; drag photos between albums |
| Views | Masonry / Grid / List / Timeline; live card size slider |
| Browse | All photos, favorites, recent, trash, smart albums; filter by album or tag |
| Search & Filter | Live search by name, album or tag; combine date, format, size, favorite and tag filters |
| Sort | Added newest/oldest, name A→Z/Z→A, shot time newest/oldest |
| Themes | Multiple built-in skins and custom colors, light/dark/night modes |
| Lightbox | Prev/next, wheel zoom, pan, rotate, double-click zoom, original size, slideshow, filmstrip; info panel with tags, description, OCR, EXIF, rename, move, delete |
| Image Editor | Crop, rotate, scale, quality, format and watermark in lightbox; save copy or replace original |
| Batch | Select mode: select all, favorite, tag, rename, move, export, move to trash or delete permanently |
| Smart Albums | Rule-based albums by album, tag, format, date or favorite |
| Trash | Deleted items go to trash; search, restore to original album or delete permanently |
| Cleanup | Duplicate detection, batch tags, template-based batch rename |
| Export | Export HTML album, ZIP package and report ZIP with images |
| Upload | Top-bar upload, drag files into window, paste clipboard image with ⌘/Ctrl+V |
| Auto Paste | Toggle the lightning button to auto-save copied images into the current album |
| Photo Map | Show photo locations from EXIF GPS on a map |
| Shortcuts | `/` search, `Esc` exit select/close lightbox, `←/→` navigate, `Space` slideshow, `Delete` delete |

## Data

- Images: `workspace/data/public/swc-gallery/<album>/<filename>`
- Metadata: `workspace/data/storage/petal/swc-gallery/gallery-meta.json`
- Clipboard bridge: `workspace/data/plugins/swc-gallery/clip-bridge.cjs`
