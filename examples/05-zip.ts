import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { callTool, print, section, withClient } from './client';

const zip = new JSZip();
zip.file('hello.txt', 'hello from magic-tools-mcp\n');
zip.folder('docs')?.file('readme.md', '# sample\n');
const base64 = (await zip.generateAsync({ type: 'nodebuffer' })).toString('base64');

await withClient(async (client) => {
  section('ZipExtract');
  const entries = JSON.parse(await callTool(client, 'ZipExtract__listZip', { source: base64, sourceType: 'base64' }));
  print('listZip', entries.map((e: any) => e.path));

  const content = await callTool(client, 'ZipExtract__readZipEntry', {
    source: base64,
    entryPath: 'hello.txt',
    sourceType: 'base64',
    as: 'utf8',
  });
  assert.equal(content.trim(), 'hello from magic-tools-mcp');
  print('readZipEntry', content.trim());

  const extracted = JSON.parse(await callTool(client, 'ZipExtract__extractZip', {
    source: base64,
    sourceType: 'base64',
  }));
  print('extractZip', { count: extracted.count, paths: extracted.files.map((f: any) => f.path) });
});
