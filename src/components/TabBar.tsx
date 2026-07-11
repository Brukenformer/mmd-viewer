import type { DiagramTab } from "../store/app";

type TabBarProps = {
  tabs: DiagramTab[];
  activePath: string | null;
  onActivate: (path: string) => void;
  onClose: (path: string) => void;
};

function fileName(path: string): string {
  return path.split(/[\\/]/).pop() ?? path;
}

export function TabBar({ tabs, activePath, onActivate, onClose }: TabBarProps) {
  return (
    <nav className="tab-bar" aria-label="Open diagrams">
      {tabs.map((tab) => (
        <div className={`tab ${tab.path === activePath ? "active" : ""}`} key={tab.path}>
          <button
            className="tab-select"
            title={tab.path}
            onClick={() => onActivate(tab.path)}
          >
            {fileName(tab.path)}
          </button>
          <button
            className="tab-close"
            aria-label={`Close ${fileName(tab.path)}`}
            onClick={() => onClose(tab.path)}
          >
            ×
          </button>
        </div>
      ))}
    </nav>
  );
}
