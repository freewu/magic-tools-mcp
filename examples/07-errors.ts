import { callTool, print, resultText, section, withClient } from './client';

await withClient(async (client) => {
  section('工具返回 isError: true');
  const badZip = await client.callTool({
    name: 'ZipExtract__readZipEntry',
    arguments: { source: 'UEsDBAoAAAAAA', entryPath: 'missing.txt', sourceType: 'base64' },
  });
  print('isError', (badZip as any).isError ?? false);
  print('错误内容', resultText(badZip));

  section('调用不存在的工具');
  const missing = await client.callTool({ name: 'NotExist__operation', arguments: {} });
  print('isError', (missing as any).isError ?? false);
  print('错误内容', resultText(missing));

  section('正常调用仍可继续');
  print('Base64', await callTool(client, 'Base64__encode', { text: 'still alive' }));
});
