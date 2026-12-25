# Lumen Gallery (光影图库)

![Lumen Gallery](./preview.png)

A minimalist black & white gallery plugin for SiYuan: albums, masonry / grid / list views, lightbox viewer, favorites, tags, batch tools, slideshow, drag & drop and clipboard upload, with dark & light themes.

## Open

- Top-bar image button on the right
- Command palette: `Open Lumen Gallery` (hotkey `⌥ ⇧ G`)

It opens as a custom tab; multiple tabs or split view are supported.

## Features

- **Albums**: create / rename / delete albums, upload into a chosen album, drag cards onto an album to move them.
- **Views**: masonry (default), grid and list, switchable in one click; a size slider tunes card width live.
- **Filters**: all photos, favorites, recently added, per album, per tag; live search across file name, album and tag.
- **Sort**: newest, oldest, name A→Z, name Z→A.
- **Lightbox**: prev/next, wheel zoom, drag pan, rotate, double-click zoom, original image, slideshow, film strip.
- **Info panel**: metadata, tags, move to album, copy link, copy Markdown, rename, delete.
- **Batch mode**: select all, batch favorite / move / delete.
- **Upload**: toolbar button, drop files onto the window, paste images from clipboard (including screenshots).
- **Auto paste**: toggle the lightning button in the toolbar (persisted): after copying an image file in Finder or an image/screenshot from a browser or chat app, it is saved into the current album automatically within ~1s; click again to turn off.
- **Theme**: light → dark → follow SiYuan.

## Storage

- Files: `workspace/data/public/swc-gallery/<album>/<file>`
- Metadata: `workspace/data/storage/petal/swc-gallery/gallery-meta.json`

Files live under `public`, so they can be referenced in notes via `/public/swc-gallery/...`.
