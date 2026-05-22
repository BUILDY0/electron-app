import { Menu, BrowserWindow, app, shell, type MenuItemConstructorOptions } from 'electron'

/**
 * 构建并应用应用菜单
 * 演示 Electron 原生菜单 API：role、accelerator、submenu，以及通过菜单触发 IPC 给渲染进程发消息
 * @param mainWindow 主窗口引用，用于 webContents.send 主动推送
 */
export function buildAppMenu(mainWindow: BrowserWindow): void {
  // macOS 与其他平台菜单结构略有差异：mac 第一项必须是 appName
  const isMac = process.platform === 'darwin'

  // 通过菜单触发：向渲染进程主动推送一条消息（演示 webContents.send → 渲染进程 ipcRenderer.on）
  const sendToRenderer = (msg: string): void => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.webContents.send('main:message', msg)
    }
  }

  const template: MenuItemConstructorOptions[] = [
    // macOS 专属：应用菜单（仅在 mac 显示）
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about' as const },
              { type: 'separator' as const },
              { role: 'services' as const },
              { type: 'separator' as const },
              { role: 'hide' as const },
              { role: 'hideOthers' as const },
              { role: 'unhide' as const },
              { type: 'separator' as const },
              { role: 'quit' as const }
            ]
          }
        ]
      : []),

    // 文件菜单：演示自定义菜单项 + 快捷键 + IPC 推送
    {
      label: '文件(&F)',
      submenu: [
        {
          label: '新建文档',
          accelerator: 'CmdOrCtrl+N',
          click: () => sendToRenderer('menu:new-document')
        },
        {
          label: '打开示例消息',
          accelerator: 'CmdOrCtrl+O',
          click: () => sendToRenderer('menu:open-sample')
        },
        { type: 'separator' },
        isMac ? { role: 'close' } : { role: 'quit' }
      ]
    },

    // 编辑菜单：全部使用 role，自带快捷键与系统级行为
    {
      label: '编辑(&E)',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },

    // 视图菜单：演示开发者工具与缩放
    {
      label: '视图(&V)',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },

    // 窗口菜单
    {
      label: '窗口(&W)',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        ...(isMac
          ? [{ type: 'separator' as const }, { role: 'front' as const }]
          : [{ role: 'close' as const }])
      ]
    },

    // 帮助菜单：演示 shell.openExternal 打开外链
    {
      label: '帮助(&H)',
      submenu: [
        {
          label: '查看 Electron 官方文档',
          click: () => shell.openExternal('https://www.electronjs.org/docs/latest')
        },
        {
          label: '广播一条菜单消息到渲染进程',
          accelerator: 'CmdOrCtrl+Shift+M',
          click: () => sendToRenderer('menu:broadcast-' + Date.now())
        }
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}
