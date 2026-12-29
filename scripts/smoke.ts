import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer, buildIndex } from '../src/server';

function textOf(res: any): string {
  return (res?.content || []).map((c: any) => c.text || '').join('\n');
}

async function main() {
  const index = buildIndex();
  const toolCount = index.apps.reduce((n, a) => n + a.operations.filter((o) => typeof (index.modules[a.key] || {})[o.name] === 'function').length, 0);
  assert.ok(index.apps.length > 200, `expected >200 apps, got ${index.apps.length}`);
  assert.ok(toolCount > 1900, `expected >1900 tools, got ${toolCount}`);

  const server = createServer(index);
  const client = new Client({ name: 'smoke', version: '1.0.0' });
  const [ct, st] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(st), client.connect(ct)]);

  const { tools } = await client.listTools();
  assert.equal(tools.length, toolCount + 4, `tools/list mismatch: ${tools.length} vs ${toolCount + 4}`);

  const call = async (name: string, args: Record<string, any> = {}) => {
    const res = await client.callTool({ name, arguments: args });
    return { res, text: textOf(res) };
  };

  // Metadata tools
  {
    const { text } = await call('list_apps', { category: 'crypto' });
    const apps = JSON.parse(text);
    assert.ok(apps.some((a: any) => a.key === 'AESCrypto'));
    const search = JSON.parse((await call('search_tools', { query: 'AES' })).text);
    assert.ok(search.some((t: any) => t.tool === 'AESCrypto__encryptText'));
    const desc = JSON.parse((await call('describe_app', { app: 'Hash' })).text);
    assert.ok(desc.operations.some((o: any) => o.name === 'hashAll'));
    const cats = JSON.parse((await call('list_categories')).text);
    assert.ok(cats.length >= 8);
  }

  // Adapter apps
  {
    const enc = await call('Base64__encode', { text: 'hello?>', urlSafe: true });
    assert.equal(enc.text, 'aGVsbG8_Pg');
    const dec = await call('Base64__decode', { text: enc.text });
    assert.equal(dec.text, 'hello?>');

    const h = JSON.parse((await call('Hash__hashAll', { value: 'abc' })).text);
    assert.equal(h.sha256, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');

    const hmac = JSON.parse((await call('Hash__hmacAll', { value: 'abc', passphrase: 'key' })).text);
    assert.equal(hmac.sha256, '9c196e32dc0175f86f4b1cb89289d6619de6bee699e4c378e68309ed97a1a6ab');

    const sql = await call('SQLFormatter__formatSql', { sql: 'select a,b from t', language: 'mysql' });
    assert.ok(sql.text.includes('SELECT'));

    const num = JSON.parse((await call('NumberConvert__numberConvert', { value: 'ff', numberType: 'HEX' })).text);
    assert.equal(num.dec, '255');

    const aesEnc = await call('AESCrypto__encryptText', {
      plainText: '你好world', passphrase: '1234567890123456',
      opts: { mode: 'CBC', padding: 'Pkcs7', code: 'Base64', iv: 'abcdefghijklmnop' },
    });
    const aesDec = await call('AESCrypto__decryptText', {
      cipherText: aesEnc.text, passphrase: '1234567890123456',
      opts: { mode: 'CBC', padding: 'Pkcs7', code: 'Base64', iv: 'abcdefghijklmnop' },
    });
    assert.equal(aesDec.text, '你好world');

    const gcmEnc = await call('AESCrypto__encryptText', {
      plainText: '你好', passphrase: '1234567890123456',
      opts: { mode: 'GCM', code: 'Base64', iv: 'abcdefghijkl' },
    });
    const gcmDec = await call('AESCrypto__decryptText', {
      cipherText: gcmEnc.text, passphrase: '1234567890123456',
      opts: { mode: 'GCM', code: 'Base64', iv: 'abcdefghijkl' },
    });
    assert.equal(gcmDec.text, '你好');

    const rc4Enc = await call('RC4Crypto__encryptText', { plainText: 'hello', passphrase: 'secret' });
    assert.equal((await call('RC4Crypto__decryptText', { cipherText: rc4Enc.text, passphrase: 'secret' })).text, 'hello');

    const desEnc = await call('DESCrypto__encryptText', {
      plainText: 'hello', passphrase: '12345678',
      opts: { mode: 'CBC', padding: 'Pkcs7', code: 'HEX', iv: '12345678' },
    });
    assert.equal((await call('DESCrypto__decryptText', {
      cipherText: desEnc.text, passphrase: '12345678',
      opts: { mode: 'CBC', padding: 'Pkcs7', code: 'HEX', iv: '12345678' },
    })).text, 'hello');

    const qrSvg = await call('QRCodeGenerator__generateQrSvg', { value: 'https://example.com' });
    assert.ok(qrSvg.text.includes('<svg'));

    const pb = await call('PBKDF2Calc__pbkdf2', { value: 'password', salt: 'salt' });
    assert.equal(pb.text, '632c2812e46d4604102ba7618e9d6d7d2f8128f6266b4a03264d2a0460b7dcb388b3b1131f741bcbeb02541c8c2e97bd8bed62ab6425542e45512b7312f440eb');

    const py = await call('PinyinConvert__toPinyin', { text: '长大' });
    assert.equal(py.text, 'zhǎng dà');

    const bar = await call('BarcodeGenerator__generateBarcodeSvg', { value: 'hello', format: 'CODE128' });
    assert.ok(bar.text.includes('<svg'));
    const barPng = await call('BarcodeGenerator__generateBarcodePng', { value: '123456789012', format: 'EAN13' });
    assert.ok(barPng.text.startsWith('data:image/png;base64,'));

    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    zip.file('a.txt', 'hello');
    const zipB64 = await zip.generateAsync({ type: 'base64' });
    const listing = JSON.parse((await call('ZipExtract__listZip', { source: zipB64 })).text);
    assert.equal(listing.length, 1);
    assert.equal(listing[0].path, 'a.txt');
    assert.equal((await call('ZipExtract__readZipEntry', { source: zipB64, entryPath: 'a.txt', as: 'utf8' })).text, 'hello');
  }

  // Generated vendor apps
  {
    const desc = JSON.parse((await call('describe_app', { app: 'IpSubnetCalc' })).text);
    const calcOp = desc.operations.find((o: any) => o.name === 'calcSubnet');
    assert.ok(calcOp);
    console.log('IpSubnetCalc__calcSubnet signature:', calcOp.signature);
    const r = await call('IpSubnetCalc__calcSubnet', { input: '192.168.1.10/24' });
    console.log('IpSubnetCalc__calcSubnet result:', r.text.slice(0, 200).replace(/\n/g, ' '));
    assert.ok(!r.res.isError);

    const roman = await call('RomanNumeral__arabicToRoman', { input: '1999' });
    const romanVal = JSON.parse(roman.text);
    assert.equal(romanVal.value ?? romanVal, 'MCMXCIX');
    const lines = JSON.parse((await call('LineCount__calcLineCount', { value: 'a\nb\nc' })).text);
    console.log('LineCount:', JSON.stringify(lines).slice(0, 120));
    const type7 = await call('CiscoType7__encryptType7', { plain: 'hello', salt: 12 });
    assert.ok(!type7.res.isError && type7.text.length > 0);
    let type7Str = type7.text;
    try {
      const v = JSON.parse(type7.text);
      type7Str = typeof v === 'string' ? v : String(v.value ?? v.result ?? type7.text);
    } catch { /* plain string response */ }
    const type7dec = await call('CiscoType7__decryptType7', { type7: type7Str });
    console.log('CiscoType7 roundtrip:', type7Str, '->', type7dec.text.replace(/\n/g, ' '));
  }

  // Errors
  {
    const missing = await call('Hash__hashAll', {});
    assert.equal(missing.res.isError, true);
    assert.ok(missing.text.length > 0 && (missing.text.includes('缺少必填参数') || missing.text.includes('validation') || missing.text.includes('Required')));
    const unknownApp = await call('describe_app', { app: '__nope__' });
    assert.equal(unknownApp.res.isError, true);
  }

  await client.close();
  await server.close();
  console.log(`OK: ${index.apps.length} apps, ${toolCount} app tools + 4 meta tools = ${tools.length} tools`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
