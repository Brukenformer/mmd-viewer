import { create } from "zustand";

export type DiagramTab = {
  path: string;
  svg: string;
};

export type AppState = {
  tabs: DiagramTab[];
  activeTabPath: string | null;
  loading: boolean;
  error: string | null;
  addTab: (tab: DiagramTab) => void;
  activateTab: (path: string) => void;
  closeTab: (path: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
};

export const useAppStore = create<AppState>((set) => ({
  tabs: [],
  activeTabPath: null,
  loading: false,
  error: null,
  addTab: (tab) => set((state) => ({
    tabs: state.tabs.some((item) => item.path === tab.path)
      ? state.tabs.map((item) => item.path === tab.path ? tab : item)
      : [...state.tabs, tab],
    activeTabPath: tab.path,
  })),
  activateTab: (path) => set((state) =>
    state.tabs.some((tab) => tab.path === path) ? { activeTabPath: path } : {},
  ),
  closeTab: (path) => set((state) => {
    const index = state.tabs.findIndex((tab) => tab.path === path);
    if (index === -1) return {};

    const tabs = state.tabs.filter((tab) => tab.path !== path);
    if (state.activeTabPath !== path) return { tabs };

    return {
      tabs,
      activeTabPath: tabs[Math.min(index, tabs.length - 1)]?.path ?? null,
    };
  }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
