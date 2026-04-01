import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";
import { traeBadgePlugin } from 'vite-plugin-trae-solo-badge';
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig(({ mode }) => {
  const analyze = mode === 'analyze'

  return {
    build: {
      sourcemap: 'hidden',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return
            if (id.includes('pdfjs-dist')) return 'pdf'
            if (id.includes('xlsx')) return 'xlsx'
            if (id.includes('mammoth')) return 'mammoth'
            if (id.includes('chart.js') || id.includes('react-chartjs-2')) return 'charts'
            return 'vendor'
          },
        },
      },
    },
    plugins: [
      react({
        babel: {
          plugins: [
            'react-dev-locator',
          ],
        },
      }),
      traeBadgePlugin({
        variant: 'dark',
        position: 'bottom-right',
        prodOnly: true,
        clickable: true,
        clickUrl: 'https://www.trae.ai/solo?showJoin=1',
        autoTheme: true,
        autoThemeTarget: '#root'
      }), 
      tsconfigPaths(),
      analyze ? visualizer({ filename: 'dist/bundle-stats.html', gzipSize: true, brotliSize: true }) : undefined,
    ].filter(Boolean),
    server: {
      proxy: {
        '/api/llm': {
          target: 'https://api.deepseek.com',
          changeOrigin: true,
          rewrite: () => '/v1/chat/completions',
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              const apiKey = process.env.DEEPSEEK_API_KEY
              if (apiKey) {
                proxyReq.setHeader('Authorization', `Bearer ${apiKey}`)
              }
            })
          },
        },
      },
    },
  }
})
