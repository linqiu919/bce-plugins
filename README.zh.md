<div align="center">

<img src="docs/banner-zh.png" alt="Better Context Engine Plugins：BCE 一键提示增强，支持 DeepSeek Harness、EnsoCode、Paseo、PI-Desktop 与 Kettu" width="100%" />

# BCE Plugins

**面向多生态 AI 编程客户端的代码上下文提示词增强插件合集，复用你已配置的 [Better Context Engine（BCE）](https://github.com/linqiu919/better-context-engine) MCP。**

[![npm](https://img.shields.io/npm/v/dsh-bce?label=dsh-bce&color=4D6BFE)](https://www.npmjs.com/package/dsh-bce) [![License](https://img.shields.io/badge/license-MIT-3DA639)](#许可) [![Platforms](https://img.shields.io/badge/platforms-DSH%20%7C%20EnsoCode%20%7C%20Paseo%20%7C%20PI--Desktop%20%7C%20Kettu-1F2937)](#支持的平台) [![BCE](https://img.shields.io/badge/engine-Better%20Context%20Engine-4D6BFE)](https://github.com/linqiu919/better-context-engine)

[English](README.md) · 简体中文

<sub>友链 · <a href="https://github.com/J3n5en/EnsoCode"><img src="docs/ensocode.png" alt="" width="18" height="18" valign="middle" /> EnsoCode</a></sub>

[平台](#支持的平台) · [演示](#演示) · [工作原理](#工作原理) · [Magpie MCP Hub](#magpie-mcp-hub) · [DeepSeek Harness](#deepseek-harness) · [EnsoCode](#ensocode) · [Paseo](#paseo) · [PI-Desktop](#pi-desktop) · [Kettu](#kettu) · [仓库结构](#仓库结构) · [常见问题](#常见问题)

</div>

---

BCE 统一管理团队的规则、记忆与代码上下文，供所有编码工具共用；这些插件让你在客户端的输入框中直接使用它。

本仓库（原 `dsh-bce`）收录了面向 5 个 AI 编程客户端的原生提示词增强插件。每个插件都在输入框提供一键增强入口，通过你本机已配置的 [bce-tool](https://github.com/linqiu919/bce-tool-rs) MCP 先对当前工作区做增量索引（`search_context`），再结合代码上下文改写草稿（`enhance_prompt`），原地替换且绝不自动发送。

> [!NOTE]
> 各插件均复用你已有的 MCP 配置，不额外上报或泄露 BCE Token；所有密钥与鉴权请求头在日志和界面提示中均会脱敏隐藏。

## 支持的平台

| 平台 | 目录 | 插件 ID / 包名 | 插件版本 | 最低宿主版本 | 安装方式 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)** | [`dsh/`](dsh/) | `dsh-bce`（npm） | `0.1.5` | `>=0.1.1-rc.2` | `dsh plugin --profile web add dsh-bce` |
| **[EnsoCode](https://github.com/J3n5en/EnsoCode)** | [`enso/`](enso/) | `dsh.bce` | `0.1.7` | `>=0.2.13` | EnsoCode 插件市场 / GitHub [`enso/`](enso/) |
| **[Paseo](https://paseo.sh)** | [`paseo/`](paseo/) | `dsh-bce` | `0.1.1` | `>=0.17.4` | [Paseo 插件市场](https://paseo.sh/plugins)（`paseo plugin add linqiu919/dsh-bce`） |
| **[PI-Desktop](https://github.com/vastsa/PI-Desktop)** | [`pi-desktop/`](pi-desktop/) | `dsh.bce` | `0.1.0` | `>=0.25.0-beta.2` | [PI-Desktop 官方市场](https://plugins.aiuo.net/plugins/dsh.bce) / 本地 [`pi-desktop/`](pi-desktop/) |
| **[Kettu](https://github.com/KettuAI/Kettu)** | [`kettu/`](kettu/) | `dsh-bce` | `0.1.0` | `>=0.1.109` | [Kettu 市场](https://kettu.sh/marketplace/@linqiu/dsh-bce) / GitHub [`kettu/`](kettu/) |

五个平台调用同一个 `bce-tool` MCP（`search_context` + `enhance_prompt`）。每个平台目录均保持独立自包含，便于支持 GitHub 目录安装的客户端直接零构建安装。

## 演示

<table>
  <tr>
    <td width="33.3%" align="center" valign="middle">
      <img src="docs/demo.gif" alt="DeepSeek Harness：点击增强图标，等待索引完成后，草稿被替换为增强后的提示词" width="100%" />
    </td>
    <td width="33.3%" align="center" valign="middle">
      <img src="docs/demo-enso.gif" alt="EnsoCode：输入框里同款增强图标，结合代码上下文改写草稿" width="100%" />
    </td>
    <td width="33.3%" align="center" valign="middle">
      <img src="docs/demo-kettu.gif" alt="Kettu：点击输入框 BCE 图标，实时展示分阶段进度条并结合代码上下文原地替换草稿" width="100%" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub><b>DeepSeek Harness</b> · 2 倍速 · <a href="docs/demo.mp4">下载 MP4</a></sub></td>
    <td align="center"><sub><b>EnsoCode</b> · 2 倍速 · <a href="docs/demo-enso.mp4">下载 MP4</a></sub></td>
    <td align="center"><sub><b>Kettu</b> · 2 倍速 · <a href="docs/demo-kettu.mp4">下载 MP4</a></sub></td>
  </tr>
</table>

## 工作原理

```mermaid
sequenceDiagram
  participant UI as 输入框（BCE 增强图标）
  participant Plugin as BCE 插件
  participant MCP as bce-tool MCP
  participant BCE as Better Context Engine
  UI->>Plugin: enhance（草稿、工作区）
  Plugin->>MCP: search_context
  MCP->>BCE: 增量索引与检索
  Plugin->>MCP: enhance_prompt
  MCP->>BCE: 改写提示词
  Plugin-->>UI: 增强结果
  UI->>UI: 原地替换草稿（支持撤销 / 还原）
```

1. 读取非空输入框草稿，并解析当前会话对应的工作区路径。
2. 连接到已配置的 `bce-tool` MCP（通过宿主工具调用、独立 stdio 子进程或 Streamable HTTP 网关）。
3. 调用 `search_context` 执行增量索引与代码检索。
4. 调用 `enhance_prompt` 改写提示词（默认 90 秒超时）。
5. 原地替换草稿，并保留撤销或一键还原原文能力。

> [!IMPORTANT]
> `bce-tool` 必须带 `--no-webbrowser-enhance-prompt` 启动，否则 `enhance_prompt` 会阻塞在本地审查页直至超时。自行拉起 stdio 子进程的插件（Paseo、PI-Desktop、Kettu）会自动追加该参数；使用宿主托管 MCP 或 HTTP 网关（DSH、EnsoCode、Magpie HTTP）时，请务必在 MCP 参数中显式加上。

## Magpie MCP Hub

如果你通过 **Magpie MCP Hub** 统一托管 MCP（包括开启按需加载模式）：

- **DeepSeek Harness**：同时兼容全量展开与按需加载模式（自动走 `find_tools` + `call_tool` 代理）。请在 Magpie 中确认已为 `dsh` 勾选 `bce`，并在 `bce` 启动参数中加上 `--no-webbrowser-enhance-prompt`。
- **EnsoCode**：支持独立 MCP 配置与 MCP Hub 全量展开前缀模式（`bce__search_context` / `bce__enhance_prompt`）。在 Magpie 等网关中，下游服务名**必须命名为 `bce`**（按 Enso 宿主白名单仅匹配 `bce__*` 前缀），并确保启动参数含 `--no-webbrowser-enhance-prompt`。按需加载代理模式（`find_tools` / `call_tool`）因 Enso 宿主工具权限目前仅校验工具名而不限定代理目标作用域，0.1.7 暂不启用。
- **Paseo**：开启 Magpie MCP Hub 后，`~/.claude.json` 与 `~/.codex/config.toml` 中的 `bce` stdio 条目会被替换为网关 HTTP 条目。Paseo 版会自动回退读取 `~/.config/magpie/library.json`（或 `$XDG_CONFIG_HOME/magpie/library.json`）中的原始 stdio `bce` 条目，并自动追加 `--no-webbrowser-enhance-prompt`。
- **PI-Desktop**：同时支持 PI-Desktop 自身配置的独立 MCP（`.agents/servers/*.json`）、Magpie MCP Hub HTTP 网关（全量前缀与 `find_tools` + `call_tool` 按需加载双模式），以及 `~/.config/magpie/library.json`（和 Claude Code / Codex）的 stdio 回退读取。若经 HTTP 网关调用，请确保网关内 `bce` 参数包含 `--no-webbrowser-enhance-prompt`。
- **Kettu**：默认「自动识别」模式并行扫描 Kettu MCP 库（`list_mcp_servers` / `read_mcp_server`）与 Magpie（`~/.config/magpie/library.json`），可直接零配置拉起 Magpie 中的 stdio `bce` 条目并自动追加 `--no-webbrowser-enhance-prompt`；若连接 Magpie HTTP 网关（同时支持全量前缀与 `find_tools` + `call_tool` 按需代理），受 Kettu `network.custom` 限制需在插件设置切为「手动 HTTP」并粘贴面板中自动识别出的地址。

## DeepSeek Harness

DeepSeek Harness 插件位于 [`dsh/`](dsh/) 目录（npm 包名 `dsh-bce`，web 与 Desktop 共用同一客户端构建）。

### 核心特性

- **一键增强**：位于插槽 `conversation.input.left`（order `-40`），紧挨附件按钮。
- **感知工作区**：先增量 `search_context`，再 `enhance_prompt`。
- **状态清晰**：草稿为空时禁用；进行中显示 **提示增强中**、边缘流动光环，并锁定重复点击。
- **可还原**：增强成功后可点 **还原** 恢复原稿。
- **零额外配置**：复用 profile 中的 `bce-tool` MCP，凭证不会下发到前端界面。

### 环境要求

| 组件 | 约束 |
| :--- | :--- |
| Node.js | `^22.19` 或 `>=24` |
| DeepSeek Harness | `>=0.1.1-rc.2`，web CLI 或官方 Desktop |
| BCE | 可访问的 HTTP API 与有效 Token |
| bce-tool MCP | 与插件位于同一 profile，并带 `--no-webbrowser-enhance-prompt` |
| 工作区 | Git 仓库；非 Git 目录需 MCP 启用 `--allow-non-git` |

web 与 Desktop 的 MCP 和插件安装相互隔离，需要分别配置。

### 1. 注册 bce-tool MCP

将以下内容加入目标 profile 的 `cordis.patch.yml`：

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

| 字段 | 说明 |
| :--- | :--- |
| `serverName` | 可自定义。按工具名后缀发现，名称含 `bce` 时优先。 |
| `command` | Desktop / Electron 建议使用 `npx` 绝对路径，图形界面的 `PATH` 通常不含 nvm。 |
| `toolCallTimeoutMs` | 索引超时，与插件 90 秒的增强中止相互独立。 |

### 2. 安装并重启

直接从 npm 安装已构建好的包，无需本地构建：

```sh
# web
dsh plugin --profile web add dsh-bce

# 官方 Desktop：先启动一次，完全退出后再执行
dsh plugin --profile desktop add dsh-bce
```

后续更新时将包名换成 `dsh-bce@latest` 再执行一次即可。宿主与客户端插件在进程启动时加载，安装后请**完全退出并重启** DeepSeek Harness。

### 从源码构建（可选）

```sh
git clone https://github.com/linqiu919/bce-plugins.git
cd bce-plugins
pnpm install && pnpm build
dsh plugin --profile web add "$(pwd)/dsh"
```

## EnsoCode

[EnsoCode](https://github.com/J3n5en/EnsoCode) 插件位于 [`enso/`](enso/) 目录（插件 id 为 `dsh.bce`，需 EnsoCode **0.2.13** 或更高版本）。保留同款星芒 B 图标、锥形渐变光环、状态色、还原和中英文案，以 25px 圆角方形按钮挂在 `composer.right` 末尾，采用零构建纯 ESM 交付（含 `icon.png`）。

### 1. 注册 bce-tool MCP

在 **设置 → MCP** 里添加并启用 `bce-tool`（桌面版请把命令写成 `npx` 绝对路径）：

| 字段 | 值 |
| :--- | :--- |
| 命令 | `npx` |
| 参数 | `-y bce-tool --base-url https://your-bce-host --token *** --no-webbrowser-enhance-prompt` |

非 Git 目录再加上 `--allow-non-git`。有多个服务提供 `enhance_prompt` 时，可在插件设置填写 **MCP server**（留空则优先名称含 `bce` 的服务）。

### 2. 安装并启用

设置 → 插件 → Enso plugins，粘贴：

```text
https://github.com/linqiu919/bce-plugins/tree/main/enso
```

或使用命令行：

```sh
enso-server plugin install https://github.com/linqiu919/bce-plugins/tree/main/enso
enso-server plugin enable dsh.bce
```

### 与 DeepSeek Harness 版的主要差异

- **插槽**：`composer.right`，固定排在工具行和「…」之后。
- **超时预算**：索引与增强共用 90 秒宿主时限（`timeoutMs: 90000`）。
- **含引用或超 32KB 草稿**：含文件或会话引用时 `replaceDraft` 不覆盖引用卡片，插件保留原草稿并提供 **复制增强结果**。
- **撤销**：Cmd/Ctrl+Z 无法撤销写回草稿，请使用 **还原**。

## Paseo

[Paseo](https://paseo.sh) 插件位于 [`paseo/`](paseo/) 目录（插件 id 为 `dsh-bce`，daemon 与客户端均需 Paseo **0.17.4** 或更高版本）。在运行中 agent 的输入框工具栏（`addComposerItem`）渲染星芒 B 图标，提供 busy 光环、状态文案、还原与中英文适配。

由于 Paseo 插件无法直接调用 Claude Code 或 Codex 持有的 MCP，插件会在 daemon 上维护单个共享的 `bce-tool` 子进程（输入草稿时后台预热，空闲 10 分钟自动回收），复用你在 Claude Code（`~/.claude.json`）、Codex（`~/.codex/config.toml`）或 Magpie（`~/.config/magpie/library.json`）中的 stdio `bce` 条目，并自动追加 `--no-webbrowser-enhance-prompt`。

### 安装方式

先在 **设置 → 插件** 中打开插件总开关，再从 [Paseo 插件市场](https://paseo.sh/plugins) 安装（在应用内搜索「BCE 提示词增强」，或执行）：

```bash
paseo plugin add linqiu919/dsh-bce
```

如需直接跟随 `main` 分支或从本地安装：

```bash
paseo plugin add github:linqiu919/bce-plugins:paseo
# 或本地路径
paseo plugin install /absolute/path/to/bce-plugins/paseo
paseo plugin reload dsh-bce
```

打开已有消息的 agent 输入草稿点击增强即可；在 **设置 → 插件 → BCE Prompt Enhance（齿轮）→ 检测** 可核对解析出的启动命令。

## PI-Desktop

零依赖的 [PI-Desktop](https://github.com/vastsa/PI-Desktop) 插件位于 [`pi-desktop/`](pi-desktop/) 目录（插件 id 为 `dsh.bce`，需 PI-Desktop **0.25.0-beta.2** 及以上）。接入 PI-Desktop 原生 `composerTransforms` 契约（仅申请中等权限 `composer.transform`），由宿主原生负责一键异步替换、保留行内 `@` 文件引用、防草稿覆盖与一步还原。

### MCP 发现顺序

1. **插件设置自定义命令**（`command`）— stdio 启动 `bce-tool`
2. **PI-Desktop 独立 MCP 配置**（`<项目>/.agents/servers/*.json` → `~/.agents/servers/*.json`）— 优先直连 `bce` 条目，其次 Magpie 等 HTTP 网关
3. **Claude Code / Codex / Magpie**（`~/.claude.json`、`~/.codex/config.toml`、`~/.config/magpie/library.json`）— 优先直连 `bce`，其次 HTTP 网关兜底

### 安装方式

直接从 [PI-Desktop 官方插件市场](https://plugins.aiuo.net/plugins/dsh.bce) 安装 `dsh.bce`，或在 **扩展 → 插件 → 导入** 中选择本地 `pi-desktop/` 目录（或 `.piplug` 安装包）并授予 `composer.transform` 权限。可在命令面板运行 **BCE: Check detected MCP server** 查看命中的配置源。

## Kettu

运行在 QuickJS 沙箱中的 [Kettu](https://github.com/KettuAI/Kettu) 插件位于 [`kettu/`](kettu/) 目录（插件 id 为 `dsh-bce`，需 Kettu **0.1.109** 及以上），通过 Kettu 原生 `slots` 与 `views` 接入：

- **输入框增强按钮（`composer.action`）**：桌面端与 Web 端均在输入框渲染星芒 B 单色 SVG 图标，点击后先 `search_context` 再 `enhance_prompt`，原地替换草稿并支持 `⌘Z / Ctrl+Z` 撤销与防草稿覆盖保护。
- **还原入口与实时进度**：在输入框 `+` 菜单提供 **还原增强前原稿**（`menu.item`），并在已有会话通过输入框下方状态栏（`statusbar.item`）、在新对话通过原地刷新 `ui.toast` 实时展示连接 → 索引 → 改写进度。
- **自动识别（优先 Stdio）+ 手动兜底**：自动扫描 Kettu MCP 库与 Magpie（`~/.config/magpie/library.json`），本地 stdio `bce` / Magpie 零配置即用；若命中 Kettu 沙箱遮蔽密钥的 Stdio 或本机 HTTP 地址，插件设置页与侧边面板会自动回显可一键复制的命令/地址并引导切为手动模式。
- **插件页状态卡片与侧边面板**：插件设置页实时展示自动识别标志（`已识别到` / `需补填` / `未识别到`），侧边面板提供连接测试、页面快速增强与最近 20 条增强历史。

### 安装方式

- **Kettu Marketplace**：直接前往 [Kettu 市场页面](https://kettu.sh/marketplace/@linqiu/dsh-bce) 安装（或在 Kettu 市场搜索 **BCE**），也可以在 **Marketplace → 已安装 → 插件 → 添加插件** 中使用 GitHub 目录 `https://github.com/linqiu919/bce-plugins/tree/main/kettu`。
- **本地目录**：在 Kettu 中打开 **Marketplace → 已安装 → 插件 → 添加插件**，选择本地 `kettu/` 目录并同意权限即可。

## 仓库结构

```text
.
├── dsh/          # DeepSeek Harness 插件（npm 包名：dsh-bce）
├── enso/         # EnsoCode 插件（零构建纯 ESM，id：dsh.bce）
├── paseo/        # Paseo 插件（Daemon + React Native，id：dsh-bce）
├── pi-desktop/   # PI-Desktop 插件（零依赖 ESM，id：dsh.bce）
├── kettu/        # Kettu 插件（QuickJS 单文件，id：dsh-bce）
├── docs/         # 顶图与各平台演示动图 / 视频
└── test/         # 跨平台清单与 EnsoCode 单元测试
```

在仓库根目录可直接执行：

```sh
pnpm install
pnpm build       # 构建 dsh/
pnpm typecheck   # 类型检查 dsh/
pnpm test        # 运行 EnsoCode 与清单校验测试
```

## 常见问题

| 现象 | 原因 | 处理 |
| :--- | :--- | :--- |
| 未检测到 BCE MCP | 当前环境未配置 `enhance_prompt` 或 MCP Hub 未暴露 | 按上文添加带 `--no-webbrowser-enhance-prompt` 的 `bce-tool` MCP 后重启；如使用 Magpie MCP Hub，请确认已启用 `bce`。 |
| 请先打开一个工作区 | 会话未绑定工作区根目录 | 选择工作区后重试。 |
| 增强耗时较长 | 耗时取决于 BCE 引擎中配置的增强模型推理速度、输出长度与上游负载 | 在 BCE 引擎中更换更快的增强模型，或检查模型服务负载。 |
| 增强超时（90 秒） | 本地审查页阻塞，或 BCE 增强模型响应过慢 | 确认已加 `--no-webbrowser-enhance-prompt`；仍超时则在 BCE 引擎中更换更快的增强模型。 |
| 不是 Git 仓库 | `bce-tool` 默认行为 | 添加 `--allow-non-git`。 |
| 项目过大，无法索引 | `bce-tool` 体积限制 | 使用 `.gitignore` / `.bceignore` 缩小索引范围。 |
| 更新后点击无响应（DSH） | 进程未重新加载 | 完全退出后重启。 |
| Cmd/Ctrl+Z 无法撤销（DSH / EnsoCode） | 程序写回不进入输入框撤销栈 | 使用 **还原** 按钮。 |
| 输入框不渲染 Markdown | 输入框为纯文本草稿加文件引用 chip | 增强结果保持纯文本。 |

## 许可

MIT
