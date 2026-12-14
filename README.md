<p align="center"><img src="docs/readme-program-logo.svg" width="96" height="96" alt="Beauty OpenCode"> &nbsp;│&nbsp; <a href="https://space.bilibili.com/404891612"><img src="docs/readme-developer-logo.svg" width="96" height="96" alt="炽阳001"></a></p>

<h1 align="center">Beauty OpenCode</h1>
<p align="center"><strong>让 OpenCode 拥有更舒适的桌面布局</strong></p>
<p align="center">Codex 风格导航 · 原生会话与模型 · 八套主题 · 一键恢复</p>
<p align="center"><img src="https://img.shields.io/badge/version-3.1.11-2563eb" alt="版本 3.1.11"> <img src="https://img.shields.io/badge/platform-Windows_x64-0078d4" alt="Windows x64"> <img src="https://img.shields.io/badge/built_with-Electron-47848f" alt="Electron"> <img src="https://img.shields.io/badge/package-Portable-16a34a" alt="便携版"></p>
<p align="center"><a href="#界面预览">界面预览</a> · <a href="#开始使用">开始使用</a> · <a href="#开发与打包">开发与打包</a> · <a href="docs/technical-notes.md">技术说明</a></p>

---

Beauty OpenCode 是为 **Windows Electron 版 OpenCode** 制作的独立布局与主题补丁。它重新整理导航、项目侧栏、聊天输入区和设置页，同时接入 OpenCode 原生会话、模型、提供商和文件功能。

由 **[炽阳001](https://space.bilibili.com/404891612)** 开发 · [GitHub 主页](https://github.com/Chiyang001?tab=repositories)

## 界面预览

<p align="center"><img src="screenshots/opencode-2.5.1-home.png" width="960" alt="OpenCode 2.5.1 全新主页"></p>
<p align="center"><em>项目与最近聊天集中展示，常驻侧栏让切换更直接。</em></p>

| 桌面切换工具 | 设置与主题 |
| :---: | :---: |
| ![Electron 切换工具](screenshots/switcher-2.5.1.png) | ![浅色设置页](screenshots/opencode-2.5.1-settings-light.png) |

## 你可以做什么

| 功能 | 体验 |
| --- | --- |
| 项目与聊天导航 | 项目分组、最近聊天、搜索、置顶图标、重命名、草稿切换与侧栏宽度拖动 |
| 更整洁的对话区 | 底部输入框、原生项目信息条、圆形发送与停止按钮 |
| 个性化外观 | 八套预设主题、深浅色及跟随系统、自定义壁纸 |
| 分类设置页 | 分类导航、搜索与卡片布局，保留原生返回并补充配对功能中文 |
| 桌面操作 | 文件 / 编辑 / 视图 / 帮助菜单、Windows 窗口控件、`Ctrl+B` 切换侧栏 |
| 备份与恢复 | 保留原始资源，校验完整性，一键恢复经典模式 |

## 开始使用

1. 前往 [GitHub Releases](https://github.com/Chiyang001/Beauty-OpenCode/releases/latest)，在 **Assets** 中下载 Windows x64 便携版 `.exe`。
2. 完全退出 OpenCode，双击运行便携版，无需安装 Python 或 Node.js。
3. 确认 OpenCode 安装位置，选择“全新改版”或“经典模式”，查看界面预览后点击“应用”。
4. 等待切换完成，点击“打开 OpenCode”开始使用。

## 兼容与恢复

- 适用于 Windows Electron OpenCode，已在 **2.5.1** 和 **2.2.0** 原包上验证补丁完整性、恢复和界面交互。保留 **2.0.x** 语义挂载及 **1.18.x** 旧架构适配。
- 支持 `@opencode-ai/desktop` 和 `@opencode/desktop` 包名。应用前检查资源结构与挂载点，结构变化时会停止写入。后续版本的兼容性取决于其结构。
- 原始备份为 `resources/app.asar.beauty-original`，校验记录为 `resources/beauty-opencode.json`。
- 使用 SHA-256 校验、临时文件及原子替换。OpenCode 运行期间拒绝修改。资源被升级或被其他程序修改时，拒绝用旧备份覆盖。
- **更新 OpenCode 前，请先切换回经典模式。**

> 本项目不是官方 OpenCode 插件。它提供视觉和导航布局调整，不包含 Codex 的后端、账户或任务管理服务。

## 开发与打包

需要 Node.js 与 npm。Windows 打包还需要 PowerShell。

```powershell
npm ci
npm start
npm test
npm run test:ui
npm run build
```

`npm run build` 从 `logo.png` 生成程序图标，再构建 Windows x64 便携可执行文件：

```text
dist/electron/Beauty-OpenCode-Electron.exe
```

受限网络可在当前 PowerShell 会话中选择镜像，再安装与构建（关闭终端即可恢复；已有环境变量可保留自己的镜像）：

```powershell
$env:ELECTRON_MIRROR = "https://npmmirror.com/mirrors/electron/"
$env:ELECTRON_BUILDER_BINARIES_MIRROR = "https://npmmirror.com/mirrors/electron-builder-binaries/"
npm ci --registry=https://registry.npmmirror.com
npm run build
```

通过本地代理构建时，将 `HTTPS_PROXY` / `HTTP_PROXY` 设为实际代理地址，并设置 `ELECTRON_GET_USE_PROXY=1`。离线环境需提前填充 Electron 与 electron-builder 缓存，或在构建配置中通过 `electronDist` 指向已解压的目标版本 Electron。仅安装源码依赖、无需运行 Electron 时可设置 `ELECTRON_SKIP_BINARY_DOWNLOAD=1`；实际启动和打包仍需要目标 Electron 二进制，不能靠跳过下载完成离线构建。

构建结束前会逐字节校验打包的源码、图片、主题和截图，确认它们与本地输入文件一致。

`npm run test:ui` 使用 Electron 内置 Chromium 验证按钮与消息配色、滑块对比度、侧栏宽度、滚动条和流式时间轴。服务器管理位于“文件 → 服务器管理…”，打开 OpenCode 原生首页；Beauty 侧栏不再插入服务器表单。

3.1.6 适配 OpenCode 2.2.0 的响应式挂载、草稿输入区、虚拟消息时间轴、模型弹窗、项目隐藏、会话导出及原生设置搜索，并补齐配对中文和窄窗布局。`npm run test:ui` 同时载入真实新版动态 CSS，检查四种窗口宽度。`npm run test:native-ui` 可连接独立测试实例的本机调试端口做完整界面回归，需要可用的 Playwright；参数见[技术说明](docs/technical-notes.md)。

3.1.7 修正外观卡片对齐，移除设置中的三种原生布局模式选项。模型与思考强度合成闪电图标胶囊按钮：点击模型名称打开按钮上方的模型列表，点击强度调整思考条，面板内可切换模型或恢复默认强度。气泡采用慢速匀速移动，保持透明度稳定。

3.1.8 移除模型按钮和思考面板的前置图标；思考面板的强度与模型名称合成一个可点击区域。已填充的刻度点隐藏，气泡改为约 3 秒周期的连续流动，移除底部“连接 75 个以上提供商”提示。

3.1.9 将支持思考强度的模型按钮统一为思考面板入口：点击模型名、强度或箭头均打开思考面板；从面板内切换模型。气泡按参考图调整为疏密错落的连续流动。

3.1.10 修复移除项目时传给新版隐藏接口的参数，项目行支持右键打开菜单，与对话行保持一致。

3.1.11 补齐 OpenCode 2.2.0 简体中文语言包，覆盖时间轴、后台活动、文件更改、其他设置和内置模块；快捷键列表中缓存的英文命令名称随中文界面翻译。模型列表取消 Recent 分组，模型仍按提供商展示。保留模型、品牌、快捷键和文件路径等原名。

OpenCode 2.5.1 适配修复了新版资源识别、主页切换、独立设置窗口和模型列表。窄窗口下项目栏可以展开和收起，输入区保留模型与发送按钮。切换工具跟随系统缩放，按可用屏幕尺寸调整窗口，后台执行补丁写入与校验。

| 路径 | 用途 |
| --- | --- |
| `electron/` | Electron 界面、补丁引擎、ASAR 处理与自动化测试 |
| `assets/` | 导航外壳、样式、原生桥接及图标 |
| `themes/` | 八套主题图片 |
| `screenshots/` | 实际界面预览 |
| `scripts/build-icon.ps1` | 从程序 logo 生成 PNG 与 ICO 图标 |
| `beauty.py` / `asar.py` / `verify.py` | 保留的 Python 工具与历史验证实现 |
| `docs/technical-notes.md` | 迁移、版本改动与验证细节 |

旧 Python 工具可通过 `python beauty.py` 运行，Electron 便携版运行时不调用 Python。

---

<p align="center">开发者：<a href="https://space.bilibili.com/404891612">炽阳001 · Bilibili</a> · <a href="https://github.com/Chiyang001?tab=repositories">GitHub</a></p>
