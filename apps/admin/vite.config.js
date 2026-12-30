import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Exclude the 36MB localSnapshot.json from production builds so it is never shipped to users
function excludeLocalSnapshotPlugin(shouldExclude) {
  return {
    name: 'exclude-local-snapshot',
    enforce: 'pre',
    load(id) {
      if (shouldExclude && id.endsWith('localSnapshot.json')) {
        return '{}'
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const isProdBuild = command === 'build' && process.env.VITE_USE_MOCK_API !== 'true'
  return {
    base: '/',
    plugins: [excludeLocalSnapshotPlugin(isProdBuild), vue()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
              return 'firebase-vendor'
            }
            if (id.includes('node_modules/vue') || id.includes('node_modules/pinia') || id.includes('node_modules/vue-router')) {
              return 'vue-vendor'
            }
          },
        },
      },
    },
    server: {
      host: 'localhost',
      port: 5174,
      strictPort: true,
    },
  }
})
