import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import type { Plugin } from 'vite'
import { createHash } from 'crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs'
import { join, relative, resolve } from 'path'

const faviconPlugin = {
  name: 'favicon-data-uri',
  transformIndexHtml(html: string) {
    if (process.env.VITE_SINGLE_FILE) {
      try {
        const faviconPath = join(__dirname, 'public/favicon.svg')
        const svgContent = readFileSync(faviconPath, 'utf-8')
        const base64 = Buffer.from(svgContent).toString('base64')
        const dataUri = `data:image/svg+xml;base64,${base64}`
        return html.replace(
          /href="\/favicon\.svg"/,
          `href="${dataUri}"`
        )
      } catch (e) {
        console.warn('Could not inline favicon:', e)
        return html
      }
    }
    return html
  }
}

/** Writes sw.js after the build, listing every file in the output so the app works offline. */
function offlinePlugin(): Plugin {
  let outDir = ''
  return {
    name: 'offline',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      if (!existsSync(join(outDir, 'index.html'))) return
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter(entry => entry.isFile() && entry.name !== 'sw.js')
        .map(entry => relative(outDir, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
        .sort()
      const template = readFileSync(join(__dirname, 'service-worker.js'), 'utf-8')
      const hash = createHash('sha256').update(template)
      for (const file of files) hash.update(file).update(readFileSync(join(outDir, file)))
      writeFileSync(
        join(outDir, 'sw.js'),
        template
          .replace('__VERSION__', hash.digest('hex').slice(0, 12))
          .replace('__FILES__', JSON.stringify(files)),
      )
    },
  }
}

const singleFile = process.env.VITE_SINGLE_FILE === 'true'

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? '/',
  plugins: [
    react(),
    tailwindcss(),
    faviconPlugin,
    // Only use single-file plugin if explicitly requested
    singleFile ? viteSingleFile() : offlinePlugin(),
  ].filter(Boolean),
  server: {
    // The data model is shared with ../pack-tools
    fs: { allow: ['..'] },
  },
  build: {
    // Use esbuild minifier (default) with default code splitting
    chunkSizeWarningLimit: 1000,
  },
})
