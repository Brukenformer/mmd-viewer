import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  securityLevel: "strict",
  theme: "neutral",
  flowchart: { htmlLabels: false, useMaxWidth: false },
});

let renderCount = 0;

export async function render(text: string): Promise<string> {
  const id = `mermaid-${++renderCount}`;
  const { svg } = await mermaid.render(id, text);
  return svg;
}
