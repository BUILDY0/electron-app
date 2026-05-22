<script setup lang="ts">
import ChapterHeader from '@/components/ChapterHeader.vue'

// 项目结构条目定义
interface TreeItem {
  path: string
  desc: string
  level: number
}

const treeData: TreeItem[] = [
  { path: 'electron-app/', desc: '项目根目录', level: 0 },
  { path: '├─ electron/', desc: '主进程相关代码（Node 环境运行）', level: 1 },
  { path: '│  ├─ main.ts', desc: '主进程入口，创建 BrowserWindow', level: 2 },
  { path: '│  ├─ preload.ts', desc: '预加载脚本，通过 contextBridge 暴露安全 API', level: 2 },
  { path: '│  ├─ ipc.ts', desc: '集中注册 ipcMain.handle 处理器', level: 2 },
  { path: '│  ├─ menu.ts', desc: '原生应用菜单（含快捷键 + IPC 推送）', level: 2 },
  { path: '│  ├─ store.ts', desc: '极简 Key-Value 持久化（基于 userData）', level: 2 },
  { path: '│  └─ lifecycle.ts', desc: '生命周期事件采集器', level: 2 },
  { path: '├─ src/', desc: '渲染进程：Vue 应用源码', level: 1 },
  { path: '│  ├─ components/', desc: '通用组件', level: 2 },
  { path: '│  ├─ views/', desc: '章节视图', level: 2 },
  { path: '│  ├─ styles/', desc: 'Sass 全局样式与变量', level: 2 },
  { path: '│  ├─ types/', desc: 'TypeScript 类型声明', level: 2 },
  { path: '│  ├─ App.vue', desc: '根组件', level: 2 },
  { path: '│  └─ main.ts', desc: '渲染端入口（Vue 应用挂载）', level: 2 },
  { path: '├─ index.html', desc: 'Vite 入口 HTML（含 CSP 安全策略）', level: 1 },
  { path: '├─ vite.config.ts', desc: 'Vite + Electron 插件配置', level: 1 },
  { path: '├─ tsconfig.json', desc: 'TS 主配置（引用 node 与 electron 子配置）', level: 1 },
  { path: '├─ electron-builder.yml', desc: 'electron-builder 打包配置', level: 1 },
  { path: '└─ package.json', desc: '依赖与 scripts', level: 1 }
]
</script>

<template>
  <div>
    <ChapterHeader title="项目结构" subtitle="标准 Electron + Vue 脚手架的目录组织" />

    <section class="card">
      <h3>架构总览</h3>
      <div class="arch">
        <div class="proc main">
          <div class="head">🖥️ 主进程 · Main Process</div>
          <div class="body">
            <p>Node.js 环境，全部 Electron API 可用</p>
            <ul>
              <li><code>main.ts</code> 创建窗口与生命周期</li>
              <li><code>menu.ts</code> 原生菜单</li>
              <li><code>ipc.ts</code> 业务处理器</li>
              <li><code>store.ts</code> 持久化</li>
            </ul>
          </div>
        </div>

        <div class="bridge">
          <div class="bridge-line"></div>
          <div class="bridge-label">preload.ts<br /><span>contextBridge</span></div>
          <div class="bridge-line"></div>
        </div>

        <div class="proc renderer">
          <div class="head">🌐 渲染进程 · Renderer Process</div>
          <div class="body">
            <p>Chromium 环境，运行 Web 技术栈</p>
            <ul>
              <li>Vue 3 + TypeScript + Sass</li>
              <li>通过 <code>window.electronAPI</code> 调用主进程</li>
              <li>不直接访问 Node API（安全）</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>关键概念：两种进程</h3>
      <div class="grid-2">
        <div class="concept">
          <h4>🖥️ 主进程（Main Process）</h4>
          <p>由 <code>electron/main.ts</code> 启动，运行在 Node.js 环境，可以使用所有 Electron API 与 Node 模块（如 <code>fs</code>、<code>os</code>），负责创建窗口、管理生命周期、操作系统级能力。</p>
          <p><b>整个应用只有一个主进程。</b></p>
        </div>
        <div class="concept">
          <h4>🌐 渲染进程（Renderer Process）</h4>
          <p>每个 <code>BrowserWindow</code> 对应一个渲染进程，运行在 Chromium 中。本项目用 Vue 3 构建 UI，需要通过 <code>preload</code> 注入的 API 才能调用 Electron 能力。</p>
          <p><b>每个窗口一个渲染进程，相互隔离。</b></p>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>目录树</h3>
      <div class="tree">
        <div v-for="item in treeData" :key="item.path" class="tree-item" :data-level="item.level">
          <code class="path">{{ item.path }}</code>
          <span class="desc">{{ item.desc }}</span>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>构建与开发流程</h3>
      <ol class="step-list">
        <li><code>npm run dev</code>：Vite 启动 Dev Server + 编译主进程并启动 Electron</li>
        <li><code>npm run build</code>：先 <code>vue-tsc</code> 类型检查，再 <code>vite build</code> 产出静态资源，最后 <code>electron-builder</code> 生成可执行产物</li>
        <li>产物位于 <code>release/{version}/</code> 目录</li>
      </ol>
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
}

// 架构图
.arch {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: stretch;
  gap: 0;
}

.proc {
  background: $bg;
  border: 1px solid $border;
  border-radius: $radius;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;

  .head {
    font-size: 14px;
    font-weight: 600;
    color: $text;
    padding-bottom: 10px;
    margin-bottom: 10px;
    border-bottom: 1px solid $border;
  }
  .body {
    font-size: 13px;
    color: $text-muted;
    line-height: 1.7;

    p {
      margin-bottom: 8px;
    }
    ul {
      list-style: none;
      padding-left: 0;

      li {
        padding-left: 14px;
        position: relative;

        &::before {
          content: '•';
          position: absolute;
          left: 0;
          color: $primary;
        }
        code {
          color: $primary;
        }
      }
    }
  }

  &.main {
    border-color: rgba(44, 138, 248, 0.4);
    box-shadow: inset 0 0 0 1px rgba(44, 138, 248, 0.1);
  }
  &.renderer {
    border-color: rgba(61, 220, 151, 0.4);
    box-shadow: inset 0 0 0 1px rgba(61, 220, 151, 0.1);
  }
}

.bridge {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 140px;
  position: relative;

  .bridge-line {
    flex: 1;
    width: 2px;
    background: linear-gradient(180deg, transparent, $primary 50%, transparent);
  }
  .bridge-label {
    background: $bg-light;
    border: 1px dashed $primary;
    border-radius: $radius;
    padding: 8px 14px;
    font-size: 12px;
    color: $text;
    text-align: center;
    font-family: 'Consolas', monospace;

    span {
      color: $text-muted;
      font-size: 10px;
    }
  }
}

// 目录树
.tree {
  background: $bg;
  border-radius: $radius;
  padding: 16px;
  font-family: 'Consolas', monospace;
  font-size: 13px;
  line-height: 1.9;
}

.tree-item {
  display: flex;
  align-items: center;
  gap: 16px;

  .path {
    color: $primary;
    background: transparent;
    padding: 0;
    flex-shrink: 0;
    min-width: 220px;
  }
  .desc {
    color: $text-muted;
    font-family: 'Segoe UI', sans-serif;
  }
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.concept {
  background: $bg;
  border: 1px solid $border;
  border-radius: $radius;
  padding: 16px;

  h4 {
    margin-bottom: 8px;
    color: $text;
  }
  p {
    color: $text-muted;
    line-height: 1.7;
    font-size: 14px;
    margin-bottom: 8px;

    b {
      color: $text;
    }
  }
}

.step-list {
  padding-left: 20px;
  color: $text-muted;
  line-height: 1.9;

  code {
    color: $primary;
  }
}
</style>
