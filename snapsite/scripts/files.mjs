import { readFileSync } from 'node:fs'

// Maps each row name in the `app` table to its file in src/.
export const FILES = { server: 'server.mjs', render: 'render.js', html: 'index.html' }

export const readSource = (name) =>
  readFileSync(new URL(`../src/${FILES[name]}`, import.meta.url), 'utf8')
