<script setup lang="ts">
import { onMounted, ref } from 'vue'
import ChapterHeader from '@/components/ChapterHeader.vue'

// Electron 三大版本号
const versions = ref<Record<string, string>>({})

onMounted(() => {
  // 通过 preload 暴露的同步 API 直接获取
  versions.value = window.electronAPI.getVersions()
})
</script>

<template>
  <div>
    <ChapterHeader title="欢迎来到 Electron 学习脚手架" subtitle="一个最小可运行的标准 Electron + Vue 3 + Vite + TypeScript + Sass 工程" />

    <section class="card">
      <h3>这个项目能教你什么？</h3>
      <ul class="feature-list">
        <li>了解 Electron 的<strong>主进程</strong>与<strong>渲染进程</strong>架构</li>
        <li>掌握 <code>preload</code> 脚本与 <code>contextBridge</code> 安全桥接</li>
        <li>使用 <code>ipcMain.handle</code> / <code>ipcRenderer.invoke</code> 进行进程通信</li>
        <li>调用 Electron 原生 API（对话框、通知、文件选择等）</li>
        <li>使用 <code>electron-builder</code> 打包成 <code>.exe</code> / <code>.dmg</code> / <code>.AppImage</code></li>
      </ul>
    </section>

    <section class="card">
      <h3>当前运行环境</h3>
      <div class="version-grid">
        <div class="version-item">
          <span class="label">Electron</span>
          <span class="value">{{ versions.electron || '-' }}</span>
        </div>
        <div class="version-item">
          <span class="label">Chrome</span>
          <span class="value">{{ versions.chrome || '-' }}</span>
        </div>
        <div class="version-item">
          <span class="label">Node.js</span>
          <span class="value">{{ versions.node || '-' }}</span>
        </div>
        <div class="version-item">
          <span class="label">V8</span>
          <span class="value">{{ versions.v8 || '-' }}</span>
        </div>
      </div>
    </section>

    <section class="card tip">
      <h3>💡 学习建议</h3>
      <p>按左侧章节顺序逐步阅读，每个章节都包含示例代码与可交互的演示按钮。打开 DevTools（默认开发模式自动打开）查看调用日志。</p>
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
  p {
    color: $text-muted;
    line-height: 1.7;
  }

  &.tip {
    background: linear-gradient(135deg, rgba(44, 138, 248, 0.12), rgba(61, 220, 151, 0.08));
    border-color: rgba(44, 138, 248, 0.3);
  }
}

.feature-list {
  list-style: none;
  display: grid;
  gap: 10px;

  li {
    color: $text-muted;
    line-height: 1.6;
    padding-left: 20px;
    position: relative;

    &::before {
      content: '▸';
      color: $primary;
      position: absolute;
      left: 0;
    }
    strong {
      color: $text;
    }
  }
}

.version-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.version-item {
  display: flex;
  flex-direction: column;
  padding: 14px;
  background: $bg;
  border-radius: $radius;
  border: 1px solid $border;

  .label {
    font-size: 12px;
    color: $text-muted;
    margin-bottom: 4px;
  }
  .value {
    font-size: 14px;
    color: $primary;
    font-family: 'Consolas', monospace;
  }
}
</style>
