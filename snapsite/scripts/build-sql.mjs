// Prints SQL that loads the files in src/ into the `app` table.
import { FILES, readSource } from './files.mjs'

const quote = (text) => {
  let tag = '$snapsite$'
  while (text.includes(tag)) tag = tag.slice(0, -1) + '_$'
  return `${tag}${text}${tag}`
}

const rows = Object.keys(FILES).map((name) => `('${name}', ${quote(readSource(name))})`)
console.log(
  `insert into app (name, body) values\n${rows.join(',\n')}\non conflict (name) do update set body = excluded.body;`,
)
