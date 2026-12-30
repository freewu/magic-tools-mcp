# Magic Tools MCP 调用示例

本目录提供 MCP 服务的完整调用示例：

- **手写示例**：按功能分类，可直接运行并带断言验证。
- **全量工具示例**：`tool-examples/` 按分类目录拆分，包含全部 1978 个工具（4 个元工具 + 1974 个应用操作）的调用示例，每个工具一条 `{ tool, arguments }`。

## 前置条件

先在项目根目录构建：

```bash
just build
```

所有示例都会通过 stdio 启动真实的 `dist/index.js` MCP 服务（与 Claude Desktop / Cursor 等客户端使用方式一致）。

## 运行全部示例

```bash
just examples
```

或单独运行：

```bash
npx tsx examples/01-discovery.ts
npx tsx examples/02-encoding-hash.ts
npx tsx examples/03-crypto.ts
npx tsx examples/04-generators.ts
npx tsx examples/05-zip.ts
npx tsx examples/06-network.ts
npx tsx examples/07-errors.ts
node examples/raw-stdio.mjs
```

## 示例文件说明

| 文件 | 覆盖内容 |
| --- | --- |
| `client.ts` | 公共客户端封装：用 SDK 启动 `dist/index.js`、调用工具、格式化输出 |
| `01-discovery.ts` | 元工具：`list_categories`、`list_apps`、`search_tools`、`describe_app` |
| `02-encoding-hash.ts` | `Base64`、`URL`、`Hash`、`HmacHash` |
| `03-crypto.ts` | `AESCrypto`（CBC / GCM）、`DESCrypto`、`TripleDESCrypto`、`RabbitCrypto`、`RC4Crypto`、`PBKDF2Calc` |
| `04-generators.ts` | `QRCodeGenerator`、`BarcodeGenerator`、`PinyinConvert`、`SQLFormatter`、`NumberConvert`、`Base64Image` |
| `05-zip.ts` | 用 JSZip 构造内存压缩包，演示 `ZipExtract__listZip` / `readZipEntry` / `extractZip` |
| `06-network.ts` | `IpSubnetCalc`、`CiscoType7`、`RomanNumeral`、`LineCount`、`IpSort` |
| `07-errors.ts` | 工具执行失败返回 `isError: true`、调用不存在工具时的响应 |
| `raw-stdio.mjs` | 不依赖 SDK，直接通过 stdin/stdout 发送 JSON-RPC（initialize / tools/list / tools/call） |
| `run-tool-example.ts` | 按工具名从 `tool-examples/` 取出示例参数并实际调用 |
| `tool-examples/` | 全量 1978 个工具的调用示例，按分类目录拆分（自动生成） |

## 全量工具示例

重新生成：

```bash
just generate-examples
# 等价于 npx tsx scripts/generate-examples.ts
```

查看单个工具示例并直接调用：

```bash
# 使用自动推导的示例参数
npx tsx examples/run-tool-example.ts Hash__hashAll

# 覆盖参数（传入 JSON）
npx tsx examples/run-tool-example.ts Hash__hashAll '{"value":"abc"}'
```

`tool-examples/` 结构：

```
examples/tool-examples/
├── index.json              # 汇总说明、分类列表、应用文件索引
├── meta/meta.json          # 4 个元工具
├── value-calc/Hash.json    # 分类目录 / 应用名.json
├── crypto/AESCrypto.json
├── network/IpSubnetCalc.json
├── ...
└── <分类>/<App>.json
```

`index.json` 结构：

```json
{
  "note": "arguments 为按参数名/类型推导的最小必填参数示例；可选参数已省略……",
  "toolCount": 1978,
  "categoryCount": 13,
  "categories": [
    { "key": "codec", "label": "编码", "dir": "codec", "toolCount": 59, "appCount": 13 }
  ],
  "apps": [
    {
      "app": "Hash",
      "category": "value-calc",
      "categoryLabel": "计算",
      "file": "value-calc/Hash.json",
      "toolCount": 4
    }
  ]
}
```

单个应用文件结构（如 `value-calc/Hash.json`）：

```json
{
  "app": "Hash",
  "category": "value-calc",
  "categoryLabel": "计算",
  "toolCount": 4,
  "examples": [
    {
      "tool": "Hash__hashAll",
      "app": "Hash",
      "category": "计算",
      "description": "计算 MD5(32/16位)/SHA1/... 摘要",
      "arguments": { "value": "hello world" }
    }
  ]
}
```

说明：

- 示例参数按参数名与类型自动推断（如 `ip` → `192.168.1.10`、`type7` → 可解密出 `hello` 的样例、`source`（ZipExtract）→ 内置示例 zip 的 base64）。
- 只包含**必填参数**；可选参数及其默认值请参考 `describe_app` 返回的 `params` 或 MCP 客户端中的 `inputSchema`。
- 少数依赖真实文件/网络/浏览器环境的工具，示例参数仅展示调用形态，需要按实际场景替换。

## 在自己的客户端中复用

`examples/client.ts` 展示了最小接入方式：

```ts
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'my-client', version: '1.0.0' });
const transport = new StdioClientTransport({
  command: 'node',
  args: ['E:/work/github/magic-tools-mcp/dist/index.js'],
});
await client.connect(transport);

const result = await client.callTool({
  name: 'Base64__encode',
  arguments: { text: 'hello world' },
});
console.log(result.content);

await client.close();
```
