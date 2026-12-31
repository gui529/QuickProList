// Exercises the server against an in-memory stand-in for the database.
import assert from 'node:assert/strict'
import handler from '../src/server.mjs'
import { readSource } from './files.mjs'

const sites = new Map()
const q = async (sql, params = []) => {
  if (sql.startsWith('select body from app')) return [{ body: readSource(params[0]) }]
  if (sql.startsWith('select data from sites')) {
    return sites.has(params[0]) ? [{ data: sites.get(params[0]).data }] : []
  }
  if (sql.startsWith('select count(*)')) {
    const mine = [...sites.values()].filter((s) => s.ip === params[0]).length
    return [{ mine, total: sites.size }]
  }
  if (sql.startsWith('insert into sites')) {
    sites.set(params[0], { data: JSON.parse(params[1]), ip: params[2] })
    return []
  }
  throw new Error(`Unexpected query: ${sql}`)
}

const get = (path) => handler(new Request(`http://localhost${path}`), q)
const publish = (body) =>
  handler(new Request('http://localhost/api/publish', { method: 'POST', body: JSON.stringify(body) }), q)

const site = {
  name: 'Test <Bakery>',
  head: 'Fresh bread',
  phone: '555 0100',
  main: '#8a3b12',
  accent: '#f2a93b',
  logo: 'data:image/png;base64,AAAA',
}

assert.equal(await (await get('/')).text(), readSource('html'))
assert.equal(await (await get('/render.js')).text(), readSource('render'))
assert.equal((await get('/s/missing')).status, 404)
assert.equal((await publish({ ...site, name: '' })).status, 400)
assert.equal((await publish({ ...site, logo: 'https://example.com/a.png' })).status, 400)

const res = await publish(site)
assert.equal(res.status, 201)
const { slug } = await res.json()
const page = await (await get(`/s/${slug}`)).text()
assert.ok(page.includes('Test &lt;Bakery&gt;'))
assert.ok(page.includes('tel:5550100'))

for (let i = 1; i < 10; i++) assert.equal((await publish(site)).status, 201)
assert.equal((await publish(site)).status, 429)

console.log('SnapSite smoke test passed')
