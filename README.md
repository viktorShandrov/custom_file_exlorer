# Minimalist Frameless Electron Folder Viewer

A lightweight, frameless, transparent, and always-on-top desktop folder viewer utility built with **Electron**, **React (Vite)**, and **Tailwind CSS**.

---

## 🌟 Features

- **Frameless & Transparent**: Sleek glassmorphic card design (`backdrop-blur`) that floats smoothly on top of windows.
- **Context-Menu Window Behavior**: Always-on-top mode with custom titlebar drag handle (`-webkit-app-region: drag`), window pin toggle, minimize, and close actions.
- **Direct Local File Reading**: Powered by Node.js `fs` module safely exposed via Electron `contextBridge`.
- **System File Launching**: Click any file to instantly launch it with your system's default native application via `shell.openPath`.
- **Breadcrumb Hierarchy**: Easily navigate up parent directories or jump to any folder segment with one click.
- **Instant Search/Filter**: Real-time filtering of folder contents.
- **File Type Icons**: Smart file type recognition powered by `lucide-react`.

---

## 📁 Project Architecture

```
frameless-folder-viewer/
├── electron/
│   ├── main.js          # Electron Main Process (frameless window, IPC handlers for fs & shell)
│   └── preload.js       # Secure Preload Bridge (contextBridge exposing window.electronAPI)
├── src/
│   ├── components/
│   │   ├── Header.jsx       # Drag handle, pin toggle, folder picker, window controls
│   │   ├── Breadcrumbs.jsx  # Clickable path hierarchy & back navigation
│   │   ├── SearchBar.jsx    # Real-time search filter input
│   │   └── FileList.jsx     # Scrollable list with file icons, sizes & double-click open
│   ├── App.jsx          # React app state management (fs loading, selection, toasts)
│   ├── index.css        # Tailwind directives + custom scrollbars & drag utility classes
│   └── main.jsx         # React DOM entry point
├── index.html           # HTML template
├── vite.config.js       # Vite build setup (relative paths base: './')
├── tailwind.config.js   # Tailwind custom theme setup
├── postcss.config.js    # PostCSS plugins
└── package.json         # Scripts & packaging configuration
```

---

## 🚀 How to Run & Build

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v18 or higher) installed.

### 2. Install Dependencies
```bash
npm install
```

### 3. Development Mode
Run Vite dev server and Electron simultaneously with live hot reload:
```bash
npm run dev
```

### 4. Build Production Bundle
Transpile React & Tailwind assets with Vite into `dist/`:
```bash
npm run build
```

### 5. Package as Standalone `.exe` Executable
Build Vite assets and compile into a standalone Windows installer / portable `.exe` using `electron-builder`:
```bash
npm run dist
```
> The compiled executable (`FolderViewer Setup.exe` or portable `.exe`) will be generated inside the `dist-app/` folder.

---

## 🛡️ Security Best Practices

This application follows Electron security guidelines:
- `nodeIntegration: false` (Renderer cannot directly execute arbitrary Node.js scripts)
- `contextIsolation: true` (Preload script creates a clean security boundary)
- Scoped IPC Handlers: Only specific operations (`fs:readDirectory`, `dialog:selectDirectory`, `shell:openPath`) are exposed.
