import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = path.join(root, 'docs');
const REPO = 'https://github.com/freewu/magic-tools-mcp';

const icons = {
  package: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16l9 5 9-5"/></svg>',
  plug: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2v5"/><path d="M15 2v5"/><path d="M6 7h12v4a6 6 0 0 1-12 0V7z"/><path d="M12 17v5"/></svg>',
  compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
  terminal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9l3 3-3 3"/><path d="M13 15h4"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5h.01"/></svg>',
};

const CODE = {
  build: 'npm install\nnpm run build\n# 或 / or / または / o\njust build',
  run: 'node dist/index.js\n# 开发运行 / dev run\njust dev',
  config: `{
  "mcpServers": {
    "magic-tools": {
      "command": "node",
      "args": ["/absolute/path/to/magic-tools-mcp/dist/index.js"]
    }
  }
}`,
  cli: `just build\njust test\njust examples\njust website\nnpx tsx examples/run-tool-example.ts Hash__hashAll`,
};

const translations = {
  en: {
    htmlLang: 'en', label: 'English', file: 'index.html',
    metaTitle: 'Magic Tools MCP — 1978 developer utilities for AI clients',
    metaDesc: 'Expose 223 Magic Tools apps (1978 tools) to Claude Desktop, Cursor, Windsurf, Cline and any MCP client over local stdio.',
    nav: { features: 'Features', workflow: 'Workflow', tools: 'Tools', quickstart: 'Quick start', examples: 'Examples', screenshots: 'Mobile' },
    hero: {
      badge: 'MCP stdio server · Node + TypeScript',
      titlePre: 'Magic Tools,', titleGradient: 'ready for your AI client.', titlePost: '',
      desc: 'A local Model Context Protocol server that exposes 223 practical tools from Magic Tools — encoding, crypto, networking, formatters, generators and more — to Claude Desktop, Cursor, Windsurf, Cline and any MCP-compatible client.',
      primary: 'Quick start', secondary: 'View on GitHub',
      stats: [['223', 'apps'], ['1978', 'MCP tools'], ['12', 'categories'], ['100%', 'local & offline']],
      phoneCaption: 'Responsive site captured on a mobile viewport',
    },
    features: {
      eyebrow: 'Why Magic Tools MCP',
      title: 'Everything you need, exposed as MCP tools',
      desc: 'One local process, zero external services. Discover, inspect and call utilities with a predictable naming convention.',
      items: [
        ['package', 'Full automatic extraction', 'TypeScript AST scans 226 upstream apps and generates 1938 operations with parameter metadata and docs automatically.'],
        ['layers', 'Predictable tool names', 'Every tool follows <code class="code-inline">AppKey__operation</code>, such as <code class="code-inline">Hash__hashAll</code> or <code class="code-inline">IpSubnetCalc__calcSubnet</code>.'],
        ['plug', 'Node adapters included', 'Crypto, QR codes, barcodes, pinyin, SQL formatting, number conversion, ZIP extraction and more are adapted for Node.'],
        ['compass', 'Built-in discovery', 'Four meta tools — <code class="code-inline">search_tools</code>, <code class="code-inline">list_apps</code>, <code class="code-inline">list_categories</code>, <code class="code-inline">describe_app</code> — help models find the right tool.'],
        ['shield', 'Runs locally', 'Local stdio transport, no network dependency. Binary inputs and outputs use base64 or byte arrays with clear conventions.'],
        ['terminal', 'Examples for every tool', '1978 ready-to-inspect call examples, runnable curated scripts, raw JSON-RPC demos and a built-in <code class="code-inline">just</code> workflow.'],
      ],
    },
    workflow: {
      eyebrow: 'How it works',
      title: 'From question to tool call in four steps',
      desc: 'The agent can discover tools by itself, or you can point it directly at a tool name.',
      steps: [
        ['Discover', 'Call <code class="code-inline">search_tools</code> or <code class="code-inline">list_apps</code> to find matching capabilities.'],
        ['Inspect', 'Call <code class="code-inline">describe_app</code> to read parameter signatures, defaults and return types.'],
        ['Call', 'Invoke <code class="code-inline">&lt;AppKey&gt;__operation</code> with JSON arguments through MCP.'],
        ['Compose', 'Combine tools into workflows — encode, hash, encrypt, generate, transform, validate.'],
      ],
    },
    tools: {
      eyebrow: 'Discovery meta tools',
      title: 'A small catalog layer for a huge toolbox',
      desc: 'Meta tools are always available and make the 1974 app operations easy to navigate.',
      headers: ['Tool', 'Purpose'],
      rows: [
        ['list_categories', 'List all categories with app counts.'],
        ['list_apps', 'List apps, filtered by category or keyword.'],
        ['search_tools', 'Search tools by keyword and return signatures.'],
        ['describe_app', 'Show all operations, parameters and return types for an app.'],
      ],
      calloutStrong: 'Note: ', calloutText: 'a few browser-only modules (Canvas, WebGL, DOM screenshots, emulators) are not usable in Node. Their pure TypeScript parts and popular adapters are covered where possible.',
    },
    quickstart: {
      eyebrow: 'Quick start', title: 'Run it in under a minute',
      desc: 'Build the bundle, wire it into your MCP client, and start calling tools.',
      copied: 'Copied', copy: 'Copy',
      buildTitle: 'Build & run locally', runTitle: 'Start in dev mode', configTitle: 'MCP client configuration', cliTitle: 'just tasks & examples',
    },
    examples: {
      eyebrow: 'Examples', title: 'Copy, inspect and run real calls',
      desc: 'The examples directory contains runnable scripts for every major feature group, plus a generated example for every one of the 1978 tools.',
      link: 'Open on GitHub →',
      items: [
        ['Discovery', 'Meta tools walkthrough', 'List categories, filter apps, search tools and describe an app.', 'examples/01-discovery.ts', `${REPO}/blob/main/examples/01-discovery.ts`],
        ['Crypto', 'AES, DES, 3DES, RC4, PBKDF2', 'Round-trip encryption examples for every adapted cipher.', 'examples/03-crypto.ts', `${REPO}/blob/main/examples/03-crypto.ts`],
        ['Raw stdio', 'No SDK required', 'Initialize, list tools and call a tool with plain JSON-RPC.', 'examples/raw-stdio.mjs', `${REPO}/blob/main/examples/raw-stdio.mjs`],
        ['All tools', '1978 generated examples', 'Every tool has a sample argument object under examples/tool-examples/, split by category.', 'examples/tool-examples/index.json', `${REPO}/tree/main/examples/tool-examples`],
      ],
    },
    screenshots: {
      eyebrow: 'Mobile preview', title: 'Designed for small screens too',
      desc: 'These screenshots are captured from this site at a 390×844 mobile viewport, in light and dark themes.',
      light: 'Light mode', dark: 'Dark mode', sub: '390 × 844 mobile viewport',
    },
    footer: {
      license: 'MIT License', built: 'Built from the open-source Magic Tools project.',
      readme: 'README', examples: 'Examples', website: 'Website source',
    },
    ui: { theme: 'Toggle light/dark theme', menu: 'Toggle navigation', language: 'Language' },
  },

  'zh-CN': {
    htmlLang: 'zh-CN', label: '简体中文', file: 'zh-CN.html',
    metaTitle: 'Magic Tools MCP — 为 AI 客户端准备的 1978 个开发工具',
    metaDesc: '把 Magic Tools 的 223 个应用（1978 个工具）通过本地 stdio MCP 服务接入 Claude Desktop、Cursor、Windsurf、Cline 等客户端。',
    nav: { features: '特性', workflow: '调用流程', tools: '工具发现', quickstart: '快速开始', examples: '示例', screenshots: '移动端' },
    hero: {
      badge: 'MCP stdio 服务 · Node + TypeScript',
      titlePre: 'Magic Tools，', titleGradient: '为你的 AI 客户端准备就绪。', titlePost: '',
      desc: '一个本地运行的 Model Context Protocol 服务，把 Magic Tools 中 223 个实用应用（编码、加解密、网络计算、格式化、生成器等）封装为 MCP 工具，接入 Claude Desktop、Cursor、Windsurf、Cline 等任意兼容客户端。',
      primary: '快速开始', secondary: '在 GitHub 查看',
      stats: [['223', '个应用'], ['1978', '个 MCP 工具'], ['12', '个分类'], ['100%', '本地离线']],
      phoneCaption: '本站移动端视口截图',
    },
    features: {
      eyebrow: '为什么选择 Magic Tools MCP',
      title: '把需要的开发工具，全部变成 MCP 工具',
      desc: '一个本地进程，零外部服务依赖。按统一命名规则发现、查看并调用各项能力。',
      items: [
        ['package', '全量自动提取', '通过 TypeScript AST 扫描上游 226 个应用，自动生成 1938 个操作及参数元数据、注释文档。'],
        ['layers', '统一工具命名', '所有工具遵循 <code class="code-inline">AppKey__operation</code>，例如 <code class="code-inline">Hash__hashAll</code>、<code class="code-inline">IpSubnetCalc__calcSubnet</code>。'],
        ['plug', 'Node 适配器补齐', '加解密、二维码、条形码、拼音、SQL 格式化、进制转换、ZIP 解压等原本位于界面层或依赖浏览器的能力已适配 Node。'],
        ['compass', '内置发现能力', '提供 <code class="code-inline">search_tools</code>、<code class="code-inline">list_apps</code>、<code class="code-inline">list_categories</code>、<code class="code-inline">describe_app</code> 四个元工具，帮助模型找到正确的工具。'],
        ['shield', '本地运行', '使用本地 stdio 传输，不依赖网络。二进制输入输出支持 base64 或字节数组，约定清晰。'],
        ['terminal', '每个工具都有示例', '1978 条可直接查看的调用示例、分功能可运行脚本、原生 JSON-RPC 示例和 <code class="code-inline">just</code> 工作流。'],
      ],
    },
    workflow: {
      eyebrow: '调用流程',
      title: '四步从问题到工具调用',
      desc: '模型可以自行发现工具，也可以直接按工具名调用。',
      steps: [
        ['发现', '调用 <code class="code-inline">search_tools</code> 或 <code class="code-inline">list_apps</code> 查找匹配的能力。'],
        ['查看', '调用 <code class="code-inline">describe_app</code> 获取参数签名、默认值和返回类型。'],
        ['调用', '通过 MCP 传入 JSON 参数，调用 <code class="code-inline">&lt;AppKey&gt;__operation</code>。'],
        ['组合', '把多个工具组合成工作流：编码、哈希、加密、生成、转换、校验。'],
      ],
    },
    tools: {
      eyebrow: '发现类元工具',
      title: '用小小目录层管理庞大工具箱',
      desc: '元工具始终可用，让 1974 个应用操作易于检索和调用。',
      headers: ['工具', '作用'],
      rows: [
        ['list_categories', '列出所有分类及每个分类的应用数量。'],
        ['list_apps', '列出所有应用，可按分类或关键词过滤。'],
        ['search_tools', '按关键词搜索工具并返回参数签名。'],
        ['describe_app', '查看指定应用的全部操作、参数与返回类型。'],
      ],
      calloutStrong: '说明：', calloutText: '少数依赖浏览器 DOM、Canvas、WebGL、模拟器界面的模块在 Node 下不可用；可纯 TS 化的部分及常用能力已尽量用适配器补齐。',
    },
    quickstart: {
      eyebrow: '快速开始', title: '一分钟内跑起来',
      desc: '完成构建，写入 MCP 客户端配置，即可开始调用工具。',
      copied: '已复制', copy: '复制',
      buildTitle: '本地构建与运行', runTitle: '开发模式启动', configTitle: 'MCP 客户端配置', cliTitle: 'just 任务与示例',
    },
    examples: {
      eyebrow: '调用示例', title: '复制、查看并真实运行',
      desc: 'examples 目录包含各主要功能组的可运行脚本，并为全部 1978 个工具自动生成了调用示例。',
      link: '在 GitHub 查看 →',
      items: [
        ['发现', '元工具调用示例', '列出分类、筛选应用、搜索工具并查看应用详情。', 'examples/01-discovery.ts', `${REPO}/blob/main/examples/01-discovery.ts`],
        ['加解密', 'AES、DES、3DES、RC4、PBKDF2', '所有适配加密算法的加解密往返示例。', 'examples/03-crypto.ts', `${REPO}/blob/main/examples/03-crypto.ts`],
        ['原生 stdio', '不依赖 SDK', '用原始 JSON-RPC 完成初始化、列出工具并调用工具。', 'examples/raw-stdio.mjs', `${REPO}/blob/main/examples/raw-stdio.mjs`],
        ['全量工具', '1978 条自动生成示例', '每个工具在 examples/tool-examples/ 中都有一条示例参数，按分类目录拆分。', 'examples/tool-examples/index.json', `${REPO}/tree/main/examples/tool-examples`],
      ],
    },
    screenshots: {
      eyebrow: '移动端预览', title: '小屏幕同样好用',
      desc: '以下截图取自本站 390×844 移动端视口，包含浅色与深色两种模式。',
      light: '浅色模式', dark: '深色模式', sub: '390 × 844 移动端视口',
    },
    footer: {
      license: 'MIT 许可证', built: '基于开源的 Magic Tools 项目构建。',
      readme: 'README', examples: '示例', website: '官网源码',
    },
    ui: { theme: '切换深浅色模式', menu: '展开导航', language: '语言' },
  },

  'zh-TW': {
    htmlLang: 'zh-TW', label: '繁體中文', file: 'zh-TW.html',
    metaTitle: 'Magic Tools MCP — 為 AI 用戶端準備的 1978 個開發工具',
    metaDesc: '透過本地 stdio MCP 服務，把 Magic Tools 的 223 個應用（1978 個工具）接入 Claude Desktop、Cursor、Windsurf、Cline 等用戶端。',
    nav: { features: '特色', workflow: '呼叫流程', tools: '工具探索', quickstart: '快速開始', examples: '範例', screenshots: '行動裝置' },
    hero: {
      badge: 'MCP stdio 服務 · Node + TypeScript',
      titlePre: 'Magic Tools，', titleGradient: '為你的 AI 用戶端準備就緒。', titlePost: '',
      desc: '一個本地執行的 Model Context Protocol 服務，將 Magic Tools 中 223 個實用應用（編碼、加解密、網路計算、格式化、產生器等）封裝為 MCP 工具，接入 Claude Desktop、Cursor、Windsurf、Cline 等任意相容用戶端。',
      primary: '快速開始', secondary: '在 GitHub 查看',
      stats: [['223', '個應用'], ['1978', '個 MCP 工具'], ['12', '個分類'], ['100%', '本地離線']],
      phoneCaption: '本站行動裝置視窗截圖',
    },
    features: {
      eyebrow: '為什麼選擇 Magic Tools MCP',
      title: '把需要的開發工具，全部變成 MCP 工具',
      desc: '一個本地程序，零外部服務依賴。依統一命名規則探索、查看並呼叫各項能力。',
      items: [
        ['package', '全量自動擷取', '透過 TypeScript AST 掃描上游 226 個應用，自動產生 1938 個操作及參數中繼資料、註解文件。'],
        ['layers', '統一工具命名', '所有工具遵循 <code class="code-inline">AppKey__operation</code>，例如 <code class="code-inline">Hash__hashAll</code>、<code class="code-inline">IpSubnetCalc__calcSubnet</code>。'],
        ['plug', 'Node 轉接器補齊', '加解密、QR Code、條碼、拼音、SQL 格式化、進位轉換、ZIP 解壓等原本位於介面層或依賴瀏覽器的能力已適配 Node。'],
        ['compass', '內建探索能力', '提供 <code class="code-inline">search_tools</code>、<code class="code-inline">list_apps</code>、<code class="code-inline">list_categories</code>、<code class="code-inline">describe_app</code> 四個中繼工具，協助模型找到正確工具。'],
        ['shield', '本地執行', '使用本地 stdio 傳輸，不依賴網路。二進位輸入輸出支援 base64 或位元組陣列，約定清楚。'],
        ['terminal', '每個工具都有範例', '1978 條可直接查看的呼叫範例、依功能分類的可執行腳本、原生 JSON-RPC 範例與 <code class="code-inline">just</code> 工作流程。'],
      ],
    },
    workflow: {
      eyebrow: '呼叫流程',
      title: '四步從問題到工具呼叫',
      desc: '模型可以自行探索工具，也可以直接依工具名稱呼叫。',
      steps: [
        ['探索', '呼叫 <code class="code-inline">search_tools</code> 或 <code class="code-inline">list_apps</code> 尋找符合的能力。'],
        ['查看', '呼叫 <code class="code-inline">describe_app</code> 取得參數簽名、預設值與回傳型別。'],
        ['呼叫', '透過 MCP 傳入 JSON 參數，呼叫 <code class="code-inline">&lt;AppKey&gt;__operation</code>。'],
        ['組合', '將多個工具組合成工作流程：編碼、雜湊、加密、產生、轉換、驗證。'],
      ],
    },
    tools: {
      eyebrow: '探索類中繼工具',
      title: '用精簡目錄層管理龐大工具箱',
      desc: '中繼工具始終可用，讓 1974 個應用操作易於檢索與呼叫。',
      headers: ['工具', '用途'],
      rows: [
        ['list_categories', '列出所有分類及每個分類的應用數量。'],
        ['list_apps', '列出所有應用，可依分類或關鍵字篩選。'],
        ['search_tools', '依關鍵字搜尋工具並回傳參數簽名。'],
        ['describe_app', '查看指定應用的全部操作、參數與回傳型別。'],
      ],
      calloutStrong: '說明：', calloutText: '少數依賴瀏覽器 DOM、Canvas、WebGL、模擬器介面的模組在 Node 下無法使用；可純 TS 化的部分及常用能力已盡量以轉接器補齊。',
    },
    quickstart: {
      eyebrow: '快速開始', title: '一分鐘內啟動',
      desc: '完成建置，寫入 MCP 用戶端設定，即可開始呼叫工具。',
      copied: '已複製', copy: '複製',
      buildTitle: '本地建置與執行', runTitle: '開發模式啟動', configTitle: 'MCP 用戶端設定', cliTitle: 'just 任務與範例',
    },
    examples: {
      eyebrow: '呼叫範例', title: '複製、查看並實際執行',
      desc: 'examples 目錄包含各主要功能群的可執行腳本，並為全部 1978 個工具自動產生呼叫範例。',
      link: '在 GitHub 查看 →',
      items: [
        ['探索', '中繼工具呼叫範例', '列出分類、篩選應用、搜尋工具並查看應用詳情。', 'examples/01-discovery.ts', `${REPO}/blob/main/examples/01-discovery.ts`],
        ['加解密', 'AES、DES、3DES、RC4、PBKDF2', '所有適配加密演算法的加解密往返範例。', 'examples/03-crypto.ts', `${REPO}/blob/main/examples/03-crypto.ts`],
        ['原生 stdio', '不依賴 SDK', '用原始 JSON-RPC 完成初始化、列出工具並呼叫工具。', 'examples/raw-stdio.mjs', `${REPO}/blob/main/examples/raw-stdio.mjs`],
        ['全量工具', '1978 條自動產生範例', '每個工具在 examples/tool-examples/ 中都有一條範例參數，依分類目錄拆分。', 'examples/tool-examples/index.json', `${REPO}/tree/main/examples/tool-examples`],
      ],
    },
    screenshots: {
      eyebrow: '行動裝置預覽', title: '小螢幕同樣好用',
      desc: '以下截圖取自本站 390×844 行動裝置視窗，包含淺色與深色兩種模式。',
      light: '淺色模式', dark: '深色模式', sub: '390 × 844 行動裝置視窗',
    },
    footer: {
      license: 'MIT 授權', built: '基於開源的 Magic Tools 專案建置。',
      readme: 'README', examples: '範例', website: '官網原始碼',
    },
    ui: { theme: '切換深淺色模式', menu: '展開導覽', language: '語言' },
  },

  ja: {
    htmlLang: 'ja', label: '日本語', file: 'ja.html',
    metaTitle: 'Magic Tools MCP — AI クライアントのための 1978 個の開発ツール',
    metaDesc: 'Magic Tools の 223 アプリ（1978 ツール）をローカル stdio MCP サーバーとして Claude Desktop、Cursor、Windsurf、Cline などに公開します。',
    nav: { features: '特徴', workflow: '使い方', tools: 'ツール検索', quickstart: 'クイックスタート', examples: 'サンプル', screenshots: 'モバイル' },
    hero: {
      badge: 'MCP stdio サーバー · Node + TypeScript',
      titlePre: 'Magic Tools を、', titleGradient: 'AI クライアントですぐ使える形に。', titlePost: '',
      desc: 'Magic Tools の実用的な 223 アプリ（エンコード、暗号化、ネットワーク計算、フォーマット、生成ツールなど）を MCP ツール化するローカル Model Context Protocol サーバー。Claude Desktop、Cursor、Windsurf、Cline など対応クライアントから利用できます。',
      primary: 'クイックスタート', secondary: 'GitHub で見る',
      stats: [['223', 'アプリ'], ['1978', 'MCP ツール'], ['12', 'カテゴリ'], ['100%', 'ローカル・オフライン']],
      phoneCaption: 'モバイル表示幅で撮影したサイト画面',
    },
    features: {
      eyebrow: 'Magic Tools MCP の特徴',
      title: '必要な開発ツールを、すべて MCP ツールに',
      desc: 'ローカルプロセス 1 つで完結し、外部サービスは不要。統一された命名規則で検索・確認・呼び出しができます。',
      items: [
        ['package', '全量自動抽出', 'TypeScript AST で上流の 226 アプリを走査し、1938 個の操作・引数メタデータ・ドキュメントを自動生成。'],
        ['layers', '分かりやすいツール名', 'すべてのツールは <code class="code-inline">AppKey__operation</code> 形式。<code class="code-inline">Hash__hashAll</code> や <code class="code-inline">IpSubnetCalc__calcSubnet</code> など。'],
        ['plug', 'Node アダプター搭載', '暗号化、QR コード、バーコード、ピンイン、SQL フォーマット、進数変換、ZIP 解凍など、UI 層やブラウザ依存だった機能を Node 向けに適応。'],
        ['compass', '探索用メタツール', '<code class="code-inline">search_tools</code>・<code class="code-inline">list_apps</code>・<code class="code-inline">list_categories</code>・<code class="code-inline">describe_app</code> の 4 つでモデルが適切なツールを見つけられます。'],
        ['shield', 'ローカル実行', 'ローカル stdio 通信でネットワーク不要。バイナリ入出力は base64 やバイト配列に対応し、ルールが明確です。'],
        ['terminal', '全ツールにサンプル', '1978 件の呼び出し例、機能別の実行可能スクリプト、生 JSON-RPC デモ、<code class="code-inline">just</code> ワークフローを用意。'],
      ],
    },
    workflow: {
      eyebrow: '使い方',
      title: '4 ステップで質問からツール呼び出しへ',
      desc: 'エージェントが自分でツールを探すことも、ツール名を直接指定することもできます。',
      steps: [
        ['検索', '<code class="code-inline">search_tools</code> や <code class="code-inline">list_apps</code> で機能を探します。'],
        ['確認', '<code class="code-inline">describe_app</code> で引数、デフォルト値、戻り値の型を確認します。'],
        ['実行', 'MCP 経由で JSON 引数を渡し <code class="code-inline">&lt;AppKey&gt;__operation</code> を呼び出します。'],
        ['組み合わせ', 'エンコード、ハッシュ、暗号化、生成、変換、検証を組み合わせてワークフローに。'],
      ],
    },
    tools: {
      eyebrow: '探索用メタツール',
      title: '巨大なツール箱を小さなカタログ層で',
      desc: 'メタツールは常に利用可能で、1974 個の操作をたどりやすくします。',
      headers: ['ツール', '役割'],
      rows: [
        ['list_categories', '全カテゴリとアプリ数を一覧表示。'],
        ['list_apps', 'アプリ一覧をカテゴリやキーワードで絞り込み。'],
        ['search_tools', 'キーワードでツールを検索し引数シグネチャを返す。'],
        ['describe_app', '指定アプリの全操作・引数・戻り値の型を表示。'],
      ],
      calloutStrong: '補足：', calloutText: 'ブラウザの DOM・Canvas・WebGL・エミュレーター画面に依存する一部モジュールは Node では動作しません。純 TypeScript 化できる部分や主要機能はアダプターで補完しています。',
    },
    quickstart: {
      eyebrow: 'クイックスタート', title: '1 分以内に起動',
      desc: 'ビルドして MCP クライアントに設定するだけ。',
      copied: 'コピーしました', copy: 'コピー',
      buildTitle: 'ローカルでビルド・実行', runTitle: '開発モードで起動', configTitle: 'MCP クライアント設定', cliTitle: 'just タスクとサンプル',
    },
    examples: {
      eyebrow: 'サンプル', title: 'コピーして確認し、実際に実行',
      desc: 'examples ディレクトリには主要機能ごとの実行可能スクリプトと、全 1978 ツール分の自動生成サンプルがあります。',
      link: 'GitHub で開く →',
      items: [
        ['探索', 'メタツールのウォークスルー', 'カテゴリ一覧、アプリ絞り込み、ツール検索、アプリ詳細を確認。', 'examples/01-discovery.ts', `${REPO}/blob/main/examples/01-discovery.ts`],
        ['暗号化', 'AES、DES、3DES、RC4、PBKDF2', '各暗号アルゴリズムの暗号化・復号ラウンドトリップ例。', 'examples/03-crypto.ts', `${REPO}/blob/main/examples/03-crypto.ts`],
        ['生 stdio', 'SDK 不要', '生の JSON-RPC で初期化・ツール一覧・ツール呼び出しを実行。', 'examples/raw-stdio.mjs', `${REPO}/blob/main/examples/raw-stdio.mjs`],
        ['全ツール', '1978 件の自動生成例', '各ツールのサンプル引数が examples/tool-examples/ にカテゴリ別であります。', 'examples/tool-examples/index.json', `${REPO}/tree/main/examples/tool-examples`],
      ],
    },
    screenshots: {
      eyebrow: 'モバイルプレビュー', title: '小さな画面にも対応',
      desc: 'このサイトを 390×844 のモバイル表示幅で撮影したライト／ダーク両テーマのスクリーンショットです。',
      light: 'ライトモード', dark: 'ダークモード', sub: '390 × 844 モバイル表示幅',
    },
    footer: {
      license: 'MIT ライセンス', built: 'オープンソースの Magic Tools プロジェクトから構築。',
      readme: 'README', examples: 'サンプル', website: 'サイトソース',
    },
    ui: { theme: 'ライト／ダーク切り替え', menu: 'ナビゲーションを開く', language: '言語' },
  },

  es: {
    htmlLang: 'es', label: 'Español', file: 'es.html',
    metaTitle: 'Magic Tools MCP — 1978 utilidades de desarrollo para clientes de IA',
    metaDesc: 'Expón 223 aplicaciones de Magic Tools (1978 herramientas) a Claude Desktop, Cursor, Windsurf, Cline y cualquier cliente MCP mediante stdio local.',
    nav: { features: 'Funciones', workflow: 'Flujo', tools: 'Herramientas', quickstart: 'Inicio rápido', examples: 'Ejemplos', screenshots: 'Móvil' },
    hero: {
      badge: 'Servidor MCP stdio · Node + TypeScript',
      titlePre: 'Magic Tools,', titleGradient: 'listo para tu cliente de IA.', titlePost: '',
      desc: 'Un servidor local de Model Context Protocol que expone 223 aplicaciones prácticas de Magic Tools — codificación, criptografía, redes, formateadores, generadores y más — a Claude Desktop, Cursor, Windsurf, Cline y cualquier cliente compatible con MCP.',
      primary: 'Inicio rápido', secondary: 'Ver en GitHub',
      stats: [['223', 'aplicaciones'], ['1978', 'herramientas MCP'], ['12', 'categorías'], ['100%', 'local y sin conexión']],
      phoneCaption: 'Sitio capturado en un viewport móvil',
    },
    features: {
      eyebrow: 'Por qué Magic Tools MCP',
      title: 'Todo lo que necesitas, expuesto como herramientas MCP',
      desc: 'Un solo proceso local, sin servicios externos. Descubre, inspecciona y llama utilidades con una convención de nombres predecible.',
      items: [
        ['package', 'Extracción automática completa', 'El AST de TypeScript analiza 226 aplicaciones upstream y genera 1938 operaciones con metadatos de parámetros y documentación.'],
        ['layers', 'Nombres predecibles', 'Cada herramienta sigue <code class="code-inline">AppKey__operation</code>, como <code class="code-inline">Hash__hashAll</code> o <code class="code-inline">IpSubnetCalc__calcSubnet</code>.'],
        ['plug', 'Adaptadores para Node', 'Criptografía, códigos QR, códigos de barras, pinyin, formato SQL, conversión numérica, extracción ZIP y más adaptados a Node.'],
        ['compass', 'Descubrimiento integrado', 'Cuatro meta-herramientas — <code class="code-inline">search_tools</code>, <code class="code-inline">list_apps</code>, <code class="code-inline">list_categories</code>, <code class="code-inline">describe_app</code> — ayudan al modelo a encontrar la herramienta correcta.'],
        ['shield', 'Ejecución local', 'Transporte stdio local, sin dependencia de red. Entradas y salidas binarias usan base64 o arreglos de bytes con convenciones claras.'],
        ['terminal', 'Ejemplos para cada herramienta', '1978 ejemplos listos para inspeccionar, scripts ejecutables por función, demos JSON-RPC y un flujo con <code class="code-inline">just</code>.'],
      ],
    },
    workflow: {
      eyebrow: 'Cómo funciona',
      title: 'De la pregunta a la llamada en cuatro pasos',
      desc: 'El agente puede descubrir herramientas por sí mismo o puedes indicar directamente el nombre de la herramienta.',
      steps: [
        ['Descubrir', 'Llama a <code class="code-inline">search_tools</code> o <code class="code-inline">list_apps</code> para encontrar capacidades.'],
        ['Inspeccionar', 'Llama a <code class="code-inline">describe_app</code> para leer firmas de parámetros, valores por defecto y tipos de retorno.'],
        ['Llamar', 'Invoca <code class="code-inline">&lt;AppKey&gt;__operation</code> con argumentos JSON mediante MCP.'],
        ['Componer', 'Combina herramientas en flujos: codificar, hashear, cifrar, generar, transformar y validar.'],
      ],
    },
    tools: {
      eyebrow: 'Meta-herramientas de descubrimiento',
      title: 'Una pequeña capa de catálogo para una gran caja de herramientas',
      desc: 'Las meta-herramientas siempre están disponibles y facilitan recorrer las 1974 operaciones.',
      headers: ['Herramienta', 'Propósito'],
      rows: [
        ['list_categories', 'Lista todas las categorías con el número de aplicaciones.'],
        ['list_apps', 'Lista aplicaciones filtrando por categoría o palabra clave.'],
        ['search_tools', 'Busca herramientas por palabra clave y devuelve firmas de parámetros.'],
        ['describe_app', 'Muestra todas las operaciones, parámetros y tipos de retorno de una aplicación.'],
      ],
      calloutStrong: 'Nota: ', calloutText: 'algunos módulos dependen del navegador (Canvas, WebGL, capturas DOM, emuladores) y no funcionan en Node. Sus partes en TypeScript puro y los adaptadores más usados están cubiertos cuando es posible.',
    },
    quickstart: {
      eyebrow: 'Inicio rápido', title: 'Ejecútalo en menos de un minuto',
      desc: 'Compila el paquete, conecta tu cliente MCP y empieza a llamar herramientas.',
      copied: 'Copiado', copy: 'Copiar',
      buildTitle: 'Compilar y ejecutar en local', runTitle: 'Iniciar en modo desarrollo', configTitle: 'Configuración del cliente MCP', cliTitle: 'Tareas just y ejemplos',
    },
    examples: {
      eyebrow: 'Ejemplos', title: 'Copia, inspecciona y ejecuta llamadas reales',
      desc: 'El directorio examples contiene scripts ejecutables para cada grupo principal de funciones y un ejemplo generado para cada una de las 1978 herramientas.',
      link: 'Abrir en GitHub →',
      items: [
        ['Descubrimiento', 'Recorrido por meta-herramientas', 'Lista categorías, filtra aplicaciones, busca herramientas y describe una aplicación.', 'examples/01-discovery.ts', `${REPO}/blob/main/examples/01-discovery.ts`],
        ['Criptografía', 'AES, DES, 3DES, RC4, PBKDF2', 'Ejemplos de ida y vuelta para cada cifrado adaptado.', 'examples/03-crypto.ts', `${REPO}/blob/main/examples/03-crypto.ts`],
        ['Stdio nativo', 'Sin SDK', 'Inicializa, lista herramientas y llama una herramienta con JSON-RPC puro.', 'examples/raw-stdio.mjs', `${REPO}/blob/main/examples/raw-stdio.mjs`],
        ['Todas las herramientas', '1978 ejemplos generados', 'Cada herramienta tiene un objeto de argumentos de ejemplo en examples/tool-examples/, separado por categoría.', 'examples/tool-examples/index.json', `${REPO}/tree/main/examples/tool-examples`],
      ],
    },
    screenshots: {
      eyebrow: 'Vista móvil', title: 'También pensado para pantallas pequeñas',
      desc: 'Estas capturas provienen de este sitio en un viewport móvil de 390×844, en tema claro y oscuro.',
      light: 'Modo claro', dark: 'Modo oscuro', sub: 'Viewport móvil 390 × 844',
    },
    footer: {
      license: 'Licencia MIT', built: 'Construido a partir del proyecto open source Magic Tools.',
      readme: 'README', examples: 'Ejemplos', website: 'Código del sitio',
    },
    ui: { theme: 'Cambiar tema claro/oscuro', menu: 'Abrir navegación', language: 'Idioma' },
  },
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function preBlock(title, code, lang, t, id) {
  const copied = escapeHtml(t.quickstart.copied);
  const copy = escapeHtml(t.quickstart.copy);
  return `
        <div class="code-card">
          <div class="code-head">
            <span class="code-title">${escapeHtml(title)}</span>
            <button class="copy-btn" type="button" data-copy="${id}" data-copied="${copied}">${copy}</button>
          </div>
          <div class="pre-wrap"><pre><code id="${id}">${escapeHtml(code)}</code></pre></div>
        </div>`;
}

function buildPage(t, localeKey, codeSet) {
  const langOptions = Object.entries(translations).map(([key, tr]) =>
    `<option value="./${tr.file}"${key === localeKey ? ' selected' : ''}>${escapeHtml(tr.label)}</option>`
  ).join('\n            ');

  const features = t.features.items.map(([icon, title, desc]) => `
        <article class="card">
          <div class="card-icon">${icons[icon] || icons.package}</div>
          <h3>${escapeHtml(title)}</h3>
          <p>${desc}</p>
        </article>`).join('');

  const steps = t.workflow.steps.map(([title, desc], i) => `
        <div class="step">
          <div class="step-num">${i + 1}</div>
          <h3>${escapeHtml(title)}</h3>
          <p>${desc}</p>
        </div>`).join('');

  const tableRows = t.tools.rows.map(([tool, desc]) =>
    `<tr><td><code>${escapeHtml(tool)}</code></td><td>${escapeHtml(desc)}</td></tr>`
  ).join('\n            ');

  const examples = t.examples.items.map(([tag, title, desc, file, url]) => `
        <article class="card example-card">
          <span class="example-tag">${escapeHtml(tag)}</span>
          <h3>${escapeHtml(title)}</h3>
          <p>${escapeHtml(desc)}</p>
          <code class="file">${escapeHtml(file)}</code>
          <a class="link" href="${url}" target="_blank" rel="noopener">${escapeHtml(t.examples.link)}</a>
        </article>`).join('');

  const stats = t.hero.stats.map(([value, label]) =>
    `<span class="stat-chip"><strong>${escapeHtml(value)}</strong>${escapeHtml(label)}</span>`
  ).join('');

  const lang = t.htmlLang;
  return `<!doctype html>
<html lang="${lang}" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="description" content="${escapeHtml(t.metaDesc)}">
  <meta property="og:title" content="${escapeHtml(t.metaTitle)}">
  <meta property="og:description" content="${escapeHtml(t.metaDesc)}">
  <meta property="og:type" content="website">
  <meta name="theme-color" content="#5b5bd6">
  <title>${escapeHtml(t.metaTitle)}</title>
  <link rel="icon" type="image/svg+xml" href="./assets/logo.svg">
  <link rel="stylesheet" href="./assets/style.css">
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="./${t.file}">
        <img class="brand-mark" src="./assets/logo.svg" alt="Magic Tools MCP">
        <span>Magic Tools MCP</span>
      </a>
      <nav class="nav-links" id="nav-links" aria-label="Main navigation">
        <a href="#features">${escapeHtml(t.nav.features)}</a>
        <a href="#workflow">${escapeHtml(t.nav.workflow)}</a>
        <a href="#tools">${escapeHtml(t.nav.tools)}</a>
        <a href="#quickstart">${escapeHtml(t.nav.quickstart)}</a>
        <a href="#examples">${escapeHtml(t.nav.examples)}</a>
        <a href="#screenshots">${escapeHtml(t.nav.screenshots)}</a>
      </nav>
      <div class="header-actions">
        <select class="lang-select" id="lang-select" aria-label="${escapeHtml(t.ui.language)}">
          ${langOptions}
        </select>
        <button class="icon-btn" id="theme-toggle" type="button" aria-label="${escapeHtml(t.ui.theme)}" title="${escapeHtml(t.ui.theme)}">
          <svg class="theme-icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          <svg class="theme-icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8z"/></svg>
        </button>
        <button class="icon-btn menu-btn" id="menu-toggle" type="button" aria-label="${escapeHtml(t.ui.menu)}" aria-expanded="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="badge"><span class="badge-dot"></span>${escapeHtml(t.hero.badge)}</span>
          <h1>${escapeHtml(t.hero.titlePre)}<br><span class="gradient-text">${escapeHtml(t.hero.titleGradient)}</span>${escapeHtml(t.hero.titlePost)}</h1>
          <p class="hero-desc">${escapeHtml(t.hero.desc)}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#quickstart">${escapeHtml(t.hero.primary)} <span class="arrow">→</span></a>
            <a class="btn" href="${REPO}" target="_blank" rel="noopener">${escapeHtml(t.hero.secondary)}</a>
          </div>
          <div class="hero-stats">${stats}</div>
        </div>
        <div class="hero-visual">
          <div>
            <div class="phone">
              <div class="phone-glow"></div>
              <div class="phone-screen">
                <img src="./images/mobile-light.png" alt="${escapeHtml(t.hero.phoneCaption)}" width="780" height="1688">
              </div>
            </div>
            <div class="phone-caption">${escapeHtml(t.hero.phoneCaption)}</div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt" id="features">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">${escapeHtml(t.features.eyebrow)}</div>
          <h2>${escapeHtml(t.features.title)}</h2>
          <p class="section-desc">${escapeHtml(t.features.desc)}</p>
        </div>
        <div class="grid features-grid">${features}
        </div>
      </div>
    </section>

    <section class="section" id="workflow">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">${escapeHtml(t.workflow.eyebrow)}</div>
          <h2>${escapeHtml(t.workflow.title)}</h2>
          <p class="section-desc">${escapeHtml(t.workflow.desc)}</p>
        </div>
        <div class="grid steps">${steps}
        </div>
      </div>
    </section>

    <section class="section section-alt" id="tools">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">${escapeHtml(t.tools.eyebrow)}</div>
          <h2>${escapeHtml(t.tools.title)}</h2>
          <p class="section-desc">${escapeHtml(t.tools.desc)}</p>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>${escapeHtml(t.tools.headers[0])}</th><th>${escapeHtml(t.tools.headers[1])}</th></tr></thead>
            <tbody>
            ${tableRows}
            </tbody>
          </table>
        </div>
        <div class="callout">
          ${icons.info}
          <div><strong>${escapeHtml(t.tools.calloutStrong)}</strong>${escapeHtml(t.tools.calloutText)}</div>
        </div>
      </div>
    </section>

    <section class="section" id="quickstart">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">${escapeHtml(t.quickstart.eyebrow)}</div>
          <h2>${escapeHtml(t.quickstart.title)}</h2>
          <p class="section-desc">${escapeHtml(t.quickstart.desc)}</p>
        </div>
        <div class="quickstart-grid">
        ${preBlock(t.quickstart.buildTitle, codeSet.build, 'bash', t, 'code-build')}
        ${preBlock(t.quickstart.runTitle, codeSet.run, 'bash', t, 'code-run')}
        ${preBlock(t.quickstart.configTitle, codeSet.config, 'json', t, 'code-config')}
        ${preBlock(t.quickstart.cliTitle, codeSet.cli, 'bash', t, 'code-cli')}
        </div>
      </div>
    </section>

    <section class="section section-alt" id="examples">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">${escapeHtml(t.examples.eyebrow)}</div>
          <h2>${escapeHtml(t.examples.title)}</h2>
          <p class="section-desc">${escapeHtml(t.examples.desc)}</p>
        </div>
        <div class="grid examples-grid">${examples}
        </div>
      </div>
    </section>

    <section class="section" id="screenshots">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">${escapeHtml(t.screenshots.eyebrow)}</div>
          <h2>${escapeHtml(t.screenshots.title)}</h2>
          <p class="section-desc">${escapeHtml(t.screenshots.desc)}</p>
        </div>
        <div class="screenshots-grid">
          <div class="shot-card">
            <div class="phone">
              <div class="phone-screen"><img src="./images/mobile-light.png" alt="${escapeHtml(t.screenshots.light)}" loading="lazy" width="780" height="1688"></div>
            </div>
            <div class="shot-caption">${escapeHtml(t.screenshots.light)}</div>
            <div class="shot-sub">${escapeHtml(t.screenshots.sub)}</div>
          </div>
          <div class="shot-card">
            <div class="phone">
              <div class="phone-screen"><img src="./images/mobile-dark.png" alt="${escapeHtml(t.screenshots.dark)}" loading="lazy" width="780" height="1688"></div>
            </div>
            <div class="shot-caption">${escapeHtml(t.screenshots.dark)}</div>
            <div class="shot-sub">${escapeHtml(t.screenshots.sub)}</div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div>© ${new Date().getFullYear()} Magic Tools MCP · ${escapeHtml(t.footer.license)} · ${escapeHtml(t.footer.built)}</div>
      <div class="footer-links">
        <a href="${REPO}/blob/main/README.md" target="_blank" rel="noopener">${escapeHtml(t.footer.readme)}</a>
        <a href="${REPO}/tree/main/examples" target="_blank" rel="noopener">${escapeHtml(t.footer.examples)}</a>
        <a href="${REPO}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </div>
  </footer>

  <script src="./assets/main.js"></script>
</body>
</html>
`;
}

for (const [key, t] of Object.entries(translations)) {
  const codeSet = {
    ...CODE,
    build: CODE.build.replace('# 或 / or / または / o\n', `# ${key === 'zh-CN' ? '或' : key === 'zh-TW' ? '或' : key === 'ja' ? 'または' : key === 'es' ? 'o' : 'or'}\n`),
  };
  const html = buildPage(t, key, codeSet);
  const target = path.join(docsDir, t.file);
  fs.writeFileSync(target, html, 'utf8');
  console.log(`Generated ${path.relative(root, target)} (${t.label})`);
}
