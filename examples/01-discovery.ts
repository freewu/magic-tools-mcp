import { callTool, print, section, withClient } from './client';

await withClient(async (client) => {
  section('list_categories');
  const categories = JSON.parse(await callTool(client, 'list_categories'));
  print('分类', categories);
  print('分类数量', categories.length);

  section('list_apps');
  const apps = JSON.parse(await callTool(client, 'list_apps', { keyword: 'base64' }));
  print('匹配应用', apps);

  section('search_tools');
  const tools = JSON.parse(await callTool(client, 'search_tools', { query: 'base64', limit: 5 }));
  print('匹配工具', tools.map((t: any) => t.tool));

  section('describe_app');
  const app = JSON.parse(await callTool(client, 'describe_app', { app: 'AESCrypto' }));
  print('AESCrypto 操作', app.operations.map((op: any) => op.tool));
});
