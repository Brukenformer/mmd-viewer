import { describe, expect, it } from "vitest";
import { extractMermaid } from "./file";

describe("extractMermaid", () => {
  it("returns a Mermaid file unchanged", () => {
    expect(extractMermaid("diagram.mmd", "flowchart LR\nA --> B")).toBe("flowchart LR\nA --> B");
  });

  it("extracts the first Mermaid block from Markdown", () => {
    const markdown = "# Diagram\n\n```mermaid\nflowchart LR\nA --> B\n```\n";
    expect(extractMermaid("README.md", markdown)).toBe("flowchart LR\nA --> B");
  });

  it("rejects Markdown without a Mermaid block", () => {
    expect(() => extractMermaid("README.md", "# No diagram")).toThrow("No Mermaid block found");
  });
});
