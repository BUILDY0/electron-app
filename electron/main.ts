import { app, BrowserWindow, shell } from 'electron'
import path from 'node:path'
import { registerIpcHandlers } from './ipc'
import { buildAppMenu } from './menu'
import { trackAppLifecycle, trackWindowLifecycle } from './lifecycle'

// 主窗口实例引用，避免被 GC 回收
let mainWindow: BrowserWindow | null = null

// Vite 开发服务器地址（由 vite-plugin-electron 注入）
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL

/**
 * 解析窗口图标的绝对路径
 * 开发期：项目根目录下的 build/icon.{ico,png}
 * 生产期：打包后图标已被 electron-builder 写入 exe 资源段，BrowserWindow 不强制需要 icon，
 *         但显式设置可让任务栏在某些场景（如先于 exe 资源加载）正确显示
 */
function resolveAppIcon(): string {
  const iconName = process.platform === 'win32' ? 'icon.ico' : 'icon.png'
  // 开发期 __dirname = <project>/dist-electron，回退两级到项目根
  return path.join(__dirname, '..', 'build', iconName)
}

/** 创建主窗口 */
function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: 'Electron 学习脚手架',
    // 窗口图标（开发期任务栏/标题栏使用；生产环境主要靠 exe 资源段）
    icon: resolveAppIcon(),
    // 先隐藏，等 ready-to-show 再显示，避免白屏闪烁（教学最佳实践）
    show: false,
    backgroundColor: '#1a1d24',
    webPreferences: {
      // 预加载脚本：在渲染进程加载页面前注入安全的桥接 API
      preload: path.join(__dirname, 'preload.js'),
      // 关闭 nodeIntegration、开启 contextIsolation 是 Electron 推荐的安全实践
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  })

  // 窗口准备好后再显示，避免空白闪烁
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  // 注册窗口生命周期监听
  trackWindowLifecycle(mainWindow)

  // 开发环境：加载 Vite Dev Server；生产环境：加载打包后的 index.html
  if (VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL)
    // 开发模式下自动打开 DevTools
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // 拦截 a 标签 target=_blank，统一用系统浏览器打开
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // 应用原生菜单（含快捷键 + 通过菜单向渲染进程推送消息）
  buildAppMenu(mainWindow)
}

// 注册 app 级生命周期采集（在 ready 之前注册才能完整捕获）
trackAppLifecycle()

// app ready 后创建窗口并注册 IPC
app.whenReady().then(() => {
  registerIpcHandlers()
  createMainWindow()

  // macOS：点击 dock 图标且无窗口时重新创建窗口
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
  })
})

// 所有窗口关闭后退出（macOS 除外）
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
