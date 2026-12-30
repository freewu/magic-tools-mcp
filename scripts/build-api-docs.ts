import fs from 'node:fs';
import path from 'node:path';
import { buildIndex } from '../src/server';
import type { OpMeta, ParamMeta } from '../src/types';

const root = process.cwd();
const docsDir = path.join(root, 'docs');
const apiDir = path.join(docsDir, 'api');
const REPO = 'https://github.com/freewu/magic-tools-mcp';
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

type ParamDoc = ParamMeta & { desc?: string };

interface CategoryInfo {
  key: string;
  label: string;
  apps: number;
  tools: number;
}

const CATEGORY_ORDER = [
  'codec', 'convert', 'crypto', 'value-calc', 'formatter', 'image',
  'generator', 'game', 'network', 'ops', 'webmaster', 'misc',
];

const META_LABELS: Record<string, string> = {
  'zh-CN': '简体中文', 'zh-TW': '繁體中文', en: 'English', ja: '日本語', es: 'Español',
};

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function opSignature(o: OpMeta): string {
  return `${o.name}(${o.params.map((p) => `${p.name}${p.optional ? '?' : ''}: ${p.type}`).join(', ')})${o.returns ? ': ' + o.returns : ''}`;
}

function loadExamples(): Map<string, any> {
  const map = new Map<string, any>();
  const examplesDir = path.join(root, 'examples', 'tool-examples');
  const indexFile = path.join(examplesDir, 'index.json');
  if (!fs.existsSync(indexFile)) return map;
  const index = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
  for (const app of index.apps || []) {
    const file = path.join(examplesDir, app.file);
    if (!fs.existsSync(file)) continue;
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const example of data.examples || []) map.set(example.tool, example);
  }
  return map;
}

function paramsTable(params: ParamDoc[]): string {
  if (!params.length) return '<p class="api-muted">无参数</p>';
  const rows = params.map((p) => {
    const defaultText = p.default !== undefined ? `<code>${escapeHtml(p.default)}</code>` : '<span class="api-muted">—</span>';
    const optionalText = p.optional ? '<span class="badge-soft">可选</span>' : '<span class="badge-soft badge-required">必填</span>';
    const restText = p.rest ? ' <span class="badge-soft">...rest</span>' : '';
    const desc = p.desc ? `<div class="param-desc">${escapeHtml(p.desc)}</div>` : '';
    return `<tr><td><code>${escapeHtml(p.name)}</code>${restText}${desc}</td><td><code class="type-code">${escapeHtml(p.type || 'unknown')}</code></td><td>${optionalText}</td><td>${defaultText}</td></tr>`;
  }).join('');
  return `<div class="table-wrap mini"><table class="api-table"><thead><tr><th>参数</th><th>类型</th><th>必填</th><th>默认值</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function toolDoc(input: {
  tool: string;
  description: string;
  params: ParamDoc[];
  returns: string;
  async?: boolean;
  singleObjectParam?: boolean;
  exampleArgs: any;
  anchorId?: string;
  extraMeta?: string;
}): string {
  const signature = `${input.tool.split('__').pop()}(${input.params.map((p) => `${p.name}${p.optional ? '?' : ''}: ${p.type}`).join(', ')})${input.returns ? ': ' + input.returns : ''}`;
  const searchText = [
    input.tool,
    input.description,
    ...input.params.map((p) => `${p.name} ${p.type} ${p.desc || ''}`),
  ].join(' ').toLowerCase();
  const example = JSON.stringify({ name: input.tool, arguments: input.exampleArgs ?? {} }, null, 2);
  const badges = [
    input.async ? '<span class="badge-soft">async</span>' : '',
    input.singleObjectParam ? '<span class="badge-soft">单对象参数</span>' : '',
    input.extraMeta || '',
  ].filter(Boolean).join('');
  const id = input.anchorId || input.tool;
  return `<article class="tool-doc" id="${escapeHtml(id)}" data-search="${escapeHtml(searchText)}">
  <div class="tool-head">
    <code class="tool-name">${escapeHtml(input.tool)}</code>
    <div class="tool-badges">${badges}<button class="copy-btn" type="button" data-copy="${escapeHtml(input.tool)}-example" data-copied="已复制">复制示例</button></div>
  </div>
  <p class="tool-desc">${escapeHtml(input.description || '（暂无说明）')}</p>
  <div class="tool-signature"><span class="sig-label">签名</span><code>${escapeHtml(signature)}</code></div>
  <div class="tool-body">
    <div class="tool-col">
      <h4>参数</h4>
      ${paramsTable(input.params)}
    </div>
    <div class="tool-col">
      <h4>返回值</h4>
      <div class="returns-box"><code>${escapeHtml(input.returns || 'void / 无返回值')}</code></div>
      <h4>调用示例 <span class="hint">tools/call params</span></h4>
      <div class="pre-wrap mini"><pre><code id="${escapeHtml(input.tool)}-example">${escapeHtml(example)}</code></pre></div>
    </div>
  </div>
</article>`;
}

function header(assetPrefix: string, homePrefix: string, apiHref: string, active: 'api' | 'meta' | 'categories' | 'apps' | 'tools' = 'api'): string {
  const langOptions = `<option value="" selected disabled>简体中文 (API)</option>
          <option value="${homePrefix}index.html">English</option>
          <option value="${homePrefix}zh-CN.html">简体中文首页</option>
          <option value="${homePrefix}zh-TW.html">繁體中文首頁</option>
          <option value="${homePrefix}ja.html">日本語ホーム</option>
          <option value="${homePrefix}es.html">Inicio en español</option>`;
  return `<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="${homePrefix}zh-CN.html">
      <img class="brand-mark" src="${assetPrefix}logo.svg" alt="Magic Tools MCP">
      <span>Magic Tools MCP</span>
    </a>
    <nav class="nav-links" id="nav-links" aria-label="API navigation">
      <a href="${apiHref}"${active === 'api' ? ' class="active"' : ''}>API 索引</a>
      <a href="${apiHref}#meta-tools">元工具</a>
      <a href="${apiHref}#categories">分类</a>
      <a href="${apiHref}#apps">应用</a>
      <a href="${homePrefix}zh-CN.html">官网首页</a>
      <a href="${REPO}" target="_blank" rel="noopener">GitHub</a>
    </nav>
    <div class="header-actions">
      <select class="lang-select" id="lang-select" aria-label="语言">
        ${langOptions}
      </select>
      <button class="icon-btn" id="theme-toggle" type="button" aria-label="切换深浅色模式" title="切换深浅色模式">
        <svg class="theme-icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        <svg class="theme-icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8z"/></svg>
      </button>
      <button class="icon-btn menu-btn" id="menu-toggle" type="button" aria-label="展开导航" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
    </div>
  </div>
</header>`;
}

function footer(homePrefix: string, apiHref: string): string {
  return `<footer class="site-footer">
  <div class="container footer-inner">
    <div>© ${new Date().getFullYear()} Magic Tools MCP · MIT License · v${escapeHtml(pkg.version)}</div>
    <div class="footer-links">
      <a href="${apiHref}">API 文档</a>
      <a href="${REPO}/blob/main/README.md" target="_blank" rel="noopener">README</a>
      <a href="${REPO}/tree/main/examples" target="_blank" rel="noopener">Examples</a>
      <a href="${REPO}" target="_blank" rel="noopener">GitHub</a>
      <a href="${homePrefix}zh-CN.html">官网首页</a>
    </div>
  </div>
</footer>`;
}

function shell(title: string, assetPrefix: string, body: string, scriptPrefix: string): string {
  return `<!doctype html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="description" content="Magic Tools MCP 完整接口文档：全部 1978 个 MCP 工具的用法、参数、类型、返回值与调用示例。">
  <title>${escapeHtml(title)}</title>
  <link rel="icon" type="image/svg+xml" href="${assetPrefix}logo.svg">
  <link rel="stylesheet" href="${assetPrefix}style.css">
</head>
<body>
${body}
<script src="${scriptPrefix}main.js"></script>
</body>
</html>
`;
}

function main() {
  const index = buildIndex();
  const examples = loadExamples();
  const apps = [...index.apps].sort((a, b) => a.key.localeCompare(b.key));

  const categoriesMap = new Map<string, CategoryInfo>();
  for (const app of apps) {
    const info = categoriesMap.get(app.type) || { key: app.type, label: app.categoryLabel, apps: 0, tools: 0 };
    info.apps += 1;
    info.tools += app.operations.length;
    categoriesMap.set(app.type, info);
  }
  const categories = [...categoriesMap.values()].sort((a, b) => {
    const ia = CATEGORY_ORDER.indexOf(a.key);
    const ib = CATEGORY_ORDER.indexOf(b.key);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  const metaTools: Array<{
    tool: string; description: string; params: ParamDoc[]; returns: string; exampleArgs: any;
  }> = [
    {
      tool: 'list_categories',
      description: '列出所有工具分类及每个分类下的应用数量。',
      params: [],
      returns: 'Array<{ type: string; label: string; apps: number }>',
      exampleArgs: examples.get('list_categories')?.arguments ?? {},
    },
    {
      tool: 'list_apps',
      description: '列出所有可用应用 (key/名称/分类/操作数量)，可按 category 或 keyword 过滤。',
      params: [
        { name: 'category', type: 'string', optional: true, desc: '分类 type，如 crypto/codec/network/formatter/image/game' },
        { name: 'keyword', type: 'string', optional: true, desc: '按 key、中文名或操作名模糊搜索' },
      ],
      returns: 'Array<{ key: string; name: string; type: string; category: string; opCount: number }>',
      exampleArgs: examples.get('list_apps')?.arguments ?? { keyword: 'crypto' },
    },
    {
      tool: 'search_tools',
      description: '按关键词搜索可调用的工具/操作，返回工具名、应用、说明与参数签名。',
      params: [
        { name: 'query', type: 'string', optional: true, desc: '关键词 (匹配 app key/中文名/operation/文档)' },
        { name: 'category', type: 'string', optional: true, desc: '限定分类 type' },
        { name: 'limit', type: 'number', optional: true, default: '50', desc: '最多返回条数，默认 50，范围 1-200' },
      ],
      returns: 'Array<{ tool: string; app: string; appName: string; category: string; operation: string; description?: string; signature: string }>',
      exampleArgs: examples.get('search_tools')?.arguments ?? { query: 'base64', limit: 10 },
    },
    {
      tool: 'describe_app',
      description: '查看某个应用的全部操作、参数类型、默认值与返回值说明。',
      params: [
        { name: 'app', type: 'string', optional: false, desc: '应用 key，如 AESCrypto、Hash、IpSubnetCalc' },
      ],
      returns: '{ key, name, type, category, operations: Array<{ tool, name, description, signature, params, returns }> }',
      exampleArgs: examples.get('describe_app')?.arguments ?? { app: 'AESCrypto' },
    },
  ];

  fs.rmSync(apiDir, { recursive: true, force: true });
  fs.mkdirSync(apiDir, { recursive: true });

  const totalTools = apps.reduce((sum, a) => sum + a.operations.length, 0) + metaTools.length;
  const appCount = apps.length;
  const categoryCount = categories.length;

  // ---------- API main page ----------
  const categoryCards = categories.map((cat) => `
      <a class="api-cat-card" href="./api/${escapeHtml(cat.key)}.html">
        <div class="api-cat-head"><span class="api-cat-label">${escapeHtml(cat.label)}</span><code>${escapeHtml(cat.key)}</code></div>
        <div class="api-cat-stats"><strong>${cat.tools}</strong> 个工具 · ${cat.apps} 个应用</div>
        <div class="api-cat-arrow">查看接口文档 →</div>
      </a>`).join('');

  const metaCards = metaTools.map((m) => toolDoc({
    tool: m.tool,
    description: m.description,
    params: m.params,
    returns: m.returns,
    exampleArgs: m.exampleArgs,
    extraMeta: '<span class="badge-soft badge-meta">元工具</span>',
  })).join('\n');

  const appIndexGroups = categories.map((cat) => {
    const list = apps.filter((a) => a.type === cat.key).map((a) =>
      `<a class="api-app-link" href="./api/${escapeHtml(cat.key)}.html#${escapeHtml(a.key)}"><code>${escapeHtml(a.key)}</code><span>${escapeHtml(a.name)}</span><em>${a.operations.length}</em></a>`
    ).join('');
    return `<div class="api-app-group" id="apps-${escapeHtml(cat.key)}">
      <h3>${escapeHtml(cat.label)} <code>${escapeHtml(cat.key)}</code> <span class="api-muted">${cat.apps} apps · ${cat.tools} tools</span></h3>
      <div class="api-app-links">${list}</div>
    </div>`;
  }).join('\n');

  const mainBody = `${header('./assets/', './', './api.html', 'api')}
<main>
  <section class="api-hero">
    <div class="container">
      <div class="eyebrow">MCP API Reference · v${escapeHtml(pkg.version)}</div>
      <h1>Magic Tools MCP 接口文档</h1>
      <p class="section-desc">Magic Tools MCP 通过本地 stdio 提供完整的 MCP 服务接口，共 <strong>${totalTools}</strong> 个工具：${categoryCount} 个分类的 ${totalTools - metaTools.length} 个应用操作，以及 ${metaTools.length} 个发现类元工具。</p>
      <div class="hero-stats">
        <span class="stat-chip"><strong>${totalTools}</strong>MCP 工具</span>
        <span class="stat-chip"><strong>${appCount}</strong>个应用</span>
        <span class="stat-chip"><strong>${categoryCount}</strong>个分类</span>
        <span class="stat-chip"><strong>stdio</strong>传输方式</span>
      </div>
      <div class="api-search-box">
        <input id="api-global-search" type="search" autocomplete="off" placeholder="搜索全部 ${totalTools} 个工具：工具名、应用名、参数、类型或说明…">
        <div id="api-global-count" class="api-search-count"></div>
      </div>
      <div id="api-global-results" class="api-global-results" hidden></div>
    </div>
  </section>

  <section class="section section-alt" id="server">
    <div class="container">
      <div class="section-head">
        <div class="eyebrow">Server</div>
        <h2>服务信息与调用约定</h2>
        <p class="section-desc">所有工具通过 <code class="code-inline">tools/list</code> 与 <code class="code-inline">tools/call</code> 暴露，参数使用 JSON Schema 校验。</p>
      </div>
      <div class="api-info-grid">
        <div class="card"><h3>服务名称</h3><p><code>magic-tools-mcp</code> v${escapeHtml(pkg.version)}</p></div>
        <div class="card"><h3>传输方式</h3><p>本地 stdio（stdin/stdout JSON-RPC），无需网络与外部服务。</p></div>
        <div class="card"><h3>启动命令</h3><p><code>node dist/index.js</code></p></div>
        <div class="card"><h3>工具命名</h3><p><code>&lt;AppKey&gt;__&lt;operation&gt;</code>，例如 <code>Hash__hashAll</code>、<code>Base64__encode</code>。</p></div>
        <div class="card"><h3>二进制约定</h3><p>Uint8Array 输入支持 <code>number[]</code>、base64 或 hex 字符串；二进制输出统一转为 base64 字符串。</p></div>
        <div class="card"><h3>错误约定</h3><p>工具执行失败返回 <code>isError: true</code> 与错误文本；使用 <code>describe_app</code> 可查看参数签名与返回值。</p></div>
      </div>
    </div>
  </section>

  <section class="section" id="meta-tools">
    <div class="container">
      <div class="section-head">
        <div class="eyebrow">Meta tools</div>
        <h2>发现类元工具（${metaTools.length}）</h2>
        <p class="section-desc">这 4 个接口始终可用，用于发现应用、搜索工具并查看参数签名。</p>
      </div>
      <div class="tool-list">${metaCards}</div>
    </div>
  </section>

  <section class="section section-alt" id="categories">
    <div class="container">
      <div class="section-head">
        <div class="eyebrow">Categories</div>
        <h2>按分类查看全部接口（${categoryCount} 个分类 · ${totalTools - metaTools.length} 个应用工具）</h2>
        <p class="section-desc">每个分类页面包含该分类下所有应用的完整接口文档、参数表、返回值与调用示例。</p>
      </div>
      <div class="api-category-grid">${categoryCards}
      </div>
    </div>
  </section>

  <section class="section" id="apps">
    <div class="container">
      <div class="section-head">
        <div class="eyebrow">Apps</div>
        <h2>应用索引（${appCount} 个应用）</h2>
        <p class="section-desc">点击应用名称可跳转到对应分类页面中的接口位置。</p>
      </div>
      <div class="api-app-index">${appIndexGroups}
      </div>
    </div>
  </section>
</main>
${footer('./', './api.html')}`;

  const mainHtml = shell('MCP 服务接口文档 — Magic Tools MCP', './assets/', mainBody, './assets/');
  fs.writeFileSync(path.join(docsDir, 'api.html'), mainHtml, 'utf8');

  // ---------- Category pages + global search index ----------
  const searchIndex: any[] = [];

  for (const meta of metaTools) {
    searchIndex.push({
      tool: meta.tool,
      app: 'meta',
      appName: '元工具',
      category: 'meta',
      categoryLabel: '元工具',
      description: meta.description,
      signature: `${meta.tool}(${meta.params.map((p) => `${p.name}${p.optional ? '?' : ''}: ${p.type}`).join(', ')})${meta.returns ? ': ' + meta.returns : ''}`,
      href: `api.html#${meta.tool}`,
    });
  }

  for (const cat of categories) {
    const catApps = apps.filter((a) => a.type === cat.key);
    const navPills = categories.map((c) =>
      `<a class="api-cat-pill${c.key === cat.key ? ' active' : ''}" href="${escapeHtml(c.key)}.html">${escapeHtml(c.label)} <span>${c.tools}</span></a>`
    ).join('');

    const appSections = catApps.map((app) => {
      const exampleFile = `examples/tool-examples/${escapeHtml(cat.key)}/${escapeHtml(app.key)}.json`;
      const ops = app.operations.map((op) => {
        const tool = `${app.key}__${op.name}`;
        const exampleArgs = examples.get(tool)?.arguments ?? {};
        const params: ParamDoc[] = op.params.map((p) => ({ ...p }));
        const description = op.doc || `${app.name}（${app.key}）的 ${op.name} 操作，参数与返回值见下方签名。`;
        searchIndex.push({
          tool,
          app: app.key,
          appName: app.name,
          category: cat.key,
          categoryLabel: cat.label,
          description,
          signature: opSignature(op),
          href: `api/${cat.key}.html#${tool}`,
        });
        return toolDoc({
          tool,
          description,
          params,
          returns: op.returns,
          async: op.async,
          singleObjectParam: op.singleObjectParam,
          exampleArgs,
          extraMeta: `<a class="badge-soft" href="${REPO}/blob/main/${exampleFile}" target="_blank" rel="noopener">示例 JSON</a>`,
        });
      }).join('\n');

      return `<section class="api-app" id="${escapeHtml(app.key)}">
  <div class="api-app-head">
    <div>
      <h2>${escapeHtml(app.name)} <code>${escapeHtml(app.key)}</code></h2>
      <p class="api-muted">${app.operations.length} 个接口 · 分类 ${escapeHtml(cat.label)} (<code>${escapeHtml(cat.key)}</code>)</p>
    </div>
    <a class="btn small-btn" href="${REPO}/blob/main/${exampleFile}" target="_blank" rel="noopener">查看示例 JSON</a>
  </div>
  <div class="tool-list">${ops}</div>
</section>`;
    }).join('\n');

    const catBody = `${header('../assets/', '../', '../api.html', 'tools')}
<main>
  <section class="api-category-hero">
    <div class="container">
      <div class="api-breadcrumb"><a href="../api.html">API 索引</a><span>/</span><span>${escapeHtml(cat.label)}</span></div>
      <div class="eyebrow">Category · ${escapeHtml(cat.key)}</div>
      <h1>${escapeHtml(cat.label)} 接口文档</h1>
      <p class="section-desc">该分类包含 <strong>${cat.apps}</strong> 个应用、<strong>${cat.tools}</strong> 个 MCP 工具接口。以下列出全部工具的参数、类型、必填项、默认值、返回值与调用示例。</p>
      <div class="api-cat-pills">
        <a class="api-cat-pill" href="../api.html#categories">全部分类</a>
        ${navPills}
      </div>
      <div class="api-search-box local-search">
        <input id="api-search" type="search" autocomplete="off" placeholder="在本分类中搜索：工具名、应用名、参数、说明…">
        <div id="api-count" class="api-search-count">共 ${cat.tools} 个工具</div>
      </div>
    </div>
  </section>
  <section class="section api-tools-section">
    <div class="container">
      <div class="api-app-chips">
        ${catApps.map((a) => `<a href="#${escapeHtml(a.key)}">${escapeHtml(a.key)} <span>${a.operations.length}</span></a>`).join('')}
      </div>
      ${appSections}
    </div>
  </section>
</main>
${footer('../', '../api.html')}`;

    const catHtml = shell(`${cat.label} 接口文档 — Magic Tools MCP API`, '../assets/', catBody, '../assets/');
    fs.writeFileSync(path.join(apiDir, `${cat.key}.html`), catHtml, 'utf8');
  }

  fs.writeFileSync(path.join(apiDir, 'search-index.json'), JSON.stringify(searchIndex), 'utf8');

  console.log(
    `Generated API docs: ${searchIndex.length} tools (${metaTools.length} meta + ${searchIndex.length - metaTools.length} app), ` +
    `${categories.length} categories, ${appCount} apps -> docs/api.html + docs/api/ (${categories.length} category pages)`,
  );
  if (searchIndex.length !== totalTools) {
    throw new Error(`Tool count mismatch: search index ${searchIndex.length} vs expected ${totalTools}`);
  }
}

main();
