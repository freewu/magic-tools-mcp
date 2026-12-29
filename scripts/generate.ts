import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const ROOT = process.cwd();
const APP_ROOT = path.join(ROOT, 'vendor/magic-tools/src/App');
const OUT_DIR = path.join(ROOT, 'src/generated');
fs.mkdirSync(OUT_DIR, { recursive: true });

const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => { store.set(k, String(v)); },
  removeItem: (k: string) => { store.delete(k); },
  clear: () => store.clear(),
  key: (i: number) => Array.from(store.keys())[i] ?? null,
  get length() { return store.size; },
};

type ParamMeta = { name: string; type: string; optional: boolean; default?: string; rest?: boolean };
type OpMeta = { name: string; doc: string; params: ParamMeta[]; returns: string; async?: boolean; singleObjectParam?: boolean };
type AppMeta = { key: string; name: string; type: string; icon: string; dir: string; hasLib: boolean; operations: OpMeta[]; constants: {name:string; type:string}[] };

function scriptKind(file: string) { return file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS; }

function parseDefine(dir: string) {
  const f = path.join(APP_ROOT, dir, 'define.tsx');
  if (!fs.existsSync(f)) return { name: dir, type: 'misc', icon: '' };
  const src = fs.readFileSync(f, 'utf8');
  const get = (key: string, fallback: string) => {
    const m = src.match(new RegExp(`${key}\\s*=\\s*['"\`]([^'"\`]+)['"\`]`));
    return m ? m[1] : fallback;
  };
  return { name: get('AppName', dir), type: get('Type', 'misc'), icon: get('Icon', '') };
}

function cleanDoc(text: string): string {
  return text
    .replace(/^\/\*\*?/, '').replace(/\*\/$/, '')
    .split('\n').map((l) => l.replace(/^\s*\*\s?/, '').trim())
    .filter((l) => l && !l.startsWith('@'))
    .join(' ').trim();
}

function getDoc(node: ts.Node): string {
  const jsDocs = (node as any).jsDoc as ts.JSDoc[] | undefined;
  if (jsDocs && jsDocs.length) return jsDocs.map((d) => cleanDoc(d.getText())).join(' ').trim();
  return '';
}

function typeText(node: ts.Node | undefined, sf: ts.SourceFile): string {
  return node ? node.getText(sf).replace(/\s+/g, ' ').trim() : '';
}

function inferType(init: ts.Expression | undefined): string {
  if (!init) return '';
  if (ts.isStringLiteral(init) || ts.isNoSubstitutionTemplateLiteral(init) || ts.isTemplateExpression(init)) return 'string';
  if (ts.isNumericLiteral(init)) return 'number';
  if (init.kind === ts.SyntaxKind.TrueKeyword || init.kind === ts.SyntaxKind.FalseKeyword) return 'boolean';
  if (ts.isPrefixUnaryExpression(init) && ts.isNumericLiteral(init.operand)) return 'number';
  if (ts.isArrayLiteralExpression(init)) return 'unknown[]';
  if (ts.isObjectLiteralExpression(init)) return 'Record<string, unknown>';
  if (ts.isIdentifier(init)) {
    if (init.text === 'undefined') return 'undefined';
    return 'unknown';
  }
  return '';
}

function collectFunctions(sf: ts.SourceFile): Map<string, OpMeta> {
  const map = new Map<string, OpMeta>();
  const localFns = new Map<string, OpMeta>();
  const paramsOf = (params: ts.NodeArray<ts.ParameterDeclaration>): ParamMeta[] => params.map((p) => {
    let name = '';
    if (ts.isIdentifier(p.name)) name = p.name.text;
    else name = p.name.getText(sf).replace(/\s+/g, ' ');
    const defaultText = p.initializer ? p.initializer.getText(sf).replace(/\s+/g, ' ').slice(0, 80) : undefined;
    return {
      name,
      type: typeText(p.type, sf) || inferType(p.initializer),
      optional: !!p.questionToken || !!p.initializer || !!p.dotDotDotToken,
      ...(defaultText !== undefined ? { default: defaultText } : {}),
      ...(p.dotDotDotToken ? { rest: true } : {}),
    };
  });
  const add = (name: string, node: ts.FunctionLikeDeclaration, isAsync?: boolean) => {
    const params = paramsOf(node.parameters);
    const op: OpMeta = {
      name,
      doc: getDoc(node),
      params,
      returns: typeText(node.type, sf),
      ...(isAsync ? { async: true } : {}),
      ...(node.parameters.length === 1 && ts.isObjectBindingPattern(node.parameters[0].name) ? { singleObjectParam: true } : {}),
    };
    localFns.set(name, op);
  };
  const visitTop = (stmts: ts.NodeArray<ts.Statement>) => {
    for (const st of stmts) {
      if (ts.isFunctionDeclaration(st) && st.name) {
        add(st.name.text, st, !!st.modifiers?.some((m) => m.kind === ts.SyntaxKind.AsyncKeyword));
        if (st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) map.set(st.name.text, localFns.get(st.name.text)!);
      } else if (ts.isVariableStatement(st)) {
        for (const d of st.declarationList.declarations) {
          if (ts.isIdentifier(d.name) && d.initializer && (ts.isArrowFunction(d.initializer) || ts.isFunctionExpression(d.initializer))) {
            const fn = d.initializer;
            add(d.name.text, fn, !!fn.modifiers?.some((m) => m.kind === ts.SyntaxKind.AsyncKeyword));
            if (st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) map.set(d.name.text, localFns.get(d.name.text)!);
          }
        }
      } else if (ts.isExportDeclaration(st) && st.exportClause && ts.isNamedExports(st.exportClause)) {
        for (const el of st.exportClause.elements) {
          const local = (el.propertyName ?? el.name).text;
          const exported = el.name.text;
          const op = localFns.get(local);
          if (op) map.set(exported, { ...op, name: exported });
        }
      } else if (ts.isModuleDeclaration(st) && st.body && ts.isModuleBlock(st.body)) {
        visitTop(st.body.statements);
      }
    }
  };
  visitTop(sf.statements);
  return map;
}

function collectConstants(sf: ts.SourceFile): {name:string; type:string}[] {
  const out: {name:string; type:string}[] = [];
  const isFnInit = (d: ts.VariableDeclaration) => !!(d.initializer && (ts.isArrowFunction(d.initializer) || ts.isFunctionExpression(d.initializer)));
  const pushDecl = (elName: string, d: ts.VariableDeclaration) => {
    if (isFnInit(d)) return;
    const t = d.type ? d.type.getText(sf).replace(/\s+/g, ' ') : (d.initializer ? d.initializer.getText(sf).replace(/\s+/g, ' ').slice(0, 60) : '');
    out.push({ name: elName, type: t });
  };
  for (const st of sf.statements) {
    const exported = ts.canHaveModifiers(st) && !!ts.getModifiers(st)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (exported && ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) pushDecl(d.name.text, d);
    }
    if (ts.isExportDeclaration(st) && st.exportClause && ts.isNamedExports(st.exportClause) && !st.moduleSpecifier) {
      for (const el of st.exportClause.elements) {
        const local = (el.propertyName ?? el.name).text;
        for (const s2 of sf.statements) {
          if (ts.isVariableStatement(s2)) {
            for (const d of s2.declarationList.declarations) {
              if (ts.isIdentifier(d.name) && d.name.text === local) pushDecl(el.name.text, d);
            }
          }
        }
      }
    }
  }
  return out;
}

const apps: AppMeta[] = [];
const registryImports: string[] = [];
const registryEntries: string[] = [];
const dirs = fs.readdirSync(APP_ROOT).filter((d) => fs.statSync(path.join(APP_ROOT, d)).isDirectory()).sort();
let i = 0;
for (const dir of dirs) {
  const appDir = path.join(APP_ROOT, dir);
  const libFile = path.join(appDir, 'lib.ts');
  const info = parseDefine(dir);
  const hasLib = fs.existsSync(libFile);
  const operations: OpMeta[] = [];
  const constants: {name:string;type:string}[] = [];

  const tsFiles = fs.readdirSync(appDir).filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts')).sort((a,b)=> (a==='lib.ts'?-1:b==='lib.ts'?1:a.localeCompare(b)));
  const allFns = new Map<string, OpMeta>();
  for (const f of tsFiles) {
    const full = path.join(appDir, f);
    const sf = ts.createSourceFile(full, fs.readFileSync(full, 'utf8'), ts.ScriptTarget.Latest, true, scriptKind(f));
    for (const [k, v] of collectFunctions(sf)) if (!allFns.has(k)) allFns.set(k, v);
    if (f === 'lib.ts') for (const c of collectConstants(sf)) constants.push(c);
  }

  if (hasLib) {
    try {
      const mod = await import(pathToFileURL(libFile).href);
      for (const [k, v] of Object.entries(mod)) {
        if (typeof v === 'function') {
          const meta = allFns.get(k) ?? { name: k, doc: '', params: [], returns: '' };
          operations.push(meta);
        }
      }
      for (const [k, v] of Object.entries(mod)) {
        if (typeof v !== 'function' && !constants.some((c) => c.name === k)) {
          const snippet = v === null ? 'null' : Array.isArray(v) ? `Array(${v.length})` : typeof v === 'object' ? 'object' : `${typeof v}: ${String(v).slice(0,40)}`;
          constants.push({ name: k, type: snippet });
        }
      }
      registryImports.push(`import * as m${i} from '../../vendor/magic-tools/src/App/${dir}/lib';`);
      registryEntries.push(`  ${JSON.stringify(dir)}: m${i},`);
      i++;
    } catch (e: any) {
      console.error(`[skip] ${dir}: ${e.message}`);
    }
  }
  apps.push({
    key: dir,
    name: info.name,
    type: info.type,
    icon: info.icon,
    dir,
    hasLib,
    operations: operations.filter((o) => !/^(get|set)Default/.test(o.name)),
    constants: constants.filter((c) => !/^KEY_/.test(c.name)),
  });
}

fs.writeFileSync(path.join(OUT_DIR, 'catalog.ts'), `// AUTO-GENERATED by scripts/generate.ts. Do not edit.\nimport type { AppMeta } from '../types';\nexport const generatedCatalog: AppMeta[] = ${JSON.stringify(apps, null, 2)};\n`);
fs.writeFileSync(path.join(OUT_DIR, 'registry.ts'), `// AUTO-GENERATED by scripts/generate.ts. Do not edit.\n/* eslint-disable */\n// @ts-nocheck\n${registryImports.join('\n')}\nexport const generatedModules: Record<string, Record<string, any>> = {\n${registryEntries.join('\n')}\n};\n`);
const totalOps = apps.reduce((n, a) => n + a.operations.length, 0);
console.log(`Generated ${apps.length} apps, ${totalOps} operations, ${registryEntries.length} loadable modules`);
