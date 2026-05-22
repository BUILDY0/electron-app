<script setup lang="ts">
import { ref } from 'vue'
import ChapterHeader from '@/components/ChapterHeader.vue'
import type { ReadTextFileResult } from '@/types/electron'

// 当前读取的文件结果
const readResult = ref<ReadTextFileResult | null>(null)
const readError = ref<string>('')

// 写入演示
const fileName = ref<string>('my-note.txt')
const writeContent = ref<string>('Hello from Electron!\n现在时间：' + new Date().toLocaleString())
const writtenPath = ref<string>('')

// 选择文件并读取内容
async function pickAndRead(): Promise<void> {
  readError.value = ''
  try {
    const r = await window.electronAPI.readTextFile()
    readResult.value = r
    if (!r) readError.value = '已取消'
  } catch (e) {
    readError.value = (e as Error).message
  }
}

// 写入到 userData 目录
async function writeToUser(): Promise<void> {
  if (!fileName.value.trim()) return
  writtenPath.value = await window.electronAPI.writeUserFile(fileName.value, writeContent.value)
}

// 在文件管理器中打开
function showWritten(): void {
  if (writtenPath.value) window.electronAPI.showInFolder(writtenPath.value)
}
</script>

<template>
  <div>
    <ChapterHeader title="文件系统（fs）" subtitle="主进程使用 Node.js 的 fs 模块读写真实文件" />

    <section class="card">
      <h3>📖 读取文本文件</h3>
      <p class="hint">
        点击按钮 → 主进程调用 <code>dialog.showOpenDialog</code> 弹出选择器 →
        用 <code>fs.promises.readFile</code> 读取 → 通过 IPC 把内容返回渲染进程。
      </p>
      <button class="btn" @click="pickAndRead">选择文本文件并读取</button>

      <div v-if="readError" class="error-box">{{ readError }}</div>
      <div v-if="readResult" class="read-box">
        <div class="meta">
          <span><b>路径：</b><code>{{ readResult.filePath }}</code></span>
          <span><b>大小：</b>{{ readResult.size }} 字节</span>
          <span v-if="readResult.truncated" class="warn">⚠ 已截断</span>
        </div>
        <pre class="content">{{ readResult.content }}</pre>
      </div>
    </section>

    <section class="card">
      <h3>✍ 写入到 userData 目录</h3>
      <p class="hint">
        Electron 推荐把应用数据写入 <code>app.getPath('userData')</code>，按平台规范自动定位
        （Windows 是 <code>%APPDATA%/&lt;productName&gt;</code>）。主进程做了路径净化避免越权。
      </p>
      <div class="form-grid">
        <label>
          <span>文件名</span>
          <input v-model="fileName" placeholder="例如 my-note.txt" />
        </label>
        <label>
          <span>内容</span>
          <textarea v-model="writeContent" rows="4" />
        </label>
      </div>
      <div class="actions">
        <button class="btn" @click="writeToUser">写入文件</button>
        <button class="btn ghost" :disabled="!writtenPath" @click="showWritten">在文件夹中显示</button>
      </div>
      <div v-if="writtenPath" class="result-box">
        ✅ 已写入：<code>{{ writtenPath }}</code>
      </div>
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
    margin-bottom: 8px;
    color: $text;
  }
  .hint {
    color: $text-muted;
    font-size: 13px;
    line-height: 1.7;
    margin-bottom: 14px;
  }
}

.btn {
  background: $primary;
  color: #fff;
  border: none;
  padding: 10px 18px;
  border-radius: $radius;
  font-size: 14px;
  transition: background 0.18s;

  &:hover:not(:disabled) {
    background: $primary-dark;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &.ghost {
    background: transparent;
    border: 1px solid $border;
    color: $text;

    &:hover:not(:disabled) {
      background: rgba(127, 127, 127, 0.1);
    }
  }
}

.read-box {
  margin-top: 14px;
  background: $bg;
  border: 1px solid $border;
  border-radius: $radius;
  overflow: hidden;

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    padding: 10px 14px;
    border-bottom: 1px solid $border;
    font-size: 12px;
    color: $text-muted;

    code {
      color: $primary;
    }
    .warn {
      color: $warn;
    }
  }
  .content {
    padding: 14px;
    max-height: 280px;
    overflow: auto;
    font-family: 'Consolas', monospace;
    font-size: 12px;
    line-height: 1.6;
    color: $text;
    white-space: pre-wrap;
    word-break: break-all;
  }
}

.form-grid {
  display: grid;
  gap: 12px;
  margin-bottom: 12px;

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 12px;
    color: $text-muted;
  }
  input,
  textarea {
    background: $bg;
    border: 1px solid $border;
    color: $text;
    padding: 10px 12px;
    border-radius: $radius;
    font-size: 13px;
    outline: none;
    font-family: inherit;
    resize: vertical;

    &:focus {
      border-color: $primary;
    }
  }
}

.actions {
  display: flex;
  gap: 10px;
}

.result-box {
  margin-top: 14px;
  padding: 12px 14px;
  background: $bg;
  border: 1px dashed $border;
  border-radius: $radius;
  color: $success;
  font-size: 13px;
  word-break: break-all;

  code {
    color: $primary;
  }
}

.error-box {
  margin-top: 14px;
  padding: 10px 14px;
  background: rgba(255, 92, 92, 0.08);
  border: 1px solid rgba(255, 92, 92, 0.3);
  border-radius: $radius;
  color: $danger;
  font-size: 13px;
}
</style>
