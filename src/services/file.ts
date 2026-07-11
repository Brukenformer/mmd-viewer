import { open, save } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";
import { writeFile } from "@tauri-apps/plugin-fs";

const MERMAID_FENCE = /```mermaid\s*\r?\n([\s\S]*?)```/i;

export type LoadedFile = {
  path: string;
  mermaid: string;
};

export function extractMermaid(path: string, text: string): string {
  if (!path.toLowerCase().endsWith(".md")) return text;

  const match = text.match(MERMAID_FENCE);
  if (!match?.[1]?.trim()) {
    throw new Error("No Mermaid block found in this Markdown file.");
  }
  return match[1].trim();
}

export async function loadFile(path: string): Promise<LoadedFile> {
  const text = await invoke<string>("read_diagram_file", { path });
  return { path, mermaid: extractMermaid(path, text) };
}

export async function openFiles(): Promise<LoadedFile[]> {
  const selection = await open({
    multiple: true,
    directory: false,
    filters: [{ name: "Mermaid", extensions: ["mmd", "mermaid", "md"] }],
  });
  if (!selection) return [];

  const paths = Array.isArray(selection) ? selection : [selection];
  return Promise.all(paths.map(loadFile));
}

export async function saveExport(data: Uint8Array, extension: "svg" | "png"): Promise<void> {
  const path = await save({
    defaultPath: `diagram.${extension}`,
    filters: [{ name: extension.toUpperCase(), extensions: [extension] }],
  });
  if (path) await writeFile(path, data);
}
