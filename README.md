<div align="center">

<img src="docs/banner-en.png" alt="Better Context Engine Plugins: BCE Prompt Enhance across DeepSeek Harness, EnsoCode, Paseo, PI-Desktop, and Kettu" width="100%" />

# BCE Plugins

**Context-aware prompt enhancement plugins for AI coding clients, powered by your [Better Context Engine (BCE)](https://github.com/linqiu919/better-context-engine) MCP.**

[![npm](https://img.shields.io/npm/v/dsh-bce?label=dsh-bce&color=4D6BFE)](https://www.npmjs.com/package/dsh-bce) [![License](https://img.shields.io/badge/license-MIT-3DA639)](#license) [![Platforms](https://img.shields.io/badge/platforms-DSH%20%7C%20EnsoCode%20%7C%20Paseo%20%7C%20PI--Desktop%20%7C%20Kettu-1F2937)](#supported-platforms) [![BCE](https://img.shields.io/badge/engine-Better%20Context%20Engine-4D6BFE)](https://github.com/linqiu919/better-context-engine)

English · [简体中文](README.zh.md)

<sub>Friends · <a href="https://github.com/J3n5en/EnsoCode"><img src="docs/ensocode.png" alt="" width="18" height="18" valign="middle" /> EnsoCode</a></sub>

[Platforms](#supported-platforms) · [Demo](#demo) · [How it works](#how-it-works) · [Magpie MCP Hub](#magpie-mcp-hub) · [DeepSeek Harness](#deepseek-harness) · [EnsoCode](#ensocode) · [Paseo](#paseo) · [PI-Desktop](#pi-desktop) · [Kettu](#kettu) · [Repository layout](#repository-layout) · [FAQ](#faq)

</div>

---

BCE keeps the rules, memories and code context of a team in one place for every coding tool. These plugins bring it to the input box of the client.

This repository (originally `dsh-bce`) collects native composer prompt-enhancement plugins for five AI coding clients. Every plugin adds an enhance action to the composer, incrementally indexes the active workspace through your existing [bce-tool](https://github.com/linqiu919/bce-tool-rs) MCP (`search_context`), and rewrites the draft with codebase context (`enhance_prompt`) — without auto-sending.

> [!NOTE]
> Plugins reuse your existing MCP configuration and do not upload or persist BCE tokens outside your local setup. All secrets are redacted in logs and UI feedback.

## Supported platforms

| Platform | Directory | ID / Package | Plugin | Min Host | Install |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)** | [`dsh/`](dsh/) | `dsh-bce` (npm) | `0.1.5` | `>=0.1.1-rc.2` | `dsh plugin --profile web add dsh-bce` |
| **[EnsoCode](https://github.com/J3n5en/EnsoCode)** | [`enso/`](enso/) | `dsh.bce` | `0.1.7` | `>=0.2.13` | EnsoCode Plugin Market / GitHub [`enso/`](enso/) |
| **[Paseo](https://paseo.sh)** | [`paseo/`](paseo/) | `dsh-bce` | `0.1.1` | `>=0.17.4` | [Paseo Registry](https://paseo.sh/plugins) (`paseo plugin add linqiu919/dsh-bce`) |
| **[PI-Desktop](https://github.com/vastsa/PI-Desktop)** | [`pi-desktop/`](pi-desktop/) | `dsh.bce` | `0.1.0` | `>=0.25.0-beta.2` | [PI-Desktop Market](https://plugins.aiuo.net/plugins/dsh.bce) / local [`pi-desktop/`](pi-desktop/) |
| **[Kettu](https://github.com/KettuAI/Kettu)** | [`kettu/`](kettu/) | `dsh-bce` | `0.1.0` | `>=0.1.109` | [Kettu Marketplace](https://kettu.sh/marketplace/@linqiu/dsh-bce) / GitHub [`kettu/`](kettu/) |

All five call the same `bce-tool` MCP (`search_context` + `enhance_prompt`). Each directory is self-contained so GitHub-based clients can install directly from their subdirectory without a root build step.

## Demo

<table>
  <tr>
    <td width="33.3%" align="center" valign="middle">
      <img src="docs/demo.gif" alt="DeepSeek Harness: click the enhance icon, wait for indexing, and the draft is replaced by the enhanced prompt" width="100%" />
    </td>
    <td width="33.3%" align="center" valign="middle">
      <img src="docs/demo-enso.gif" alt="EnsoCode: the same enhance icon in the composer rewrites the draft with code context" width="100%" />
    </td>
    <td width="33.3%" align="center" valign="middle">
      <img src="docs/demo-kettu.gif" alt="Kettu: click the BCE icon in the composer, watch staged progress, and replace the draft with codebase context" width="100%" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub><b>DeepSeek Harness</b> · 2× · <a href="docs/demo.mp4">MP4</a></sub></td>
    <td align="center"><sub><b>EnsoCode</b> · 2× · <a href="docs/demo-enso.mp4">MP4</a></sub></td>
    <td align="center"><sub><b>Kettu</b> · 2× · <a href="docs/demo-kettu.mp4">MP4</a></sub></td>
  </tr>
</table>

## How it works

```mermaid
sequenceDiagram
  participant UI as Composer (BCE icon)
  participant Plugin as BCE Plugin
  participant MCP as bce-tool MCP
  participant BCE as Better Context Engine
  UI->>Plugin: enhance(draft, workspace)
  Plugin->>MCP: search_context
  MCP->>BCE: incremental index + retrieval
  Plugin->>MCP: enhance_prompt
  MCP->>BCE: rewrite prompt
  Plugin-->>UI: enhanced prompt
  UI->>UI: replace draft (undo / restore available)
```

1. Reads the non-empty composer draft and resolves the active workspace path.
2. Connects to your configured `bce-tool` MCP (via host tool execution, managed stdio child process, or Streamable HTTP gateway).
3. Runs `search_context` for incremental workspace indexing and retrieval.
4. Runs `enhance_prompt` to rewrite the draft (90 s timeout).
5. Replaces the draft in place and preserves a way to undo or restore the original text.

> [!IMPORTANT]
> `bce-tool` must be started with `--no-webbrowser-enhance-prompt`. Without it, `enhance_prompt` waits on a local review page and the request times out. Plugins that spawn stdio `bce-tool` directly (Paseo, PI-Desktop, Kettu) append this flag automatically; when using host-managed MCP or an HTTP gateway (DSH, EnsoCode, Magpie HTTP), configure it in your MCP args.

## Magpie MCP Hub

If you manage MCP servers centrally through **Magpie MCP Hub** (including its on-demand loading mode):

- **DeepSeek Harness**: Works with both full tool exposure and on-demand mode (`find_tools` + `call_tool`). In Magpie, enable `bce` for `dsh` and include `--no-webbrowser-enhance-prompt` in its args.
- **EnsoCode**: Works with standalone MCP entries and MCP Hub full-exposure prefixed tools (`bce__search_context` / `bce__enhance_prompt`). When using Magpie MCP Hub, name the downstream server **`bce`** (other prefixes are ignored to match Enso's strict tool allowlist) and include `--no-webbrowser-enhance-prompt`. On-demand proxy mode (`find_tools` / `call_tool`) is not enabled in EnsoCode 0.1.7 because Enso's tool gate only checks tool names and cannot scope proxy targets.
- **Paseo**: Magpie MCP Hub replaces the `bce` stdio entries in `~/.claude.json` and `~/.codex/config.toml` with the HTTP gateway entry. Paseo automatically falls back to reading the stdio `bce` entry from `~/.config/magpie/library.json` (or `$XDG_CONFIG_HOME/magpie/library.json`) and appends `--no-webbrowser-enhance-prompt` itself.
- **PI-Desktop**: Works with standalone MCP entries in PI-Desktop (`.agents/servers/*.json`), Magpie MCP Hub HTTP gateways (both full-exposure prefixed and `find_tools` + `call_tool` on-demand modes), and stdio fallback from `~/.config/magpie/library.json` (plus Claude Code and Codex). If connecting through an HTTP gateway, make sure the gateway's `bce` args include `--no-webbrowser-enhance-prompt`.
- **Kettu**: Default `Auto-detect` mode reads both Kettu's MCP library (`list_mcp_servers` / `read_mcp_server`) and Magpie (`~/.config/magpie/library.json`), launching stdio `bce` entries out of the box and appending `--no-webbrowser-enhance-prompt` automatically. Streamable HTTP gateways (including Magpie MCP Hub full-exposure and `find_tools` + `call_tool` on-demand modes) are supported via `Manual HTTP` mode (`network.custom` requires pasting the URL into plugin settings).

## DeepSeek Harness

The DeepSeek Harness plugin lives in [`dsh/`](dsh/) (published on npm as `dsh-bce`, shared by web and Desktop).

### Features

- **One-click enhancement** – sits on `conversation.input.left` (order `-40`), right next to the attach button.
- **Workspace-aware** – runs an incremental `search_context` before `enhance_prompt`.
- **Clear feedback** – disabled on an empty draft; while running it shows **Enhancing prompt…**, an animated edge ring, and locks further clicks.
- **Reversible** – **Restore original** brings back the pre-enhancement draft.
- **Zero extra config** – reuses the profile's `bce-tool` MCP; credentials never reach the UI.

### Requirements

| Component | Constraint |
| :--- | :--- |
| Node.js | `^22.19` or `>=24` |
| DeepSeek Harness | `>=0.1.1-rc.2`, web CLI or official Desktop |
| BCE | Reachable HTTP API and a valid token |
| bce-tool MCP | Same profile as the plugin, with `--no-webbrowser-enhance-prompt` |
| Workspace | Git repository, unless the MCP is started with `--allow-non-git` |

Web and Desktop profiles do not share MCP servers or plugin installs. Configure each one separately.

### 1. Register the bce-tool MCP

Add the following to the target profile's `cordis.patch.yml`:

```yaml
- insert:
  - id: mcp-bce
    name: '@deepseek-ai/dsh-mcp-client'
    config:
      serverName: bce
      transport: stdio
      command: npx
      args:
        - -y
        - bce-tool
        - --base-url
        - 'https://your-bce-host'
        - --token
        - '***'
        - --allow-non-git
        - --no-webbrowser-enhance-prompt
      env:
        PATH: /usr/local/bin:/usr/bin
      toolCallTimeoutMs: 120000
      failOnStartupError: false
```

| Field | Notes |
| :--- | :--- |
| `serverName` | Any name. Discovery matches tool-name suffixes; names containing `bce` are preferred. |
| `command` | On Desktop / Electron, use an absolute `npx` path — the GUI `PATH` usually omits nvm. |
| `toolCallTimeoutMs` | Indexing budget, independent of the plugin's 90 s enhance abort. |

### 2. Install and restart

Install the prebuilt package from npm (no local build required):

```sh
# web
dsh plugin --profile web add dsh-bce

# official Desktop: launch once, quit completely, then run
dsh plugin --profile desktop add dsh-bce
```

To update later, run the same command with `dsh-bce@latest`. Quit DeepSeek Harness completely and start it again — host and client plugins load at process start.

### Build from source (optional)

```sh
git clone https://github.com/linqiu919/bce-plugins.git
cd bce-plugins
pnpm install && pnpm build
dsh plugin --profile web add "$(pwd)/dsh"
```

## EnsoCode

The [EnsoCode](https://github.com/J3n5en/EnsoCode) plugin lives in [`enso/`](enso/) (id `dsh.bce`, requires EnsoCode **0.2.13** or later). It keeps the sparkle "B" icon, conic-gradient ring, status colors, restore, and zh/en copy inside a 25px rounded-square button on `composer.right`, and ships as plain ESM (including `icon.png`) with zero build step.

### 1. Register the bce-tool MCP

In **Settings → MCP**, add `bce-tool` and enable it (on Desktop, use an absolute `npx` path):

| Field | Value |
| :--- | :--- |
| Command | `npx` |
| Args | `-y bce-tool --base-url https://your-bce-host --token *** --no-webbrowser-enhance-prompt` |

Add `--allow-non-git` when the folder is not a Git repository. If more than one server exposes `enhance_prompt`, open the plugin settings and set **MCP server** (or leave empty to prefer a server whose name contains `bce`).

### 2. Install and enable

Settings → Plugins → Enso plugins → paste:

```text
https://github.com/linqiu919/bce-plugins/tree/main/enso
```

Or from a shell:

```sh
enso-server plugin install https://github.com/linqiu919/bce-plugins/tree/main/enso
enso-server plugin enable dsh.bce
```

### Key differences from DeepSeek Harness

- **Slot**: `composer.right`, placed after the toolbar and its "…" menu.
- **Timeout**: Indexing and rewriting share one 90 s host budget (`timeoutMs: 90000`).
- **References / >32 KB drafts**: When a draft contains file or session references, `replaceDraft` refuses to overwrite chips, so the plugin leaves the draft intact and offers **Copy enhanced text**.
- **Undo**: Cmd/Ctrl+Z does not undo a replaced draft; use **Restore original**.

## Paseo

The [Paseo](https://paseo.sh) plugin lives in [`paseo/`](paseo/) (id `dsh-bce`, requires Paseo **0.17.4** or later on daemon and app). It adds the sparkle "B" icon to the composer toolbar (`addComposerItem`) with the busy ring, status text, restore, and zh/en copy.

Because Paseo plugins cannot call MCP servers owned by Claude Code or Codex, the plugin starts a single shared `bce-tool` child process on the daemon (warmed up when you start typing, stopped after 10 idle minutes) by reusing your existing stdio `bce` entry from Claude Code (`~/.claude.json`), Codex (`~/.codex/config.toml`), or Magpie (`~/.config/magpie/library.json`), appending `--no-webbrowser-enhance-prompt` automatically.

### Install

Enable **Settings → Plugins → Enable plugins**, then install from the [Paseo plugin registry](https://paseo.sh/plugins) (search "BCE Prompt Enhance" in the app, or run):

```bash
paseo plugin add linqiu919/dsh-bce
```

To track `main` directly or install from a local clone:

```bash
paseo plugin add github:linqiu919/bce-plugins:paseo
# or local clone
paseo plugin install /absolute/path/to/bce-plugins/paseo
paseo plugin reload dsh-bce
```

Open an agent that already has a message, type a draft, and click the enhance icon. Use **Settings → Plugins → BCE Prompt Enhance (cog) → Check** to inspect the resolved command.

## PI-Desktop

The zero-dependency [PI-Desktop](https://github.com/vastsa/PI-Desktop) plugin lives in [`pi-desktop/`](pi-desktop/) (id `dsh.bce`, requires PI-Desktop **0.25.0-beta.2** or later). It integrates through PI-Desktop's native `composerTransforms` contract (`composer.transform` permission only), letting PI-Desktop handle one-click async replacement, inline `@` file reference preservation, stale-draft guarding, and one-step undo natively.

### MCP discovery order

1. **Plugin settings custom command** (`command`) — stdio `bce-tool`
2. **PI-Desktop user MCP servers** (`<project>/.agents/servers/*.json`, then `~/.agents/servers/*.json`) — direct `bce` entries first, then MCP Hub HTTP gateways such as Magpie
3. **Claude Code / Codex / Magpie** (`~/.claude.json`, `~/.codex/config.toml`, `~/.config/magpie/library.json`) — direct `bce` entries first, then HTTP gateways as fallback

### Install

Install `dsh.bce` from the [PI-Desktop Plugin Market](https://plugins.aiuo.net/plugins/dsh.bce), or go to **Extensions → Plugins → Import** and select the local `pi-desktop/` directory (or a `.piplug` bundle) and grant `composer.transform`. Run **BCE: Check detected MCP server** from the command palette to verify the resolved MCP source.

## Kettu

The QuickJS-sandboxed [Kettu](https://github.com/KettuAI/Kettu) plugin lives in [`kettu/`](kettu/) (id `dsh-bce`, requires Kettu **0.1.109** or later). It integrates natively through Kettu's `slots` and `views` APIs:

- **Composer enhance button (`composer.action`)**: Adds the sparkle "B" icon in Kettu's composer (desktop and web), runs `search_context` → `enhance_prompt`, and replaces the draft in place with native undo (`Cmd+Z` / `Ctrl+Z`) and stale-draft protection.
- **Restore & live progress**: Adds **Restore original draft** in the composer `+` menu (`menu.item`) and staged live progress (connecting → indexing → rewriting → done) via `statusbar.item` in existing sessions or in-place `ui.toast` in New sessions.
- **Auto-detect (Stdio first) + manual fallback**: Automatically scans Kettu's MCP library (`list_mcp_servers` / `read_mcp_server`) and Magpie (`~/.config/magpie/library.json`). Local stdio `bce` / Magpie entries work out of the box; if Kettu masks a stdio secret or blocks an unentered local HTTP URL (`network.custom`), the settings page and side panel show the detected command/URL for one-click copy into **Manual Stdio** or **Manual HTTP**.
- **Status card & side panel**: Shows live auto-detect status on the plugin settings page (`status` view) and provides connection testing, quick page enhancement, and recent enhancement history (up to 20 entries) in the session side panel (`bce` view).

### Install

- **Kettu Marketplace**: Install directly from [Kettu Marketplace](https://kettu.sh/marketplace/@linqiu/dsh-bce) (search **BCE** in Kettu), or add from GitHub via **Marketplace → Installed → Plugins → Add plugin** using `https://github.com/linqiu919/bce-plugins/tree/main/kettu`.
- **Local folder**: Open **Marketplace → Installed → Plugins → Add plugin** and select the local `kettu/` directory.

## Repository layout

```text
.
├── dsh/          # DeepSeek Harness plugin (npm package: dsh-bce)
├── enso/         # EnsoCode plugin (plain ESM, id: dsh.bce)
├── paseo/        # Paseo plugin (Daemon + React Native, id: dsh-bce)
├── pi-desktop/   # PI-Desktop plugin (zero-dep ESM, id: dsh.bce)
├── kettu/        # Kettu plugin (QuickJS single-file, id: dsh-bce)
├── docs/         # Banner and demo GIF/MP4 assets
└── test/         # Cross-platform manifest & EnsoCode unit tests
```

Run workspace commands from the repository root:

```sh
pnpm install
pnpm build       # build dsh/
pnpm typecheck   # typecheck dsh/
pnpm test        # run EnsoCode & manifest checks
```

## FAQ

| Symptom | Cause | Resolution |
| :--- | :--- | :--- |
| BCE MCP was not found | `enhance_prompt` is not configured or not exposed via MCP Hub | Add the `bce-tool` MCP entry with `--no-webbrowser-enhance-prompt` and restart. If using Magpie MCP Hub, verify `bce` is enabled. |
| Open a workspace first | The session has no bound workspace root | Select a workspace and retry. |
| Enhancement is slow | Latency is tied directly to the enhancement model configured in the BCE engine (`enhance_prompt` duration depends on model speed, output length, and upstream load) | Switch to a faster enhancement model in the BCE engine, or check model service load. |
| Enhancement timed out (90 s) | Local review page blocking, or a slow BCE enhancement model | Ensure `--no-webbrowser-enhance-prompt` is set; if it still times out, switch to a faster enhancement model in the BCE engine. |
| Not a Git repository | `bce-tool` default | Add `--allow-non-git`. |
| Project too large to index | `bce-tool` size limit | Narrow the tree with `.gitignore` / `.bceignore`. |
| No response after an update (DSH) | Stale host/client process | Quit completely and reopen. |
| Cmd/Ctrl+Z does not revert (DSH / EnsoCode) | Programmatic draft write is outside the undo stack | Use **Restore original**. |
| Markdown is not rendered in the composer | Composer drafts are plain text with file-reference chips | Keep enhancer output as plain text. |

## License

MIT
