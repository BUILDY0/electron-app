<script setup lang="ts">
import { onMounted, ref, shallowRef, type Component } from 'vue'
import SideBar from './components/SideBar.vue'
import OverviewView from './views/OverviewView.vue'
import StructureView from './views/StructureView.vue'
import IpcView from './views/IpcView.vue'
import ApiView from './views/ApiView.vue'
import FileSystemView from './views/FileSystemView.vue'
import StoreView from './views/StoreView.vue'
import LifecycleView from './views/LifecycleView.vue'
import BuildView from './views/BuildView.vue'

// 章节定义：id 与 SideBar 组件保持一致
interface Chapter {
  id: string
  title: string
  comp: Component
}

const chapters: Chapter[] = [
  { id: 'overview', title: '1. 总览', comp: OverviewView },
  { id: 'structure', title: '2. 项目结构', comp: StructureView },
  { id: 'ipc', title: '3. 进程通信 IPC', comp: IpcView },
  { id: 'api', title: '4. Electron API 演示', comp: ApiView },
  { id: 'fs', title: '5. 文件系统 fs', comp: FileSystemView },
  { id: 'store', title: '6. 持久化存储', comp: StoreView },
  { id: 'lifecycle', title: '7. 生命周期', comp: LifecycleView },
  { id: 'build', title: '8. 打包发布', comp: BuildView }
]

const currentId = ref<string>(chapters[0].id)
const currentComp = shallowRef<Component>(chapters[0].comp)

// 切换章节
function selectChapter(id: string): void {
  const target = chapters.find((c) => c.id === id)
  if (!target) return
  currentId.value = target.id
  currentComp.value = target.comp
  // 演示单向 IPC：上报章节切换埋点
  window.electronAPI.telemetryLog('chapter_switch', { id })
}

// 主题切换：dark / light
type Theme = 'dark' | 'light'
const theme = ref<Theme>('dark')

function applyTheme(t: Theme): void {
  document.documentElement.setAttribute('data-theme', t)
  localStorage.setItem('app-theme', t)
}

function toggleTheme(): void {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  applyTheme(theme.value)
}

onMounted(() => {
  // 启动时从 localStorage 恢复主题
  const saved = (localStorage.getItem('app-theme') as Theme | null) ?? 'dark'
  theme.value = saved
  applyTheme(saved)
})
</script>

<template>
  <div class="layout">
    <SideBar :chapters="chapters" :active-id="currentId" @select="selectChapter" />
    <main class="content">
      <button class="theme-toggle" :title="`当前：${theme}，点击切换`" @click="toggleTheme">
        {{ theme === 'dark' ? '☀️ 浅色' : '🌙 深色' }}
      </button>
      <component :is="currentComp" />
    </main>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables.scss' as *;

.layout {
  display: flex;
  height: 100vh;
  width: 100vw;
}

.content {
  position: relative;
  flex: 1;
  overflow-y: auto;
  padding: 32px 48px;
  background: $bg;
}

.theme-toggle {
  position: absolute;
  top: 20px;
  right: 32px;
  z-index: 10;
  background: $bg-light;
  border: 1px solid $border;
  color: $text;
  padding: 6px 14px;
  border-radius: $radius;
  font-size: 12px;
  transition: all 0.18s;

  &:hover {
    border-color: $primary;
    color: $primary;
  }
}
</style>
