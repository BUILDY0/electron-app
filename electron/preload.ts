import { contextBridge, ipcRenderer } from 'electron'

/**
 * 通过 contextBridge 暴露安全的 API 给渲染进程
 * 渲染进程通过 window.electronAPI 调用
 *
 * 设计原则（Electron 安全最佳实践）：
 * 1. 只暴露具体方法，不直接暴露 ipcRenderer，避免渲染端任意发送 IPC
 * 2. 所有方法参数都是基础类型，主进程侧应再做校验
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // ---------- 基础信息 ----------
  /** 同步：获取 Electron / Chrome / Node / V8 版本号 */
  getVersions: (): Record<string, string> => ({
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
    v8: process.versions.v8
  }),

  // ---------- 系统信息 / 对话框 / 通知（IPC invoke 模式） ----------
  getSystemInfo: () => ipcRenderer.invoke('system:getInfo'),
  showMessageBox: (message: string) => ipcRenderer.invoke('dialog:showMessage', message),
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  sendNotification: (title: string, body: string) =>
    ipcRenderer.invoke('notification:send', title, body),

  // ---------- 文件系统 ----------
  /** 选择并读取一个文本文件 */
  readTextFile: () => ipcRenderer.invoke('fs:readTextFile'),
  /** 写入到 userData 目录的指定文件 */
  writeUserFile: (fileName: string, content: string) =>
    ipcRenderer.invoke('fs:writeUserFile', fileName, content),
  /** 在系统文件管理器中显示该路径 */
  showInFolder: (fullPath: string) => ipcRenderer.invoke('fs:showInFolder', fullPath),

  // ---------- 持久化 Store ----------
  storeGet: (key: string) => ipcRenderer.invoke('store:get', key),
  storeSet: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value),
  storeDelete: (key: string) => ipcRenderer.invoke('store:delete', key),
  storeAll: () => ipcRenderer.invoke('store:all'),

  // ---------- 多窗口 ----------
  openChildWindow: (message: string) => ipcRenderer.invoke('window:openChild', message),

  // ---------- 生命周期事件流 ----------
  getLifecycleEvents: () => ipcRenderer.invoke('lifecycle:getEvents'),

  // ---------- 单向 IPC：send 模式（演示无返回值的上报） ----------
  /** 渲染端 → 主进程，无返回值 */
  telemetryLog: (action: string, meta?: unknown) =>
    ipcRenderer.send('telemetry:log', { action, meta }),

  // ---------- 主进程主动推送：webContents.send → ipcRenderer.on ----------
  onMainMessage: (callback: (msg: string) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, msg: string) => callback(msg)
    ipcRenderer.on('main:message', listener)
    // 返回取消订阅函数
    return () => ipcRenderer.removeListener('main:message', listener)
  }
})
