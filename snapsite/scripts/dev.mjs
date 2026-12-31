// Serves SnapSite locally. Published sites live in memory and vanish on restart.
import http from 'node:http'
import { createMemoryDb } from './memory-db.mjs'
import { readSource } from './files.mjs'

const port = Number(process.env.SNAPSITE_PORT || 4100)
const q = createMemoryDb()

http
  .createServer(async (req, res) => {
    try {
      // Reload on every request so edits to src/ show up without a restart.
      const source = encodeURIComponent(readSource('server'))
      const { default: handler } = await import(`data:text/javascript,${source}`)
      const chunks = []
      for await (const chunk of req) chunks.push(chunk)
      const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
      const request = new Request(`http://localhost:${port}${req.url}`, {
        method: req.method,
        headers: req.headers,
        body: hasBody ? Buffer.concat(chunks) : undefined,
      })
      const response = await handler(request, q)
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch (err) {
      console.error(err)
      res.writeHead(500, { 'content-type': 'text/plain' })
      res.end(String(err))
    }
  })
  .listen(port, '127.0.0.1', () => console.log(`SnapSite running at http://localhost:${port}`))
