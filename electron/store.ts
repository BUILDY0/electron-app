import { app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'

/**
 * 极简 Key-Value 持久化 Store
 * 数据写入 app.getPath('userData')/store.json，无需引入第三方依赖
 * 教学目的：展示 Electron 应用如何选择标准存储位置 + 读写 JSON
 */
export class JsonStore {
  private filePath: string
  private cache: Record<string, unknown> = {}

  constructor(fileName = 'store.json') {
    // userData 是 Electron 推荐的应用专属存储目录，会自动按平台规范定位
    // Windows: %APPDATA%/<productName>
    // macOS:   ~/Library/Application Support/<productName>
    // Linux:   ~/.config/<productName>
    this.filePath = path.join(app.getPath('userData'), fileName)
    this.load()
  }

  /** 启动时一次性读入内存，后续读取走缓存，写入时落盘 */
  private load(): void {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8')
        this.cache = JSON.parse(raw)
      }
    } catch {
      // 解析失败则视为空数据，避免崩溃
      this.cache = {}
    }
  }

  /** 写入磁盘 */
  private flush(): void {
    fs.writeFileSync(this.filePath, JSON.stringify(this.cache, null, 2), 'utf-8')
  }

  /** 获取 value，不存在返回 null */
  get(key: string): unknown {
    return key in this.cache ? this.cache[key] : null
  }

  /** 设置 value 并立即落盘 */
  set(key: string, value: unknown): void {
    this.cache[key] = value
    this.flush()
  }

  /** 删除 key */
  delete(key: string): void {
    delete this.cache[key]
    this.flush()
  }

  /** 全量数据 */
  all(): Record<string, unknown> {
    return { ...this.cache }
  }

  /** 存储文件路径，便于在 UI 中展示位置 */
  getPath(): string {
    return this.filePath
  }
}
