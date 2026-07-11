type ToolbarProps = {
  fileName: string | null;
  disabled: boolean;
  onOpen: () => void;
  onFit: () => void;
  onActualSize: () => void;
  onReset: () => void;
  onFullscreen: () => void;
  onExport: (format: "svg" | "png") => void;
};

export function Toolbar({
  fileName,
  disabled,
  onOpen,
  onFit,
  onActualSize,
  onReset,
  onFullscreen,
  onExport,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <button className="primary" onClick={onOpen}>Open</button>
      <span className="divider" />
      <button disabled={disabled} onClick={onFit}>Fit</button>
      <button disabled={disabled} onClick={onActualSize}>100%</button>
      <button disabled={disabled} onClick={onReset}>Reset</button>
      <span className="divider" />
      <button onClick={onFullscreen}>Fullscreen</button>
      <details className="export-menu">
        <summary className={disabled ? "disabled" : ""}>Export</summary>
        {!disabled && (
          <div className="export-options">
            <button onClick={() => onExport("svg")}>Export SVG</button>
            <button onClick={() => onExport("png")}>Export PNG</button>
          </div>
        )}
      </details>
      <span className="file-name" title={fileName ?? undefined}>{fileName ?? "No file open"}</span>
    </header>
  );
}
