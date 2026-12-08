import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'

const dist = path.resolve('dist')
const assets = {
  '/': { body: readFileSync(path.join(dist, 'index.html'), 'utf8'), type: 'text/html; charset=utf-8' }
}
for (const file of readdirSync(path.join(dist, 'assets'))) {
  const type = file.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8'
  assets[`/assets/${file}`] = { body: readFileSync(path.join(dist, 'assets', file), 'utf8'), type }
}
const handler = readFileSync(path.resolve('worker/handler.js'), 'utf8')
mkdirSync(path.join(dist, 'server'), { recursive: true })
mkdirSync(path.join(dist, '.openai'), { recursive: true })
writeFileSync(path.join(dist, 'server/index.js'), `const assets = ${JSON.stringify(assets)};\n${handler}`)
writeFileSync(path.join(dist, '.openai/hosting.json'), readFileSync(path.resolve('.openai/hosting.json')))
