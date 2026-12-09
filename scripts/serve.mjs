// Servidor estático mínimo para dist/ (sin dependencias, multiplataforma).
// Rutas sin archivo (p. ej. /build?x=1) devuelven index.html para la SPA.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const root = join(process.cwd(), 'dist')
const port = Number(process.env.PORT) || 5173
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webm': 'video/webm', '.mp4': 'video/mp4',
  '.woff2': 'font/woff2', '.json': 'application/json'
}

async function resolveFile(urlPath) {
  const safe = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '')
  let file = join(root, safe)
  if (!file.startsWith(root)) return null
  try {
    const info = await stat(file)
    if (info.isDirectory()) file = join(file, 'index.html')
    await stat(file)
    return file
  } catch {
    return extname(safe) ? null : join(root, 'index.html')
  }
}

createServer(async (req, res) => {
  const file = await resolveFile(new URL(req.url, 'http://x').pathname)
  if (!file) { res.writeHead(404); res.end('No encontrado'); return }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' })
  res.end(await readFile(file))
}).listen(port, '127.0.0.1', () => console.log(`Tacango en http://127.0.0.1:${port}/`))
