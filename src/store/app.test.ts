import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "./app";

beforeEach(() => {
  useAppStore.setState({
    tabs: [],
    activeTabPath: null,
    loading: false,
    error: null,
  });
});

describe("app tab store", () => {
  it("adds tabs and activates the newest tab", () => {
    const { addTab } = useAppStore.getState();
    addTab({ path: "/one.mmd", svg: "<svg>one</svg>" });
    addTab({ path: "/two.mmd", svg: "<svg>two</svg>" });

    expect(useAppStore.getState().tabs.map((tab) => tab.path)).toEqual(["/one.mmd", "/two.mmd"]);
    expect(useAppStore.getState().activeTabPath).toBe("/two.mmd");
  });

  it("updates an existing path instead of duplicating it", () => {
    const { addTab } = useAppStore.getState();
    addTab({ path: "/one.mmd", svg: "old" });
    addTab({ path: "/one.mmd", svg: "new" });

    expect(useAppStore.getState().tabs).toEqual([{ path: "/one.mmd", svg: "new" }]);
  });

  it("activates the nearest tab when the active tab closes", () => {
    const store = useAppStore.getState();
    store.addTab({ path: "/one.mmd", svg: "one" });
    store.addTab({ path: "/two.mmd", svg: "two" });
    store.addTab({ path: "/three.mmd", svg: "three" });
    store.activateTab("/two.mmd");
    store.closeTab("/two.mmd");

    expect(useAppStore.getState().activeTabPath).toBe("/three.mmd");
  });

  it("returns to the empty state after the last tab closes", () => {
    const store = useAppStore.getState();
    store.addTab({ path: "/one.mmd", svg: "one" });
    store.closeTab("/one.mmd");

    expect(useAppStore.getState().tabs).toEqual([]);
    expect(useAppStore.getState().activeTabPath).toBeNull();
  });
});
