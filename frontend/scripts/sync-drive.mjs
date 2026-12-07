// Refreshes src/data/drive-manifest.json from the public Google Drive folder.
// Photos are never downloaded: the site only stores each file's Drive ID and
// loads the image straight from Drive. Run `npm run sync:drive` after adding
// or removing photos in Drive, then rebuild.
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const ROOT_FOLDER = '1ejHGDpqwZicvBjbzjkl67xsXfgdqUDfd' // "kala paraba=2027"
const IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i
const FOLDER_MIME_HINT = /drive\.google\.com\/drive\/folders\//

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')

async function listFolder(id) {
  const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${id}#grid`)
  if (!res.ok) throw new Error(`Drive returned ${res.status} for folder ${id}`)
  const html = await res.text()
  const entries = []
  const re = /id="entry-([^"]+)"([\s\S]*?)(?=id="entry-|$)/g
  let m
  while ((m = re.exec(html))) {
    const title = /flip-entry-title">([^<]*)</.exec(m[2])
    entries.push({
      id: m[1],
      name: title ? decode(title[1]) : '',
      isFolder: FOLDER_MIME_HINT.test(m[2]),
    })
  }
  return entries
}

const images = (entries) =>
  entries.filter((e) => !e.isFolder && IMAGE_EXT.test(e.name)).map(({ id, name }) => ({ id, name }))

const root = await listFolder(ROOT_FOLDER)
const manifest = { syncedAt: new Date().toISOString(), rootFolder: ROOT_FOLDER, folders: {} }
for (const folder of root.filter((e) => e.isFolder)) {
  const entries = await listFolder(folder.id)
  manifest.folders[folder.name] = { id: folder.id, files: images(entries) }
  console.log(`${folder.name}: ${manifest.folders[folder.name].files.length} images`)
}

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/data/drive-manifest.json')
await writeFile(out, JSON.stringify(manifest, null, 1) + '\n')
console.log(`Wrote ${out}`)
