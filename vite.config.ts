import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

const resolvePath = (path: string): string => fileURLToPath(new URL(path, import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': resolvePath('./src'),
      '@app': resolvePath('./src/app'),
      '@pages': resolvePath('./src/pages'),
      '@widgets': resolvePath('./src/widgets'),
      '@features': resolvePath('./src/features'),
      '@entities': resolvePath('./src/entities'),
      '@shared': resolvePath('./src/shared'),
      '@data': resolvePath('./src/data'),
    },
  },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      // Each concept site in demo/ is its own page with its own styles. They
      // share the build and nothing else with the portfolio.
      input: {
        main: resolvePath('./index.html'),
        dental: resolvePath('./demo/dental/index.html'),
        sneaker: resolvePath('./demo/sneaker/index.html'),
        restaurant: resolvePath('./demo/restaurant/index.html'),
        chiroq: resolvePath('./demo/chiroq/index.html'),
        karvon: resolvePath('./demo/karvon/index.html'),
        peshtaxta: resolvePath('./demo/peshtaxta/index.html'),
      },
      output: {
        // Keep the heavy visual libraries out of the initial bundle so the
        // first paint never waits on WebGL or animation code (spec 38).
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/]three[\\/]/ },
            { name: 'gsap', test: /node_modules[\\/]gsap[\\/]/ },
          ],
        },
      },
    },
  },
})
