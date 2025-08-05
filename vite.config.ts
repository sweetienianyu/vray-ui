import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  const isProduction = mode === 'production'
  const isDocs = mode === 'docs'
  
  return {
    base: isDocs || isProduction ? '/vray-ui/' : '/',
    build: {
      outDir: 'dist',
      lib: isDocs ? undefined : {
        entry: 'src/index.ts',
        name: 'VrayUI',
        fileName: 'index',
        formats: ['es']
      },
      rollupOptions: isDocs ? {
        input: {
          main: 'index.html'
        }
      } : {
        external: [],
        output: {
          globals: {}
        }
      }
    },
    server: {
      port: 3000,
      open: true
    }
  }
})