import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export const projectRoot = path.resolve(here, '..');
export const distEntry = path.join(projectRoot, 'dist', 'index.js');

export async function withClient<T>(fn: (client: Client) => Promise<T>): Promise<T> {
  if (!fs.existsSync(distEntry)) {
    throw new Error(`找不到 ${distEntry}，请先在项目根目录执行 just build`);
  }
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [distEntry],
    cwd: projectRoot,
    stderr: 'ignore',
  });
  const client = new Client({ name: 'magic-tools-examples', version: '1.0.0' });
  await client.connect(transport);
  try {
    return await fn(client);
  } finally {
    await client.close();
  }
}

export function resultText(result: any): string {
  return (result?.content ?? [])
    .filter((item: any) => item?.type === 'text')
    .map((item: any) => item.text)
    .join('\n');
}

export async function callTool(client: Client, name: string, args: Record<string, unknown> = {}): Promise<string> {
  const result = await client.callTool({ name, arguments: args });
  const text = resultText(result);
  if ((result as any).isError) {
    throw new Error(`[${name}] ${text}`);
  }
  return text;
}

export function print(label: string, value: unknown, maxLength = 400): void {
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  const compact = text.replace(/\s+/g, ' ').trim();
  const shown = compact.length > maxLength ? `${compact.slice(0, maxLength)}…` : compact;
  console.log(`${label}: ${shown}`);
}

export function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}
