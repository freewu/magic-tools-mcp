import assert from 'node:assert/strict';
import { callTool, print, section, withClient } from './client';

await withClient(async (client) => {
  section('Base64');
  const encoded = await callTool(client, 'Base64__encode', { text: 'hello world' });
  assert.equal(encoded, 'aGVsbG8gd29ybGQ=');
  print('encode', encoded);
  print('decode', await callTool(client, 'Base64__decode', { text: encoded }));
  print('urlSafe', await callTool(client, 'Base64__encode', { text: 'a+b/c', urlSafe: true }));

  section('URL');
  const component = await callTool(client, 'URL__encodeComponent', { text: 'a b&c=1' });
  print('encodeComponent', component);
  print('decodeComponent', await callTool(client, 'URL__decodeComponent', { text: component }));
  const parsed = JSON.parse(await callTool(client, 'URL__parseUrl', {
    url: 'https://example.com:8443/path/to?q=1&lang=zh#top',
  }));
  print('parseUrl', parsed);

  section('Hash 与 HMAC');
  const hashes = JSON.parse(await callTool(client, 'Hash__hashAll', { value: 'abc' }));
  assert.equal(hashes.sha256, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  print('hashAll.sha256', hashes.sha256);
  const hmac = JSON.parse(await callTool(client, 'HmacHash__hmacAll', { value: 'abc', passphrase: 'key' }));
  print('hmacAll.sha256', hmac.sha256);
});
