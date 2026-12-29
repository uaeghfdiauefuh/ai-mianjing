import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { VantResolver } from '@vant/auto-import-resolver'

export default defineConfig({
  // 用相对路径，部署到用户名.atomgit.net/仓库名 这类子路径下也能正确加载资源
  base: './',
  plugins: [
    vue(),
    AutoImport({
      resolvers: [VantResolver()],
    }),
    Components({
      resolvers: [VantResolver()],
    }),
  ],
  resolve: {
    alias: [
      // 演示版：认证改成本地实现；顺序必须在 @ 之前
      {
        find: '@/apis/auth',
        replacement: fileURLToPath(new URL('./src/apis/auth.demo.ts', import.meta.url)),
      },
      {
        find: '@',
        replacement: fileURLToPath(new URL('./src', import.meta.url)),
      },
    ],
  },
  define: {
    // 路由改 hash 模式，静态托管刷新不 404
    'import.meta.env.VITE_DEMO': JSON.stringify('1'),
  },
  build: {
    outDir: 'dist-demo',
    emptyOutDir: true,
  },
})
