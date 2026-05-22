<script setup lang="ts">
interface Chapter {
  id: string
  title: string
}

defineProps<{
  chapters: Chapter[]
  activeId: string
}>()

const emit = defineEmits<{
  (e: 'select', id: string): void
}>()

// 触发章节切换
function handleClick(id: string): void {
  emit('select', id)
}
</script>

<template>
  <aside class="sidebar">
    <div class="logo">
      <span class="logo-icon">⚡</span>
      <div class="logo-text">
        <h1>Electron</h1>
        <p>学习脚手架</p>
      </div>
    </div>
    <nav>
      <button
        v-for="ch in chapters"
        :key="ch.id"
        class="nav-item"
        :class="{ active: ch.id === activeId }"
        @click="handleClick(ch.id)"
      >
        {{ ch.title }}
      </button>
    </nav>
    <div class="footer">
      <p>Vue 3 + Vite + TS + Sass</p>
      <p class="muted">Powered by Electron</p>
    </div>
  </aside>
</template>

<style lang="scss" scoped>
@use '@/styles/variables.scss' as *;

.sidebar {
  width: 240px;
  background: $bg-light;
  border-right: 1px solid $border;
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 32px;
  padding: 0 8px;

  .logo-icon {
    font-size: 32px;
  }

  .logo-text {
    h1 {
      font-size: 18px;
      font-weight: 600;
      color: $text;
    }
    p {
      font-size: 12px;
      color: $text-muted;
    }
  }
}

nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  background: transparent;
  border: none;
  color: $text-muted;
  text-align: left;
  padding: 10px 14px;
  border-radius: $radius;
  font-size: 14px;
  transition: all 0.18s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.04);
    color: $text;
  }

  &.active {
    background: $primary;
    color: #fff;
    box-shadow: $shadow;
  }
}

.footer {
  padding: 16px 8px 0;
  border-top: 1px solid $border;
  font-size: 12px;

  p {
    color: $text;
    line-height: 1.6;
  }
  .muted {
    color: $text-muted;
  }
}
</style>
