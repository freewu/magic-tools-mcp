import assert from 'node:assert/strict';
import { callTool, print, section, withClient } from './client';

await withClient(async (client) => {
  section('QRCode');
  const svg = await callTool(client, 'QRCodeGenerator__generateQrSvg', { value: 'https://example.com', size: 120 });
  assert.ok(svg.includes('<svg'));
  print('svg', svg, 120);
  const pngDataUrl = await callTool(client, 'QRCodeGenerator__generateQrDataUrl', { value: 'https://example.com', format: 'png' });
  assert.ok(pngDataUrl.startsWith('data:image/png;base64,'));
  print('pngDataUrl 前缀', pngDataUrl.slice(0, 60));
  const matrix = JSON.parse(await callTool(client, 'QRCodeGenerator__generateQrMatrix', { value: 'https://example.com' }));
  print('matrix 尺寸', `${matrix.length}x${matrix[0].length}`);

  section('Barcode');
  print('svg', await callTool(client, 'BarcodeGenerator__generateBarcodeSvg', { value: '1234567890', format: 'CODE128' }), 120);
  const barcodePng = await callTool(client, 'BarcodeGenerator__generateBarcodePng', { value: '1234567890', format: 'CODE128' });
  assert.ok(barcodePng.startsWith('data:image/png;base64,'));
  print('png 前缀', barcodePng.slice(0, 60));

  section('Pinyin');
  print('toPinyin', await callTool(client, 'PinyinConvert__toPinyin', { text: '长大' }));

  section('SQLFormatter');
  print('formatSql', await callTool(client, 'SQLFormatter__formatSql', {
    sql: 'select id,name from users where id=1 order by name',
    language: 'mysql',
    keywordCase: 'upper',
  }));

  section('NumberConvert');
  print('numberConvert', JSON.parse(await callTool(client, 'NumberConvert__numberConvert', { value: '255', numberType: 'DEC' })));

  section('Base64Image');
  print('genImageSnippet', await callTool(client, 'Base64Image__genImageSnippet', {
    base64Value: 'aGVsbG8=',
    type: 'img',
    width: '120',
    height: '40',
    alt: 'demo',
  }));
});
