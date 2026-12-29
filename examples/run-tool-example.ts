import fs from 'node:fs';
import path from 'node:path';
import { callTool, print, projectRoot, withClient } from './client';

const dataFile = path.join(projectRoot, 'examples', 'tool-examples.json');
const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const [toolName, argsJson] = process.argv.slice(2);

if (!toolName) {
  console.error('用法: npx tsx examples/run-tool-example.ts <工具名> [JSON 参数]');
  console.error('示例: npx tsx examples/run-tool-example.ts Hash__hashAll');
  console.error(`共 ${data.examples.length} 个工具示例，文件: examples/tool-examples.json`);
  process.exit(1);
}

const example = data.examples.find((e: any) => e.tool === toolName);
if (!example) {
  console.error(`未找到工具示例: ${toolName}`);
  process.exit(1);
}

const args = argsJson ? JSON.parse(argsJson) : example.arguments;
if (example.description) console.log(`${toolName} — ${example.description}`);
console.log('arguments:', JSON.stringify(args));

await withClient(async (client) => {
  const text = await callTool(client, toolName, args);
  print('result', text, 2000);
});
