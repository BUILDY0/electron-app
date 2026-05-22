<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import ChapterHeader from '@/components/ChapterHeader.vue'

// 日志列表
interface Log {
  time: string
  text: string
  type: 'send' | 'recv'
}

const logs = ref<Log[]>([])
const inputMessage = ref<string>('Hello from Vue!')

// 取消订阅函数引用
let unsubscribe: (() => void) | null = null

// 追加一条日志
function addLog(text: string, type: 'send' | 'recv'): void {
  const time = new Date().toLocaleTimeString()
  logs.value.unshift({ time, text, type })
  if (logs.value.length > 30) logs.value.pop()
}

// 模式 A：invoke + handle（请求-响应，有返回值）
async function callShowMessage(): Promise<void> {
  addLog(`invoke('dialog:showMessage', '${inputMessage.value}')`, 'send')
  const result = await window.electronAPI.showMessageBox(inputMessage.value)
  addLog(`返回: 用户选择按钮索引 = ${result}`, 'recv')
}

async function callSystemInfo(): Promise<void> {
  addLog(`invoke('system:getInfo')`, 'send')
  const info = await window.electronAPI.getSystemInfo()
  addLog(`返回: ${JSON.stringify(info)}`, 'recv')
}

// 模式 B：send + on（单向上报，无返回值）
function fireTelemetry(): void {
  addLog(`send('telemetry:log', { action: 'click_demo' })`, 'send')
  window.electronAPI.telemetryLog('click_demo', { from: 'IpcView' })
  // 注意：没有 await，主进程不会响应；但主进程演示性地通过 main:message 推回一条
}

// 模式 C：webContents.send → ipcRenderer.on（主→渲反推）
// 由菜单 / telemetry 触发，已在 onMounted 监听

onMounted(() => {
  // 监听主进程主动推送的消息（菜单点击、telemetry 回执都会经由这里）
  unsubscribe = window.electronAPI.onMainMessage((msg) => {
    addLog(`📨 收到主进程推送: ${msg}`, 'recv')
  })
})

onBeforeUnmount(() => {
  // 清理监听器，避免内存泄漏
  unsubscribe?.()
})
</script>

<template>
  <div>
    <ChapterHeader title="进程通信 IPC" subtitle="主进程与渲染进程之间通过 ipcMain / ipcRenderer 通信" />

    <section class="card">
      <h3>三种通信模式对比</h3>
      <table class="mode-table">
        <thead>
          <tr>
            <th>模式</th>
            <th>渲染进程</th>
            <th>主进程</th>
            <th>方向 / 返回值</th>
            <th>典型场景</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><b>A. 请求-响应</b></td>
            <td><code>ipcRenderer.invoke</code></td>
            <td><code>ipcMain.handle</code></td>
            <td>双向，<b>有 Promise 返回值</b></td>
            <td>读文件、调对话框、查数据</td>
          </tr>
          <tr>
            <td><b>B. 单向上报</b></td>
            <td><code>ipcRenderer.send</code></td>
            <td><code>ipcMain.on</code></td>
            <td>渲染 → 主，<b>无返回值</b></td>
            <td>埋点、日志、通知性事件</td>
          </tr>
          <tr>
            <td><b>C. 主动推送</b></td>
            <td><code>ipcRenderer.on</code></td>
            <td><code>webContents.send</code></td>
            <td>主 → 渲，订阅式</td>
            <td>菜单点击、状态变更、进度通知</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="card">
      <h3>通信链路图示</h3>
      <pre class="diagram">
渲染进程 (Vue)            preload.ts            主进程 (Node)
   │                         │                       │
   │ window.electronAPI.x()  │                       │
   ├────────────────────────►│                       │
   │                         │ ipcRenderer.invoke()  │
   │                         ├──────────────────────►│
   │                         │                       │ ipcMain.handle()
   │                         │                       │ 执行业务...
   │                         │   ◄───────────────────┤
   │   ◄─────────────────────┤   返回 Promise        │
      </pre>
    </section>

    <section class="card">
      <h3>三种模式实操</h3>
      <div class="form-row">
        <input v-model="inputMessage" placeholder="输入要发送给主进程的消息" />
      </div>
      <div class="btn-row">
        <button class="btn" @click="callShowMessage">A. invoke - 弹出对话框</button>
        <button class="btn" @click="callSystemInfo">A. invoke - 获取系统信息</button>
        <button class="btn warn" @click="fireTelemetry">B. send - 上报埋点</button>
      </div>
      <p class="hint">
        💡 试一下顶部菜单 <b>"帮助 → 广播一条菜单消息到渲染进程"</b>（快捷键 <code>Ctrl/Cmd+Shift+M</code>），
        将触发 <b>模式 C</b> 主进程主动推送，可在下方日志中看到。
      </p>
    </section>

    <section class="card">
      <h3>调用日志</h3>
      <div v-if="logs.length === 0" class="empty">点击上方按钮查看 IPC 调用记录</div>
      <ul v-else class="log-list">
        <li v-for="(log, idx) in logs" :key="idx" :class="log.type">
          <span class="time">[{{ log.time }}]</span>
          <span class="tag">{{ log.type === 'send' ? '➡ 发送' : '⬅ 接收' }}</span>
          <span class="text">{{ log.text }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables.scss' as *;

.card {
  background: $bg-light;
  border: 1px solid $border;
  border-radius: $radius;
  padding: 20px 24px;
  margin-bottom: 16px;

  h3 {
    font-size: 16px;
    margin-bottom: 12px;
    color: $text;
  }
  .hint {
    margin-top: 14px;
    color: $text-muted;
    font-size: 13px;
    line-height: 1.7;
    code {
      color: $primary;
    }
    b {
      color: $text;
    }
  }
}

.mode-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th,
  td {
    text-align: left;
    padding: 10px 12px;
    border-bottom: 1px solid $border;
  }
  th {
    color: $text-muted;
    font-size: 12px;
    font-weight: 500;
    text-transform: uppercase;
    background: $bg;
  }
  td {
    color: $text-muted;

    code {
      color: $primary;
    }
    b {
      color: $text;
    }
  }
}

.diagram {
  background: $bg;
  padding: 16px;
  border-radius: $radius;
  font-family: 'Consolas', monospace;
  font-size: 12px;
  line-height: 1.6;
  color: $text-muted;
  overflow-x: auto;
}

.form-row {
  margin-bottom: 12px;

  input {
    width: 100%;
    background: $bg;
    border: 1px solid $border;
    color: $text;
    padding: 10px 14px;
    border-radius: $radius;
    font-size: 14px;
    outline: none;

    &:focus {
      border-color: $primary;
    }
  }
}

.btn-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn {
  background: $primary;
  color: #fff;
  border: none;
  padding: 10px 18px;
  border-radius: $radius;
  font-size: 13px;
  transition: background 0.18s;

  &:hover {
    background: $primary-dark;
  }
  &.warn {
    background: $warn;
    color: #1e2230;

    &:hover {
      filter: brightness(0.92);
    }
  }
}

.empty {
  color: $text-muted;
  text-align: center;
  padding: 24px 0;
  font-size: 13px;
}

.log-list {
  list-style: none;
  max-height: 240px;
  overflow-y: auto;
  font-family: 'Consolas', monospace;
  font-size: 12px;

  li {
    display: flex;
    gap: 10px;
    padding: 8px 0;
    border-bottom: 1px solid rgba(127, 127, 127, 0.08);
    line-height: 1.5;

    .time {
      color: $text-muted;
      flex-shrink: 0;
    }
    .tag {
      flex-shrink: 0;
      font-weight: 600;
    }
    .text {
      color: $text;
      word-break: break-all;
    }

    &.send .tag {
      color: $warn;
    }
    &.recv .tag {
      color: $success;
    }
  }
}
</style>
