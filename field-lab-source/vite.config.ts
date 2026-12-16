import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Link the live Kerogenix stylesheet and script instead of bundling them, so the lab always
// uses the site's current chrome. Tags injected here are not processed by Vite.
const kerogenixChrome = (): Plugin => ({
  name: 'kerogenix-chrome',
  transformIndexHtml: {
    order: 'post',
    handler: () => [
      { tag: 'link', attrs: { rel: 'stylesheet', href: '../assets/css/petropath.css' }, injectTo: 'head-prepend' },
      { tag: 'link', attrs: { rel: 'icon', href: '../favicon.svg', type: 'image/svg+xml' }, injectTo: 'head' },
      { tag: 'script', attrs: { src: '../assets/js/data.js', defer: true }, injectTo: 'head' },
      { tag: 'script', attrs: { src: '../assets/js/petropath.js', defer: true }, injectTo: 'head' },
    ],
  },
})

export default defineConfig({
  base: './',
  plugins: [react(), kerogenixChrome()],
  build: { outDir: '../field-lab', emptyOutDir: true, chunkSizeWarningLimit: 1200 },
  server: { fs: { allow: ['..'] } },
})
