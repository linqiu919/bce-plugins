// @ts-check

// BCE Prompt Enhance for Kettu (QuickJS WebAssembly sandbox).
//
// Default mode ("auto") inspects Kettu's MCP library via the sanctioned
// list_mcp_servers / read_mcp_server tools (Stdio first) so keyless stdio MCP
// servers (such as Magpie CLI or self-configured bce-tool) work out of the box.
// When Kettu's sandbox masks a stdio secret or requires a user-entered HTTP URL
// (network.custom), the plugin surfaces the detected target in the side panel
// with one-click copy guidance for manual Stdio / HTTP override.

const CLIENT_NAME = 'dsh-bce-kettu'
const CLIENT_VERSION = '0.1.0'
const PROTOCOL_VERSION = '2025-06-18'

const VIEW_STATUS = 'status'
const VIEW_MAIN = 'bce'
const VIEW_DETAIL = 'history-detail'

const SLOT_ENHANCE = 'enhance'
const SLOT_RESTORE = 'restore'
const SLOT_STATUS = 'enhance-progress'
const STATUS_CLEAR_OK_MS = 8000
const STATUS_CLEAR_ERR_MS = 10000

const ENHANCE_TOOL = 'enhance_prompt'
const SEARCH_TOOL = 'search_context'
const ENHANCE_SUFFIX = `__${ENHANCE_TOOL}`
const SEARCH_SUFFIX = `__${SEARCH_TOOL}`
const FIND_TOOLS = 'find_tools'
const CALL_TOOL = 'call_tool'
const NO_BROWSER_FLAG = '--no-webbrowser-enhance-prompt'
const KETTU_REDACTED = '<redacted>'

const SECOND = 1000
const ENHANCE_TIMEOUT_MS = 90 * SECOND
const SLOT_DEADLINE_MS = 105 * SECOND
const HTTP_START_TIMEOUT_MS = 15 * SECOND
const STDIO_START_TIMEOUT_MS = 45 * SECOND
const HUB_DISCOVER_TIMEOUT_MS = 15 * SECOND
const KETTU_DISCOVER_TIMEOUT_MS = 4 * SECOND
const VIEW_PREVIEW_TIMEOUT_MS = 2 * SECOND
const IDLE_MS = 10 * 60 * SECOND
const MAX_TOOL_LIST_PAGES = 20
const MAX_KETTU_SERVERS_TO_READ = 20
const MAX_MAGPIE_FILE_BYTES = 2 * 1024 * 1024
const MAGPIE_LIBRARY_PATHS = [
  '~/.config/magpie/library.json',
  '~/AppData/Roaming/magpie/library.json',
  '~/Library/Application Support/magpie/library.json',
]
const MAX_HTTP_BODY_CHARS = 4 * 1024 * 1024
const STDERR_TAIL_CHARS = 4096
const HISTORY_LIMIT = 20
const HISTORY_STORAGE_BYTES = 500_000
const DRAFT_MAX_CHARS = 100_000

const SECRET_NAME = /token|secret|password|passwd|api[-_]?key|auth|cookie/i

// ---- Localized copy

const TEXT = {
  en: {
    // Notices & general
    enhanced: 'Prompt enhanced with BCE (⌘Z or + menu to restore)',
    enhancedNoIndex: 'Enhanced without search_context (⌘Z or + menu to restore)',
    sameDraft: 'The draft is already clear; nothing changed.',
    restored: 'Restored original draft.',
    nothingToRestore: 'No saved draft to restore for this composer.',
    stageEnhancing: 'BCE enhancing',
    stageConnecting: 'Connecting…',
    stageIndexing: 'Indexing code…',
    stageRewriting: 'Rewriting…',
    stageDone: 'BCE enhanced',
    stageUndoHint: '⌘Z / + restore',
    stageFailed: 'BCE enhance failed',
    sentToComposer: 'Filled into New session composer.',
    resetDone: 'Active MCP connection reset.',
    deleted: 'Removed from history.',
    cleared: 'History cleared.',
    // Errors
    notConfiguredHttp: 'Set an MCP endpoint URL in plugin settings first.',
    notConfiguredStdio: 'Set a stdio MCP command in plugin settings first.',
    autoNotFound: 'No BCE or Magpie MCP server found (scanned {count} Kettu servers and Magpie library). Add BCE in Kettu/Magpie or switch to Manual Stdio / HTTP in plugin settings.',
    autoHttpDetected: 'Detected HTTP MCP "{server}" in Kettu. Because Kettu requires user-entered URLs for network.custom, switch to Manual HTTP in plugin settings and paste the URL shown in the BCE panel.',
    autoStdioSecret: 'Detected Stdio MCP "{server}" in Kettu, but Kettu’s sandbox hides its secret ({envs}). Switch to Manual Stdio in plugin settings and paste the command / secret.',
    autoStdioSecretNoEnv: 'Detected Stdio MCP "{server}" in Kettu, but Kettu’s sandbox masked its credentials. Switch to Manual Stdio in plugin settings and enter the full command / secret.',
    emptyPrompt: 'Type a draft first, or open BCE Prompt Enhance to test.',
    tooLong: 'The draft is too long to enhance.',
    noWorkspace: 'Select a project or open a session so BCE knows which repository to index.',
    notGit: 'BCE requires a Git repository.',
    tooLarge: 'This repository is too large for BCE to index.',
    indexTimeout: 'BCE codebase indexing timed out. Please try again.',
    indexFailed: 'BCE codebase indexing failed: {detail}',
    timeout: 'BCE prompt enhancement timed out. Please try again.',
    mcpMissing: 'Connected MCP server does not expose enhance_prompt.',
    launchFailed: 'Could not connect to BCE MCP: {detail}',
    upstream: 'BCE enhancement failed: {detail}',
    gone: 'This history entry is no longer available.',
    // Panel headings & status
    connHeading: 'Connection',
    connNotConfigured: 'Not configured',
    connNeedsAction: 'Needs setup',
    connReady: 'Connected',
    connFailed: 'Connection failed',
    connUntested: 'Ready to test',
    detectLabel: 'Auto-detect',
    detectFound: 'Detected',
    detectPartial: 'Detected (setup needed)',
    detectMissing: 'Not detected',
    statusDetected: 'Detected: {server}',
    statusPartial: 'Detected {server} (manual setup needed)',
    statusMissing: 'BCE MCP not detected',
    statusManual: 'Manual ({mode})',
    modeLabel: 'Mode',
    modeAuto: 'Auto-detect (Kettu MCP & Magpie, Stdio first)',
    modeHttp: 'Manual Streamable HTTP',
    modeStdio: 'Manual Stdio command',
    sourceLabel: 'Detected server',
    targetLabel: 'Target',
    discoveryLabel: 'Discovery',
    discoveryDirect: 'Direct MCP',
    discoveryPrefixed: 'Prefixed MCP',
    discoveryProxy: 'MCP Hub (on-demand proxy)',
    toolsLabel: 'Tools',
    latencyLabel: 'Latency',
    testedAtLabel: 'Last checked',
    testBtn: 'Test connection',
    resetBtn: 'Reset connection',
    testOkNotice: 'Connected to BCE MCP ({tools})',
    testFailNotice: 'Connection test failed',
    notConfiguredHint: 'Configure a stdio command or HTTP URL in this plugin’s settings, or switch to Auto-detect.',
    autoHttpGuideTitle: 'Detected HTTP MCP in Kettu: {server}',
    autoHttpGuideText: 'Kettu’s sandbox only lets a plugin reach a local/custom HTTP URL after you paste it into the plugin’s URL setting. Switch Connection mode to Manual HTTP and copy the address below:',
    autoHttpCopyLabel: 'Detected MCP endpoint URL (copy to settings)',
    autoStdioGuideTitle: 'Detected Stdio MCP in Kettu: {server}',
    autoStdioGuideText: 'Kettu’s sandbox masks credentials in MCP commands and environment variables ({envs}). Switch Connection mode to Manual Stdio, paste the command below, and fill in the secret in settings:',
    autoStdioGuideTextNoEnv: 'Kettu’s sandbox masked credentials in this MCP server’s command. Switch Connection mode to Manual Stdio and enter the full command (or secret) in settings:',
    autoStdioCopyLabel: 'Detected stdio command (copy to settings)',
    autoReadyPreview: 'Auto-detected stdio server "{server}". Click Test connection or use the composer button directly.',
    // Quick enhance
    tryTitle: 'Try enhancing a draft',
    draftLabel: 'Draft',
    draftPlaceholder: 'Describe what you want the coding agent to do…',
    projectLabel: 'Project',
    noProjects: 'Add a project in Kettu first to enhance drafts from this page.',
    enhanceBtn: 'Enhance',
    // History
    historyTitle: 'Recent enhancements',
    historyEmptyTitle: 'No enhancements yet',
    historyEmptyDesc: 'Click the BCE icon in the composer or try enhancing a draft above.',
    openAction: 'Details',
    removeAction: 'Delete',
    removeConfirm: 'Delete this enhancement record?',
    clearHistoryBtn: 'Clear history',
    clearHistoryConfirm: 'Delete all recent enhancement records?',
    // Detail view
    resultHeading: 'Enhanced prompt',
    copyTitle: 'Copyable text',
    originalTitle: 'Original draft',
    sendToComposerBtn: 'Fill into new session',
    metaProject: 'Project',
    metaTool: 'Tool',
    metaDuration: 'Duration',
    metaTime: 'Time',
    warningNoIndex: 'Enhanced without search_context; only enhance_prompt was available.',
  },
  'zh-CN': {
    // Notices & general
    enhanced: '已通过 BCE 增强提示词（⌘Z 或 + 菜单可还原）',
    enhancedNoIndex: '已完成增强，已跳过增量索引（⌘Z 或 + 菜单可还原）',
    sameDraft: '草稿无需改动，保持原样。',
    restored: '已还原增强前原稿。',
    nothingToRestore: '当前输入框没有可还原的增强前原稿。',
    stageEnhancing: '提示增强中',
    stageConnecting: '连接 MCP…',
    stageIndexing: '索引代码库…',
    stageRewriting: '生成增强稿…',
    stageDone: '已增强',
    stageUndoHint: '⌘Z / + 菜单还原',
    stageFailed: '增强失败',
    sentToComposer: '已填入新会话输入框。',
    resetDone: '已重置当前 MCP 连接。',
    deleted: '已删除该条记录。',
    cleared: '已清空增强历史。',
    // Errors
    notConfiguredHttp: '请先在插件设置中填写 MCP 服务地址（URL）。',
    notConfiguredStdio: '请先在插件设置中填写 MCP stdio 启动命令。',
    autoNotFound: '未在 Kettu 或 Magpie 中识别到已启用的 BCE MCP（已扫描 {count} 个 Kettu 服务与 Magpie 配置）。请在 Kettu/Magpie 中配置，或在插件设置切换为手动 Stdio / HTTP。',
    autoHttpDetected: '已在 Kettu 中识别到 HTTP MCP「{server}」。因 Kettu 安全限制，请切为「手动 HTTP」并复制右侧 BCE 面板中显示的地址粘贴到设置页。',
    autoStdioSecret: '已在 Kettu 中识别到 Stdio MCP「{server}」，但 Kettu 沙箱隐藏了密钥/环境变量（{envs}）。请切为「手动 Stdio」并按面板提示补填密钥。',
    autoStdioSecretNoEnv: '已在 Kettu 中识别到 Stdio MCP「{server}」，但 Kettu 沙箱遮蔽了命令中的密钥。请切为「手动 Stdio」并填写完整命令或密钥。',
    emptyPrompt: '请先输入草稿，或打开「BCE 提示词增强」面板进行测试。',
    tooLong: '草稿内容过长，无法增强。',
    noWorkspace: '请先打开一个项目会话或选择项目，BCE 需要工作区路径来索引代码库。',
    notGit: 'BCE 需要当前目录为 Git 仓库。',
    tooLarge: '当前仓库体积超出 BCE 索引限制。',
    indexTimeout: 'BCE 代码库索引超时，请稍后重试。',
    indexFailed: 'BCE 代码库索引失败：{detail}',
    timeout: 'BCE 提示词增强超时，请稍后重试。',
    mcpMissing: '已连接的 MCP 服务未暴露 enhance_prompt 工具。',
    launchFailed: '无法连接 BCE MCP：{detail}',
    upstream: 'BCE 增强失败：{detail}',
    gone: '这条历史记录已经不存在。',
    // Panel headings & status
    connHeading: '连接状态',
    connNotConfigured: '未配置',
    connNeedsAction: '需要补填',
    connReady: '已连接',
    connFailed: '连接失败',
    connUntested: '待测试',
    detectLabel: '自动识别',
    detectFound: '已识别到',
    detectPartial: '已识别到（需补填）',
    detectMissing: '未识别到',
    statusDetected: '已识别：{server}',
    statusPartial: '已识别 {server}（需手动补填）',
    statusMissing: '未识别到 BCE MCP',
    statusManual: '手动模式（{mode}）',
    modeLabel: '连接模式',
    modeAuto: '自动识别（Kettu / Magpie，优先 Stdio）',
    modeHttp: '手动 Streamable HTTP',
    modeStdio: '手动 Stdio 命令',
    sourceLabel: '识别到的服务',
    targetLabel: '目标',
    discoveryLabel: '工具模式',
    discoveryDirect: '直连 MCP',
    discoveryPrefixed: '前缀 MCP',
    discoveryProxy: 'MCP 网关（按需代理）',
    toolsLabel: '已发现工具',
    latencyLabel: '耗时',
    testedAtLabel: '上次检测',
    testBtn: '测试连接',
    resetBtn: '重置连接',
    testOkNotice: 'BCE MCP 连接成功（{tools}）',
    testFailNotice: '连接测试失败',
    notConfiguredHint: '请在本插件设置页填写 Stdio 命令或 HTTP 地址，或切回「自动识别」。',
    autoHttpGuideTitle: '已在 Kettu 中识别到 HTTP 服务：{server}',
    autoHttpGuideText: '因 Kettu 的 network.custom 安全限制，插件只能访问用户亲手填入设置页的本机/自定义地址。请将连接模式切为「手动 HTTP」，并将下方地址粘贴到「MCP 服务地址」即可：',
    autoHttpCopyLabel: '已识别的 MCP 服务地址（点击复制后粘贴到设置页）',
    autoStdioGuideTitle: '已在 Kettu 中识别到 Stdio 服务：{server}',
    autoStdioGuideText: 'Kettu 沙箱对插件隐藏了该服务的密钥/环境变量（{envs}）。请将连接模式切为「手动 Stdio 命令」，复制下方命令并在设置页补填密钥即可：',
    autoStdioGuideTextNoEnv: 'Kettu 沙箱遮蔽了该服务命令中的密钥。请将连接模式切为「手动 Stdio 命令」，在设置页填写完整命令或补填密钥即可：',
    autoStdioCopyLabel: '已识别的 Stdio 启动命令（点击复制后粘贴到设置页）',
    autoReadyPreview: '已自动识别到 Stdio 服务「{server}」，可直接点输入框星芒图标使用，或点击下方「测试连接」验证。',
    // Quick enhance
    tryTitle: '在页面试一下增强',
    draftLabel: '草稿',
    draftPlaceholder: '输入你想让编码智能体完成的任务……',
    projectLabel: '所属项目',
    noProjects: '请先在 Kettu 中添加一个项目，再从此页面测试增强。',
    enhanceBtn: '立即增强',
    // History
    historyTitle: '最近增强历史',
    historyEmptyTitle: '还没有增强记录',
    historyEmptyDesc: '点击输入框中的 BCE 图标，或在上方试一下增强即可生成记录。',
    openAction: '查看详情',
    removeAction: '删除',
    removeConfirm: '删除这条增强记录？',
    clearHistoryBtn: '清空历史',
    clearHistoryConfirm: '确定清空全部增强历史记录？',
    // Detail view
    resultHeading: '增强后的提示词',
    copyTitle: '可复制原文',
    originalTitle: '增强前原稿',
    sendToComposerBtn: '填入新会话输入框',
    metaProject: '项目',
    metaTool: '调用工具',
    metaDuration: '耗时',
    metaTime: '时间',
    warningNoIndex: '本次增强未调用 search_context（服务仅暴露了 enhance_prompt）。',
  },
}

/** @typedef {keyof typeof TEXT.en} WordKey */

/**
 * @param {string} locale
 * @returns {(key: WordKey, vars?: Record<string, string | number>) => string}
 */
function translator(locale) {
  const dict = locale === 'zh-CN' ? TEXT['zh-CN'] : TEXT.en
  return (key, vars = {}) =>
    dict[key].replace(/\{(\w+)\}/g, (_all, name) => String(vars[name] ?? ''))
}

// ---- Basic utilities (QuickJS-safe, no Node/DOM/URL globals)

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** @param {unknown} error */
function errorText(error) {
  return error instanceof Error ? error.message : String(error)
}

/** @param {string} text @param {number} max */
function clip(text, max) {
  return text.length > max ? `${text.slice(0, Math.max(0, max - 1))}…` : text
}

/** @param {string} text */
function firstLine(text) {
  const line = text.split('\n').find((item) => item.trim().length > 0) ?? ''
  return clip(line.replace(/^[\s#>*-]+/, '').trim(), 160)
}

/** @param {string} text */
function safeDecode(text) {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

/** @param {string} value */
function normalizePath(value) {
  return String(value ?? '')
    .trim()
    .replace(/\\/g, '/')
    .replace(/\/+$/, '')
    .toLowerCase()
}

/**
 * Splits a command string into argv tokens without relying on a shell or
 * process.platform (preserves Windows backslashes like C:\Users\...).
 * @param {string} line
 * @returns {string[]}
 */
function splitCommandLine(line) {
  /** @type {string[]} */
  const out = []
  let current = ''
  /** @type {"'" | '"' | null} */
  let quote = null
  let started = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (quote === "'") {
      if (ch === "'") quote = null
      else current += ch
      continue
    }
    if (quote === '"') {
      if (ch === '\\' && i + 1 < line.length && (line[i + 1] === '"' || line[i + 1] === '\\')) {
        current += line[i + 1]
        i += 1
        continue
      }
      if (ch === '"') quote = null
      else current += ch
      continue
    }
    if (ch === '\\' && i + 1 < line.length && /[\s"'\\]/.test(line[i + 1])) {
      current += line[i + 1]
      i += 1
      started = true
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      started = true
      continue
    }
    if (/\s/.test(ch)) {
      if (started) out.push(current)
      current = ''
      started = false
      continue
    }
    current += ch
    started = true
  }
  if (started) out.push(current)
  return out
}

/** @param {string} command @param {string[]} args */
function mentionsBceTool(command, args) {
  return [command, ...args].some((part) => /bce[-_]?tool/i.test(part))
}

/** @param {string} command @param {string[]} args */
function withNoBrowser(command, args) {
  if (!mentionsBceTool(command, args)) return args
  return args.includes(NO_BROWSER_FLAG) ? args : [...args, NO_BROWSER_FLAG]
}

// ---- Secret collection & redaction (URL parser free of global URL)

/** @param {string} rawUrl @param {string[]} out */
function collectUrlSecrets(rawUrl, out) {
  const schemeEnd = rawUrl.indexOf('://')
  if (schemeEnd !== -1) {
    const rest = rawUrl.slice(schemeEnd + 3)
    const slashIdx = rest.search(/[/?#]/)
    const authority = slashIdx === -1 ? rest : rest.slice(0, slashIdx)
    const atIdx = authority.lastIndexOf('@')
    if (atIdx !== -1) {
      const userInfo = authority.slice(0, atIdx)
      const colonIdx = userInfo.indexOf(':')
      if (colonIdx !== -1) {
        const pass = userInfo.slice(colonIdx + 1)
        if (pass) {
          out.push(pass)
          out.push(safeDecode(pass))
        }
      }
    }
  }
  const qIdx = rawUrl.indexOf('?')
  if (qIdx !== -1) {
    const hashIdx = rawUrl.indexOf('#', qIdx + 1)
    const query = hashIdx === -1 ? rawUrl.slice(qIdx + 1) : rawUrl.slice(qIdx + 1, hashIdx)
    for (const pair of query.split('&')) {
      if (!pair) continue
      const eq = pair.indexOf('=')
      if (eq === -1) continue
      const key = safeDecode(pair.slice(0, eq))
      const val = pair.slice(eq + 1)
      if (SECRET_NAME.test(key) && val) {
        out.push(val)
        out.push(safeDecode(val))
      }
    }
  }
}

/** @param {unknown} value @param {string[]} out */
function collectSecretValue(value, out) {
  if (typeof value !== 'string') return
  const trimmed = value.trim()
  if (!trimmed) return
  out.push(trimmed)
  const authMatch = /^(?:Bearer|Basic|Token)\s+(.+)$/i.exec(trimmed)
  if (authMatch?.[1]) out.push(authMatch[1].trim())
}

/**
 * @typedef {{
 *   transport: 'http',
 *   source: 'manual',
 *   serverName: string,
 *   url: string,
 *   headers: Record<string, string>,
 *   serverHint: string,
 *   key: string,
 *   secrets: string[],
 *   displayTarget: string,
 * }} HttpSpec
 * @typedef {{
 *   transport: 'stdio',
 *   source: 'manual' | 'kettu-auto' | 'magpie-auto',
 *   serverName: string,
 *   command: string,
 *   args: string[],
 *   env: Record<string, string>,
 *   hiddenEnvNames: string[],
 *   serverHint: string,
 *   key: string,
 *   secrets: string[],
 *   displayTarget: string,
 * }} StdioSpec
 * @typedef {HttpSpec | StdioSpec} LaunchSpec
 * @typedef {{
 *   kind: 'stdio_redacted' | 'http_needs_url',
 *   serverName: string,
 *   target: string,
 *   hiddenEnvNames: string[],
 * }} BlockedCandidate
 * @typedef {{
 *   runnableSpecs: StdioSpec[],
 *   blockedCandidates: BlockedCandidate[],
 *   scannedCount: number,
 * }} KettuDiscovery
 */

/** @param {string} text @param {string[]} secrets */
function redact(text, secrets) {
  let out = String(text ?? '')
  for (const secret of secrets) {
    if (secret.length >= 4) out = out.split(secret).join('***')
  }
  out = out.replace(/(Bearer|Basic|Token)\s+[A-Za-z0-9._~+/=-]{8,}/gi, '$1 ***')
  return out
}

/** @param {string} url @param {Record<string, string>} headers @param {string} serverHint @returns {HttpSpec} */
function buildHttpSpec(url, headers, serverHint) {
  /** @type {string[]} */
  const rawSecrets = []
  collectUrlSecrets(url, rawSecrets)
  for (const [k, v] of Object.entries(headers)) {
    if (SECRET_NAME.test(k)) collectSecretValue(v, rawSecrets)
  }
  const secrets = [...new Set(rawSecrets.filter((s) => s.length >= 4))]
  const sortedHeaders = Object.keys(headers)
    .sort()
    .map((k) => [k, headers[k]])
  return {
    transport: 'http',
    source: 'manual',
    serverName: 'settings',
    url,
    headers,
    serverHint,
    key: JSON.stringify(['http', url, sortedHeaders, serverHint]),
    secrets,
    displayTarget: redact(url, secrets),
  }
}

/**
 * @param {string} command
 * @param {string[]} rawArgs
 * @param {Record<string, string>} env
 * @param {string} serverHint
 * @param {{ source?: 'manual' | 'kettu-auto' | 'magpie-auto', serverName?: string, hiddenEnvNames?: string[] }} [meta]
 * @returns {StdioSpec}
 */
function buildStdioSpec(command, rawArgs, env, serverHint, meta = {}) {
  const args = withNoBrowser(command, rawArgs)
  /** @type {string[]} */
  const rawSecrets = []
  args.forEach((arg, index) => {
    const eq = arg.indexOf('=')
    if (arg.startsWith('-') && eq > 0 && SECRET_NAME.test(arg.slice(0, eq))) {
      collectSecretValue(arg.slice(eq + 1), rawSecrets)
    } else if (arg.startsWith('-') && SECRET_NAME.test(arg) && index + 1 < args.length) {
      collectSecretValue(args[index + 1], rawSecrets)
    }
    if (/^https?:\/\//i.test(arg)) collectUrlSecrets(arg, rawSecrets)
  })
  for (const [k, v] of Object.entries(env)) {
    if (SECRET_NAME.test(k)) collectSecretValue(v, rawSecrets)
  }
  const secrets = [...new Set(rawSecrets.filter((s) => s.length >= 4))]
  const sortedEnv = Object.keys(env)
    .sort()
    .map((k) => [k, env[k]])
  const quote = (/** @type {string} */ part) => (/[\s"']/.test(part) ? JSON.stringify(part) : part)
  const source = meta.source ?? 'manual'
  const serverName = meta.serverName ?? 'settings'
  return {
    transport: 'stdio',
    source,
    serverName,
    command,
    args,
    env,
    hiddenEnvNames: meta.hiddenEnvNames ?? [],
    serverHint,
    key: JSON.stringify(['stdio', source, serverName, command, args, sortedEnv, serverHint]),
    secrets,
    displayTarget: redact([command, ...args].map(quote).join(' '), secrets),
  }
}

// ---- Kettu MCP library auto-discovery (via list_mcp_servers / read_mcp_server)

/**
 * Checks whether a Kettu MCP server's project filter applies to projectRoot.
 * @param {unknown} projectsField
 * @param {string} projectRoot
 */
function serverMatchesProject(projectsField, projectRoot) {
  if (!projectRoot || !isRecord(projectsField)) return true
  const mode = projectsField.mode
  const paths = Array.isArray(projectsField.paths)
    ? projectsField.paths.filter((p) => typeof p === 'string').map(normalizePath)
    : []
  const norm = normalizePath(projectRoot)
  if (!norm) return true
  if (mode === 'only') return paths.includes(norm)
  if (mode === 'except') return !paths.includes(norm)
  return true
}

/**
 * Extracts env/header variable names whose values are hidden by Kettu's sandbox.
 * @param {unknown} valuesField
 * @returns {string[]}
 */
function extractHiddenEnvNames(valuesField) {
  if (!Array.isArray(valuesField)) return []
  /** @type {string[]} */
  const hidden = []
  for (const raw of valuesField) {
    if (typeof raw !== 'string') continue
    const colon = raw.indexOf(':')
    if (colon <= 0) continue
    const name = raw.slice(0, colon).trim()
    const desc = raw.slice(colon + 1).toLowerCase()
    if (
      desc.includes('in the key store') ||
      desc.includes('not shown') ||
      desc.includes('secret')
    ) {
      hidden.push(name)
    }
  }
  return [...new Set(hidden)]
}

/**
 * Scans Kettu's MCP library via official tools (list_mcp_servers + read_mcp_server),
 * ranking Stdio BCE/Magpie servers ahead of HTTP servers.
 * @param {string} projectRoot
 * @param {string} serverHint
 * @returns {Promise<KettuDiscovery>}
 */
async function discoverFromKettu(projectRoot, serverHint) {
  let listed
  try {
    listed = await within(
      kettu.call('tools.call', 'list_mcp_servers', {}),
      KETTU_DISCOVER_TIMEOUT_MS,
      null,
    )
  } catch {
    return { runnableSpecs: [], blockedCandidates: [], scannedCount: 0 }
  }
  if (!listed || listed.failed || !isRecord(listed.data) || !Array.isArray(listed.data.servers)) {
    return { runnableSpecs: [], blockedCandidates: [], scannedCount: 0 }
  }

  const allServers = listed.data.servers.filter(isRecord)
  const enabled = allServers
    .filter((item) => item.on === true && serverMatchesProject(item.projects, projectRoot))
    .slice(0, MAX_KETTU_SERVERS_TO_READ)

  const readResults = await Promise.all(
    enabled.map(async (item) => {
      const id = typeof item.id === 'string' && item.id ? item.id : String(item.name ?? '')
      if (!id) return null
      try {
        const res = await within(
          kettu.call('tools.call', 'read_mcp_server', { server: id }),
          KETTU_DISCOVER_TIMEOUT_MS,
          null,
        )
        if (!res || res.failed || !isRecord(res.data)) return null
        return res.data
      } catch {
        return null
      }
    }),
  )

  const hintLower = serverHint.toLowerCase()
  /** @type {{ score: number, spec: StdioSpec }[]} */
  const rankedStdio = []
  /** @type {{ score: number, blocked: BlockedCandidate }[]} */
  const rankedBlocked = []

  for (const data of readResults) {
    if (!data) continue
    const type = data.type === 'stdio' ? 'stdio' : data.type === 'http' ? 'http' : ''
    const name = typeof data.name === 'string' ? data.name : ''
    const title = typeof data.title === 'string' ? data.title : ''
    const target = typeof data.target === 'string' ? data.target.trim() : ''
    if (!type || !target) continue

    const tools = Array.isArray(data.toolList)
      ? data.toolList
          .filter((item) => isRecord(item) && item.off !== true && typeof item.name === 'string')
          .map((item) => String(item.name))
      : []

    const hasEnhance = tools.some(
      (tName) => tName === ENHANCE_TOOL || (tName.endsWith(ENHANCE_SUFFIX) && tName.length > ENHANCE_SUFFIX.length),
    )
    const hasHub = tools.includes(FIND_TOOLS) && tools.includes(CALL_TOOL)
    const combined = `${name} ${title} ${target}`
    const nameMentionsBce = /\bbce\b|bce[-_]?tool|better[-_ ]?context/i.test(combined)
    const nameMentionsHub = /magpie|mcp[-_ ]?hub|gateway/i.test(combined)
    const hintExact =
      Boolean(hintLower) && (name.toLowerCase() === hintLower || title.toLowerCase() === hintLower)
    const hintPartial = Boolean(hintLower) && combined.toLowerCase().includes(hintLower)

    const relevant = hintExact || hintPartial || hasEnhance || hasHub || nameMentionsBce || nameMentionsHub
    if (!relevant) continue

    let score = 0
    if (hintExact) score += 100
    else if (hintPartial) score += 60
    if (hasEnhance) score += 50
    if (nameMentionsBce) score += 30
    if (hasHub) score += 20
    if (nameMentionsHub) score += 10

    const hiddenEnvNames = extractHiddenEnvNames(data.values)
    const label = name || title || target

    if (type === 'stdio') {
      if (target.includes(KETTU_REDACTED)) {
        rankedBlocked.push({
          score: score + 1000,
          blocked: {
            kind: 'stdio_redacted',
            serverName: label,
            target,
            hiddenEnvNames,
          },
        })
        continue
      }
      const parts = splitCommandLine(target)
      if (parts.length === 0) continue
      const [command, ...args] = parts
      const spec = buildStdioSpec(command, args, {}, serverHint, {
        source: 'kettu-auto',
        serverName: label,
        hiddenEnvNames,
      })
      // Prefer stdio entries with zero hidden env vars ahead of ones that may need hidden secrets.
      rankedStdio.push({ score: score + (hiddenEnvNames.length === 0 ? 15 : 0), spec })
    } else {
      rankedBlocked.push({
        score,
        blocked: {
          kind: 'http_needs_url',
          serverName: label,
          target,
          hiddenEnvNames,
        },
      })
    }
  }

  rankedStdio.sort((a, b) => b.score - a.score)
  rankedBlocked.sort((a, b) => b.score - a.score)

  return {
    runnableSpecs: rankedStdio.map((item) => item.spec),
    blockedCandidates: rankedBlocked.map((item) => item.blocked),
    scannedCount: enabled.length,
  }
}

/**
 * Reads a UTF-8 file in chunks via Kettu's files.read API (handles files > 256 KB).
 * @param {string} filePath
 * @returns {Promise<string | null>}
 */
async function readWholeFile(filePath) {
  let whole = ''
  /** @type {number | null} */
  let offset = 0
  /** @type {string | null} */
  let version = null
  for (let tries = 0; tries < 2; tries += 1) {
    whole = ''
    offset = 0
    version = null
    let restarted = false
    while (offset !== null) {
      const part = await kettu.call('files.read', { path: filePath, offset })
      if (version !== null && part.version !== version) {
        restarted = true
        break
      }
      version = part.version
      whole += part.text ?? ''
      if (whole.length > MAX_MAGPIE_FILE_BYTES) return null
      offset = part.nextOffset
    }
    if (!restarted) return whole
  }
  return null
}

/** @param {unknown} value @returns {string[]} */
function stringArray(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
}

/** @param {unknown} value @returns {Record<string, string>} */
function stringRecord(value) {
  /** @type {Record<string, string>} */
  const out = {}
  if (!isRecord(value)) return out
  for (const [k, v] of Object.entries(value)) {
    if (typeof v === 'string') out[k] = v
  }
  return out
}

/**
 * Discovers BCE MCP entries from Magpie's ~/.config/magpie/library.json via files.read.
 * @param {string} serverHint
 * @returns {Promise<{ runnableSpecs: StdioSpec[], blockedCandidates: BlockedCandidate[] }>}
 */
async function discoverFromMagpie(serverHint) {
  /** @type {Record<string, unknown> | null} */
  let parsed = null
  for (const filePath of MAGPIE_LIBRARY_PATHS) {
    let raw = null
    try {
      raw = await within(readWholeFile(filePath), KETTU_DISCOVER_TIMEOUT_MS, null)
    } catch {
      raw = null
    }
    if (!raw) continue
    try {
      const json = JSON.parse(raw)
      if (isRecord(json) && Array.isArray(json.mcp)) {
        parsed = json
        break
      }
    } catch {
      // Try next candidate path.
    }
  }
  if (!parsed || !Array.isArray(parsed.mcp)) {
    return { runnableSpecs: [], blockedCandidates: [] }
  }

  const hintLower = serverHint.toLowerCase()
  /** @type {{ score: number, spec: StdioSpec }[]} */
  const rankedStdio = []
  /** @type {{ score: number, blocked: BlockedCandidate }[]} */
  const rankedBlocked = []

  for (const entry of parsed.mcp) {
    if (!isRecord(entry)) continue
    if (entry.enabled === false || entry.disabled === true) continue
    const name = typeof entry.name === 'string' ? entry.name.trim() : ''
    if (!name) continue

    const rawTransport = String(entry.type ?? entry.transport ?? '').trim().toLowerCase()
    const isHttp =
      rawTransport === 'http' ||
      rawTransport === 'streamable-http' ||
      rawTransport === 'streamable_http' ||
      (typeof entry.url === 'string' && /^https?:\/\//i.test(entry.url.trim()))
    const isStdio =
      !isHttp &&
      (rawTransport === 'stdio' ||
        (typeof entry.command === 'string' && entry.command.trim().length > 0))

    if (!isStdio && !isHttp) continue

    const command = isStdio && typeof entry.command === 'string' ? entry.command.trim() : ''
    const args = isStdio ? stringArray(entry.args) : []
    const url = isHttp && typeof entry.url === 'string' ? entry.url.trim() : ''

    const combined = `${name} ${command} ${args.join(' ')} ${url}`
    const hintExact = Boolean(hintLower) && name.toLowerCase() === hintLower
    const hintPartial = Boolean(hintLower) && combined.toLowerCase().includes(hintLower)
    const mentionsBce =
      /\bbce\b|bce[-_]?tool|better[-_ ]?context/i.test(combined) ||
      (isStdio && mentionsBceTool(command, args))

    if (!hintExact && !hintPartial && !mentionsBce) continue

    let score = 0
    if (hintExact) score += 100
    else if (hintPartial) score += 60
    if (mentionsBce) score += 40

    if (isStdio && command) {
      const spec = buildStdioSpec(command, args, stringRecord(entry.env), serverHint, {
        source: 'magpie-auto',
        serverName: `${name} (Magpie)`,
      })
      rankedStdio.push({ score, spec })
    } else if (isHttp && url) {
      const httpSecrets = []
      collectUrlSecrets(url, httpSecrets)
      rankedBlocked.push({
        score,
        blocked: {
          kind: 'http_needs_url',
          serverName: `${name} (Magpie)`,
          target: redact(url, httpSecrets),
          hiddenEnvNames: [],
        },
      })
    }
  }

  rankedStdio.sort((a, b) => b.score - a.score)
  rankedBlocked.sort((a, b) => b.score - a.score)
  return {
    runnableSpecs: rankedStdio.map((item) => item.spec),
    blockedCandidates: rankedBlocked.map((item) => item.blocked),
  }
}

/**
 * Reads plugin settings and resolves either auto-discovery mode or a manual LaunchSpec.
 * @param {string} [projectRoot]
 */
async function loadConfig(projectRoot = '') {
  const [rawTransport, serverHintRaw] = await Promise.all([
    kettu.call('settings.get', 'transport'),
    kettu.call('settings.get', 'serverHint'),
  ])
  const mode = rawTransport === 'http' ? 'http' : rawTransport === 'stdio' ? 'stdio' : 'auto'
  const serverHint = String(serverHintRaw ?? '').trim()

  if (mode === 'auto') {
    const [kettuFound, magpieFound] = await Promise.all([
      discoverFromKettu(projectRoot, serverHint),
      discoverFromMagpie(serverHint),
    ])
    return {
      mode: /** @type {const} */ ('auto'),
      serverHint,
      discovery: {
        runnableSpecs: [...kettuFound.runnableSpecs, ...magpieFound.runnableSpecs],
        blockedCandidates: [...kettuFound.blockedCandidates, ...magpieFound.blockedCandidates],
        scannedCount: kettuFound.scannedCount,
      },
    }
  }

  if (mode === 'http') {
    const [rawUrl, rawToken, rawHeaderName] = await Promise.all([
      kettu.call('settings.get', 'httpUrl'),
      kettu.call('settings.secret', 'httpToken'),
      kettu.call('settings.get', 'httpHeaderName'),
    ])
    const url = String(rawUrl ?? '').trim()
    if (!url) {
      return {
        mode: /** @type {const} */ ('http'),
        serverHint,
        ok: /** @type {const} */ (false),
        reason: /** @type {const} */ ('notConfiguredHttp'),
      }
    }
    /** @type {Record<string, string>} */
    const headers = {}
    const token = typeof rawToken === 'string' ? rawToken.trim() : ''
    const headerName = String(rawHeaderName ?? '').trim()
    if (token) {
      if (headerName) {
        headers[headerName] = token
      } else {
        headers.Authorization = /^(?:Bearer|Basic|Token)\s+/i.test(token) ? token : `Bearer ${token}`
      }
    }
    return {
      mode: /** @type {const} */ ('http'),
      serverHint,
      ok: /** @type {const} */ (true),
      spec: buildHttpSpec(url, headers, serverHint),
    }
  }

  const [rawCommand, rawEnvKey, rawSecret] = await Promise.all([
    kettu.call('settings.get', 'stdioCommand'),
    kettu.call('settings.get', 'stdioEnvKey'),
    kettu.call('settings.secret', 'stdioSecret'),
  ])
  const parts = splitCommandLine(String(rawCommand ?? '').trim())
  if (parts.length === 0) {
    return {
      mode: /** @type {const} */ ('stdio'),
      serverHint,
      ok: /** @type {const} */ (false),
      reason: /** @type {const} */ ('notConfiguredStdio'),
    }
  }
  const [command, ...args] = parts
  /** @type {Record<string, string>} */
  const env = {}
  const envKey = String(rawEnvKey ?? '').trim()
  const secret = typeof rawSecret === 'string' ? rawSecret.trim() : ''
  if (envKey && secret) env[envKey] = secret
  return {
    mode: /** @type {const} */ ('stdio'),
    serverHint,
    ok: /** @type {const} */ (true),
    spec: buildStdioSpec(command, args, env, serverHint),
  }
}

// ---- MCP error classes & protocol helpers

class McpTimeoutError extends Error {
  /** @param {string} message */
  constructor(message) {
    super(message)
    this.name = 'McpTimeoutError'
  }
}

class McpExitError extends Error {
  /** @param {string} message @param {{ sessionExpired?: boolean }} [options] */
  constructor(message, options) {
    super(message)
    this.name = 'McpExitError'
    this.sessionExpired = options?.sessionExpired === true
  }
}

/** @param {unknown} result */
function extractToolResult(result) {
  if (!isRecord(result)) return { text: '', isError: true }
  const content = Array.isArray(result.content) ? result.content : []
  const text = content
    .map((item) => (isRecord(item) && item.type === 'text' && typeof item.text === 'string' ? item.text : ''))
    .filter((part) => part.length > 0)
    .join('\n')
    .trim()
  return { text, isError: result.isError === true }
}

/** @param {unknown} listed @param {Set<string>} out */
function collectToolNames(listed, out) {
  const tools = isRecord(listed) && Array.isArray(listed.tools) ? listed.tools : []
  for (const tool of tools) {
    if (isRecord(tool) && typeof tool.name === 'string' && tool.name.length > 0) {
      out.add(tool.name)
    }
  }
  return isRecord(listed) && typeof listed.nextCursor === 'string' && listed.nextCursor.length > 0
    ? listed.nextCursor
    : undefined
}

/**
 * @param {(method: string, params: Record<string, unknown>, timeoutMs: number) => Promise<unknown>} requestFn
 * @param {number} deadline
 */
async function listAllTools(requestFn, deadline) {
  /** @type {Set<string>} */
  const names = new Set()
  /** @type {string | undefined} */
  let cursor
  for (let page = 0; page < MAX_TOOL_LIST_PAGES; page += 1) {
    const remaining = deadline - Date.now()
    if (remaining <= 0) throw new McpTimeoutError('tools/list timed out')
    const listed = await requestFn('tools/list', cursor ? { cursor } : {}, remaining)
    const next = collectToolNames(listed, names)
    if (!next || next === cursor) break
    cursor = next
  }
  return names
}

/** @param {string} text */
function classifyFailure(text) {
  const lower = String(text ?? '').toLowerCase()
  if (lower.includes('not managed by git') || lower.includes('not a git repository')) return 'not_git'
  if (lower.includes('too large to index') || (lower.includes('exceeds the') && lower.includes('mb'))) {
    return 'too_large'
  }
  if (lower.includes('timed out') || lower.includes('timeout') || lower.includes('tool call aborted')) {
    return 'timeout'
  }
  return undefined
}

/** @param {{ text: string, isError: boolean }} result */
function isFailure(result) {
  return result.isError || result.text.startsWith('Error:')
}

/** @param {string} text */
function isHubToolMissing(text) {
  const lower = String(text ?? '').toLowerCase()
  return (
    lower.includes('unknown tool') ||
    lower.includes('tool not found') ||
    lower.includes('no tool named')
  )
}

/** @param {string} text @returns {string[]} */
function extractHubToolNames(text) {
  /** @type {string[]} */
  const found = []
  /** @type {Set<string>} */
  const seen = new Set()
  const add = (/** @type {unknown} */ value) => {
    if (typeof value !== 'string') return
    const trimmed = value.trim()
    if (!trimmed || seen.has(trimmed)) return
    seen.add(trimmed)
    found.push(trimmed)
  }

  const start = text.indexOf('[')
  const end = text.lastIndexOf(']')
  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(text.slice(start, end + 1))
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (isRecord(item)) add(item.name)
        }
      }
    } catch {
      // Fall through to bullet parsing.
    }
  }

  for (const line of text.split('\n')) {
    const match = /^\s*[-*]\s+([A-Za-z0-9_.:/-]+)(?:\s*:|\s|$)/.exec(line)
    if (match) add(match[1])
  }
  return found
}

/** @param {string} name @param {string} target */
function matchHubTool(name, target) {
  if (name === target) return { matched: true, server: undefined }
  const suffix = `__${target}`
  if (name.endsWith(suffix) && name.length > suffix.length) {
    return { matched: true, server: name.slice(0, name.length - suffix.length) }
  }
  return { matched: false, server: undefined }
}

/**
 * @typedef {{
 *   mode: 'direct' | 'prefixed' | 'proxy',
 *   enhance: string,
 *   search?: string,
 * }} ResolvedTarget
 */

/** @param {Set<string>} tools @param {string} serverHint @returns {ResolvedTarget | null} */
function pickDirectOrPrefixed(tools, serverHint) {
  const hintLower = serverHint.toLowerCase()
  if (hintLower) {
    for (const name of tools) {
      if (name.endsWith(ENHANCE_SUFFIX) && name.length > ENHANCE_SUFFIX.length) {
        const prefix = name.slice(0, name.length - ENHANCE_SUFFIX.length)
        if (prefix.toLowerCase() === hintLower) {
          const searchName = `${prefix}${SEARCH_SUFFIX}`
          return {
            mode: 'prefixed',
            enhance: name,
            ...(tools.has(searchName) ? { search: searchName } : {}),
          }
        }
      }
    }
  }
  if (tools.has(ENHANCE_TOOL)) {
    return {
      mode: 'direct',
      enhance: ENHANCE_TOOL,
      ...(tools.has(SEARCH_TOOL) ? { search: SEARCH_TOOL } : {}),
    }
  }
  /** @type {{ name: string, prefix: string }[]} */
  const prefixed = []
  for (const name of tools) {
    if (name.endsWith(ENHANCE_SUFFIX) && name.length > ENHANCE_SUFFIX.length) {
      prefixed.push({ name, prefix: name.slice(0, name.length - ENHANCE_SUFFIX.length) })
    }
  }
  if (prefixed.length === 0) return null
  const chosen =
    (hintLower ? prefixed.find((item) => item.prefix.toLowerCase().includes(hintLower)) : undefined) ??
    prefixed.find((item) => item.prefix.toLowerCase().includes('bce')) ??
    prefixed[0]
  const searchName = `${chosen.prefix}${SEARCH_SUFFIX}`
  return {
    mode: 'prefixed',
    enhance: chosen.name,
    ...(tools.has(searchName) ? { search: searchName } : {}),
  }
}

/** @param {string[]} names @param {string} serverHint */
function pickHubEnhance(names, serverHint) {
  /** @type {{ name: string, server: string | undefined }[]} */
  const candidates = []
  for (const name of names) {
    const match = matchHubTool(name, ENHANCE_TOOL)
    if (match.matched) candidates.push({ name, server: match.server })
  }
  if (candidates.length === 0) return null
  const hintLower = serverHint.toLowerCase()
  if (hintLower) {
    const exact = candidates.find((item) => item.server?.toLowerCase() === hintLower)
    if (exact) return exact
    const partial = candidates.find((item) => item.server?.toLowerCase().includes(hintLower))
    if (partial) return partial
  }
  return candidates.find((item) => item.server?.toLowerCase().includes('bce')) ?? candidates[0]
}

/** @param {string[]} names @param {string | undefined} server */
function pickHubSearch(names, server) {
  const expected = server === undefined ? SEARCH_TOOL : `${server}__${SEARCH_TOOL}`
  if (names.includes(expected)) return expected
  for (const name of names) {
    const match = matchHubTool(name, SEARCH_TOOL)
    if (match.matched && match.server === server) return name
  }
  return undefined
}

/** @param {string} raw @param {number} expectedId */
function parseHttpJsonRpc(raw, expectedId) {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const parsed = JSON.parse(trimmed)
    if (Array.isArray(parsed)) {
      return parsed.find((item) => isRecord(item) && item.id === expectedId) ?? parsed[0] ?? null
    }
    return isRecord(parsed) ? parsed : null
  }
  /** @type {Record<string, unknown> | null} */
  let lastMessage = null
  for (const block of raw.split(/\r?\n\r?\n/)) {
    const dataLines = []
    for (const line of block.split(/\r?\n/)) {
      if (!line.startsWith('data:')) continue
      const value = line.slice(5)
      dataLines.push(value.startsWith(' ') ? value.slice(1) : value)
    }
    if (dataLines.length === 0) continue
    const payload = dataLines.join('\n').trim()
    if (!payload || payload === '[DONE]') continue
    try {
      const parsed = JSON.parse(payload)
      if (isRecord(parsed)) {
        if (parsed.id === expectedId) return parsed
        if ('result' in parsed || 'error' in parsed) lastMessage = parsed
      }
    } catch {
      // Ignore non-JSON SSE chunks.
    }
  }
  return lastMessage
}

// ---- Streamable HTTP MCP Client (via kettu network.open / network.read)

class KettuHttpMcpClient {
  /** @param {HttpSpec} spec @param {() => void} onExit */
  constructor(spec, onExit) {
    this.url = spec.url
    this.headers = spec.headers
    this.onExit = onExit
    /** @type {string | null} */
    this.sessionId = null
    this.nextId = 1
    this.connected = false
    this.closed = false
    /** @type {Set<string>} */
    this.toolNames = new Set()
  }

  get alive() {
    return this.connected && !this.closed
  }

  get tools() {
    return this.toolNames
  }

  get stderr() {
    return ''
  }

  /** @param {number} timeoutMs */
  async start(timeoutMs) {
    const deadline = Date.now() + timeoutMs
    await this.request(
      'initialize',
      {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: {},
        clientInfo: { name: CLIENT_NAME, version: CLIENT_VERSION },
      },
      Math.max(1000, deadline - Date.now()),
    )
    await this.notify(
      'notifications/initialized',
      {},
      Math.min(5000, Math.max(1000, deadline - Date.now())),
    )
    this.toolNames = await listAllTools(
      (method, params, ms) => this.request(method, params, ms),
      deadline,
    )
    this.connected = true
  }

  /** @param {string} name @param {Record<string, unknown>} args @param {number} timeoutMs */
  async callTool(name, args, timeoutMs) {
    const result = await this.request('tools/call', { name, arguments: args }, timeoutMs)
    return extractToolResult(result)
  }

  async close() {
    if (this.closed) return
    this.closed = true
    this.connected = false
    this.onExit()
  }

  buildHeaders() {
    /** @type {Record<string, string>} */
    const headers = {
      ...this.headers,
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
    }
    if (this.sessionId) headers['mcp-session-id'] = this.sessionId
    return headers
  }

  /** @param {string} method @param {Record<string, unknown>} params @param {number} timeoutMs */
  async notify(method, params, timeoutMs) {
    const headerTimeout = Math.max(1000, Math.min(300_000, Math.floor(timeoutMs)))
    let handle = null
    try {
      const answer = await kettu.call('network.open', this.url, {
        method: 'POST',
        headers: this.buildHeaders(),
        body: JSON.stringify({ jsonrpc: '2.0', method, params }),
        timeoutMs: headerTimeout,
      })
      handle = answer.handle
      const sid = answer.headers?.['mcp-session-id']
      if (typeof sid === 'string' && sid.trim()) this.sessionId = sid.trim()
    } catch {
      // Best-effort notification.
    } finally {
      if (handle) await kettu.call('network.close', handle).catch(() => {})
    }
  }

  /** @param {string} method @param {Record<string, unknown>} params @param {number} timeoutMs */
  async request(method, params, timeoutMs) {
    if (this.closed) throw new McpExitError('HTTP MCP client is closed')
    const id = this.nextId
    this.nextId += 1
    const deadline = Date.now() + Math.max(1000, timeoutMs)
    const headerTimeout = Math.max(1000, Math.min(300_000, Math.floor(deadline - Date.now())))

    let answer
    try {
      answer = await kettu.call('network.open', this.url, {
        method: 'POST',
        headers: this.buildHeaders(),
        body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
        timeoutMs: headerTimeout,
      })
    } catch (error) {
      const msg = errorText(error)
      if (/timed?\s*out|timeout|aborted/i.test(msg)) {
        throw new McpTimeoutError(`${method} timed out`)
      }
      throw new McpExitError(msg)
    }

    const handle = answer.handle
    let closedHandle = false
    const closeHandle = async () => {
      if (closedHandle || !handle) return
      closedHandle = true
      await kettu.call('network.close', handle).catch(() => {})
    }

    try {
      const sid = answer.headers?.['mcp-session-id']
      if (typeof sid === 'string' && sid.trim()) this.sessionId = sid.trim()

      const status = Number(answer.status ?? 0)
      if (status < 200 || status >= 300) {
        const snippet = await this.readSnippet(handle, Math.min(deadline, Date.now() + 3000), 1024)
        const sessionExpired = (status === 404 || status === 410) && this.sessionId !== null
        if (sessionExpired) this.sessionId = null
        throw new McpExitError(
          `HTTP ${status}${snippet ? `: ${snippet}` : ''}`,
          { sessionExpired },
        )
      }

      const contentType = String(answer.headers?.['content-type'] ?? '').toLowerCase()
      const isSse = contentType.includes('text/event-stream')
      let body = ''
      let sseRest = ''
      /** @type {Record<string, unknown> | null} */
      let sseMatch = null

      for (;;) {
        const remaining = deadline - Date.now()
        if (remaining <= 0) {
          throw new McpTimeoutError(`${method} timed out`)
        }
        const readResult = await within(
          kettu.call('network.read', handle).then((value) => ({ timedOut: false, value })),
          remaining,
          { timedOut: true, value: null },
        )
        if (readResult.timedOut || !readResult.value) {
          await closeHandle()
          throw new McpTimeoutError(`${method} timed out`)
        }
        const part = readResult.value
        if (part.data) {
          if (body.length + part.data.length > MAX_HTTP_BODY_CHARS) {
            throw new McpExitError('HTTP MCP response exceeded size limit')
          }
          body += part.data
          if (isSse) {
            const blocks = (sseRest + part.data).split(/\r?\n\r?\n/)
            sseRest = blocks.pop() ?? ''
            for (const block of blocks) {
              const found = parseHttpJsonRpc(block, id)
              if (found && found.id === id) {
                sseMatch = found
                break
              }
            }
            if (sseMatch) break
          }
        }
        if (part.done) {
          closedHandle = true
          break
        }
      }

      const message = sseMatch ?? parseHttpJsonRpc(body, id)
      if (!message) throw new McpExitError(`Empty or invalid JSON-RPC response for ${method}`)
      if (isRecord(message.error)) {
        const errMsg = typeof message.error.message === 'string' ? message.error.message : 'MCP error'
        throw new Error(errMsg)
      }
      return message.result
    } finally {
      await closeHandle()
    }
  }

  /** @param {string} handle @param {number} deadline @param {number} maxChars */
  async readSnippet(handle, deadline, maxChars) {
    let out = ''
    try {
      while (out.length < maxChars) {
        const remaining = deadline - Date.now()
        if (remaining <= 0) break
        const readResult = await within(
          kettu.call('network.read', handle).then((value) => ({ timedOut: false, value })),
          remaining,
          { timedOut: true, value: null },
        )
        if (readResult.timedOut || !readResult.value) break
        const part = readResult.value
        if (part.data) out += part.data
        if (part.done) break
      }
    } catch {
      // Ignore error body read failures.
    }
    return out.trim().slice(0, maxChars)
  }
}

// ---- Stdio MCP Client (via kettu process.start / process.write / events)

/** @type {Map<string, KettuStdioMcpClient>} */
const activeStdioClients = new Map()

class KettuStdioMcpClient {
  /** @param {StdioSpec} spec @param {() => void} onExit */
  constructor(spec, onExit) {
    this.spec = spec
    this.onExit = onExit
    /** @type {string | null} */
    this.procId = null
    /** @type {Map<number, { resolve: (v: unknown) => void, reject: (e: Error) => void, timer: ReturnType<typeof setTimeout> }>} */
    this.pending = new Map()
    this.nextId = 1
    this.buffer = ''
    this.stderrTail = ''
    this.exited = false
    /** @type {Set<string>} */
    this.toolNames = new Set()
    /** @type {((err: Error) => void) | null} */
    this.startReject = null
  }

  get alive() {
    return this.procId !== null && !this.exited
  }

  get tools() {
    return this.toolNames
  }

  get stderr() {
    return this.stderrTail.trim()
  }

  /** @param {number} timeoutMs */
  async start(timeoutMs) {
    const deadline = Date.now() + timeoutMs
    const started = await kettu.call('process.start', {
      command: this.spec.command,
      args: this.spec.args,
      ...(Object.keys(this.spec.env).length > 0 ? { env: this.spec.env } : {}),
    })
    this.procId = started.id
    activeStdioClients.set(started.id, this)

    const exitPromise = new Promise((_resolve, reject) => {
      this.startReject = reject
    })
    exitPromise.catch(() => {})

    const handshake = (async () => {
      await this.request(
        'initialize',
        {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: {},
          clientInfo: { name: CLIENT_NAME, version: CLIENT_VERSION },
        },
        Math.max(1000, deadline - Date.now()),
      )
      this.notify('notifications/initialized', {})
      this.toolNames = await listAllTools(
        (method, params, ms) => this.request(method, params, ms),
        deadline,
      )
    })()

    try {
      await Promise.race([handshake, exitPromise])
    } finally {
      this.startReject = null
    }
  }

  /** @param {string} name @param {Record<string, unknown>} args @param {number} timeoutMs */
  async callTool(name, args, timeoutMs) {
    const result = await this.request('tools/call', { name, arguments: args }, timeoutMs)
    return extractToolResult(result)
  }

  async close() {
    const id = this.procId
    if (!id || this.exited) return
    this.handleExit('MCP process was stopped')
    await kettu.call('process.write', { id, text: '', end: true }).catch(() => {})
    await kettu.call('process.kill', { id }).catch(() => {})
  }

  /** @param {string} method @param {Record<string, unknown>} params @param {number} timeoutMs */
  request(method, params, timeoutMs) {
    if (!this.procId || this.exited) {
      return Promise.reject(new McpExitError('MCP process is not running'))
    }
    const id = this.nextId
    this.nextId += 1
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        this.notify('notifications/cancelled', { requestId: id, reason: 'timeout' })
        reject(new McpTimeoutError(`${method} timed out`))
      }, Math.max(1000, timeoutMs))
      this.pending.set(id, { resolve, reject, timer })
      this.write({ jsonrpc: '2.0', id, method, params }).catch((error) => {
        if (!this.pending.has(id)) return
        this.pending.delete(id)
        clearTimeout(timer)
        reject(new McpExitError(errorText(error)))
      })
    })
  }

  /** @param {string} method @param {Record<string, unknown>} params */
  notify(method, params) {
    void this.write({ jsonrpc: '2.0', method, params }).catch(() => {})
  }

  /** @param {Record<string, unknown>} message */
  async write(message) {
    if (!this.procId || this.exited) return
    await kettu.call('process.write', { id: this.procId, text: `${JSON.stringify(message)}\n` })
  }

  /** @param {'stdout' | 'stderr'} stream @param {string} text */
  onOutput(stream, text) {
    if (this.exited) return
    if (stream === 'stderr') {
      this.stderrTail = (this.stderrTail + text).slice(-STDERR_TAIL_CHARS)
      return
    }
    this.buffer += text
    let nl = this.buffer.indexOf('\n')
    while (nl !== -1) {
      const line = this.buffer.slice(0, nl).trim()
      this.buffer = this.buffer.slice(nl + 1)
      if (line.length > 0) this.onLine(line)
      nl = this.buffer.indexOf('\n')
    }
  }

  /** @param {string} line */
  onLine(line) {
    let message
    try {
      message = JSON.parse(line)
    } catch {
      return
    }
    if (!isRecord(message)) return
    const id = message.id
    if (typeof message.method === 'string') {
      if (id !== undefined && id !== null) this.answerServerRequest(id, message.method)
      return
    }
    if (typeof id !== 'number') return
    const pending = this.pending.get(id)
    if (!pending) return
    this.pending.delete(id)
    clearTimeout(pending.timer)
    if (isRecord(message.error)) {
      const msg = typeof message.error.message === 'string' ? message.error.message : 'MCP error'
      pending.reject(new Error(msg))
    } else {
      pending.resolve(message.result)
    }
  }

  /** @param {unknown} id @param {string} method */
  answerServerRequest(id, method) {
    if (method === 'ping') {
      void this.write({ jsonrpc: '2.0', id, result: {} }).catch(() => {})
    } else if (method === 'roots/list') {
      void this.write({ jsonrpc: '2.0', id, result: { roots: [] } }).catch(() => {})
    } else {
      void this.write({
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      }).catch(() => {})
    }
  }

  /** @param {string} reason */
  handleExit(reason) {
    if (this.exited) return
    this.exited = true
    if (this.procId) activeStdioClients.delete(this.procId)
    const err = new McpExitError(reason)
    if (this.startReject) {
      const reject = this.startReject
      this.startReject = null
      reject(err)
    }
    for (const [id, pending] of this.pending) {
      clearTimeout(pending.timer)
      pending.reject(err)
      this.pending.delete(id)
    }
    this.onExit()
  }
}

// ---- BCE Service (auto-discovery + single reusable client + Magpie proxy)

/**
 * @typedef {{
 *   ok: boolean,
 *   testedAt: number,
 *   mode: 'auto' | 'stdio' | 'http',
 *   transport?: 'http' | 'stdio',
 *   serverName?: string,
 *   target: string,
 *   discovery?: 'direct' | 'prefixed' | 'proxy',
 *   enhanceTool?: string,
 *   searchTool?: string,
 *   durationMs: number,
 *   code?: string,
 *   detail?: string,
 *   hiddenEnvNames?: string[],
 *   scannedCount?: number,
 * }} ConnectionTestResult
 */

class BceService {
  constructor() {
    /** @type {KettuHttpMcpClient | KettuStdioMcpClient | null} */
    this.client = null
    this.clientKey = ''
    /** @type {Promise<KettuHttpMcpClient | KettuStdioMcpClient> | null} */
    this.starting = null
    /** @type {Map<string, ResolvedTarget>} */
    this.hubTargetCache = new Map()
    this.inflight = 0
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    this.idleTimer = undefined
    /** @type {Promise<unknown>} */
    this.queue = Promise.resolve()
  }

  get hasActiveClient() {
    return Boolean(this.client?.alive)
  }

  async reset() {
    this.hubTargetCache.clear()
    await this.stopClient()
  }

  /** @param {LaunchSpec} spec */
  async ensureClient(spec) {
    if (this.client?.alive && this.clientKey === spec.key) return this.client
    if (this.starting && this.clientKey === spec.key) return await this.starting

    await this.stopClient()
    const key = spec.key
    this.clientKey = key
    const startTimeout =
      spec.transport === 'http' ? HTTP_START_TIMEOUT_MS : STDIO_START_TIMEOUT_MS

    const promise = (async () => {
      const client =
        spec.transport === 'http'
          ? new KettuHttpMcpClient(spec, () => {
              if (this.client === client) {
                this.client = null
                this.clientKey = ''
              }
            })
          : new KettuStdioMcpClient(spec, () => {
              if (this.client === client) {
                this.client = null
                this.clientKey = ''
              }
            })
      try {
        await client.start(startTimeout)
        if (this.clientKey !== key) {
          await client.close()
          throw new McpExitError('Configuration changed while connecting')
        }
        this.client = client
        return client
      } catch (error) {
        await client.close()
        if (this.clientKey === key) this.clientKey = ''
        throw error
      }
    })()

    this.starting = promise
    try {
      return await promise
    } finally {
      if (this.starting === promise) this.starting = null
    }
  }

  async stopClient() {
    clearTimeout(this.idleTimer)
    this.idleTimer = undefined
    const client = this.client
    this.client = null
    this.clientKey = ''
    if (client) await client.close()
  }

  scheduleIdle() {
    clearTimeout(this.idleTimer)
    if (this.inflight > 0 || !this.client) return
    this.idleTimer = setTimeout(() => {
      if (this.inflight === 0) void this.stopClient()
    }, IDLE_MS)
  }

  /** @param {KettuHttpMcpClient | KettuStdioMcpClient} client @param {LaunchSpec} spec @param {boolean} bypassCache */
  async discoverHubTarget(client, spec, bypassCache) {
    if (!bypassCache && this.hubTargetCache.has(spec.key)) {
      return { target: /** @type {ResolvedTarget} */ (this.hubTargetCache.get(spec.key)), fromCache: true }
    }
    /** @type {string[]} */
    let enhanceNames = []
    try {
      const res = await client.callTool(FIND_TOOLS, { query: ENHANCE_TOOL }, HUB_DISCOVER_TIMEOUT_MS)
      if (!isFailure(res)) enhanceNames = extractHubToolNames(res.text)
    } catch {
      return null
    }
    const enhance = pickHubEnhance(enhanceNames, spec.serverHint)
    if (!enhance) return null

    // Query search_context separately because Magpie find_tools with multiple names may return only one.
    let search = pickHubSearch(enhanceNames, enhance.server)
    if (!search) {
      const searchArgs =
        enhance.server === undefined
          ? { query: SEARCH_TOOL }
          : { server: enhance.server, query: SEARCH_TOOL }
      try {
        const res = await client.callTool(FIND_TOOLS, searchArgs, HUB_DISCOVER_TIMEOUT_MS)
        if (!isFailure(res)) search = pickHubSearch(extractHubToolNames(res.text), enhance.server)
      } catch {
        // Proceed without search_context if lookup fails.
      }
    }

    /** @type {ResolvedTarget} */
    const target = {
      mode: 'proxy',
      enhance: enhance.name,
      ...(search ? { search } : {}),
    }
    this.hubTargetCache.set(spec.key, target)
    return { target, fromCache: false }
  }

  /** @param {LaunchSpec} spec @param {boolean} [forceFresh] */
  async connectAndResolveOne(spec, forceFresh = false) {
    if (forceFresh) {
      this.hubTargetCache.delete(spec.key)
      await this.stopClient()
    }
    const reused = Boolean(this.client?.alive && this.clientKey === spec.key)
    let client
    try {
      client = await this.ensureClient(spec)
    } catch (error) {
      return {
        ok: /** @type {const} */ (false),
        code: 'launch_failed',
        detail: redact(errorText(error), spec.secrets),
      }
    }

    const direct = pickDirectOrPrefixed(client.tools, spec.serverHint)
    if (direct) {
      return {
        ok: /** @type {const} */ (true),
        spec,
        client,
        target: direct,
        fromHubCache: false,
        reused,
      }
    }

    if (client.tools.has(FIND_TOOLS) && client.tools.has(CALL_TOOL)) {
      const discovered = await this.discoverHubTarget(client, spec, forceFresh)
      if (discovered) {
        return {
          ok: /** @type {const} */ (true),
          spec,
          client,
          target: discovered.target,
          fromHubCache: discovered.fromCache,
          reused,
        }
      }
    }

    await this.stopClient()
    return {
      ok: /** @type {const} */ (false),
      code: 'mcp_missing',
      detail: 'Server does not expose enhance_prompt',
    }
  }

  /**
   * Resolves a ready MCP client according to current settings (auto or manual).
   * @param {string} projectRoot
   * @param {boolean} [forceFresh]
   */
  async resolveActive(projectRoot, forceFresh = false) {
    const config = await loadConfig(projectRoot)
    if (config.mode !== 'auto') {
      if (!config.ok) {
        return {
          ok: /** @type {const} */ (false),
          mode: config.mode,
          code: config.reason,
          detail: '',
          target: '',
        }
      }
      const res = await this.connectAndResolveOne(config.spec, forceFresh)
      if (!res.ok) {
        return {
          ok: /** @type {const} */ (false),
          mode: config.mode,
          transport: config.spec.transport,
          serverName: config.spec.serverName,
          target: config.spec.displayTarget,
          code: res.code,
          detail: res.detail,
        }
      }
      return { ...res, mode: config.mode }
    }

    // Auto-detect mode: try runnable Kettu stdio candidates first.
    const { runnableSpecs, blockedCandidates, scannedCount } = config.discovery
    /** @type {{ spec: StdioSpec, code: string, detail: string } | null} */
    let hiddenEnvFailure = null
    /** @type {{ spec: StdioSpec, code: string, detail: string } | null} */
    let lastStdioError = null

    for (const spec of runnableSpecs) {
      const res = await this.connectAndResolveOne(spec, forceFresh)
      if (res.ok) return { ...res, mode: /** @type {const} */ ('auto') }
      if (spec.hiddenEnvNames.length > 0 && !hiddenEnvFailure) {
        hiddenEnvFailure = { spec, code: res.code, detail: res.detail }
      }
      lastStdioError = { spec, code: res.code, detail: res.detail }
    }

    // Surface actionable guidance when Kettu's sandbox hid a secret or blocked a local HTTP URL.
    if (hiddenEnvFailure) {
      return {
        ok: /** @type {const} */ (false),
        mode: /** @type {const} */ ('auto'),
        transport: /** @type {const} */ ('stdio'),
        serverName: hiddenEnvFailure.spec.serverName,
        target: hiddenEnvFailure.spec.displayTarget,
        hiddenEnvNames: hiddenEnvFailure.spec.hiddenEnvNames,
        code: 'auto_stdio_secret',
        detail: hiddenEnvFailure.detail,
      }
    }

    const redactedStdio = blockedCandidates.find((c) => c.kind === 'stdio_redacted')
    if (redactedStdio) {
      return {
        ok: /** @type {const} */ (false),
        mode: /** @type {const} */ ('auto'),
        transport: /** @type {const} */ ('stdio'),
        serverName: redactedStdio.serverName,
        target: redactedStdio.target,
        hiddenEnvNames: redactedStdio.hiddenEnvNames,
        code: 'auto_stdio_secret',
        detail: '',
      }
    }

    const detectedHttp = blockedCandidates.find((c) => c.kind === 'http_needs_url')
    if (detectedHttp) {
      return {
        ok: /** @type {const} */ (false),
        mode: /** @type {const} */ ('auto'),
        transport: /** @type {const} */ ('http'),
        serverName: detectedHttp.serverName,
        target: detectedHttp.target,
        code: 'auto_http_detected',
        detail: '',
      }
    }

    if (lastStdioError) {
      return {
        ok: /** @type {const} */ (false),
        mode: /** @type {const} */ ('auto'),
        transport: /** @type {const} */ ('stdio'),
        serverName: lastStdioError.spec.serverName,
        target: lastStdioError.spec.displayTarget,
        code: lastStdioError.code,
        detail: lastStdioError.detail,
      }
    }

    return {
      ok: /** @type {const} */ (false),
      mode: /** @type {const} */ ('auto'),
      target: '',
      scannedCount,
      code: 'auto_not_found',
      detail: '',
    }
  }

  /** @param {KettuHttpMcpClient | KettuStdioMcpClient} client @param {ResolvedTarget} target @param {string} toolName @param {Record<string, unknown>} args @param {number} timeoutMs */
  invokeTarget(client, target, toolName, args, timeoutMs) {
    if (target.mode === 'proxy') {
      return client.callTool(CALL_TOOL, { name: toolName, arguments: args }, timeoutMs)
    }
    return client.callTool(toolName, args, timeoutMs)
  }

  /** @param {unknown} error @param {KettuHttpMcpClient | KettuStdioMcpClient} client */
  exitDetail(error, client) {
    const base = errorText(error)
    const stderr = client.stderr
    return stderr && !base.includes(stderr) ? `${base} (${clip(stderr, 240)})` : base
  }

  /** @param {string} [projectRoot] @returns {Promise<ConnectionTestResult>} */
  async testConnection(projectRoot = '') {
    const run = this.queue.catch(() => undefined).then(() => this.testConnectionIn(projectRoot))
    this.queue = run
    return /** @type {Promise<ConnectionTestResult>} */ (run)
  }

  /** @param {string} projectRoot @returns {Promise<ConnectionTestResult>} */
  async testConnectionIn(projectRoot) {
    const started = Date.now()
    this.inflight += 1
    clearTimeout(this.idleTimer)
    try {
      const resolved = await this.resolveActive(projectRoot, true)
      if (!resolved.ok) {
        return {
          ok: false,
          testedAt: Date.now(),
          mode: resolved.mode,
          ...(resolved.transport ? { transport: resolved.transport } : {}),
          ...(resolved.serverName ? { serverName: resolved.serverName } : {}),
          target: resolved.target,
          durationMs: Date.now() - started,
          code: resolved.code,
          ...(resolved.detail ? { detail: clip(resolved.detail, 400) } : {}),
          ...(resolved.hiddenEnvNames?.length ? { hiddenEnvNames: resolved.hiddenEnvNames } : {}),
          ...(typeof resolved.scannedCount === 'number' ? { scannedCount: resolved.scannedCount } : {}),
        }
      }
      return {
        ok: true,
        testedAt: Date.now(),
        mode: resolved.mode,
        transport: resolved.spec.transport,
        serverName: resolved.spec.serverName,
        target: resolved.spec.displayTarget,
        discovery: resolved.target.mode,
        enhanceTool: resolved.target.enhance,
        ...(resolved.target.search ? { searchTool: resolved.target.search } : {}),
        durationMs: Date.now() - started,
      }
    } finally {
      this.inflight -= 1
      this.scheduleIdle()
    }
  }

  /**
   * @param {string} projectRoot
   * @param {string} prompt
   * @param {(stage: 'connect' | 'index' | 'enhance') => void} [onStage]
   */
  async enhance(projectRoot, prompt, onStage) {
    const trimmed = String(prompt ?? '').trim()
    if (!trimmed) return { ok: /** @type {const} */ (false), code: 'empty_prompt', detail: '' }
    if (!projectRoot) return { ok: /** @type {const} */ (false), code: 'no_workspace', detail: '' }

    const run = this.queue
      .catch(() => undefined)
      .then(() => this.enhanceIn(projectRoot, trimmed, onStage))
    this.queue = run
    return /** @type {Promise<Awaited<ReturnType<BceService['enhanceIn']>>>} */ (run)
  }

  /**
   * @param {string} projectRoot
   * @param {string} prompt
   * @param {(stage: 'connect' | 'index' | 'enhance') => void} [onStage]
   */
  async enhanceIn(projectRoot, prompt, onStage) {
    this.inflight += 1
    clearTimeout(this.idleTimer)
    const started = Date.now()
    try {
      onStage?.('connect')
      const resolved = await this.resolveActive(projectRoot, false)
      if (!resolved.ok) return resolved

      let { client, spec, target, fromHubCache, reused } = resolved
      let first = await this.runWithTarget(
        client,
        target,
        projectRoot,
        prompt,
        spec.secrets,
        started,
        onStage,
      )

      if (first.sessionExpired && reused) {
        onStage?.('connect')
        const reconnected = await this.connectAndResolveOne(spec, true)
        if (!reconnected.ok) {
          return {
            ok: /** @type {const} */ (false),
            code: reconnected.code,
            detail: reconnected.detail,
          }
        }
        ;({ client, target, fromHubCache } = reconnected)
        first = await this.runWithTarget(
          client,
          target,
          projectRoot,
          prompt,
          spec.secrets,
          started,
          onStage,
        )
      }

      if (first.staleHub && fromHubCache) {
        this.hubTargetCache.delete(spec.key)
        const refreshed = await this.discoverHubTarget(client, spec, true)
        if (!refreshed) {
          return {
            ok: /** @type {const} */ (false),
            code: 'mcp_missing',
            detail: 'Server does not expose enhance_prompt',
          }
        }
        return (
          await this.runWithTarget(
            client,
            refreshed.target,
            projectRoot,
            prompt,
            spec.secrets,
            started,
            onStage,
          )
        ).result
      }

      return first.result
    } finally {
      this.inflight -= 1
      this.scheduleIdle()
    }
  }

  /**
   * @param {KettuHttpMcpClient | KettuStdioMcpClient} client
   * @param {ResolvedTarget} target
   * @param {string} projectRoot
   * @param {string} prompt
   * @param {string[]} secrets
   * @param {number} started
   * @param {(stage: 'connect' | 'index' | 'enhance') => void} [onStage]
   */
  async runWithTarget(client, target, projectRoot, prompt, secrets, started, onStage) {
    const budget = () => Math.max(0, ENHANCE_TIMEOUT_MS - (Date.now() - started))
    /** @type {'no_index' | undefined} */
    let warning

    if (target.search) {
      const indexBudget = budget()
      if (indexBudget <= 0) {
        return { result: { ok: /** @type {const} */ (false), code: 'index_timeout', detail: '' } }
      }
      onStage?.('index')
      try {
        const searched = await this.invokeTarget(
          client,
          target,
          target.search,
          { project_root_path: projectRoot, query: prompt },
          indexBudget,
        )
        if (isFailure(searched)) {
          const text = redact(searched.text, secrets)
          if (target.mode === 'proxy' && isHubToolMissing(text)) {
            return {
              result: { ok: /** @type {const} */ (false), code: 'mcp_missing', detail: text },
              staleHub: true,
            }
          }
          const code = classifyFailure(text)
          if (code === 'timeout') {
            return { result: { ok: /** @type {const} */ (false), code: 'index_timeout', detail: text } }
          }
          if (code) {
            return { result: { ok: /** @type {const} */ (false), code, detail: text } }
          }
          return {
            result: { ok: /** @type {const} */ (false), code: 'index_failed', detail: clip(text, 300) },
          }
        }
      } catch (error) {
        if (error instanceof McpTimeoutError) {
          return { result: { ok: /** @type {const} */ (false), code: 'index_timeout', detail: '' } }
        }
        return {
          result: {
            ok: /** @type {const} */ (false),
            code: 'index_failed',
            detail: clip(redact(this.exitDetail(error, client), secrets), 300),
          },
          ...(error instanceof McpExitError && error.sessionExpired ? { sessionExpired: true } : {}),
        }
      }
    } else {
      warning = 'no_index'
    }

    const enhanceBudget = budget()
    if (enhanceBudget <= 0) {
      return { result: { ok: /** @type {const} */ (false), code: 'timeout', detail: '' } }
    }

    onStage?.('enhance')
    let enhanced
    try {
      enhanced = await this.invokeTarget(
        client,
        target,
        target.enhance,
        { project_root_path: projectRoot, prompt, conversation_history: '' },
        enhanceBudget,
      )
    } catch (error) {
      if (error instanceof McpTimeoutError) {
        return { result: { ok: /** @type {const} */ (false), code: 'timeout', detail: '' } }
      }
      return {
        result: {
          ok: /** @type {const} */ (false),
          code: 'upstream',
          detail: clip(redact(this.exitDetail(error, client), secrets), 300),
        },
        ...(error instanceof McpExitError && error.sessionExpired ? { sessionExpired: true } : {}),
      }
    }

    if (isFailure(enhanced)) {
      const text = redact(enhanced.text, secrets)
      if (target.mode === 'proxy' && isHubToolMissing(text)) {
        return {
          result: { ok: /** @type {const} */ (false), code: 'mcp_missing', detail: text },
          staleHub: true,
        }
      }
      const code = classifyFailure(text)
      if (code === 'timeout') {
        return { result: { ok: /** @type {const} */ (false), code: 'timeout', detail: text } }
      }
      if (code) {
        return { result: { ok: /** @type {const} */ (false), code, detail: text } }
      }
      return {
        result: { ok: /** @type {const} */ (false), code: 'upstream', detail: clip(text, 300) },
      }
    }

    const output = enhanced.text.trim()
    if (!output) {
      return {
        result: { ok: /** @type {const} */ (false), code: 'upstream', detail: 'enhance_prompt returned empty text' },
      }
    }

    return {
      result: {
        ok: /** @type {const} */ (true),
        text: output,
        tool: target.enhance,
        discovery: target.mode,
        durationMs: Date.now() - started,
        ...(warning ? { warning } : {}),
      },
    }
  }
}

const service = new BceService()

// ---- Localized error formatting

/**
 * @param {{
 *   code?: string,
 *   detail?: string,
 *   serverName?: string,
 *   hiddenEnvNames?: string[],
 *   scannedCount?: number,
 * }} failure
 * @param {string} locale
 */
function formatFailure(failure, locale) {
  const t = translator(locale)
  const code = failure.code ?? 'upstream'
  const detail = failure.detail ?? ''
  const server = failure.serverName ?? 'BCE'
  const envs = (failure.hiddenEnvNames ?? []).join(', ')
  switch (code) {
    case 'notConfiguredHttp':
      return t('notConfiguredHttp')
    case 'notConfiguredStdio':
      return t('notConfiguredStdio')
    case 'auto_not_found':
      return t('autoNotFound', { count: failure.scannedCount ?? 0 })
    case 'auto_http_detected':
      return t('autoHttpDetected', { server })
    case 'auto_stdio_secret':
      return envs
        ? t('autoStdioSecret', { server, envs })
        : t('autoStdioSecretNoEnv', { server })
    case 'empty_prompt':
      return t('emptyPrompt')
    case 'no_workspace':
      return t('noWorkspace')
    case 'not_git':
      return t('notGit')
    case 'too_large':
      return t('tooLarge')
    case 'index_timeout':
      return t('indexTimeout')
    case 'index_failed':
      return t('indexFailed', { detail: detail || 'unknown error' })
    case 'timeout':
      return t('timeout')
    case 'mcp_missing':
      return t('mcpMissing')
    case 'launch_failed':
      return t('launchFailed', { detail: detail || 'unknown error' })
    default:
      return t('upstream', { detail: detail || 'unknown error' })
  }
}

// ---- Persistent history & last connection test

/**
 * @typedef {{
 *   id: string,
 *   at: number,
 *   projectKey: string,
 *   projectName: string,
 *   tool: string,
 *   discovery: 'direct' | 'prefixed' | 'proxy',
 *   durationMs: number,
 *   draft: string,
 *   enhanced: string,
 *   warning?: 'no_index',
 * }} HistoryItem
 */

/** @type {Promise<HistoryItem[]> | null} */
let historyLoad = null
/** @type {ConnectionTestResult | null | undefined} */
let cachedTest

function loadHistory() {
  historyLoad ??= kettu.call('storage.get', 'history').then(
    (stored) => (Array.isArray(stored) ? /** @type {HistoryItem[]} */ (stored) : []),
    (error) => {
      historyLoad = null
      throw error
    },
  )
  return historyLoad
}

/** @param {(items: HistoryItem[]) => void} mutate */
async function updateHistory(mutate) {
  const items = await loadHistory()
  mutate(items)
  let remaining = HISTORY_STORAGE_BYTES
  const cutoff = items.findIndex(
    (item, idx) =>
      idx >= HISTORY_LIMIT ||
      (remaining -= 3 * (item.draft.length + item.enhanced.length) + 1024) < 0,
  )
  if (cutoff > 0) items.length = cutoff
  await kettu.call('storage.set', 'history', JSON.parse(JSON.stringify(items)))
  void kettu.call('views.refresh').catch(() => {})
}

/** @returns {Promise<ConnectionTestResult | null>} */
async function loadLastTest() {
  if (cachedTest !== undefined) return cachedTest
  try {
    const raw = await kettu.call('storage.get', 'lastTest')
    cachedTest = isRecord(raw) ? /** @type {ConnectionTestResult} */ (/** @type {unknown} */ (raw)) : null
  } catch {
    cachedTest = null
  }
  return cachedTest
}

/** @param {ConnectionTestResult | null} value */
async function saveLastTest(value) {
  cachedTest = value
  try {
    if (value) await kettu.call('storage.set', 'lastTest', value)
    else await kettu.call('storage.delete', 'lastTest')
  } catch {
    // Ignore storage write errors for transient diagnostic state.
  }
  void kettu.call('views.refresh').catch(() => {})
}

/**
 * Lists non-missing Kettu projects with resolved paths, latest active first.
 * @returns {Promise<{ key: string, name: string, path: string }[]>}
 */
async function listProjects() {
  const { projects = [] } = await kettu.call('workspace.projects')
  return projects
    .filter((item) => !item.missing && typeof item.projectPath === 'string' && item.projectPath.length > 0)
    .sort((a, b) => (b.lastActivityAt ?? 0) - (a.lastActivityAt ?? 0))
    .map((item) => ({
      key: String(item.projectKey ?? ''),
      name: String(item.projectName ?? item.projectKey ?? ''),
      path: String(item.projectPath ?? ''),
    }))
}

/**
 * Resolves the target project path for a composer click.
 * @param {{ projectKey?: string | null, projectName?: string | null, projectPath?: string } | undefined} session
 * @param {{ projectKey?: string, projectName?: string, projectPath?: string } | undefined} project
 */
async function resolveComposerProject(session, project) {
  if (typeof session?.projectPath === 'string' && session.projectPath.length > 0) {
    return {
      key: String(session.projectKey ?? ''),
      name: String(session.projectName ?? ''),
      path: session.projectPath,
    }
  }
  if (typeof project?.projectPath === 'string' && project.projectPath.length > 0) {
    return {
      key: String(project.projectKey ?? ''),
      name: String(project.projectName ?? ''),
      path: project.projectPath,
    }
  }
  const all = await listProjects().catch(() => [])
  const wantedKey = session?.projectKey ?? project?.projectKey
  if (wantedKey) {
    const matched = all.find((item) => item.key === wantedKey)
    if (matched) return matched
  }
  if (all.length === 1) return all[0]
  return null
}

// ---- Page views

/** @param {'direct' | 'prefixed' | 'proxy' | undefined} mode @param {string} locale */
function discoveryLabel(mode, locale) {
  const t = translator(locale)
  if (mode === 'proxy') return t('discoveryProxy')
  if (mode === 'prefixed') return t('discoveryPrefixed')
  return t('discoveryDirect')
}

/** @param {'auto' | 'stdio' | 'http'} mode @param {string} locale */
function modeLabel(mode, locale) {
  const t = translator(locale)
  if (mode === 'http') return t('modeHttp')
  if (mode === 'stdio') return t('modeStdio')
  return t('modeAuto')
}

/** @param {string | null} line */
function syncStatusLine(line) {
  const clean = line ? clip(line.replace(/\s+/g, ' ').trim(), 120) : null
  void kettu.call('status.set', clean || null).catch(() => {})
}

/** @param {string} locale @param {any} context */
async function renderConnectionBlocks(locale, context) {
  const t = translator(locale)
  const contextProjectPath =
    typeof context?.session?.projectPath === 'string'
      ? context.session.projectPath
      : typeof context?.project?.projectPath === 'string'
        ? context.project.projectPath
        : ''

  const [config, lastTest] = await Promise.all([
    within(loadConfig(contextProjectPath), VIEW_PREVIEW_TIMEOUT_MS, null),
    loadLastTest(),
  ])

  const blocks = []

  // 1. Connection status, explicit auto-detect indicator, guidance, and test button
  const mode = config?.mode ?? 'auto'
  const testMatchesMode = lastTest !== null && lastTest.mode === mode
  const manualSpec = config && config.mode !== 'auto' && config.ok ? config.spec : null
  const testMatchesManual =
    manualSpec !== null &&
    testMatchesMode &&
    lastTest.transport === manualSpec.transport &&
    lastTest.target === manualSpec.displayTarget

  const previewAuto = config && config.mode === 'auto' ? config.discovery : null
  const firstRunnable = previewAuto?.runnableSpecs[0] ?? null
  const firstRedacted = previewAuto?.blockedCandidates.find((c) => c.kind === 'stdio_redacted') ?? null
  const firstHttp = previewAuto?.blockedCandidates.find((c) => c.kind === 'http_needs_url') ?? null
  const effectiveTest = (mode === 'auto' ? testMatchesMode : testMatchesManual) ? lastTest : null

  /** @type {{ text: string, tone: 'success' | 'warning' | 'danger' } | null} */
  let detectBadge = null
  if (mode === 'auto') {
    if (effectiveTest?.ok || firstRunnable) {
      detectBadge = { text: t('detectFound'), tone: 'success' }
      syncStatusLine(
        t('statusDetected', { server: effectiveTest?.serverName ?? firstRunnable?.serverName ?? 'BCE' }),
      )
    } else if (
      effectiveTest?.code === 'auto_http_detected' ||
      effectiveTest?.code === 'auto_stdio_secret' ||
      firstRedacted ||
      firstHttp
    ) {
      detectBadge = { text: t('detectPartial'), tone: 'warning' }
      syncStatusLine(
        t('statusPartial', {
          server:
            effectiveTest?.serverName ?? firstRedacted?.serverName ?? firstHttp?.serverName ?? 'BCE',
        }),
      )
    } else {
      detectBadge = { text: t('detectMissing'), tone: 'danger' }
      syncStatusLine(t('statusMissing'))
    }
  } else if (manualSpec) {
    syncStatusLine(t('statusManual', { mode: mode === 'http' ? 'HTTP' : 'Stdio' }))
  } else {
    syncStatusLine(null)
  }

  const connBadge =
    config && config.mode !== 'auto' && !config.ok
      ? { text: t('connNotConfigured'), tone: 'warning' }
      : effectiveTest
        ? effectiveTest.ok
          ? { text: t('connReady'), tone: 'success' }
          : effectiveTest.code === 'auto_http_detected' || effectiveTest.code === 'auto_stdio_secret'
            ? { text: t('connNeedsAction'), tone: 'warning' }
            : { text: t('connFailed'), tone: 'danger' }
        : mode === 'auto' && !firstRunnable
          ? firstRedacted || firstHttp
            ? { text: t('connNeedsAction'), tone: 'warning' }
            : null
          : { text: t('connUntested'), tone: 'neutral' }

  const badges = [detectBadge, connBadge].filter(Boolean)

  blocks.push({
    type: 'heading',
    level: 2,
    text: t('connHeading'),
    icon: 'sparkles',
    badges,
  })

  if (config && config.mode !== 'auto' && !config.ok) {
    blocks.push({
      type: 'notice',
      tone: 'warning',
      title: t(config.reason),
      text: t('notConfiguredHint'),
    })
  } else {
    const fieldItems = [{ label: t('modeLabel'), value: modeLabel(mode, locale) }]

    if (mode === 'auto' && detectBadge) {
      fieldItems.push({
        label: t('detectLabel'),
        value: detectBadge.text,
        tone: detectBadge.tone,
      })
      const shownServer =
        effectiveTest?.serverName ?? firstRunnable?.serverName ?? firstRedacted?.serverName ?? firstHttp?.serverName
      const shownTarget =
        effectiveTest?.target || firstRunnable?.displayTarget || firstRedacted?.target || firstHttp?.target || ''
      if (shownServer) fieldItems.push({ label: t('sourceLabel'), value: shownServer })
      if (shownTarget) fieldItems.push({ label: t('targetLabel'), value: clip(shownTarget, 180), mono: true })
    } else if (manualSpec) {
      fieldItems.push({ label: t('targetLabel'), value: clip(manualSpec.displayTarget, 180), mono: true })
    }

    if (effectiveTest) {
      if (effectiveTest.ok) {
        fieldItems.push({
          label: t('discoveryLabel'),
          value: discoveryLabel(effectiveTest.discovery, locale),
          tone: 'info',
        })
        const toolList = [effectiveTest.enhanceTool, effectiveTest.searchTool].filter(Boolean).join(', ')
        if (toolList) {
          fieldItems.push({ label: t('toolsLabel'), value: clip(toolList, 160), mono: true })
        }
      }
      fieldItems.push({
        label: t('latencyLabel'),
        value: effectiveTest.durationMs,
        format: 'duration',
      })
      fieldItems.push({
        label: t('testedAtLabel'),
        value: effectiveTest.testedAt,
        format: 'ago',
      })
    }

    blocks.push({ type: 'fields', items: fieldItems })

    // Actionable auto-detection guidance (HTTP URL copy / hidden Stdio secret copy)
    if (effectiveTest && !effectiveTest.ok) {
      if (effectiveTest.code === 'auto_http_detected' && effectiveTest.target) {
        blocks.push(
          {
            type: 'notice',
            tone: 'warning',
            title: t('autoHttpGuideTitle', { server: effectiveTest.serverName ?? 'BCE' }),
            text: t('autoHttpGuideText'),
          },
          {
            type: 'code',
            title: t('autoHttpCopyLabel'),
            language: 'text',
            code: effectiveTest.target,
          },
        )
      } else if (effectiveTest.code === 'auto_stdio_secret') {
        const envs = (effectiveTest.hiddenEnvNames ?? []).join(', ')
        blocks.push({
          type: 'notice',
          tone: 'warning',
          title: t('autoStdioGuideTitle', { server: effectiveTest.serverName ?? 'BCE' }),
          text: envs ? t('autoStdioGuideText', { envs }) : t('autoStdioGuideTextNoEnv'),
        })
        if (effectiveTest.target) {
          blocks.push({
            type: 'code',
            title: t('autoStdioCopyLabel'),
            language: 'text',
            code: effectiveTest.target,
          })
        }
      } else {
        blocks.push({
          type: 'notice',
          tone: 'danger',
          title: t('testFailNotice'),
          text: clip(formatFailure(effectiveTest, locale), 800),
        })
      }
    } else if (!effectiveTest && mode === 'auto') {
      if (firstRunnable) {
        blocks.push({
          type: 'notice',
          tone: 'info',
          text: t('autoReadyPreview', { server: firstRunnable.serverName }),
        })
      } else if (firstRedacted) {
        const envs = firstRedacted.hiddenEnvNames.join(', ')
        blocks.push(
          {
            type: 'notice',
            tone: 'warning',
            title: t('autoStdioGuideTitle', { server: firstRedacted.serverName }),
            text: envs ? t('autoStdioGuideText', { envs }) : t('autoStdioGuideTextNoEnv'),
          },
          {
            type: 'code',
            title: t('autoStdioCopyLabel'),
            language: 'text',
            code: firstRedacted.target,
          },
        )
      } else if (firstHttp) {
        blocks.push(
          {
            type: 'notice',
            tone: 'warning',
            title: t('autoHttpGuideTitle', { server: firstHttp.serverName }),
            text: t('autoHttpGuideText'),
          },
          {
            type: 'code',
            title: t('autoHttpCopyLabel'),
            language: 'text',
            code: firstHttp.target,
          },
        )
      } else if (previewAuto) {
        blocks.push({
          type: 'notice',
          tone: 'warning',
          text: t('autoNotFound', { count: previewAuto.scannedCount }),
        })
      }
    }

    const actions = [{ id: 'test', label: t('testBtn'), icon: 'reload', primary: true }]
    if (service.hasActiveClient) {
      actions.push({ id: 'reset', label: t('resetBtn'), icon: 'trash' })
    }
    blocks.push({ type: 'buttons', actions })
  }

  return blocks
}

/** @param {string} locale @param {any} context */
async function renderMainView(locale, context) {
  const t = translator(locale)
  const [connBlocks, history, projects] = await Promise.all([
    renderConnectionBlocks(locale, context),
    loadHistory().catch(() => []),
    listProjects().catch(() => []),
  ])

  const blocks = [...connBlocks, { type: 'divider' }]

  // 2. Quick enhance on page (collapsible)
  if (projects.length > 0) {
    const preferredKey =
      context?.project?.projectKey ?? context?.session?.projectKey ?? projects[0]?.key ?? ''
    const options = projects.slice(0, 48).map((p) => ({
      value: p.key,
      label: clip(p.name || p.key, 60),
    }))
    const selectedValue = options.some((opt) => opt.value === preferredKey)
      ? preferredKey
      : options[0].value
    blocks.push({
      type: 'disclosure',
      id: 'try-enhance',
      title: t('tryTitle'),
      blocks: [
        {
          type: 'form',
          id: 'quick-enhance-form',
          fields: [
            {
              type: 'text',
              key: 'draft',
              label: t('draftLabel'),
              placeholder: t('draftPlaceholder'),
              lines: 4,
              maxLength: 8000,
              required: true,
            },
            {
              type: 'choice',
              key: 'project',
              label: t('projectLabel'),
              options,
              value: selectedValue,
            },
          ],
          submit: { id: 'enhance-page', label: t('enhanceBtn'), icon: 'sparkles' },
        },
      ],
    })
  } else {
    blocks.push({ type: 'text', muted: true, text: t('noProjects') })
  }

  blocks.push({ type: 'divider' })

  // 3. Recent enhancement history
  if (history.length === 0) {
    blocks.push({
      type: 'empty',
      icon: 'sparkles',
      title: t('historyEmptyTitle'),
      description: t('historyEmptyDesc'),
    })
  } else {
    blocks.push({
      type: 'list',
      id: 'history-list',
      title: t('historyTitle'),
      rows: history.map((item) => ({
        id: item.id,
        title: firstLine(item.draft) || '…',
        subtitle: firstLine(item.enhanced),
        ...(item.projectName ? { end: clip(item.projectName, 40) } : {}),
        actions: [
          { id: 'open', label: t('openAction'), open: { view: VIEW_DETAIL, params: { id: item.id } } },
          {
            id: 'remove',
            label: t('removeAction'),
            icon: 'trash',
            destructive: true,
            confirm: t('removeConfirm'),
          },
        ],
      })),
    })
    blocks.push({
      type: 'buttons',
      actions: [
        {
          id: 'clear',
          label: t('clearHistoryBtn'),
          icon: 'trash',
          destructive: true,
          confirm: t('clearHistoryConfirm'),
        },
      ],
    })
  }

  return { blocks }
}

/** @param {string} id @param {string} locale */
async function renderDetailView(id, locale) {
  const t = translator(locale)
  const history = await loadHistory().catch(() => [])
  const item = history.find((entry) => entry.id === id)
  if (!item) {
    return { blocks: [{ type: 'empty', icon: 'sparkles', title: t('gone') }] }
  }

  const blocks = [
    {
      type: 'heading',
      level: 2,
      text: t('resultHeading'),
      description: clip([item.projectName, item.tool].filter(Boolean).join(' · '), 200) || undefined,
    },
    { type: 'text', text: clip(item.enhanced, 19_000) },
    {
      type: 'buttons',
      actions: [
        { id: 'compose', label: t('sendToComposerBtn'), icon: 'sparkles', primary: true },
        {
          id: 'remove',
          label: t('removeAction'),
          icon: 'trash',
          destructive: true,
          confirm: t('removeConfirm'),
        },
      ],
    },
  ]

  if (item.warning === 'no_index') {
    blocks.push({ type: 'notice', tone: 'warning', text: t('warningNoIndex') })
  }

  blocks.push(
    {
      type: 'disclosure',
      id: `copy-${item.id}`,
      title: t('copyTitle'),
      blocks: [{ type: 'code', language: 'markdown', code: clip(item.enhanced, 45_000) }],
    },
    {
      type: 'disclosure',
      id: `draft-${item.id}`,
      title: t('originalTitle'),
      blocks: [{ type: 'text', text: clip(item.draft, 19_000) }],
    },
    {
      type: 'fields',
      items: [
        ...(item.projectName ? [{ label: t('metaProject'), value: item.projectName }] : []),
        { label: t('metaTool'), value: item.tool, mono: true },
        { label: t('metaDuration'), value: item.durationMs, format: 'duration' },
        { label: t('metaTime'), value: item.at, format: 'dateTime' },
      ],
    },
  )

  return { blocks }
}

// ---- Record helper

/**
 * @param {{
 *   projectKey: string,
 *   projectName: string,
 *   tool: string,
 *   discovery: 'direct' | 'prefixed' | 'proxy',
 *   durationMs: number,
 *   draft: string,
 *   enhanced: string,
 *   warning?: 'no_index',
 * }} data
 */
async function recordHistory(data) {
  const id = await kettu.call('random.bytes', 8)
  /** @type {HistoryItem} */
  const item = { id, at: Date.now(), ...data }
  await updateHistory((items) => {
    items.unshift(item)
  }).catch(() => {})
  return item
}

/** @template T @param {Promise<T>} work @param {number} ms @param {T} fallback */
function within(work, ms, fallback) {
  /** @type {ReturnType<typeof setTimeout>} */
  let timer
  const late = new Promise((resolve) => {
    timer = setTimeout(() => resolve(fallback), ms)
  })
  return Promise.race([work, late]).finally(() => clearTimeout(timer))
}

/** @type {Map<string, string>} Pre-enhance original draft per session/composer, for Restore action. */
const restoreStore = new Map()
/** @type {Map<string, ReturnType<typeof setTimeout>>} Auto-clear timers for per-session statusbar items. */
const statusTimers = new Map()

/**
 * @param {{ id?: string } | undefined} session
 * @param {{ projectKey?: string } | undefined} project
 */
function restoreScopeKey(session, project) {
  if (typeof session?.id === 'string' && session.id.length > 0) return `session:${session.id}`
  if (typeof project?.projectKey === 'string' && project.projectKey.length > 0) {
    return `new:${project.projectKey}`
  }
  return 'new'
}

/**
 * Updates the per-session statusbar line under the composer (no-op in New session where no sessionId exists).
 * @param {string | undefined} sessionId
 * @param {Record<string, unknown> | null} item
 * @param {number} [clearAfterMs]
 */
function setSessionProgress(sessionId, item, clearAfterMs) {
  if (!sessionId) return
  const prev = statusTimers.get(sessionId)
  if (prev !== undefined) {
    clearTimeout(prev)
    statusTimers.delete(sessionId)
  }
  void kettu.call('ui.setItem', SLOT_STATUS, item, { session: sessionId }).catch(() => {})
  if (item !== null && typeof clearAfterMs === 'number' && clearAfterMs > 0) {
    const timer = setTimeout(() => {
      statusTimers.delete(sessionId)
      void kettu.call('ui.setItem', SLOT_STATUS, null, { session: sessionId }).catch(() => {})
    }, clearAfterMs)
    statusTimers.set(sessionId, timer)
  }
}

// ---- Top-level Kettu event listeners

kettu.on('process.output', ({ id, stream, text }) => {
  const client = activeStdioClients.get(id)
  if (client) client.onOutput(stream, text)
})

kettu.on('process.exit', ({ id, exitCode, signal }) => {
  const client = activeStdioClients.get(id)
  if (client) {
    client.handleExit(`MCP process exited (${signal ?? exitCode ?? 'unknown'})`)
  }
})

kettu.on('settings.changed', async () => {
  await service.reset()
  await saveLastTest(null)
})

kettu.on('action.run', () => ({ open: { view: VIEW_MAIN } }))

kettu.on('view.data', async ({ view, params, locale, context }) => {
  if (view === VIEW_DETAIL) {
    return renderDetailView(String(params?.id ?? ''), locale)
  }
  if (view === VIEW_STATUS) {
    return { blocks: await renderConnectionBlocks(locale, context) }
  }
  return renderMainView(locale, context)
})

kettu.on('view.action', async ({ view, params, action, row, values = {}, locale, context }) => {
  const t = translator(locale)
  try {
    if (action === 'test') {
      const projectPath =
        typeof context?.session?.projectPath === 'string'
          ? context.session.projectPath
          : typeof context?.project?.projectPath === 'string'
            ? context.project.projectPath
            : ''
      const result = await service.testConnection(projectPath)
      await saveLastTest(result)
      if (!result.ok) {
        return { error: clip(formatFailure(result, locale), 280) }
      }
      const tools = [result.enhanceTool, result.searchTool].filter(Boolean).join(', ')
      return { notice: clip(t('testOkNotice', { tools }), 280) }
    }

    if (action === 'reset') {
      await service.reset()
      return { notice: t('resetDone') }
    }

    if (action === 'enhance-page') {
      const draft = String(values.draft ?? '').trim()
      if (!draft) return { error: t('emptyPrompt') }
      const projects = await listProjects().catch(() => [])
      const picked = projects.find((p) => p.key === values.project) ?? projects[0]
      if (!picked) return { error: t('noWorkspace') }

      const result = await within(
        service.enhance(picked.path, draft),
        SLOT_DEADLINE_MS,
        { ok: /** @type {const} */ (false), code: 'timeout', detail: '' },
      )
      if (!result.ok) {
        return { error: clip(formatFailure(result, locale), 280) }
      }
      const item = await recordHistory({
        projectKey: picked.key,
        projectName: picked.name,
        tool: result.tool,
        discovery: result.discovery,
        durationMs: result.durationMs,
        draft,
        enhanced: result.text,
        ...(result.warning ? { warning: result.warning } : {}),
      })
      return {
        notice: result.warning === 'no_index' ? t('enhancedNoIndex') : t('enhanced'),
        open: { view: VIEW_DETAIL, params: { id: item.id } },
      }
    }

    if (action === 'clear') {
      await updateHistory((items) => {
        items.length = 0
      })
      return { notice: t('cleared') }
    }

    const history = await loadHistory()
    const targetId = row ?? (view === VIEW_DETAIL ? String(params?.id ?? '') : '')
    const item = history.find((entry) => entry.id === targetId)
    if (!item) return { error: t('gone') }

    if (action === 'compose') {
      try {
        await kettu.call('ui.compose', {
          text: clip(item.enhanced, DRAFT_MAX_CHARS),
          ...(item.projectKey ? { project: item.projectKey } : {}),
        })
      } catch {
        await kettu.call('ui.compose', { text: clip(item.enhanced, DRAFT_MAX_CHARS) })
      }
      return { notice: t('sentToComposer') }
    }

    if (action === 'remove') {
      await updateHistory((items) => {
        const idx = items.findIndex((entry) => entry.id === item.id)
        if (idx >= 0) items.splice(idx, 1)
      })
      return {
        notice: t('deleted'),
        ...(view === VIEW_DETAIL ? { open: { view: VIEW_MAIN } } : {}),
      }
    }

    return { error: `Unknown action: ${action}` }
  } catch (error) {
    return { error: clip(errorText(error), 280) }
  }
})

kettu.on('slot.item', () => null)

kettu.on('slot.run', async ({ slot, id, text = '', cut, locale, session, project }) => {
  if (slot === 'statusbar.item') return { open: { view: VIEW_MAIN } }

  const t = translator(locale)
  const scopeKey = restoreScopeKey(session, project)

  if (id === SLOT_RESTORE) {
    if (!text.trim()) {
      restoreStore.delete(scopeKey)
      return { notice: t('nothingToRestore') }
    }
    const original = restoreStore.get(scopeKey)
    if (original === undefined) {
      return { notice: t('nothingToRestore') }
    }
    restoreStore.delete(scopeKey)
    setSessionProgress(session?.id, null)
    return { replace: original, notice: t('restored') }
  }

  const trimmed = text.trim()
  if (!trimmed) return { open: { view: VIEW_MAIN } }
  if (cut || trimmed.length > DRAFT_MAX_CHARS) return { error: t('tooLong') }

  const resolvedProject = await resolveComposerProject(session, project)
  if (!resolvedProject) return { error: t('noWorkspace') }

  const sessionId = typeof session?.id === 'string' && session.id.length > 0 ? session.id : undefined
  const onStage = (/** @type {'connect' | 'index' | 'enhance'} */ stage) => {
    const stageMap = {
      connect: { value: t('stageConnecting'), icon: 'sparkles', progress: 15 },
      index: { value: t('stageIndexing'), icon: 'search', progress: 40 },
      enhance: { value: t('stageRewriting'), icon: 'sparkles', progress: 75 },
    }
    const meta = stageMap[stage]
    if (sessionId) {
      setSessionProgress(sessionId, {
        text: t('stageEnhancing'),
        value: meta.value,
        tone: 'info',
        icon: meta.icon,
        progress: meta.progress,
      })
    } else {
      // New session has no StatusSlot (statusbar.item) in Kettu; fall back to in-place toast updates.
      void kettu.call('ui.toast', `${t('stageEnhancing')} · ${meta.value}`, 'info').catch(() => {})
    }
  }

  const result = await within(
    service.enhance(resolvedProject.path, trimmed, onStage),
    SLOT_DEADLINE_MS,
    { ok: /** @type {const} */ (false), code: 'timeout', detail: '' },
  )
  if (!result.ok) {
    setSessionProgress(
      sessionId,
      { text: t('stageFailed'), tone: 'danger', icon: 'alert' },
      STATUS_CLEAR_ERR_MS,
    )
    return { error: clip(formatFailure(result, locale), 280) }
  }
  if (result.text === trimmed) {
    setSessionProgress(sessionId, null)
    return { notice: t('sameDraft') }
  }

  restoreStore.set(scopeKey, text)
  setSessionProgress(
    sessionId,
    {
      text: t('stageDone'),
      value: t('stageUndoHint'),
      tone: 'success',
      icon: 'check',
      progress: 100,
    },
    STATUS_CLEAR_OK_MS,
  )

  await recordHistory({
    projectKey: resolvedProject.key,
    projectName: resolvedProject.name,
    tool: result.tool,
    discovery: result.discovery,
    durationMs: result.durationMs,
    draft: trimmed,
    enhanced: result.text,
    ...(result.warning ? { warning: result.warning } : {}),
  })

  return {
    replace: result.text,
    notice: result.warning === 'no_index' ? t('enhancedNoIndex') : t('enhanced'),
  }
})
