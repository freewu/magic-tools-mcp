import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { buildIndex } from '../src/server';
import type { ParamMeta } from '../src/types';

const META_EXAMPLES = [
  {
    tool: 'list_categories',
    app: 'meta',
    category: '元工具',
    categoryKey: 'meta',
    description: '列出所有工具分类及每个分类下的应用数量',
    arguments: {},
  },
  {
    tool: 'list_apps',
    app: 'meta',
    category: '元工具',
    categoryKey: 'meta',
    description: '列出所有可用应用，可按分类或关键词过滤',
    arguments: { keyword: 'crypto' },
  },
  {
    tool: 'search_tools',
    app: 'meta',
    category: '元工具',
    categoryKey: 'meta',
    description: '按关键词搜索可调用的工具/操作',
    arguments: { query: 'base64', limit: 10 },
  },
  {
    tool: 'describe_app',
    app: 'meta',
    category: '元工具',
    categoryKey: 'meta',
    description: '查看某个应用的全部操作、参数类型与返回值说明',
    arguments: { app: 'AESCrypto' },
  },
];

function firstLiteralUnion(type: string): string | undefined {
  const parts = type.split('|').map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) return undefined;
  const values: string[] = [];
  for (const part of parts) {
    const m = /^'([^']*)'$/.exec(part) || /^"([^"]*)"$/.exec(part);
    if (!m) return undefined;
    values.push(m[1]);
  }
  return values[0];
}

function parseObjectFields(type: string): Array<{ name: string; optional: boolean; rawType: string }> | null {
  if (!type.startsWith('{') || !type.endsWith('}')) return null;
  const inner = type.slice(1, -1).trim();
  if (!inner) return [];
  const fields = inner.split(';').map((s) => s.trim()).filter(Boolean);
  const result = [];
  for (const field of fields) {
    const m = /^([A-Za-z_$][\w$]*)(\?)?\s*:\s*(.+)$/s.exec(field);
    if (!m) return null;
    result.push({ name: m[1], optional: Boolean(m[2]), rawType: m[3].trim() });
  }
  return result;
}

function sampleNumber(name: string): number {
  const n = name.toLowerCase();
  if (n.includes('iteration')) return 1000;
  if (n.includes('keylength')) return 128;
  if (n.includes('length') || n.includes('size')) return 16;
  if (n.includes('width')) return 120;
  if (n.includes('height')) return 80;
  if (n.includes('port')) return 80;
  if (n.includes('prefix')) return 24;
  if (n.includes('salt')) return 7;
  if (n.includes('year')) return 2024;
  if (n.includes('month')) return 1;
  if (n.includes('day')) return 1;
  if (n.includes('scale')) return 2;
  if (n.includes('count') || n.includes('limit')) return 5;
  if (n.includes('index')) return 0;
  if (n.includes('timeout')) return 3000;
  return 1;
}

function sampleString(name: string, tool: string): string {
  const n = name.toLowerCase();

  if (tool.startsWith('Base64Image__') && n === 'filepath') return 'examples/README.md';
  if (tool.startsWith('ZipExtract__') && n === 'source') return '__ZIP_BASE64__';
  if (tool.startsWith('ZipExtract__') && n === 'entrypath') return 'hello.txt';
  if (tool.startsWith('CiscoType7__') && n.includes('type7')) return '0C0D121E0703';
  if (tool.startsWith('PinyinConvert__') && n === 'text') return '你好世界';
  if (tool.startsWith('NumberConvert__') && n === 'value') return '255';
  if (tool.startsWith('NumberConvert__') && n === 'numbertype') return 'DEC';
  if (tool.startsWith('RomanNumeral__') && n === 'input') return '42';
  if (tool.startsWith('QRCodeGenerator__') && n === 'value') return 'https://example.com';
  if (tool.startsWith('BarcodeGenerator__') && n === 'value') return '1234567890';
  if (tool.startsWith('BarcodeGenerator__') && n === 'format') return 'CODE128';
  if (tool.includes('__decodeJwt') && n === 'token') {
    return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
  }

  if (n === 'ip' || n.endsWith('ip')) return '192.168.1.10';
  if (n.includes('cidr') || n.includes('subnet')) return '192.168.1.0/24';
  if (n === 'mask') return '24';
  if (n.includes('url') || n.includes('link')) return 'https://example.com/path?q=1';
  if (n === 'sql') return 'select id, name from users where id = 1';
  if (n.includes('json')) return '{"name":"magic","enabled":true}';
  if (n === 'hex' || n.endsWith('hex')) return '68656c6c6f';
  if (n.includes('base64') || n === 'b64') return 'aGVsbG8=';
  if (n.includes('email')) return 'user@example.com';
  if (n.includes('host') || n.includes('domain')) return 'example.com';
  if (n.includes('passphrase') || n.includes('password') || n === 'pwd') return 'password123';
  if (n.includes('salt')) return 'salt';
  if (n.includes('iv')) return '1234567890123456';
  if (n.includes('key') || n === 'secret') return 'secret-key';
  if (n.includes('format')) return 'png';
  if (n.includes('mode')) return 'CBC';
  if (n.includes('padding')) return 'Pkcs7';
  if (n === 'code') return 'Base64';
  if (n.includes('language')) return 'mysql';
  if (n === 'level') return 'M';
  if (n.includes('tonetype')) return 'symbol';
  if (n === 'separator') return ' ';
  if (n === 'date') return '2024-01-01';
  if (n.includes('time')) return '12:34:56';
  if (n === 'path' || n === 'file' || n.includes('filename')) return 'example.txt';
  if (n.includes('pattern') || n.includes('regex')) return '\\d+';
  if (n === 'plain' || n === 'plaintext' || n === 'ciphertext' || n === 'value' || n === 'text' ||
      n === 'input' || n === 'content' || n === 'str' || n === 'query' || n === 'data') {
    return 'hello world';
  }
  return 'test';
}

function sampleByType(type: string, name: string, tool: string): any {
  const t = type.replace(/\s+/g, ' ').trim();
  const lit = firstLiteralUnion(t);
  if (lit !== undefined) return lit;

  if (t === 'string') return sampleString(name, tool);
  if (t === 'number') return sampleNumber(name);
  if (t === 'boolean') return true;
  if (t === 'bigint') return '123456789';
  if (t === 'Uint8Array' || t === 'Uint8ClampedArray' || t === 'Int32Array') {
    return [104, 101, 108, 108, 111];
  }
  if (/^(readonly\s+)?string\[\]$/.test(t) || t === 'Array<string>') {
    if (name.toLowerCase().includes('password')) return ['password'];
    return ['a', 'b'];
  }
  if (/^(readonly\s+)?number\[\]$/.test(t) || t === 'Array<number>') return [1, 2, 3];
  if (t === 'number[][]') return [[1, 0], [0, 1]];
  if (t === 'ReadonlySet<string>') return ['a', 'b'];
  if (t.endsWith('[]') || t.startsWith('Array<') || t.startsWith('readonly ')) return [];
  if (t.includes('string | number') || t.includes('number | string')) return '42';
  if (t === 'unknown' || t === 'any') return 'test';

  const fields = parseObjectFields(t);
  if (fields) {
    const obj: Record<string, any> = {};
    for (const field of fields) {
      if (!field.optional) obj[field.name] = sampleByType(field.rawType, field.name, tool);
    }
    return obj;
  }

  // 自定义接口类型：给空对象作为可读示例，具体字段可参考 describe_app / inputSchema
  return {};
}

async function buildSampleZip(): Promise<string> {
  const zip = new JSZip();
  const date = new Date('2024-01-01T00:00:00Z');
  zip.file('hello.txt', 'hello from magic-tools-mcp\n', { date });
  zip.folder('docs')?.file('readme.md', '# sample\n', { date });
  const buf = await zip.generateAsync({ type: 'nodebuffer' });
  return buf.toString('base64');
}

async function main() {
  const index = buildIndex();
  const zipBase64 = await buildSampleZip();
  const examples: any[] = [...META_EXAMPLES];

  for (const app of index.apps) {
    for (const op of app.operations) {
      const tool = `${app.key}__${op.name}`;
      const args: Record<string, any> = {};
      for (const p of op.params as ParamMeta[]) {
        if (p.optional) continue;
        let value = sampleByType(p.type, p.name, tool);
        if (value === '__ZIP_BASE64__') value = zipBase64;
        args[p.name] = value;
      }
      examples.push({
        tool,
        app: app.key,
        category: app.categoryLabel,
        categoryKey: app.type,
        description: op.doc || undefined,
        arguments: args,
      });
    }
  }

  const outDir = path.join(process.cwd(), 'examples', 'tool-examples');
  const legacyFile = path.join(process.cwd(), 'examples', 'tool-examples.json');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.rmSync(legacyFile, { force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const safeSegment = (value: string) => value.replace(/[^A-Za-z0-9._-]+/g, '_') || '_';
  const categories = new Map<string, { key: string; label: string; dir: string; toolCount: number; appCount: number }>();
  const apps: Array<{ app: string; category: string; categoryLabel: string; file: string; toolCount: number }> = [];
  const byApp = new Map<string, typeof examples>();
  for (const example of examples) {
    const list = byApp.get(example.app) || [];
    list.push(example);
    byApp.set(example.app, list);
  }

  for (const [appKey, list] of byApp) {
    const first = list[0];
    const categoryKey = first.categoryKey as string;
    const category = categories.get(categoryKey) || {
      key: categoryKey,
      label: first.category as string,
      dir: safeSegment(categoryKey),
      toolCount: 0,
      appCount: 0,
    };
    category.toolCount += list.length;
    category.appCount += 1;
    categories.set(categoryKey, category);

    const dir = path.join(outDir, category.dir);
    fs.mkdirSync(dir, { recursive: true });
    const file = `${category.dir}/${safeSegment(appKey)}.json`;
    const payload = {
      app: appKey,
      category: categoryKey,
      categoryLabel: category.label,
      toolCount: list.length,
      examples: list.map(({ categoryKey: _categoryKey, ...rest }) => rest),
    };
    fs.writeFileSync(path.join(outDir, file), JSON.stringify(payload, null, 2) + '\n', 'utf8');
    apps.push({
      app: appKey,
      category: categoryKey,
      categoryLabel: category.label,
      file,
      toolCount: list.length,
    });
  }

  const catalogIndex = {
    note: 'arguments 为按参数名/类型推导的最小必填参数示例；可选参数已省略，真实领域输入（地址、文件、token 等）可按需替换。',
    toolCount: examples.length,
    categoryCount: categories.size,
    categories: [...categories.values()],
    apps,
  };
  fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(catalogIndex, null, 2) + '\n', 'utf8');
  console.log(
    `Generated ${examples.length} tool call examples -> ${path.relative(process.cwd(), outDir)} (${categories.size} categories, ${apps.length} app files)`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
