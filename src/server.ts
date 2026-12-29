import './shim';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { generatedCatalog } from './generated/catalog';
import { generatedModules } from './generated/registry';
import { adapterCatalog, adapterModules } from './adapters';
import type { AppMeta, OpMeta, ParamMeta } from './types';

const CATEGORY_LABELS: Record<string, string> = {
  convert: '转换', codec: '编码', crypto: '加密', 'value-calc': '计算',
  formatter: '格式化', image: '图片', generator: '生成', game: '游戏',
  network: '网络', ops: '运维', webmaster: '站长', misc: '其他',
};

// Personal/UI-only apps that have no reusable operations.
const EXCLUDE_APPS = new Set(['Favorites', 'Help', 'Setting']);

export interface ResolvedApp extends AppMeta {
  categoryLabel: string;
}

export interface ServerIndex {
  apps: ResolvedApp[];
  modules: Record<string, Record<string, any>>;
  appByKey: Map<string, ResolvedApp>;
}

export function buildIndex(): ServerIndex {
  const appByKey = new Map<string, ResolvedApp>();
  for (const src of generatedCatalog) {
    if (EXCLUDE_APPS.has(src.key)) continue;
    appByKey.set(src.key, {
      ...src,
      operations: src.operations.map((o) => ({ ...o, params: o.params.map((p) => ({ ...p })) })),
      constants: [...(src.constants || [])],
      categoryLabel: CATEGORY_LABELS[src.type] || src.type,
    });
  }
  for (const ad of adapterCatalog) {
    const existing = appByKey.get(ad.key);
    if (!existing) {
      appByKey.set(ad.key, { ...ad, categoryLabel: CATEGORY_LABELS[ad.type] || ad.type });
      continue;
    }
    existing.operations = existing.operations.filter((o) => !ad.operations.some((a) => a.name === o.name));
    existing.operations.push(...ad.operations);
    const constNames = new Set(ad.constants.map((c) => c.name));
    existing.constants = [...existing.constants.filter((c) => !constNames.has(c.name)), ...ad.constants];
    if (!existing.name || existing.name === existing.key) existing.name = ad.name;
  }
  const apps = [...appByKey.values()].filter((a) => a.operations.length > 0);
  const appsSet = new Set(apps.map((a) => a.key));
  for (const key of [...appByKey.keys()]) if (!appsSet.has(key)) appByKey.delete(key);

  const modules: Record<string, Record<string, any>> = { ...generatedModules } as any;
  for (const [key, mod] of Object.entries(adapterModules)) {
    modules[key] = { ...(modules[key] || {}), ...mod };
  }
  return { apps, modules, appByKey };
}

const literalUnionCache = new Map<string, z.ZodTypeAny>();

function parseLiteralUnion(type: string): z.ZodTypeAny | null {
  if (literalUnionCache.has(type)) return literalUnionCache.get(type)!;
  const parts = type.split('|').map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) return null;
  const vals: string[] = [];
  let nums: number[] = [];
  let allStrings = true;
  for (const part of parts) {
    const m = /^'([^']*)'$/.exec(part) || /^"([^"]*)"$/.exec(part);
    if (!m) { allStrings = false; break; }
    vals.push(m[1]);
  }
  if (allStrings && vals.length === parts.length) {
    const schema = z.enum(vals as [string, ...string[]]);
    literalUnionCache.set(type, schema);
    return schema;
  }
  // numeric literal union
  if (parts.every((p) => /^-?\d+(\.\d+)?$/.test(p))) {
    nums = parts.map(Number);
    const schema = z.union([z.literal(nums[0]), z.literal(nums[1]), ...nums.slice(2).map((n) => z.literal(n))] as any);
    literalUnionCache.set(type, schema);
    return schema;
  }
  return null;
}

function parseObjectLiteral(type: string): z.ZodTypeAny | null {
  if (!type.startsWith('{') || !type.endsWith('}')) return null;
  const inner = type.slice(1, -1).trim();
  if (!inner) return z.object({});
  const fields = inner.split(';').map((s) => s.trim()).filter(Boolean);
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of fields) {
    const m = /^([A-Za-z_$][\w$]*)(\?)?\s*:\s*(.+)$/s.exec(field);
    if (!m) return null;
    const [, name, opt, rawType] = m;
    shape[name] = zodForType(rawType.trim()).describe(`(${rawType.trim()})`);
    if (opt) shape[name] = shape[name].optional();
  }
  return z.object(shape).passthrough();
}

function zodForType(type: string): z.ZodTypeAny {
  const t = type.replace(/\s+/g, ' ').trim();
  if (!t || t === 'unknown' || t === 'any') return z.any();
  if (t === 'string') return z.string();
  if (t === 'number') return z.number();
  if (t === 'boolean') return z.boolean();
  if (t === 'bigint') return z.union([z.string(), z.number()]);
  if (t === 'Uint8Array' || t === 'Uint8ClampedArray' || t === 'Int32Array') {
    return z.union([z.array(z.number()), z.string()]);
  }
  if (/^(readonly\s+)?string\[\]$/.test(t)) return z.array(z.string());
  if (/^(readonly\s+)?number\[\]$/.test(t)) return z.array(z.number());
  if (t.endsWith('[]') && /^[A-Za-z_$][\w$]*\[\]$/.test(t)) return z.array(z.any());
  const lit = parseLiteralUnion(t);
  if (lit) return lit;
  const obj = parseObjectLiteral(t);
  if (obj) return obj;
  if (t === 'Record<string, string>' || t === 'Record<string, number>' || t === 'Record<string, unknown>' || t === 'Record<string, string | number>') {
    return z.record(z.any());
  }
  return z.any();
}

function parseDefault(raw: string | undefined): any {
  if (raw === undefined) return undefined;
  const s = raw.trim();
  if (s === '') return undefined;
  if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) return s.slice(1, -1);
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null') return null;
  if (s === 'undefined') return undefined;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  try { return JSON.parse(s); } catch { return undefined; }
}

function coerceArg(p: ParamMeta, value: any): any {
  if (value === undefined) return value;
  const t = p.type.replace(/\s+/g, ' ').trim();
  if (t === 'Uint8Array' || t === 'Uint8ClampedArray' || t === 'Int32Array') {
    let bytes: Uint8Array | number[];
    if (typeof value === 'string') {
      const s = value.trim();
      if (/^0x[0-9a-fA-F]+$/.test(s)) bytes = Buffer.from(s.slice(2), 'hex');
      else if (/^[0-9a-fA-F]+$/.test(s) && s.length % 2 === 0) bytes = Buffer.from(s, 'hex');
      else bytes = Buffer.from(s, 'base64');
    } else if (Array.isArray(value)) {
      bytes = value;
    } else {
      return value;
    }
    if (t === 'Uint8ClampedArray') return Uint8ClampedArray.from(bytes);
    if (t === 'Int32Array') return Int32Array.from(bytes);
    return Uint8Array.from(bytes);
  }
  if (t === 'bigint' && (typeof value === 'string' || typeof value === 'number')) return BigInt(value);
  return value;
}

function sanitize(value: any, seen = new WeakSet<object>()): any {
  if (value === null || value === undefined) return value;
  const ty = typeof value;
  if (ty === 'bigint') return value.toString();
  if (ty === 'string' || ty === 'number' || ty === 'boolean') return value;
  if (ty === 'function') return `[Function ${value.name || 'anonymous'}]`;
  if (ty === 'symbol') return value.toString();
  if (value instanceof Uint8Array || value instanceof Uint8ClampedArray) {
    return Buffer.from(value.buffer, value.byteOffset, value.byteLength).toString('base64');
  }
  if (value instanceof ArrayBuffer) return Buffer.from(value).toString('base64');
  if (value instanceof Date) return value.toISOString();
  if (value instanceof Error) return { name: value.name, message: value.message };
  if (typeof value === 'object') {
    if (seen.has(value)) return '[Circular]';
    seen.add(value);
    if (Array.isArray(value)) return value.map((v) => sanitize(v, seen));
    if (value instanceof Map) return Object.fromEntries([...value.entries()].map(([k, v]) => [String(k), sanitize(v, seen)]));
    if (value instanceof Set) return [...value.values()].map((v) => sanitize(v, seen));
    if (value instanceof URL) return value.href;
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === 'function') continue;
      out[k] = sanitize(v, seen);
    }
    return out;
  }
  return String(value);
}

function formatResult(result: any): string {
  if (result === undefined) return 'null';
  if (typeof result === 'string') return result;
  if (typeof result === 'number' || typeof result === 'boolean' || typeof result === 'bigint') return String(result);
  try {
    return JSON.stringify(sanitize(result), null, 2);
  } catch {
    return String(result);
  }
}

function toolName(appKey: string, opName: string): string {
  return `${appKey}__${opName}`;
}

function opSignature(o: OpMeta): string {
  return `${o.name}(${o.params.map((p) => `${p.name}${p.optional ? '?' : ''}: ${p.type}`).join(', ')})${o.returns ? ': ' + o.returns : ''}`;
}

function buildParamShape(op: OpMeta): Record<string, z.ZodTypeAny> {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const p of op.params) {
    let schema = zodForType(p.type);
    const desc = `(${p.type})${p.default !== undefined ? ` 默认: ${p.default}` : ''}`;
    schema = schema.describe(desc);
    if (p.optional || p.default !== undefined) schema = schema.optional();
    shape[p.name] = schema;
  }
  return shape;
}

export function createServer(index = buildIndex()): McpServer {
  const server = new McpServer(
    { name: 'magic-tools-mcp', version: '1.0.0' },
    {
      instructions:
        'Magic Tools MCP: exposes pure Node+TypeScript features of all Magic Tools apps. ' +
        'Tool names use "<AppKey>__<operation>" (e.g. Hash__hashAll, AESCrypto__encryptText). ' +
        'Use list_apps / search_tools / describe_app / list_categories to discover tools. ' +
        'Binary (Uint8Array) inputs accept number arrays or base64/hex strings; binary outputs are base64 strings.',
    },
  );

  server.registerTool('list_categories', {
    description: '列出所有工具分类及每个分类下的应用数量',
    annotations: { readOnlyHint: true },
  }, async () => {
    const counts = new Map<string, { type: string; label: string; apps: number }>();
    for (const app of index.apps) {
      const c = counts.get(app.type) || { type: app.type, label: app.categoryLabel, apps: 0 };
      c.apps++;
      counts.set(app.type, c);
    }
    return { content: [{ type: 'text', text: JSON.stringify([...counts.values()], null, 2) }] };
  });

  server.registerTool('list_apps', {
    description: '列出所有可用应用 (key/名称/分类/操作数量)，可按 category 或 keyword 过滤',
    inputSchema: {
      category: z.string().optional().describe('分类 type，如 crypto/codec/network/formatter/image/game'),
      keyword: z.string().optional().describe('按 key、中文名或操作名模糊搜索'),
    },
    annotations: { readOnlyHint: true },
  }, async ({ category, keyword }) => {
    const kw = (keyword || '').toLowerCase();
    const list = index.apps
      .filter((a) => !category || a.type === category || a.categoryLabel === category)
      .filter((a) => !kw || a.key.toLowerCase().includes(kw) || a.name.toLowerCase().includes(kw) ||
        a.operations.some((o) => o.name.toLowerCase().includes(kw)))
      .map((a) => ({ key: a.key, name: a.name, type: a.type, category: a.categoryLabel, opCount: a.operations.length }));
    return { content: [{ type: 'text', text: JSON.stringify(list, null, 2) }] };
  });

  server.registerTool('search_tools', {
    description: '按关键词搜索可调用的工具/操作，返回工具名、应用、说明与参数签名',
    inputSchema: {
      query: z.string().optional().describe('关键词 (匹配 app key/中文名/operation/文档)'),
      category: z.string().optional().describe('限定分类 type'),
      limit: z.number().int().min(1).max(200).optional().describe('最多返回条数，默认 50'),
    },
    annotations: { readOnlyHint: true },
  }, async ({ query, category, limit = 50 }) => {
    const kw = (query || '').toLowerCase();
    const results: any[] = [];
    for (const app of index.apps) {
      if (category && app.type !== category && app.categoryLabel !== category) continue;
      for (const op of app.operations) {
        const hay = `${app.key} ${app.name} ${op.name} ${op.doc}`.toLowerCase();
        if (kw && !hay.includes(kw)) continue;
        results.push({
          tool: toolName(app.key, op.name),
          app: app.key,
          appName: app.name,
          category: app.categoryLabel,
          operation: op.name,
          description: op.doc || undefined,
          signature: opSignature(op),
        });
        if (results.length >= limit) break;
      }
      if (results.length >= limit) break;
    }
    return { content: [{ type: 'text', text: JSON.stringify(results, null, 2) }] };
  });

  server.registerTool('describe_app', {
    description: '查看某个应用的全部操作、参数类型与返回值说明',
    inputSchema: {
      app: z.string().describe('应用 key，如 AESCrypto、Hash、IpSubnetCalc'),
    },
    annotations: { readOnlyHint: true },
  }, async ({ app }) => {
    const found = index.appByKey.get(app) || index.apps.find((a) => a.key.toLowerCase() === app.toLowerCase());
    if (!found) {
      return { isError: true, content: [{ type: 'text', text: `未找到应用: ${app}。可用 list_apps 查看所有应用。` }] };
    }
    const out = {
      key: found.key,
      name: found.name,
      type: found.type,
      category: found.categoryLabel,
      operations: found.operations.map((o) => ({
        tool: toolName(found.key, o.name),
        name: o.name,
        description: o.doc || undefined,
        signature: opSignature(o),
        params: o.params,
        returns: o.returns || undefined,
      })),
    };
    return { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] };
  });

  for (const app of index.apps) {
    const mod = index.modules[app.key] || {};
    for (const op of app.operations) {
      const fn = mod[op.name];
      if (typeof fn !== 'function') continue;
      const name = toolName(app.key, op.name);
      const title = `${app.name} · ${op.name}`;
      const descParts = [`[${app.categoryLabel}] ${app.name} - ${op.name}`];
      if (op.doc) descParts.push(op.doc);
      const sig = opSignature(op);
      if (op.params.length > 0) descParts.push(`参数: ${sig}`);
      else if (op.returns) descParts.push(`返回: ${op.returns}`);
      server.registerTool(name, {
        title,
        description: descParts.join('\n'),
        inputSchema: buildParamShape(op),
        annotations: { readOnlyHint: true },
      }, async (args: any) => {
        try {
          const values: any[] = [];
          for (const p of op.params) {
            let v = args ? args[p.name] : undefined;
            if (v === undefined && p.default !== undefined) v = parseDefault(p.default);
            if (v === undefined && !p.optional) {
              return {
                isError: true,
                content: [{ type: 'text', text: `缺少必填参数: ${p.name} (${p.type})。签名: ${sig}` }],
              };
            }
            values.push(coerceArg(p, v));
          }
          const result = await fn(...values);
          return { content: [{ type: 'text', text: formatResult(result) }] };
        } catch (err: any) {
          const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
          return { isError: true, content: [{ type: 'text', text: `调用 ${name} 失败: ${message}` }] };
        }
      });
    }
  }

  return server;
}
