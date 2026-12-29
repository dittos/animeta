import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import checker from 'vite-plugin-checker'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [
    react(),
    checker({
      typescript: true,
    }),
  ],
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        admin: 'index-admin.html',
      },
    },
    assetsDir: 'build',
  },
  ssr: {
    noExternal: isSsrBuild ? true : [/^@mui\//, /^@emotion\//],
  },
  publicDir: 'static',
  resolve: {
    alias: [
      { find: /^querystring$/, replacement: 'querystring-es3' },
    ],
  },
  experimental: {
    renderBuiltUrl: (filename, type) => {
      if (type.hostType === 'html') {
        // For resources in HTML files, we use a placeholder that will be replaced by the server
        return '__STATIC__/' + filename
      }
      throw new Error(`Unsupported type: ${JSON.stringify(type)}`)
    },
  },
}))
