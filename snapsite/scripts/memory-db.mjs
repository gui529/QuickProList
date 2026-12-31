// In-memory stand-in for the database. It understands only the queries in
// src/server.mjs, so update it whenever those queries change.
import { readSource } from './files.mjs'

export function createMemoryDb() {
  const sites = new Map()
  return async (sql, params = []) => {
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
}
