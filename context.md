# mmd-viewer — Project Context

Keep this file updated when important product, architecture, distribution, or
roadmap decisions change.

## Product direction

mmd-viewer should remain a viewer rather than an editor. Its intended position
is a fast native diagram companion for developers and AI agents, especially for
large Mermaid diagrams.

Publishing to the Mac App Store is not a near-term priority. The current MVP is
useful, but may be considered too minimal for App Review. A Mac App Store build
would also require App Sandbox configuration, appropriate entitlements, and
security-scoped file access. Apple Developer Program membership costs $99 per
year.

References:

- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [App Sandbox](https://developer.apple.com/documentation/security/app-sandbox)
- [Apple Developer Program](https://developer.apple.com/programs/whats-included/)

## Desktop application priorities

Develop the desktop application first, without adding editing:

- tabs;
- drag-and-drop files;
- Open Recent;
- restoration of open tabs;
- automatic refresh when a file changes;
- navigation between multiple `mermaid` blocks in Markdown;
- search for text or nodes in large diagrams;
- copy SVG/PNG to the clipboard;
- transparent background and export scale controls;
- native macOS menu and `.mmd`/`.mermaid` file associations;
- universal Apple Silicon and Intel build;
- automatic updates for direct distribution.

The highest-value combination is **tabs + live reload + support for large
diagrams**. A developer should be able to keep mmd-viewer beside the IDE while
an agent changes Markdown and the diagram refreshes automatically.

## Distribution

Distribute directly before targeting the App Store:

- signed and notarized DMG;
- GitHub Releases;
- Homebrew Cask;
- built-in updates.

Consider the Mac App Store after the application has users and product
feedback. Mac App Store builds must use App Store updates rather than a custom
updater.

## PyCharm and IntelliJ plugin

An IntelliJ Platform plugin is likely more valuable than an early App Store
release. Potential features:

- Mermaid preview beside Markdown;
- dedicated viewer for `.mmd` files;
- synchronization with the current Mermaid block;
- an “Open in mmd-viewer” action;
- preview refresh on save;
- fullscreen or external display support for large diagrams.

The renderer does not need to be rewritten in Kotlin. Options include retaining
the shared TypeScript renderer in JCEF or opening files in the desktop app via a
URL scheme or local IPC.

Reference: [IntelliJ Plugin SDK](https://plugins.jetbrains.com/docs/intellij/plugin-types.html)

## MCP and agent integrations

Build MCP support only after extracting a reusable core or CLI. A useful MCP
server could expose:

```text
render_mermaid(text) -> SVG/PNG
open_diagram(path)
list_mermaid_blocks(path)
validate_mermaid(text)
export_diagram(path, format)
```

Claude, Codex, and other clients should use the same server rather than separate
rendering implementations. An MCP App could later provide interactive zoom and
pan directly inside a compatible chat client.

References:

- [MCP Server Overview](https://modelcontextprotocol.io/specification/2025-06-18/server/index)
- [Claude MCP](https://docs.anthropic.com/en/docs/mcp)
- [MCP Apps](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/)

## Recommended roadmap

1. Tabs.
2. Drag-and-drop and file associations.
3. Live reload.
4. Multiple Mermaid blocks in Markdown.
5. Signed DMG and GitHub Releases.
6. PyCharm/IntelliJ plugin.
7. Shared CLI: `mmd-viewer open/render/validate`.
8. MCP based on the shared CLI/core.
9. App Store after the application is a sufficiently complete product.

## Tabs and file associations: shipped in 0.1.0 development

The first tabs implementation is deliberately small:

- each open file has one tab identified by its full path;
- opening an already open file activates its existing tab;
- opening a new file renders it and makes its tab active;
- closing the active tab activates the nearest remaining tab;
- closing the last tab returns to the empty state;
- export and viewer controls always operate on the active tab;
- `Cmd+W` closes the active tab;
- tab switching does not keep multiple large SVG DOM trees mounted;
- switching tabs may reset the viewport transform in this first increment.

The Open dialog supports selecting multiple files. macOS file associations are
registered for `.mmd`, `.mermaid`, and `.md`. Opening a supported document from
Finder launches or focuses mmd-viewer and opens or activates the corresponding
tab. Both cold-start and already-running application cases are handled.

Session restoration, live reload, drag-and-drop, and multiple Mermaid blocks
remain separate roadmap increments.
