// 不使用 SDK，直接通过 stdin/stdout 向 MCP 服务发送 JSON-RPC 消息
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entry = path.join(root, 'dist', 'index.js');

if (!(await import('node:fs')).existsSync(entry)) {
  console.error(`找不到 ${entry}，请先执行 just build`);
  process.exit(1);
}

const child = spawn(process.execPath, [entry], { cwd: root, stdio: ['pipe', 'pipe', 'inherit'] });
let buffer = '';
const pending = new Map();

child.stdout.setEncoding('utf8');
child.stdout.on('data', (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    const message = JSON.parse(line);
    if (message.id !== undefined && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
  }
});

let nextId = 1;
function request(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
}
function notify(method, params = {}) {
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params }) + '\n');
}

const init = await request('initialize', {
  protocolVersion: '2024-11-05',
  capabilities: {},
  clientInfo: { name: 'raw-stdio-example', version: '1.0.0' },
});
console.log('initialize =>', init.result.serverInfo);

notify('notifications/initialized');

const tools = await request('tools/list');
console.log('tools/list =>', tools.result.tools.length, '个工具');

const result = await request('tools/call', {
  name: 'Base64__encode',
  arguments: { text: 'hello world' },
});
console.log('tools/call Base64__encode =>', result.result.content[0].text);

child.stdin.end();
child.kill();
