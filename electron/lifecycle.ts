import { app, BrowserWindow } from 'electron'

/**
 * 生命周期事件采集器
 * 主进程内部维护一个事件流，渲染进程通过 IPC 拉取并展示
 * 教学目的：直观感受 app 与 BrowserWindow 的关键事件触发顺序
 */

export interface LifecycleEvent {
  /** 事件来源：app / window */
  source: 'app' | 'window'
  /** 事件名 */
  name: string
  /** 触发时刻（ISO 字符串） */
  time: string
  /** 附加说明 */
  detail?: string
}

const events: LifecycleEvent[] = []

/** 追加一条事件，最多保留 100 条 */
function record(source: LifecycleEvent['source'], name: string, detail?: string): void {
  events.push({ source, name, time: new Date().toISOString(), detail })
  if (events.length > 100) events.shift()
}

/** 注册 app 级生命周期监听 */
export function trackAppLifecycle(): void {
  // app.whenReady 之前已经记录了 ready，这里只补全后续事件
  record('app', 'ready', 'app 进入就绪状态')

  app.on('activate', () => record('app', 'activate', '应用被激活（macOS 常用）'))
  app.on('window-all-closed', () => record('app', 'window-all-closed', '所有窗口已关闭'))
  app.on('before-quit', () => record('app', 'before-quit', '应用即将退出'))
  app.on('will-quit', () => record('app', 'will-quit', '退出前最后清理'))
  app.on('quit', () => record('app', 'quit', '应用已退出'))
  app.on('browser-window-created', (_e, win) =>
    record('window', 'browser-window-created', `窗口 #${win.id} 已创建`)
  )
  app.on('browser-window-focus', (_e, win) =>
    record('window', 'focus', `窗口 #${win.id} 获得焦点`)
  )
  app.on('browser-window-blur', (_e, win) =>
    record('window', 'blur', `窗口 #${win.id} 失去焦点`)
  )
}

/** 注册单个窗口的生命周期监听 */
export function trackWindowLifecycle(win: BrowserWindow): void {
  win.once('ready-to-show', () =>
    record('window', 'ready-to-show', `窗口 #${win.id} 准备好渲染`)
  )
  win.on('show', () => record('window', 'show', `窗口 #${win.id} 显示`))
  win.on('hide', () => record('window', 'hide', `窗口 #${win.id} 隐藏`))
  win.on('maximize', () => record('window', 'maximize', `窗口 #${win.id} 最大化`))
  win.on('unmaximize', () => record('window', 'unmaximize', `窗口 #${win.id} 取消最大化`))
  win.on('close', () => record('window', 'close', `窗口 #${win.id} 关闭中`))
}

/** 获取事件流副本 */
export function getLifecycleEvents(): LifecycleEvent[] {
  return [...events]
}
