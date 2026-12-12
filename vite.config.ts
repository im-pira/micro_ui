import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      // The prebuilt entry combines modules that the bundler could otherwise split.
      { find: /^three$/, replacement: fileURLToPath(import.meta.resolve('three/src/Three.js')) },
    ],
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /\/three\/src\/(?!Three\.js$|renderers\/|extras\/PMREMGenerator\.js$)/, priority: 1 },
            { name: 'three-renderer', test: /\/three\/src\/renderers\// },
          ],
        },
      },
    },
  },
})
