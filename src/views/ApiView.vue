<script setup lang="ts">
import { ref } from 'vue'
import ChapterHeader from '@/components/ChapterHeader.vue'
import type { SystemInfo } from '@/types/electron'

const sysInfo = ref<SystemInfo | null>(null)
const selectedFile = ref<string>('')
const notifyTitle = ref<string>('Electron 通知')
const notifyBody = ref<string>('这是一条来自学习脚手架的系统通知')
const notifyResult = ref<string>('')

// 加载系统信息
async function loadSystemInfo(): Promise<void> {
  sysInfo.value = await window.electronAPI.getSystemInfo()
}

// 选择文件
async function pickFile(): Promise<void> {
  const filePath = await window.electronAPI.openFile()
  selectedFile.value = filePath ?? '（已取消）'
}

// 发送通知
async function sendNotify(): Promise<void> {
  const ok = await window.electronAPI.sendNotification(notifyTitle.value, notifyBody.value)
  notifyResult.value = ok ? '✅ 通知已发送' : '❌ 当前系统不支持通知'
}
</script>

<template>
  <div>
    <ChapterHeader title="Electron API 演示" subtitle="通过预加载脚本调用主进程能力" />

    <section class="card">
      <h3>📊 系统信息（os 模块）</h3>
      <p class="hint">主进程使用 Node.js 的 <code>os</code> 模块读取系统信息，再通过 IPC 返回给渲染进程。</p>
      <button class="btn" @click="loadSystemInfo">加载系统信息</button>
      <div v-if="sysInfo" class="info-grid">
        <div class="info-item"><span>平台</span><b>{{ sysInfo.platform }}</b></div>
        <div class="info-item"><span>架构</span><b>{{ sysInfo.arch }}</b></div>
        <div class="info-item"><span>CPU 核心</span><b>{{ sysInfo.cpus }}</b></div>
        <div class="info-item"><span>主机名</span><b>{{ sysInfo.hostname }}</b></div>
        <div class="info-item"><span>当前用户</span><b>{{ sysInfo.userInfo }}</b></div>
        <div class="info-item"><span>内存（空闲/总计）</span><b>{{ sysInfo.freeMemMB }} / {{ sysInfo.totalMemMB }} MB</b></div>
      </div>
    </section>

    <section class="card">
      <h3>📁 文件选择对话框（dialog）</h3>
      <p class="hint">使用 <code>dialog.showOpenDialog</code> 弹出原生文件选择器。</p>
      <button class="btn" @click="pickFile">选择文件</button>
      <div v-if="selectedFile" class="result-box">{{ selectedFile }}</div>
    </section>

    <section class="card">
      <h3>🔔 系统通知（Notification）</h3>
      <p class="hint">通过 Electron 的 <code>Notification</code> 类发送系统级通知。</p>
      <div class="form-row">
        <input v-model="notifyTitle" placeholder="通知标题" />
        <input v-model="notifyBody" placeholder="通知内容" />
        <button class="btn" @click="sendNotify">发送通知</button>
      </div>
      <div v-if="notifyResult" class="result-box">{{ notifyResult }}</div>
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
    margin-bottom: 14px;
    line-height: 1.6;
  }
}

.btn {
  background: $primary;
  color: #fff;
  border: none;
  padding: 10px 18px;
  border-radius: $radius;
  font-size: 14px;

  &:hover {
    background: $primary-dark;
  }
}

.info-grid {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.info-item {
  background: $bg;
  border: 1px solid $border;
  border-radius: $radius;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  span {
    font-size: 12px;
    color: $text-muted;
  }
  b {
    font-size: 14px;
    color: $primary;
    font-family: 'Consolas', monospace;
    font-weight: 500;
  }
}

.form-row {
  display: flex;
  gap: 10px;

  input {
    flex: 1;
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

.result-box {
  margin-top: 14px;
  padding: 12px 14px;
  background: $bg;
  border: 1px dashed $border;
  border-radius: $radius;
  color: $success;
  font-family: 'Consolas', monospace;
  font-size: 13px;
  word-break: break-all;
}
</style>
