/// <reference types="vitest" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// A static host can't set headers for us, so the built page carries its own policy: everything from this site, nothing from outside.
const csp: Plugin = {
  name: 'csp', apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', injectTo: 'head-prepend', attrs: { 'http-equiv': 'Content-Security-Policy',
    content: "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'" } }],
};

export default defineConfig({
  base: './', // relative links: the same build works on any address or sub-folder
  plugins: [react(), csp],
  build: {
    rollupOptions: {
      output: {
        // Move text and React change at different times than app code: separate files cache separately.
        // Only pure move data goes in 'moves' (custom.ts imports app storage and would make the chunks import each other).
        // 'move-text' (src/content/library) is only imported dynamically by content/text.ts, so it loads on first need.
        // 'move-index' (library-index.json) is only imported dynamically by catalog.ts loadLibrary(), so the first paint never waits for it.
        manualChunks: (id) => (/\/src\/content\/library\//.test(id) ? 'move-text'
          : /\/src\/content\/library-index/.test(id) ? 'move-index'
          : /\/src\/content\/(catalog|guides|benefits|types)/.test(id) ? 'moves'
          : id.includes('node_modules') ? 'vendor' : undefined),
      },
    },
    // 'move-text' holds every library move's full text on purpose (one request, then cached).
    chunkSizeWarningLimit: 1500,
  },
  test: { environment: 'node', setupFiles: ['./src/content/test-setup.ts'] },
});
