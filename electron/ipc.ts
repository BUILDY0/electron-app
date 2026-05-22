import {
  ipcMain,
  dialog,
  Notification,
  BrowserWindow,
  app,
  shell
} from 'electron'
import os from 'node:os'
import fs from 'node:fs/promises'
import path from 'node:path'
import { JsonStore } from './store'
import { getLifecycleEvents } from './lifecycle'

/**
 * 注册所有 IPC 处理器
 * 主进程通过 ipcMain.handle（请求-响应）/ ipcMain.on（单向）注册，
 * 渲染进程通过 ipcRenderer.invoke / ipcRenderer.send 调用
 */
export function registerIpcHandlers(): void {
  // 持久化 Store 单例（懒初始化，确保 app.getPath 可用）
  const store = new JsonStore()

  // ---------- 系统信息 ----------
  // 获取系统信息
  ipcMain.handle('system:getInfo', () => ({
    platform: process.platform,
    arch: process.arch,
    cpus: os.cpus().length,
    totalMemMB: Math.round(os.totalmem() / 1024 / 1024),
    freeMemMB: Math.round(os.freemem() / 1024 / 1024),
    hostname: os.hostname(),
    userInfo: os.userInfo().username
  }))

  // ---------- 对话框 / 通知 ----------
  // 弹出原生消息框
  ipcMain.handle('dialog:showMessage', async (event, message: string) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return null
    const result = await dialog.showMessageBox(win, {
      type: 'info',
      title: '来自主进程的消息',
      message,
      buttons: ['确定', '取消']
    })
    return result.response
  })

  // 选择文件
  ipcMain.handle('dialog:openFile', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return null
    const result = await dialog.showOpenDialog(win, {
      properties: ['openFile'],
      title: '请选择一个文件'
    })
    return result.canceled ? null : result.filePaths[0]
  })

  // 发送系统通知
  ipcMain.handle('notification:send', (_event, title: string, body: string) => {
    if (!Notification.isSupported()) return false
    new Notification({ title, body }).show()
    return true
  })

  // ---------- 文件系统：真实读写 ----------
  // 选择文本文件并读取内容
  ipcMain.handle('fs:readTextFile', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return null
    const result = await dialog.showOpenDialog(win, {
      properties: ['openFile'],
      title: '选择要读取的文本文件',
      filters: [
        { name: '文本文件', extensions: ['txt', 'md', 'json', 'log', 'js', 'ts'] },
        { name: '所有文件', extensions: ['*'] }
      ]
    })
    if (result.canceled) return null
    const filePath = result.filePaths[0]
    // 限制最大 1MB，避免在教学场景里误读巨型文件
    const stat = await fs.stat(filePath)
    if (stat.size > 1024 * 1024) {
      return { filePath, size: stat.size, content: '⚠ 文件超过 1MB，已截断仅供预览。', truncated: true }
    }
    const content = await fs.readFile(filePath, 'utf-8')
    return { filePath, size: stat.size, content, truncated: false }
  })

  // 将文本写入 userData 目录下的指定文件名（教学用，限定在 userData 内防止越权）
  ipcMain.handle('fs:writeUserFile', async (_event, fileName: string, content: string) => {
    // 防止 ../ 越权：只取 basename
    const safeName = path.basename(fileName)
    const target = path.join(app.getPath('userData'), safeName)
    await fs.writeFile(target, content, 'utf-8')
    return target
  })

  // 在系统文件管理器中显示某路径
  ipcMain.handle('fs:showInFolder', (_event, fullPath: string) => {
    shell.showItemInFolder(fullPath)
    return true
  })

  // ---------- 持久化 Store ----------
  ipcMain.handle('store:get', (_event, key: string) => store.get(key))
  ipcMain.handle('store:set', (_event, key: string, value: unknown) => {
    store.set(key, value)
    return true
  })
  ipcMain.handle('store:delete', (_event, key: string) => {
    store.delete(key)
    return true
  })
  ipcMain.handle('store:all', () => ({
    data: store.all(),
    path: store.getPath()
  }))

  // ---------- 多窗口：打开模态子窗口 ----------
  ipcMain.handle('window:openChild', async (event, message: string) => {
    const parent = BrowserWindow.fromWebContents(event.sender) ?? undefined
    // 子窗口与主窗口共用图标，路径计算逻辑与 main.ts 中保持一致
    const iconName = process.platform === 'win32' ? 'icon.ico' : 'icon.png'
    const iconPath = path.join(__dirname, '..', 'build', iconName)
    const child = new BrowserWindow({
      width: 480,
      height: 320,
      parent,
      modal: true,
      title: '子窗口（模态）',
      icon: iconPath,
      autoHideMenuBar: true,
      webPreferences: { contextIsolation: true, nodeIntegration: false }
    })
    // 用 data: URL 内联一个简单页面，无需额外文件，适合教学
    const html = `
      <!DOCTYPE html><html><head><meta charset="utf-8" />
      <title>子窗口</title>
      <style>
        body{margin:0;display:flex;align-items:center;justify-content:center;height:100vh;
             font-family:Segoe UI,Helvetica,Arial,sans-serif;background:#1a1d24;color:#e7eaf0;}
        .box{text-align:center;padding:24px 32px;background:#242833;border-radius:8px;
             border:1px solid #2f3441;box-shadow:0 8px 24px rgba(0,0,0,.4)}
        h2{margin:0 0 12px;font-size:18px}
        p{margin:0;color:#9aa3b2;line-height:1.6}
        button{margin-top:16px;padding:8px 18px;border:none;border-radius:6px;
               background:#2c8af8;color:#fff;cursor:pointer;font-size:13px}
      </style></head>
      <body><div class="box">
        <h2>👶 我是模态子窗口</h2>
        <p>${message.replace(/[<>&]/g, '')}</p>
        <button onclick="window.close()">关闭</button>
      </div></body></html>`
    await child.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html))
    return child.id
  })

  // ---------- 生命周期事件流 ----------
  ipcMain.handle('lifecycle:getEvents', () => getLifecycleEvents())

  // ---------- 单向 IPC：演示 ipcRenderer.send → ipcMain.on（无返回值） ----------
  // 渲染端通过这种方式上报埋点/日志类信息，主进程接收后无需回执
  ipcMain.on('telemetry:log', (event, payload: { action: string; meta?: unknown }) => {
    // 教学场景：仅打印到主进程控制台
    // eslint-disable-next-line no-console
    console.log('[telemetry]', payload)
    // 顺手回推一条消息，便于渲染端"看见"主进程已收到（演示双向）
    const win = BrowserWindow.fromWebContents(event.sender)
    win?.webContents.send('main:message', `telemetry 已接收: ${payload.action}`)
  })
}
