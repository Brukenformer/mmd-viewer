import { useCallback, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { TabBar } from "./components/TabBar";
import { Toolbar } from "./components/Toolbar";
import { Viewer, type ViewerHandle } from "./components/Viewer";
import { loadFile, openFiles, saveExport } from "./services/file";
import { render } from "./services/renderer";
import { useAppStore } from "./store/app";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function svgBytes(svg: string): Uint8Array {
  return new TextEncoder().encode(svg);
}

async function pngBytes(svg: string): Promise<Uint8Array> {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Could not rasterize the diagram."));
      image.src = url;
    });

    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil(image.width * scale));
    canvas.height = Math.max(1, Math.ceil(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available.");
    context.scale(scale, scale);
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, image.width, image.height);
    context.drawImage(image, 0, 0);

    const png = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error("PNG export failed.")), "image/png"),
    );
    return new Uint8Array(await png.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function App() {
  const { tabs, activeTabPath, loading, error, addTab, activateTab, closeTab, setLoading, setError } = useAppStore();
  const viewer = useRef<ViewerHandle>(null);
  const activeTab = tabs.find((tab) => tab.path === activeTabPath) ?? null;

  const openPaths = useCallback(async (paths: string[]) => {
    const uniquePaths = [...new Set(paths)];
    if (uniquePaths.length === 0) return;

    setError(null);
    setLoading(true);
    try {
      for (const path of uniquePaths) {
        const existing = useAppStore.getState().tabs.find((tab) => tab.path === path);
        if (existing) {
          activateTab(path);
          continue;
        }
        const file = await loadFile(path);
        addTab({ path: file.path, svg: await render(file.mermaid) });
      }
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [activateTab, addTab, setError, setLoading]);

  const handleOpen = useCallback(async () => {
    setError(null);
    try {
      const files = await openFiles();
      if (files.length === 0) return;
      setLoading(true);
      for (const file of files) {
        const existing = useAppStore.getState().tabs.find((tab) => tab.path === file.path);
        if (existing) activateTab(file.path);
        else addTab({ path: file.path, svg: await render(file.mermaid) });
      }
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [activateTab, addTab, setError, setLoading]);

  const handleFullscreen = useCallback(async () => {
    try {
      const window = getCurrentWindow();
      await window.setFullscreen(!(await window.isFullscreen()));
    } catch {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    }
  }, []);

  const handleExport = useCallback(async (format: "svg" | "png") => {
    if (!activeTab) return;
    setError(null);
    try {
      await saveExport(format === "svg" ? svgBytes(activeTab.svg) : await pngBytes(activeTab.svg), format);
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }, [activeTab, setError]);

  useEffect(() => {
    if (!("__TAURI_INTERNALS__" in window)) return;

    let disposed = false;
    let unlisten: (() => void) | undefined;
    void (async () => {
      unlisten = await listen<string[]>("opened-files", () => {
        void invoke<string[]>("take_opened_files").then(openPaths);
      });
      if (disposed) {
        unlisten();
        return;
      }
      const initialPaths = await invoke<string[]>("take_opened_files");
      if (!disposed) await openPaths(initialPaths);
    })();

    return () => {
      disposed = true;
      unlisten?.();
    };
  }, [openPaths]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const command = event.metaKey || event.ctrlKey;
      if (command && event.key.toLowerCase() === "o") {
        event.preventDefault();
        void handleOpen();
      } else if (command && event.key.toLowerCase() === "f") {
        event.preventDefault();
        viewer.current?.fit();
      } else if (command && event.key === "0") {
        event.preventDefault();
        viewer.current?.reset();
      } else if (command && (event.key === "+" || event.key === "=")) {
        event.preventDefault();
        viewer.current?.zoomIn();
      } else if (command && event.key === "-") {
        event.preventDefault();
        viewer.current?.zoomOut();
      } else if (command && event.key.toLowerCase() === "w" && activeTabPath) {
        event.preventDefault();
        closeTab(activeTabPath);
      } else if (!command && event.key.toLowerCase() === "f") {
        event.preventDefault();
        void handleFullscreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTabPath, closeTab, handleFullscreen, handleOpen]);

  const fileName = activeTab?.path.split(/[\\/]/).pop() ?? null;

  return (
    <main className={`app-shell ${tabs.length > 0 ? "has-tabs" : ""}`}>
      <Toolbar
        fileName={fileName}
        disabled={!activeTab || loading}
        onOpen={handleOpen}
        onFit={() => viewer.current?.fit()}
        onActualSize={() => viewer.current?.actualSize()}
        onReset={() => viewer.current?.reset()}
        onFullscreen={handleFullscreen}
        onExport={handleExport}
      />
      {tabs.length > 0 && (
        <TabBar tabs={tabs} activePath={activeTabPath} onActivate={activateTab} onClose={closeTab} />
      )}
      <section className="workspace">
        {activeTab ? <Viewer key={activeTab.path} ref={viewer} svg={activeTab.svg} /> : (
          <div className="empty-state">
            <div className="mermaid-mark">M</div>
            <h1>mmd-viewer</h1>
            <p>Open an .mmd, .mermaid, or Markdown file.</p>
            <button className="primary large" onClick={handleOpen}>Open diagram</button>
            <span>⌘O</span>
          </div>
        )}
        {loading && <div className="loading">Rendering…</div>}
        {error && <div className="error" role="alert"><span>{error}</span><button onClick={() => setError(null)}>×</button></div>}
      </section>
    </main>
  );
}
