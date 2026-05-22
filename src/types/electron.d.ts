/**
 * 渲染进程类型声明：声明 preload 注入到 window 上的 electronAPI 类型
 */

export interface SystemInfo {
  platform: string
  arch: string
  cpus: number
  totalMemMB: number
  freeMemMB: number
  hostname: string
  userInfo: string
}

export interface ReadTextFileResult {
  filePath: string
  size: number
  content: string
  truncated: boolean
}

export interface StoreAllResult {
  data: Record<string, unknown>
  path: string
}

export interface LifecycleEvent {
  source: 'app' | 'window'
  name: string
  time: string
  detail?: string
}

export interface ElectronAPI {
  /** 获取 electron / chrome / node / v8 版本号 */
  getVersions: () => Record<string, string>

  /** 通过 IPC 获取系统信息 */
  getSystemInfo: () => Promise<SystemInfo>
  /** 弹出原生消息框 */
  showMessageBox: (message: string) => Promise<number | null>
  /** 打开文件选择对话框（仅返回路径） */
  openFile: () => Promise<string | null>
  /** 发送系统通知 */
  sendNotification: (title: string, body: string) => Promise<boolean>

  /** 选择并读取文本文件 */
  readTextFile: () => Promise<ReadTextFileResult | null>
  /** 写入到 userData 目录下的文件，返回完整路径 */
  writeUserFile: (fileName: string, content: string) => Promise<string>
  /** 在系统文件管理器中定位该文件 */
  showInFolder: (fullPath: string) => Promise<boolean>

  /** Store: 取值 */
  storeGet: (key: string) => Promise<unknown>
  /** Store: 写入 */
  storeSet: (key: string, value: unknown) => Promise<boolean>
  /** Store: 删除 */
  storeDelete: (key: string) => Promise<boolean>
  /** Store: 全量数据 + 文件路径 */
  storeAll: () => Promise<StoreAllResult>

  /** 打开模态子窗口，返回子窗口 id */
  openChildWindow: (message: string) => Promise<number>

  /** 获取主进程采集的生命周期事件流 */
  getLifecycleEvents: () => Promise<LifecycleEvent[]>

  /** 单向 IPC：发送埋点/日志，无返回值 */
  telemetryLog: (action: string, meta?: unknown) => void

  /** 监听主进程主动推送，返回取消订阅函数 */
  onMainMessage: (callback: (msg: string) => void) => () => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}
