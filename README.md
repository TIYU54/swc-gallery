# 光影图库 / Lumen Gallery

思源笔记的极简黑白风图库插件：相册 + 瀑布流 / 网格 / 列表 + 灯箱 + 标签 + 收藏 + 批量整理，支持深色 / 浅色主题与窄面板自适应。

[简体中文完整说明](./README_zh_CN.md) · [English features below](#english)

## 功能简介

- **相册管理**：新建、重命名、删除相册，上传到指定相册，相册间拖拽移动照片
- **多种视图**：瀑布流、网格、列表自由切换，卡片大小滑块实时调整
- **灯箱查看**：左右切换、滚轮缩放、拖拽平移、旋转、双击放大、原图查看、幻灯片播放、底部胶片条
- **整理筛选**：全部照片、收藏、最近添加、按相册、按标签筛选，按文件名 / 相册 / 标签实时搜索
- **标签收藏**：给单张图片加标签，卡片角标与灯箱一键收藏
- **批量操作**：选择模式支持全选、批量收藏、批量移动、批量删除
- **上传与自动粘贴**：按钮上传、拖拽文件进窗口、⌘/Ctrl+V 粘贴；开启闪电按钮后复制图片约 1 秒内自动入相册
- **右键菜单**：卡片与灯箱支持打开查看、收藏、复制图片链接、复制 Markdown、打开所在文件夹、重命名、移动、删除
- **主题**：浅色 / 深色 / 跟随思源，深色为蓝灰炭色（`#2f3437`），浅色为极简黑白

## 安装

### 从思源集市安装

在思源「集市 → 插件」中搜索「光影图库」或「Lumen Gallery」安装并启用。

### 手动安装

下载 [最新 Release](https://github.com/TIYU54/swc-gallery/releases) 的 `package.zip`，解压到 `工作空间/data/plugins/swc-gallery/`，重启思源后在「设置 → 插件」启用。

## 打开方式

- 顶栏右侧相机图标按钮
- 命令面板：`打开光影图库`（快捷键 `⌥ ⇧ G`）

## 数据存放

- 图片：`工作空间/data/public/swc-gallery/<相册名>/<文件名>`
- 元数据：`工作空间/data/storage/petal/swc-gallery/gallery-meta.json`

图片放在 `public` 目录下，可直接用 `/public/swc-gallery/...` 链接在笔记里引用。

## 许可证

[MIT](./LICENSE)

---

## English

A minimalist black & white gallery plugin for SiYuan: albums, masonry / grid / list views, lightbox viewer, favorites, tags, batch tools, slideshow, auto-paste, context menu, drag & drop upload, dark & light themes. See [README.md (English)](./README.md) and [README_zh_CN.md](./README_zh_CN.md) for details.
