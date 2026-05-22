<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import ChapterHeader from '@/components/ChapterHeader.vue'
import type { LifecycleEvent } from '@/types/electron'

const events = ref<LifecycleEvent[]>([])
const childCount = ref<number>(0)
let timer: ReturnType<typeof setInterval> | null = null

// 拉取主进程事件流
async function refresh(): Promise<void> {
  events.value = await window.electronAPI.getLifecycleEvents()
}

// 打开模态子窗口（触发 browser-window-created / focus / blur 等事件，便于实时观察）
async function openChild(): Promise<void> {
  childCount.value++
  await window.electronAPI.openChildWindow(`第 ${childCount.value} 个子窗口`)
  // 短暂延迟让事件入队
  setTimeout(refresh, 300)
}

// 格式化时间为本地时间
function fmt(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleTimeString() + '.' + String(d.getMilliseconds()).padStart(3, '0')
}

// 来源标签颜色
function sourceColor(src: string): string {
  return src === 'app' ? 'app' : 'window'
}

onMounted(() => {
  refresh()
  // 每 1.5 秒拉取一次，模拟事件流（实际项目可改为主进程主动推送）
  timer = setInterval(refresh, 1500)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div>
    <ChapterHeader title="生命周期" subtitle="实时观察主进程 app 与 BrowserWindow 的事件流" />

    <section class="card tip">
      <h3>📚 关键事件速查</h3>
      <div class="grid-2">
        <div>
          <h4>app 级</h4>
          <ul>
            <li><code>ready</code> · 应用就绪，可创建窗口</li>
            <li><code>activate</code> · macOS 点击 dock 图标</li>
            <li><code>window-all-closed</code> · 所有窗口已关闭</li>
            <li><code>before-quit / will-quit / quit</code> · 退出三部曲</li>
            <li><code>browser-window-focus / blur</code> · 窗口焦点变化</li>
          </ul>
        </div>
        <div>
          <h4>BrowserWindow 级</h4>
          <ul>
            <li><code>ready-to-show</code> · 准备好渲染（show 推荐时机）</li>
            <li><code>show / hide</code></li>
            <li><code>maximize / unmaximize</code></li>
            <li><code>close / closed</code> · 关闭中 / 已关闭</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>🔬 实时事件流 <span class="badge">每 1.5 秒刷新</span></h3>
      <div class="actions">
        <button class="btn" @click="openChild">打开模态子窗口（触发新事件）</button>
        <button class="btn ghost" @click="refresh">立即刷新</button>
        <span class="counter">共 {{ events.length }} 条事件</span>
      </div>
      <div class="timeline">
        <div v-for="(ev, idx) in events.slice().reverse()" :key="idx" class="event">
          <span class="time">{{ fmt(ev.time) }}</span>
          <span class="src" :class="sourceColor(ev.source)">{{ ev.source }}</span>
          <span class="name">{{ ev.name }}</span>
          <span v-if="ev.detail" class="detail">{{ ev.detail }}</span>
        </div>
        <div v-if="events.length === 0" class="empty">暂无事件，请尝试切换窗口焦点或打开子窗口</div>
      </div>
    </section>

    <section class="card">
      <h3>💡 操作建议</h3>
      <ul class="hint-list">
        <li>把窗口最小化、再点回前台 → 观察 <code>blur</code>/<code>focus</code> 事件</li>
        <li>双击标题栏最大化/还原 → 观察 <code>maximize</code>/<code>unmaximize</code></li>
        <li>点击"打开模态子窗口" → 观察 <code>browser-window-created</code> 与 <code>ready-to-show</code></li>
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
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &.tip {
    background: linear-gradient(135deg, rgba(255, 182, 72, 0.08), rgba(44, 138, 248, 0.05));
    border-color: rgba(255, 182, 72, 0.3);
  }
}

.badge {
  font-size: 11px;
  background: $bg;
  border: 1px solid $border;
  color: $text-muted;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 400;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  h4 {
    font-size: 13px;
    color: $text;
    margin-bottom: 8px;
  }
  ul {
    list-style: none;
    color: $text-muted;
    font-size: 13px;
    line-height: 1.9;

    code {
      color: $primary;
    }
  }
}

.actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;

  .counter {
    font-size: 12px;
    color: $text-muted;
    margin-left: auto;
  }
}

.btn {
  background: $primary;
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: $radius;
  font-size: 13px;

  &:hover {
    background: $primary-dark;
  }
  &.ghost {
    background: transparent;
    border: 1px solid $border;
    color: $text;
  }
}

.timeline {
  background: $bg;
  border: 1px solid $border;
  border-radius: $radius;
  padding: 8px 0;
  max-height: 360px;
  overflow-y: auto;
}

.event {
  display: grid;
  grid-template-columns: 110px 60px 220px 1fr;
  gap: 10px;
  padding: 6px 16px;
  font-family: 'Consolas', monospace;
  font-size: 12px;
  border-bottom: 1px solid rgba(127, 127, 127, 0.06);

  &:last-child {
    border-bottom: none;
  }

  .time {
    color: $text-muted;
  }
  .src {
    text-align: center;
    border-radius: 3px;
    font-size: 11px;
    padding: 1px 0;

    &.app {
      background: rgba(44, 138, 248, 0.18);
      color: $primary;
    }
    &.window {
      background: rgba(61, 220, 151, 0.18);
      color: $success;
    }
  }
  .name {
    color: $text;
  }
  .detail {
    color: $text-muted;
    font-family: inherit;
  }
}

.empty {
  padding: 24px;
  text-align: center;
  color: $text-muted;
  font-size: 13px;
}

.hint-list {
  list-style: none;
  color: $text-muted;
  font-size: 13px;
  line-height: 1.9;
  padding-left: 0;

  li {
    padding-left: 18px;
    position: relative;

    &::before {
      content: '▸';
      position: absolute;
      left: 0;
      color: $primary;
    }
    code {
      color: $primary;
    }
  }
}
</style>
