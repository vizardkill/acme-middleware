import { reactRouter } from '@react-router/dev/vite'
import { defineConfig } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  build: {
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      onwarn(warning, warn) {
        if (warning.code === 'MIXED_DYNAMIC_AND_STATIC_IMPORTS') return
        if (warning.code === 'EMPTY_BUNDLE') return
        warn(warning)
      }
    },
    copyPublicDir: true
  },
  publicDir: 'public',
  plugins: [reactRouter(), tsconfigPaths()]
})
