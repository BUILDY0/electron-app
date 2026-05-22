<script setup lang="ts">
import { onMounted, ref } from 'vue'
import ChapterHeader from '@/components/ChapterHeader.vue'

// Store 内容
const data = ref<Record<string, unknown>>({})
const storePath = ref<string>('')

// 表单
const newKey = ref<string>('')
const newValue = ref<string>('')

// 刷新数据
async function refresh(): Promise<void> {
  const r = await window.electronAPI.storeAll()
  data.value = r.data
  storePath.value = r.path
}

// 写入键值
async function saveKV(): Promise<void> {
  if (!newKey.value.trim()) return
  // 尝试 JSON 解析；失败则按字符串存
  let value: unknown = newValue.value
  try {
    value = JSON.parse(newValue.value)
  } catch {
    /* 保持字符串 */
  }
  await window.electronAPI.storeSet(newKey.value, value)
  newKey.value = ''
  newValue.value = ''
  await refresh()
}

// 删除键
async function removeKey(key: string): Promise<void> {
  await window.electronAPI.storeDelete(key)
  await refresh()
}

// 在文件夹中显示存储文件
function showStoreFile(): void {
  if (storePath.value) window.electronAPI.showInFolder(storePath.value)
}

// 格式化展示值
function formatValue(v: unknown): string {
  if (typeof v === 'string') return v
  return JSON.stringify(v)
}

onMounted(refresh)
</script>

<template>
  <div>
    <ChapterHeader title="持久化存储" subtitle="基于 userData 目录的极简 Key-Value 存储（重启后保留）" />

    <section class="card tip">
      <h3>💡 实现原理</h3>
      <p>
        主进程使用 Node.js 的 <code>fs</code> 把 JSON 写入 <code>app.getPath('userData')/store.json</code>，
        启动时一次性加载到内存，写入时同步落盘。<b>无任何第三方依赖</b>，便于学习。
        生产项目可以选择 <code>electron-store</code> 等库以获得更多功能。
      </p>
      <div v-if="storePath" class="path-row">
        <span>📁 当前存储文件：</span>
        <code>{{ storePath }}</code>
        <button class="btn-link" @click="showStoreFile">在文件夹中显示</button>
      </div>
    </section>

    <section class="card">
      <h3>✏️ 写入键值</h3>
      <p class="hint">值会自动尝试用 <code>JSON.parse</code> 解析（如 <code>true</code>、<code>123</code>、<code>{...}</code>），失败则按字符串存储。</p>
      <div class="form-row">
        <input v-model="newKey" placeholder="键名（如 username）" />
        <input v-model="newValue" placeholder='值（如 "tom" 或 {"age":18}）' />
        <button class="btn" :disabled="!newKey.trim()" @click="saveKV">保存</button>
      </div>
    </section>

    <section class="card">
      <h3>📦 当前存储内容</h3>
      <div v-if="Object.keys(data).length === 0" class="empty">暂无数据，使用上方表单写入第一条吧</div>
      <table v-else class="kv-table">
        <thead>
          <tr><th>Key</th><th>Value</th><th>类型</th><th></th></tr>
        </thead>
        <tbody>
          <tr v-for="(v, k) in data" :key="k">
            <td><code>{{ k }}</code></td>
            <td class="val">{{ formatValue(v) }}</td>
            <td><span class="tag">{{ typeof v }}</span></td>
            <td><button class="btn-del" @click="removeKey(String(k))">删除</button></td>
          </tr>
        </tbody>
      </table>
      <p class="hint" style="margin-top:12px">
        🔁 关闭应用并重新打开后，数据依然存在。这就是 <b>持久化</b>。
      </p>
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
    color: $text-muted;
    font-size: 13px;
    line-height: 1.7;
    margin-bottom: 12px;
  }
  &.tip {
    background: linear-gradient(135deg, rgba(44, 138, 248, 0.1), rgba(61, 220, 151, 0.06));
    border-color: rgba(44, 138, 248, 0.3);

    p {
      color: $text-muted;
      line-height: 1.7;
      font-size: 14px;
      b {
        color: $text;
      }
    }
  }
}

.path-row {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 13px;
  color: $text-muted;

  code {
    color: $primary;
  }
}

.btn-link {
  background: transparent;
  border: none;
  color: $primary;
  font-size: 13px;
  text-decoration: underline;
  padding: 0;
}

.form-row {
  display: flex;
  gap: 10px;

  input {
    flex: 1;
    background: $bg;
    border: 1px solid $border;
    color: $text;
    padding: 10px 12px;
    border-radius: $radius;
    font-size: 13px;
    outline: none;

    &:focus {
      border-color: $primary;
    }
  }
}

.btn {
  background: $primary;
  color: #fff;
  border: none;
  padding: 10px 18px;
  border-radius: $radius;
  font-size: 14px;

  &:hover:not(:disabled) {
    background: $primary-dark;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.empty {
  text-align: center;
  color: $text-muted;
  font-size: 13px;
  padding: 24px 0;
}

.kv-table {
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
  }
  td.val {
    color: $text;
    font-family: 'Consolas', monospace;
    word-break: break-all;
  }
  .tag {
    background: $bg;
    border: 1px solid $border;
    color: $text-muted;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 11px;
    font-family: 'Consolas', monospace;
  }
}

.btn-del {
  background: transparent;
  border: 1px solid $border;
  color: $danger;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;

  &:hover {
    background: rgba(255, 92, 92, 0.1);
    border-color: $danger;
  }
}
</style>
