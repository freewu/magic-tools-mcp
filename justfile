# Magic Tools MCP - 开发与发布任务
#
# 常用命令：
#   just install   安装依赖
#   just build     生成目录并构建 dist/index.js
#   just test      运行端到端冒烟测试
#   just dev       以 tsx 直接启动 MCP 服务
#   just start     运行已构建的 dist/index.js
#   just website   本地预览 docs/ 介绍官网

set windows-shell := ["cmd.exe", "/c"]
set shell := ["bash", "-c"]

# Windows 上 npm/npx 是 .cmd 批处理脚本，不能通过 bash/WSL 执行，因此使用 .cmd
npm := if os() == "windows" { "npm.cmd" } else { "npm" }
npx := if os() == "windows" { "npx.cmd" } else { "npx" }
clean_cmd := if os() == "windows" { "if exist dist rmdir /s /q dist & if exist release-notes.md del /q release-notes.md" } else { "rm -rf dist release-notes.md" }

default: help

# 显示可用命令
help:
    @echo Magic Tools MCP
    @just --list

# 安装依赖（严格按 package-lock.json）
install:
    {{npm}} ci

# 安装依赖并更新 package-lock.json
install-update:
    {{npm}} install

# 根据 vendor 源码重新生成 catalog.ts / registry.ts
generate:
    {{npm}} run generate

# 生成目录并打包 dist/index.js
build:
    {{npm}} run build

# 运行端到端 MCP 冒烟测试
test:
    {{npm}} run test

# 生成 examples/tool-examples/（按分类拆分的全部工具调用示例）
generate-examples:
    {{npx}} tsx scripts/generate-examples.ts

# 运行 examples/ 下全部示例
examples: build generate-examples
    {{npx}} tsx examples/01-discovery.ts
    {{npx}} tsx examples/02-encoding-hash.ts
    {{npx}} tsx examples/03-crypto.ts
    {{npx}} tsx examples/04-generators.ts
    {{npx}} tsx examples/05-zip.ts
    {{npx}} tsx examples/06-network.ts
    {{npx}} tsx examples/07-errors.ts
    node examples/raw-stdio.mjs

# 运行单个工具示例（用法：just example Hash__hashAll）
example tool:
    {{npx}} tsx examples/run-tool-example.ts {{tool}}

# 类型检查（只报告 src/ 与 scripts/ 的错误，忽略 vendor 中浏览器端依赖的类型缺失）
typecheck:
    node scripts/typecheck.mjs

# 直接以 TS 运行 MCP 服务（stdio）
dev:
    {{npm}} run dev

# 运行构建产物 MCP 服务（stdio）
start:
    {{npm}} start

# 重新生成 docs/ 多语言介绍官网与完整 API 接口文档
website-build:
    {{npx}} tsx scripts/build-api-docs.ts
    node scripts/build-website.mjs

# 本地预览 docs/ 介绍官网（用法：just website，或 just website 8080）
website port="4173":
    node scripts/serve-website.mjs {{port}}

# 清理构建产物与临时文件
clean:
    {{clean_cmd}}

# 提交并推送当前分支（用法：just push "feat: 描述"）
push message:
    git add -A
    git commit -m "{{message}}"
    git -c http.proxy=http://127.0.0.1:7897 push origin main

# 打 tag 并推送，触发 GitHub Release 构建（用法：just tag 1.2.0）
tag version:
    git tag -a "v{{version}}" -m "v{{version}}"
    git -c http.proxy=http://127.0.0.1:7897 push origin "v{{version}}"
