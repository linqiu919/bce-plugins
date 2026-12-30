在输入框一键调用 Better Context Engine（BCE），基于当前项目代码语义索引改写草稿。

主要功能
- 默认自动识别 Kettu MCP 库与 Magpie（~/.config/magpie/library.json）中已启用的 BCE / Magpie 服务（优先 Stdio），已配置好 BCE 或 Magpie Stdio 的电脑安装后即可零配置直接使用。
- 输入框增强按钮：点击后先增量索引当前工作区（search_context），再结合代码上下文改写提示词（enhance_prompt），并直接替换当前草稿。按 Cmd+Z / Ctrl+Z 或点击输入框 + 菜单中的「还原增强前原稿」即可恢复原文，绝不会自动发送。
- 输入框下方实时分阶段进度条：增强期间依次显示连接、索引代码库与生成增强稿进度，完成后自动收起。
- 同时兼容直连 BCE MCP、带前缀服务（如 bce__enhance_prompt）以及按需代理网关（如 Magpie 的 find_tools 与 call_tool）。
- 插件设置页与侧边面板提供自动识别状态标志、实时连接测试、受限配置一键复制引导、页面快速增强与最近 20 条增强历史。

使用配置
默认模式为「自动识别（Kettu MCP / Magpie，优先 Stdio）」。若你在 Kettu 中配置的是带隐藏密钥的 Stdio 服务或本机 HTTP 地址，打开插件设置页或侧边面板即可看到已识别出的命令或地址，按提示切为手动模式复制粘贴一次即可生效。

权限与隐私说明
- sessions.summary、workspace.read、projects.paths：仅用于获取当前会话或所选项目目录路径以供 BCE 索引代码库，不读取任何会话聊天内容。
- extensions.register：仅只读调用 list_mcp_servers 与 read_mcp_server 发现 Kettu MCP 库中的 BCE 服务，不会新增、删除或修改任何 MCP 服务或扩展。
- files.read、files.anywhere：仅只读读取 ~/.config/magpie/library.json（Windows 为 ~/AppData/Roaming/magpie/library.json）以自动发现用户在 Magpie 中配置的 BCE 条目，不写入任何文件，也不访问 Kettu 或其他智能体的凭据文件。
- process.run：仅用于启动自动识别出或用户手动配置的 BCE / Magpie stdio MCP 命令。
- network.custom：仅用于连接用户在插件设置中亲手填写的 Streamable HTTP 地址。
- 所有密钥、Token 与鉴权请求头在日志、报错与界面展示中均会脱敏隐藏。

开源仓库
- 插件源码：https://github.com/linqiu919/bce-plugins/tree/main/kettu
- Better Context Engine 引擎：https://github.com/linqiu919/better-context-engine
- BCE MCP 服务端（bce-tool）：https://github.com/linqiu919/bce-tool-rs
