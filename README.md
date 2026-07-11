# mmd-viewer

A small native macOS viewer for large [Mermaid](https://mermaid.js.org/) diagrams.

It is a viewer only: open a diagram, navigate it, and export it. There is no
editor.

## Features

- Open `.mmd`, `.mermaid`, and Markdown files containing a `mermaid` code block.
- Open multiple diagrams in tabs.
- Smooth zoom and pan for large diagrams.
- Fit to screen, actual size, reset, and fullscreen controls.
- Export diagrams as SVG or PNG.
- Open supported files directly from Finder.

## Install

Download the latest `mmd-viewer_…_aarch64.dmg` from the project releases, open
it, and drag **mmd-viewer** into Applications.

To make it the default application for Mermaid files, select an `.mmd` file in
Finder, choose **Get Info**, select **mmd-viewer** under **Open with**, and
click **Change All**.

## Usage

Use **Open** or `Cmd+O` to select one or more files. For Markdown, the first
fenced block marked `mermaid` is rendered:

````markdown
```mermaid
flowchart LR
  A[Source] --> B[Diagram]
```
````

You can also double-click a supported file in Finder or use **Open With →
mmd-viewer**.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Cmd+O` | Open file(s) |
| `Cmd+W` | Close active tab |
| `Cmd+F` | Fit diagram to screen |
| `Cmd+0` | Reset zoom and position |
| `Cmd++` / `Cmd+-` | Zoom in / out |
| `F` | Toggle fullscreen |
| Drag | Pan diagram |

## Development

Requirements:

- Node.js and npm
- Rust and Cargo
- Xcode Command Line Tools on macOS

```bash
npm install
npm run tauri dev
```

Run checks:

```bash
npm test
npm run build
```

Build a distributable macOS image:

```bash
npm run tauri build -- --bundles dmg
```

## Technology

React, TypeScript, Vite, Tauri v2, Mermaid, Zustand, and
react-zoom-pan-pinch.

## License and notices

Third-party notices are available in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
mmd-viewer is independent and is not affiliated with or endorsed by Mermaid
Chart or the Mermaid open-source project.
