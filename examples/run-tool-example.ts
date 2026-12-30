import fs from 'node:fs';
import path from 'node:path';
import { callTool, print, projectRoot, withClient } from './client';

const examplesDir = path.join(projectRoot, 'examples', 'tool-examples');
const indexFile = path.join(examplesDir, 'index.json');
const index = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
const [toolName, argsJson] = process.argv.slice(2);

if (!toolName) {
  console.error('用法: npx tsx examples/run-tool-example.ts <工具名> [JSON 参数]');
  console.error('示例: npx tsx examples/run-tool-example.ts Hash__hashAll');
  console.error(`共 ${index.toolCount} 个工具示例，目录: examples/tool-examples/`);
  process.exit(1);
}

const appKey = toolName.includes('__') ? toolName.slice(0, toolName.indexOf('__')) : 'meta';
const appEntry = index.apps.find((entry: any) => entry.app === appKey);
if (!appEntry) {
  console.error(`未找到工具示例: ${toolName}`);
  process.exit(1);
}

const appFile = path.join(examplesDir, appEntry.file);
const appData = JSON.parse(fs.readFileSync(appFile, 'utf8'));
const example = appData.examples.find((e: any) => e.tool === toolName);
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
