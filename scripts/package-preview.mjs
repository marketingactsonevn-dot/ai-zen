import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const destination = path.resolve(root, process.env.PREVIEW_DIR || 'deliverables/current')
const editions = [
  { locale: 'vi', filename: 'AI-Zen.html' },
  { locale: 'en', filename: 'AI-Zen-English.html' },
]

async function readOfflineLogos() {
  const directory = path.join(root, 'public/logos')
  const manifest = JSON.parse(await readFile(path.join(directory, 'logos.json'), 'utf8'))
  const assets = await Promise.all([...new Set(Object.values(manifest.items).map(({ file }) => file))].map(async file => {
    const image = await readFile(path.join(directory, file))
    const type = file.endsWith('.svg') ? 'image/svg+xml' : 'image/png'
    return [file, `data:${type};base64,${image.toString('base64')}`]
  }))
  return { manifest, assets: Object.fromEntries(assets) }
}

async function inlineAssets(directory) {
  const html = await readFile(path.join(directory, 'index.html'), 'utf8')
  const script = html.match(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/)
  const stylesheet = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/)
  if (!script || !stylesheet) throw Error('Expected a single JavaScript entry and stylesheet in the preview build')
  const shell = html.replace(script[0], '').replace(stylesheet[0], '')
  if (/<script\b[^>]*src=|<link\b[^>]*rel="(?:stylesheet|modulepreload)"/.test(shell)) {
    throw Error('Preview still refers to an external script or stylesheet')
  }
  const [js, css] = await Promise.all([script, stylesheet].map(tag => readFile(path.resolve(directory, tag[1]), 'utf8')))
  return html
    .replace(script[0], () => `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`)
    .replace(stylesheet[0], () => `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`)
}

const scratch = await mkdtemp(path.join(os.tmpdir(), 'ai-zen-preview-'))
try {
  const logos = await readOfflineLogos()
  const outputs = []
  for (const { locale, filename } of editions) {
    process.env.LOCALE = locale
    const outDir = path.join(scratch, locale)
    await build({
      root, mode: 'offline', publicDir: false, logLevel: 'warn',
      define: { __OFFLINE_LOGOS__: JSON.stringify(logos) },
      build: {
        outDir, emptyOutDir: true, assetsInlineLimit: Number.MAX_SAFE_INTEGER,
        modulePreload: false, cssCodeSplit: false, chunkSizeWarningLimit: 50000,
        rolldownOptions: { output: { codeSplitting: false } },
      },
    })
    const html = await inlineAssets(outDir)
    if (!html.includes(`<html lang="${locale}">`)) throw Error(`Unexpected language in ${filename}`)
    outputs.push({ filename, html })
  }
  await mkdir(destination, { recursive: true })
  const staging = await mkdtemp(path.join(destination, '.preview-'))
  try {
    await Promise.all(outputs.map(({ filename, html }) => writeFile(path.join(staging, filename), html)))
    for (const { filename } of outputs) {
      const file = path.join(destination, filename)
      await rename(path.join(staging, filename), file)
      console.log(file)
    }
  } finally {
    await rm(staging, { recursive: true, force: true })
  }
} finally {
  await rm(scratch, { recursive: true, force: true })
}
