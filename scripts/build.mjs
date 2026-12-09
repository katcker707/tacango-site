// Build estático de Tacango.
// Usa la API JS de esbuild (no el binario por PATH) para que funcione igual
// en Windows, macOS y Linux sin depender de cómo npm resuelve `.bin/`.
import { copyFile, cp, mkdir, rm } from 'node:fs/promises'
import { build } from 'esbuild'

await rm('dist', { recursive: true, force: true })
await mkdir('dist', { recursive: true })

await build({
  entryPoints: ['src/app.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  outfile: 'dist/tacango.js',
  logLevel: 'info'
})

await Promise.all([
  cp('assets', 'dist/assets', { recursive: true }),
  copyFile('index.html', 'dist/index.html'),
  copyFile('src/style.css', 'dist/style.css'),
  copyFile('src/scene.css', 'dist/scene.css')
])

for (const route of ['menu', 'antojos', 'build', 'pago', 'checkout']) {
  await mkdir(`dist/${route}`, { recursive: true })
  await copyFile('index.html', `dist/${route}/index.html`)
}
