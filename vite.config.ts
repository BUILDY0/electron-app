import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import electron from 'vite-plugin-electron/simple'
import renderer from 'vite-plugin-electron-renderer'
import path from 'node:path'

// Vite 配置：集成 Vue 插件、Electron 主进程/预加载脚本编译，以及渲染进程的 Node 集成支持
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  plugins: [
    vue(),
    electron({
      // 主进程配置
      main: {
        entry: 'electron/main.ts',
        vite: {
          build: {
            outDir: 'dist-electron',
            rollupOptions: {
              external: ['electron']
            }
          }
        }
      },
      // 预加载脚本配置
      preload: {
        input: path.join(__dirname, 'electron/preload.ts'),
        vite: {
          build: {
            outDir: 'dist-electron',
            rollupOptions: {
              external: ['electron']
            }
          }
        }
      },
      // 渲染进程允许使用 Node API（仅开发学习用途，生产建议关闭）
      renderer: {}
    }),
    renderer()
  ],
  build: {
    outDir: 'dist'
  },
  server: {
    port: 5173
  }
})
