# 项目开发规则

## 每次开发完成：提交并推送

- 本项目使用 `just` 管理常用任务：`just install` / `just build` / `just test` / `just dev` / `just start` / `just push "提交信息"` / `just tag 版本号`。
- 每完成一次用户要求的操作（功能实现、修复、文档更新等）后，执行：
  1. 提交并推送：`just push "<简洁中文提交信息>"`（等价于 `git add -A` + `git commit` + `git push origin main`）
  2. 提交信息建议使用 `feat:` / `fix:` / `docs:` / `chore:` 前缀
- 若推送需要代理，使用本机代理 `http://127.0.0.1:7897`：

      git -c http.proxy=http://127.0.0.1:7897 push origin main

- 推送失败时只说明失败原因和本地 commit 情况，不反复重试、不 force push、不改写历史。
- 日常开发（功能 / 修复 / 文档 / 小优化）**不要擅自修改版本号、打 tag 或创建 GitHub Release**。

## 版本发布流程（仅在收到修改版本号 / 发布指令时执行）

收到「发布 vX.Y.Z」「升个版本」「打个 tag」「版本更新」等指令时，按顺序执行：

1. **同步版本号**：将 `package.json` 的 `version` 改为新版本号，并同步刷新 `package-lock.json` 顶部版本字段（如 `npm install --package-lock-only --ignore-scripts`）。
2. **汇总本版本开发内容**：基于上一个 tag 到当前 HEAD 的提交记录（如 `git log <上一个tag>..HEAD --oneline`）整理用户可读的更新说明，写入临时 release notes 文件（如 `release-notes.md`，提交前删除或放入 `.gitignore`），作为 GitHub Release 的说明正文。
3. **提交并推送代码**：

       git add -A
       git commit -m "chore(release): vX.Y.Z"
       git -c http.proxy=http://127.0.0.1:7897 push origin main

4. **打 tag 并推送**（推荐使用 `just tag X.Y.Z`）：

       git tag -a vX.Y.Z -m "vX.Y.Z"
       git -c http.proxy=http://127.0.0.1:7897 push origin vX.Y.Z

5. **创建 GitHub Release**：使用本版本更新说明创建 Release（如 `gh release create vX.Y.Z --title "vX.Y.Z" --notes-file release-notes.md`，或使用 GitHub 网页操作），发布后会自动触发 `.github/workflows/release.yml` 进行打包编译。
6. **确认构建结果**：检查 GitHub Actions 的 `Release Build` workflow 是否成功（`gh run list --workflow=release.yml`），构建产物会作为 Release 附件上传。

## 构建与测试

- 日常开发完成后至少运行：

      just build
      just test

- 类型检查：`just typecheck`（仅关注 `src/` 与 `scripts/`）

- 涉及依赖变更时同步提交 `package-lock.json`。
