Enhance composer drafts with Better Context Engine (BCE) semantic codebase indexing in one click.

What you get
- Auto-detects enabled BCE or Magpie MCP servers from Kettu’s MCP library and Magpie (~/.config/magpie/library.json), preferring Stdio so local BCE or Magpie stdio configs work out of the box with zero configuration.
- Composer enhance button: clicks run incremental workspace indexing (search_context) followed by context-aware prompt rewriting (enhance_prompt), then replace the draft in place. Undo (Cmd+Z / Ctrl+Z) or the composer + menu item restores your original draft, and nothing is ever sent automatically.
- Live per-session progress indicator below the composer while connecting, indexing, and rewriting.
- Works with direct BCE MCP servers, prefixed servers (such as bce__enhance_prompt), and on-demand MCP Hubs (such as Magpie via find_tools and call_tool).
- Plugin settings status card and side panel with live auto-detect status, connection testing, guided copy-paste hints when Kettu’s sandbox masks a secret or requires a user-entered HTTP URL, quick page enhancement, and recent enhancement history (up to 20 entries).

Setup
Default mode is Auto-detect (Kettu MCP and Magpie, Stdio first). If your BCE server in Kettu uses hidden credentials or a local HTTP URL, open the plugin page or side panel to copy the detected command or URL into Manual Stdio or Manual HTTP in settings.

Permissions and privacy
- sessions.summary, workspace.read, projects.paths: read the active session or selected project path so BCE knows which repository to index. Conversation history is never read.
- extensions.register: read-only calls to list_mcp_servers and read_mcp_server to discover BCE in Kettu’s MCP library. Never adds, removes, or modifies any MCP server or extension.
- files.read, files.anywhere: read-only access to ~/.config/magpie/library.json (or ~/AppData/Roaming/magpie/library.json on Windows) strictly to auto-discover an existing Magpie BCE entry. Never writes files and never accesses Kettu or other agents’ credential files.
- process.run: launches only the auto-detected or user-configured BCE / Magpie stdio MCP command.
- network.custom: connects only to a Streamable HTTP BCE / Magpie URL explicitly entered by the user in settings.
- All secrets, tokens, and authorization headers are masked in logs, errors, and UI views.

Open-source repositories
- Plugin source: https://github.com/linqiu919/bce-plugins/tree/main/kettu
- Better Context Engine: https://github.com/linqiu919/better-context-engine
- BCE MCP server (bce-tool): https://github.com/linqiu919/bce-tool-rs
