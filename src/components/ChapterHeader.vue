<script setup lang="ts">
// 通用章节标题组件：包含标题与可选副标题
defineProps<{
  title: string
  subtitle?: string
}>()
</script>

<template>
  <header class="chapter-header">
    <h2>{{ title }}</h2>
    <p v-if="subtitle">{{ subtitle }}</p>
  </header>
</template>

<style lang="scss" scoped>
@use '@/styles/variables.scss' as *;

.chapter-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid $border;

  h2 {
    font-size: 26px;
    font-weight: 600;
    color: $text;
    margin-bottom: 6px;
  }
  p {
    font-size: 14px;
    color: $text-muted;
  }
}
</style>
