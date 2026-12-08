import { copyFile, cp, mkdir } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { promisify } from 'node:util'
const run = promisify(spawn)

await mkdir('dist', { recursive: true })
await new Promise((resolve, reject) => {
  const bundler = spawn('esbuild', ['src/app.js', '--bundle', '--minify', '--format=iife', '--target=es2020', '--outfile=dist/tacango.js'], { stdio: 'inherit' })
  bundler.on('error', reject)
  bundler.on('exit', code => code === 0 ? resolve() : reject(new Error('esbuild exited with ' + code)))
})
await Promise.all([
  cp('assets', 'dist/assets', { recursive: true }),
  copyFile('index.html', 'dist/index.html'),
  copyFile('src/style.css', 'dist/style.css'),
  copyFile('src/scene.css', 'dist/scene.css')
])

for (const route of ['menu', 'build', 'checkout']) { await mkdir(`dist/${route}`, { recursive: true }); await copyFile('index.html', `dist/${route}/index.html`) }
