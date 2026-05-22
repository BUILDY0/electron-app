<script setup lang="ts">
import ChapterHeader from '@/components/ChapterHeader.vue'

// 打包命令清单
interface Cmd {
  cmd: string
  desc: string
}

const commands: Cmd[] = [
  { cmd: 'npm run dev', desc: '开发模式，启动 Vite + Electron，支持热更新' },
  { cmd: 'npm run build', desc: '类型检查 + 构建渲染端 + electron-builder 全平台打包' },
  { cmd: 'npm run build:win', desc: 'Windows 平台打包（同时生成 NSIS 安装包与 Portable 免安装版）' },
  { cmd: 'npm run build:portable', desc: '只生成 Windows Portable 免安装单文件' },
  { cmd: 'npm run build:dir', desc: '仅生成解压目录（不打包安装包，便于快速调试）' }
]

// 产物说明
interface Artifact {
  platform: string
  file: string
  desc: string
}

const artifacts: Artifact[] = [
  { platform: 'Windows', file: 'ElectronLearnApp-Setup-1.0.0.exe', desc: 'NSIS 安装包，双击即可安装' },
  { platform: 'Windows', file: 'ElectronLearnApp-Portable-1.0.0.exe', desc: 'Portable 免安装版，双击直接运行' },
  { platform: 'macOS', file: 'ElectronLearnApp-1.0.0.dmg', desc: '磁盘镜像，需在 Mac 上构建' },
  { platform: 'Linux', file: 'ElectronLearnApp-1.0.0.AppImage', desc: '便携式可执行文件，需在 Linux 上构建' }
]
</script>

<template>
  <div>
    <ChapterHeader title="打包发布" subtitle="使用 electron-builder 生成各平台可执行产物" />

    <section class="card">
      <h3>常用命令</h3>
      <table class="cmd-table">
        <thead>
          <tr>
            <th>命令</th>
            <th>说明</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in commands" :key="c.cmd">
            <td><code>{{ c.cmd }}</code></td>
            <td>{{ c.desc }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="card">
      <h3>产物说明</h3>
      <p class="hint">运行 <code>npm run build:win</code> 后，产物位于 <code>release/1.0.0/</code> 目录：</p>
      <div class="artifact-list">
        <div v-for="a in artifacts" :key="a.platform" class="artifact">
          <div class="head">
            <span class="platform">{{ a.platform }}</span>
            <code>{{ a.file }}</code>
          </div>
          <p>{{ a.desc }}</p>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>关键配置 electron-builder.yml</h3>
      <pre class="code-block">
appId: com.jackraylei.electron-learn-app
productName: ElectronLearnApp
directories:
  output: release/${{ '${version}' }}
files:
  - dist            # Vite 构建的渲染端产物
  - dist-electron   # 主进程编译产物
win:
  target:
    - target: nsis
      arch: [x64]
      </pre>
    </section>

    <section class="card tip">
      <h3>📌 注意事项</h3>
      <ul>
        <li>首次打包时 electron-builder 会下载 Electron 二进制（约 100MB+），耐心等待</li>
        <li>Windows 上构建 macOS 产物需要额外配置签名，反之亦然，建议在对应平台构建</li>
        <li>如需自动更新功能，可集成 <code>electron-updater</code></li>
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
    color: $text-muted;
    font-size: 13px;
    margin-bottom: 14px;
  }

  &.tip {
    background: linear-gradient(135deg, rgba(255, 182, 72, 0.1), rgba(255, 92, 92, 0.05));
    border-color: rgba(255, 182, 72, 0.3);

    ul {
      padding-left: 20px;
      color: $text-muted;
      line-height: 1.9;
    }
  }
}

.cmd-table {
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
    font-weight: 500;
    font-size: 12px;
    text-transform: uppercase;
  }
  td {
    color: $text;

    code {
      color: $primary;
    }
  }
}

.artifact-list {
  display: grid;
  gap: 10px;
}

.artifact {
  background: $bg;
  border: 1px solid $border;
  border-radius: $radius;
  padding: 12px 16px;

  .head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 6px;
  }
  .platform {
    background: $primary;
    color: #fff;
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 4px;
  }
  code {
    color: $success;
  }
  p {
    color: $text-muted;
    font-size: 13px;
  }
}

.code-block {
  background: $bg;
  border: 1px solid $border;
  border-radius: $radius;
  padding: 14px 16px;
  color: $text-muted;
  font-family: 'Consolas', monospace;
  font-size: 12px;
  line-height: 1.7;
  overflow-x: auto;
}
</style>
