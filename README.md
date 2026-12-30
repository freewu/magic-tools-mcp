# magic-tools-mcp

把 [magic-tools](https://github.com/freewu/magic-tools) 中所有可在 Node + TypeScript 环境运行的纯逻辑功能封装为 [Model Context Protocol](https://modelcontextprotocol.io/) (MCP) 服务。

服务通过 stdio 运行，供 Claude Desktop、Cursor、Windsurf、Cline 等 MCP 客户端调用。

## 特性

- **全量自动提取**：从 `magic-tools` 的 226 个 app 中自动提取 1938 个操作（TypeScript AST 解析参数/注释/返回值），覆盖编码、加密、转换、网络计算、格式化、生成器等分类。
- **工具数量**：当前共暴露 **223 个应用 / 1978 个工具**（1974 个应用操作 + 4 个发现类元工具）。
- **动态注册**：每个操作生成一个 MCP Tool，命名规则为 `<AppKey>__<operation>`，例如 `AESCrypto__encryptText`、`Hash__hashAll`、`IpSubnetCalc__calcSubnet`。
- **缺失逻辑补齐**：对主要逻辑写在界面层或非纯 TS 的 app 提供 Node 适配器（见下方列表）。
- **零配置**：内置 `localStorage` shim，纯 TS app 可直接在 Node 中运行。

## 快速开始

```bash
npm install
npm run build
node dist/index.js
```

也可以直接用 tsx 运行源码：

```bash
npm run dev
```

### MCP 客户端配置

```json
{
  "mcpServers": {
    "magic-tools": {
      "command": "node",
      "args": ["E:/work/github/magic-tools-mcp/dist/index.js"]
    }
  }
}
```

Windows 下也可以使用 `npm start` 或 `cmd /c node E:\\work\\github\\magic-tools-mcp\\dist\\index.js`。

### Claude Code / CLI 示例

```bash
claude mcp add magic-tools -- node E:/work/github/magic-tools-mcp/dist/index.js
```

## 元工具（发现能力）

除应用操作外，还注册了 4 个工具：

| 工具 | 作用 |
| --- | --- |
| `list_categories` | 列出所有分类及每个分类的应用数量 |
| `list_apps` | 列出所有应用（可按分类 `category`、关键词 `keyword` 过滤） |
| `search_tools` | 按关键词/分类搜索工具，返回工具名、说明与参数签名 |
| `describe_app` | 查看指定 `AppKey` 的全部操作、参数类型与返回值 |

推荐调用流程：`search_tools` / `list_apps` → `describe_app` → 调用具体工具。

## 调用约定

- **工具名**：`<AppKey>__<operation>`，AppKey 与 `magic-tools` 的 `src/App/<目录名>` 一致。
- **参数**：MCP 客户端按 `inputSchema` 传入；复杂对象（如游戏状态、配置对象）直接传 JSON 对象；带默认值的可选参数可省略。
- **返回值**：
  - 字符串结果直接返回文本；
  - 其他结果返回格式化 JSON；
  - `Uint8Array` / `Uint8ClampedArray` / `Buffer` 输出编码为 base64 字符串；
  - `BigInt` 转为字符串，`Date` 转为 ISO 时间，`Map`/`Set` 转为对象/数组。
- **二进制输入**：`Uint8Array` 类型参数可传数字数组、base64 字符串或 hex 字符串（`0x...` 或偶数长度 hex）。
- **错误**：调用失败返回 `isError: true` 及错误信息，不会中断服务。

## 适配器补齐说明

以下 app 的核心逻辑原本位于 `index.tsx`、依赖浏览器或只暴露了配置函数，已在 `src/adapters/` 中用纯 Node + TS 重写/补齐：

| App | 补齐能力 |
| --- | --- |
| `Base64` | URL-safe 编解码、字符串/字节数组互转 |
| `URL` | `encodeURIComponent`/`encodeURI` 编解码、URL 解析 |
| `Hash` / `HmacHash` | MD5/SHA1/SHA224/SHA256/SHA384/SHA512/SHA3/RipeMD160/SM3 及全部 HMAC |
| `AESCrypto` | AES-CBC/CFB/OFB/ECB/CTR/GCM 加解密，含纯 TS GCM |
| `DESCrypto` / `TripleDESCrypto` | DES / 3DES 多模式多填充加解密 |
| `RabbitCrypto` / `RC4Crypto` | Rabbit / RC4 加解密 |
| `PBKDF2Calc` | PBKDF2 密钥派生 |
| `SQLFormatter` | SQL 格式化（mysql/postgresql/sqlite 等 16 种方言） |
| `NumberConvert` | 十进制/二进制/八进制/十六进制互转与分组 |
| `Base64Image` | 图片文件转 Data URL、生成 img/css/base64 片段 |
| `QRCodeGenerator` | 二维码 SVG / PNG Data URL / 矩阵生成 |
| `PinyinConvert` | 中文转拼音（带声调/数字/无声调） |
| `BarcodeGenerator` | 条形码 SVG / PNG 生成（CODE128/EAN13/EAN8/UPC/CODE39/ITF/MSI/pharmacode） |
| `ZipExtract` | ZIP 列表、读取单文件、解压（文件路径或 base64，支持写盘） |

其余 200+ app 直接复用 vendored 源码中的 `lib.ts` 导出函数。

## 开发

```bash
npm run generate   # 重新扫描 vendor/magic-tools 生成 src/generated/{catalog,registry}.ts
npm run build      # generate + tsup 打包到 dist/index.js
npm run dev        # tsx 直接运行源码
npm test           # tsx scripts/smoke.ts，通过内存 MCP 传输做端到端冒烟测试
npm run generate:examples  # 生成 examples/tool-examples/（按分类拆分的全量工具调用示例）
```

也可以使用 `just` 管理任务：

```bash
just build          # 生成目录并构建 dist/index.js
just test           # 端到端冒烟测试
just examples       # 构建并运行 examples/ 下全部调用示例
just example Hash__hashAll  # 运行单个工具示例
just website        # 本地预览 docs/ 介绍官网与 API 接口文档（默认 http://127.0.0.1:4173）
```

### 调用示例

完整示例见 [`examples/`](examples/README.md)：

- `01-discovery.ts` ~ `07-errors.ts`：元工具、编码/哈希、加解密、二维码/条形码/拼音/SQL、ZIP、网络计算与错误处理
- `raw-stdio.mjs`：不依赖 SDK 的原生 JSON-RPC 调用
- `tool-examples/`：全部 1978 个工具的调用示例，按分类目录拆分（`index.json` + `<分类>/<App>.json`），可用 `examples/run-tool-example.ts <工具名>` 直接调用

### 目录结构

```
vendor/magic-tools/       从 magic-tools 复制的纯 TS 逻辑（仅 *.ts/*.json 等，不含 UI）
src/generated/            AST 生成的 catalog.ts 与 registry.ts
src/adapters/             补齐/适配模块与增强后的操作元数据
src/server.ts             MCP Server：动态注册工具、参数 Schema 转换、结果序列化
src/index.ts              stdio 入口
src/shim.ts               Node 下的 localStorage / window 最小 shim
scripts/generate.ts       TypeScript AST 代码生成器
scripts/smoke.ts          端到端冒烟测试
scripts/generate-examples.ts  全量工具调用示例生成器
examples/                 MCP 客户端调用示例与 tool-examples/（按分类拆分）
docs/                     多语言介绍官网（简/繁/英/日/西，支持深浅色）
docs/api.html             全部 MCP 工具接口文档入口（含元工具、分类与应用索引、全局搜索）
docs/api/                 按分类拆分的完整接口文档与搜索索引
scripts/build-api-docs.ts 从 MCP 工具目录生成全量接口文档
scripts/build-website.mjs 官网页面生成器
scripts/serve-website.mjs 官网本地预览服务器
```

### 对 vendor 副本的 Node 兼容补丁

仅修改 `vendor/magic-tools` 下的副本，不改动上游仓库：

- `crypto-js` 具名/命名空间导入改为默认导入（ESM 互操作），涉及 `AESCrypto/gcm.ts`、`AESCrypto/lib.ts`、`DESCrypto/lib.ts`、`TripleDESCrypto/lib.ts`、`CMACCalc/lib.ts`、`HKDFCalc/lib.ts`、`HtpasswdGenerator/lib.ts`、`PBKDF2Calc/lib.ts`；
- `JWTDecoder/lib.ts` 的 `crypto-js/*` 深路径导入补全 `.js` 扩展名；
- `ColorConvert` / `ImageColor` / `Color` 的 `color-convert` CJS 导入改为默认导入；
- `ChatGenerator/data.ts` 移除 `.png` 资源导入，改为占位 URL。

## 已知限制

- 少数 app 的核心行为依赖浏览器 DOM（如 Canvas 图像缩放/抠图、WebGL/音频指纹、`html-to-image` 截图、`jsbarcode` Canvas 渲染、NES/GameBoy 模拟器界面等），对应 vendored 函数在 Node 中调用会返回明确错误；其中可纯 TS 化的能力已通过适配器补齐。
- `MindMap` 依赖浏览器端 `markmap-lib`/`markmap-view`，相关动态导出在 Node 中不可用。
- 纯界面/个人配置类 app（`Help`、`Setting`、`Favorites`）不注册工具。
- 所有操作默认以只读方式运行；写文件能力仅出现在 `Base64Image__fileToBase64`（读文件）和 `ZipExtract__extractZip`（显式指定 `targetDir` 时写文件）。

## License

MIT
