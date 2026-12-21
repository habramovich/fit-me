// Lists exercises added in the app whose creator asked for a drawn figure (spec 008 US5, R14),
// so the developer can draw them as built-ins. Read-only.
//
//   npm run figure-requests               production, with the owner's gcloud credentials
//   npm run figure-requests -- --emulator  the local emulator (`npm run emulators` running)
//
// Writes figure-requests/<id>.json (all fields) and <id>.jpg (the photo, if any); the folder is
// git-ignored. Requests already named in a `replaces:` of src/exercises/data/*.ts are skipped.
import { execSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const emulator = process.argv.includes('--emulator')
const project = emulator ? 'demo-fitme' : 'fit-me-today'
const host = emulator
  ? `http://${process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080'}`
  : 'https://firestore.googleapis.com'
// "Bearer owner" is the emulator's admin token. In production the owner's own credentials (IAM)
// read the data; the security rules don't apply to them.
const token = emulator
  ? 'owner'
  : (process.env.FIRESTORE_TOKEN ??
    execSync('gcloud auth print-access-token', { encoding: 'utf8' }).trim())

const res = await fetch(`${host}/v1/projects/${project}/databases/(default)/documents:runQuery`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    structuredQuery: {
      from: [{ collectionId: 'customExercises' }],
      where: {
        fieldFilter: {
          field: { fieldPath: 'figureWanted' },
          op: 'EQUAL',
          value: { booleanValue: true },
        },
      },
    },
  }),
})
if (!res.ok) throw new Error(`Reading requests failed: ${res.status} ${await res.text()}`)
const rows = (await res.json()).filter((r) => r.document)

/** A Firestore REST value as plain JSON. */
function plain(v) {
  if ('stringValue' in v) return v.stringValue
  if ('booleanValue' in v) return v.booleanValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return v.doubleValue
  if ('timestampValue' in v) return v.timestampValue
  if ('nullValue' in v) return null
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(plain)
  if ('mapValue' in v) return fields(v.mapValue.fields ?? {})
  return undefined
}
const fields = (f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, plain(v)]))

const dataDir = join('src', 'exercises', 'data')
const replaced = new Set(
  readdirSync(dataDir)
    .filter((f) => f.endsWith('.ts'))
    .flatMap((f) =>
      [...readFileSync(join(dataDir, f), 'utf8').matchAll(/replaces:\s*\[([^\]]*)\]/g)].flatMap(
        (m) => m[1].match(/custom-[A-Za-z0-9]+/g) ?? [],
      ),
    ),
)

const out = 'figure-requests'
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
let count = 0
for (const { document } of rows) {
  const id = document.name.split('/').pop()
  if (replaced.has(id)) continue
  const data = fields(document.fields ?? {})
  const { image, ...rest } = data
  writeFileSync(join(out, `${id}.json`), JSON.stringify({ id, ...rest }, null, 2) + '\n')
  if (typeof image === 'string') {
    writeFileSync(join(out, `${id}.jpg`), Buffer.from(image.split(',')[1] ?? '', 'base64'))
  }
  console.log(`${id}: ${data.name} (added by ${data.createdByName})${image ? ', with photo' : ''}`)
  count++
}
console.log(count === 0 ? 'No figures waiting to be drawn.' : `${count} written to ${out}/`)
