# Electron 学习脚手架

一个用于学习 **Electron 标准脚手架开发** 的最小可运行示例工程。
内置 8 个交互式学习章节，覆盖 Electron 主/渲染进程模型、三种 IPC 模式、原生 API、文件系统、持久化、生命周期、打包发布等核心概念。

## 技术栈

| 类别 | 选型 |
| ---- | ---- |
| 桌面框架 | Electron 31 |
| 前端框架 | Vue 3 (`<script setup>`) |
| 构建工具 | Vite 5 + `vite-plugin-electron` |
| 类型系统 | TypeScript 5（`vue-tsc` 类型检查） |
| 样式 | Sass（`<style lang="scss">`）+ CSS 变量主题切换 |
| 打包 | electron-builder（NSIS / Portable / DMG / AppImage） |

## 目录结构

```
electron-app/
├─ electron/                 # 主进程相关（Node 环境）
│  ├─ main.ts                # 主进程入口：创建 BrowserWindow + 生命周期
│  ├─ preload.ts             # 预加载脚本：通过 contextBridge 暴露安全 API
│  ├─ ipc.ts                 # 集中注册 IPC 处理器（fs / store / window 等）
│  ├─ menu.ts                # 原生应用菜单（含快捷键、IPC 推送）
│  ├─ store.ts               # 极简 Key-Value 持久化（基于 userData）
│  └─ lifecycle.ts           # 生命周期事件采集器
├─ src/                      # 渲染进程：Vue 应用源码
│  ├─ components/            # 通用组件（侧边栏、章节标题）
│  ├─ views/                 # 8 个学习章节
│  ├─ styles/                # Sass 全局样式 + CSS 变量主题
│  ├─ types/                 # TS 类型声明（含 window.electronAPI）
│  ├─ App.vue                # 根组件（含主题切换）
│  └─ main.ts                # Vue 应用挂载入口
├─ index.html                # Vite 入口 HTML（含 CSP 安全策略）
├─ vite.config.ts            # Vite + Electron 插件配置
├─ tsconfig.json             # TS 主配置
├─ tsconfig.node.json        # Vite 配置文件的 TS 子配置
├─ tsconfig.electron.json    # Electron 主进程 TS 子配置
├─ electron-builder.yml      # 打包配置
└─ package.json
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

会同时启动：
1. Vite Dev Server（端口 5173，HMR 热更新渲染端）
2. 编译 `electron/` 下的主进程与 preload
3. 启动 Electron 并加载开发地址，自动打开 DevTools

### 类型检查

```bash
npx vue-tsc --noEmit
```

### 打包可执行产物

```bash
# Windows（同时生成 NSIS 安装包 + Portable 免安装版）
npm run build:win

# 仅生成 Portable 免安装单文件
npm run build:portable

# 全平台（按当前系统能力构建）
npm run build

# 仅生成解压目录（调试用，速度快）
npm run build:dir
```

产物输出到 `release/{version}/`：
- Windows 安装版：`ElectronLearnApp-Setup-1.0.0.exe`（NSIS 安装包）
- Windows 免安装：`ElectronLearnApp-Portable-1.0.0.exe`（Portable 单文件，双击直接运行）
- Windows 解压目录：`win-unpacked/ElectronLearnApp.exe`
- macOS：`ElectronLearnApp-1.0.0.dmg`（需在 Mac 上构建）
- Linux：`ElectronLearnApp-1.0.0.AppImage`（需在 Linux 上构建）

## 学习章节

应用启动后侧边栏共 8 个章节，循序渐进：

| # | 章节 | 学习要点 |
| - | ---- | -------- |
| 1 | **总览** | Electron / Chrome / Node / V8 版本号 |
| 2 | **项目结构** | 主/渲染进程架构图 + 目录树详解 |
| 3 | **进程通信 IPC** | invoke·send·webContents.send 三种模式对比，可交互日志 |
| 4 | **Electron API 演示** | 系统信息（os）、文件对话框、系统通知 |
| 5 | **文件系统 fs** | 真实读取文本文件 + 写入到 userData 目录 |
| 6 | **持久化存储** | 基于 userData 的极简 KV Store，重启后保留 |
| 7 | **生命周期** | 实时观察 app / BrowserWindow 事件流 + 模态子窗口 |
| 8 | **打包发布** | electron-builder 命令与产物说明 |

> 顶部 **菜单栏** 包含完整的 File / Edit / View / Window / Help 菜单与快捷键演示，
> "帮助 → 广播一条菜单消息到渲染进程"（`Ctrl/Cmd+Shift+M`）会触发 IPC 主动推送。

## 关键设计要点

### 1. 安全的进程隔离

`electron/main.ts` 中 `BrowserWindow` 的 `webPreferences` 配置：

```ts
{
  preload: path.join(__dirname, 'preload.js'),
  nodeIntegration: false,    // 渲染进程不能直接访问 Node
  contextIsolation: true     // 启用上下文隔离
}
```

渲染进程只能通过 `preload.ts` 中 `contextBridge.exposeInMainWorld('electronAPI', {...})` 暴露的白名单 API 调用主进程能力。

`index.html` 内还配置了 **Content-Security-Policy** 限制资源加载来源，是 Electron 应用安全的重要环节。

### 2. 三种 IPC 通信模式

| 模式 | 渲染进程 | 主进程 | 方向 | 场景 |
| ---- | -------- | ------ | ---- | ---- |
| 请求-响应 | `ipcRenderer.invoke` | `ipcMain.handle` | 双向（Promise） | 读文件、查数据 |
| 单向上报 | `ipcRenderer.send` | `ipcMain.on` | 渲 → 主，无返回 | 埋点、日志 |
| 主动推送 | `ipcRenderer.on` | `webContents.send` | 主 → 渲，订阅式 | 菜单点击、状态通知 |

类型由 `src/types/electron.d.ts` 中 `ElectronAPI` 接口约束。

### 3. 持久化最佳实践

`electron/store.ts` 把 JSON 写入 `app.getPath('userData')/store.json`，路径会按平台规范定位：
- Windows：`%APPDATA%/ElectronLearnApp`
- macOS：`~/Library/Application Support/ElectronLearnApp`
- Linux：`~/.config/ElectronLearnApp`

### 4. Vite + Electron 联调

由 `vite-plugin-electron/simple` 同时编译三处入口：
- 渲染端（`src/main.ts` → `dist/`）
- 主进程（`electron/main.ts` → `dist-electron/main.js`）
- 预加载（`electron/preload.ts` → `dist-electron/preload.js`）

开发模式下主进程通过 `process.env.VITE_DEV_SERVER_URL` 读取 Dev Server 地址；生产模式下加载本地 `dist/index.html`。

### 5. 主题切换

`src/styles/global.scss` 通过 CSS 变量定义 `[data-theme='dark']` / `[data-theme='light']` 两套色板，
`App.vue` 顶部按钮切换 `<html data-theme>` 属性并持久化到 `localStorage`。

## 应用图标

`build/` 目录下放置三种格式的图标：

| 文件 | 用途 | 尺寸要求 |
| --- | --- | --- |
| `build/icon.png` | 源文件、Linux 打包、`BrowserWindow` 开发期任务栏图标 | 1024×1024 PNG |
| `build/icon.ico` | Windows 打包（含 NSIS / Portable / 任务栏 / 文件管理器） | 多分辨率（16/32/48/64/128/256） |
| `build/icon.icns` | macOS 打包（dmg / app bundle / Dock） | 多分辨率 ICNS |
| `build/gen-icons.cjs` | 由 `icon.png` 一键生成 `.ico` 与 `.icns` 的脚本 | — |

`electron-builder.yml` 中已显式声明：
```yaml
win:   { icon: build/icon.ico }
mac:   { icon: build/icon.icns }
linux: { icon: build/icon.png }
```
`BrowserWindow` 也通过 `resolveAppIcon()` 在主窗口与模态子窗口上统一设置 `icon` 字段。

### 重新生成图标

如果你想替换图标，先准备一张 1024×1024 PNG，覆盖到 `build/icon.png`，然后运行项目自带的脚本：

```bash
npm i --no-save png2icons      # 临时安装，不写入 dependencies
node build/gen-icons.cjs       # 同时生成 icon.ico 与 icon.icns
npm uninstall png2icons --no-save
```

> 为什么不用 `png-to-ico`？electron-builder 校验 `.ico` 必须包含 256×256 BMP 子图，
> `png-to-ico` 默认不生成该子图导致打包失败，`png2icons` 生成的格式开箱即用。

## 进一步学习

- 自动更新：集成 `electron-updater`
- 代码签名：参考 [electron-builder 文档](https://www.electron.build/code-signing)
- 进阶 IPC：`MessagePort` 直连两个渲染进程
- 子窗口/BrowserView：本项目第 7 章已演示模态子窗口
