# Magic Tools MCP - 开发与发布任务
#
# 常用命令：
#   just install   安装依赖
#   just build     生成目录并构建 dist/index.js
#   just test      运行端到端冒烟测试
#   just dev       以 tsx 直接启动 MCP 服务
#   just start     运行已构建的 dist/index.js

set shell := ["bash", "-c"]

# Windows 上 npm/npx 是无扩展名的 shell 脚本，直接调用会命中 WSL 的 bash，因此统一使用 .cmd
npm := if os() == "windows" { "npm.cmd" } else { "npm" }
npx := if os() == "windows" { "npx.cmd" } else { "npx" }

default: help

# 显示可用命令
help:
    @echo "Magic Tools MCP"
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

# 类型检查（只报告 src/ 与 scripts/ 的错误，忽略 vendor 中浏览器端依赖的类型缺失）
typecheck:
    @{{npx}} tsc --noEmit 2>&1 | grep -E '^(src|scripts)/' && exit 1 || true

# 直接以 TS 运行 MCP 服务（stdio）
dev:
    {{npm}} run dev

# 运行构建产物 MCP 服务（stdio）
start:
    {{npm}} start

# 清理构建产物与临时文件
clean:
    rm -rf dist
    rm -f release-notes.md

# 提交并推送当前分支（用法：just push "feat: 描述"）
push message="":
    @if [ -z "{{message}}" ]; then echo "用法: just push \"提交信息\""; exit 1; fi
    git add -A
    git commit -m "{{message}}"
    git -c http.proxy=http://127.0.0.1:7897 push origin main

# 打 tag 并推送，触发 GitHub Release 构建（用法：just tag 1.2.0）
tag version:
    @if git rev-parse -q --verify "refs/tags/v{{version}}" >/dev/null; then echo "tag v{{version}} 已存在"; exit 1; fi
    git tag -a "v{{version}}" -m "v{{version}}"
    git -c http.proxy=http://127.0.0.1:7897 push origin "v{{version}}"
