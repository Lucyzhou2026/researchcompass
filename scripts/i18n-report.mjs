import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const localesDir = path.join(root, 'src', 'locales')

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function flatten(obj, prefix = '', out = {}) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    out[prefix] = obj
    return out
  }
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      flatten(v, next, out)
    } else {
      out[next] = v
    }
  }
  return out
}

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true })
}

function toCsv(rows) {
  const header = ['key', 'missing_in'].join(',')
  const lines = rows.map(r => [r.key, r.missingIn].map(v => `"${String(v).replaceAll('"', '""')}"`).join(','))
  return [header, ...lines].join('\n') + '\n'
}

const zhPath = path.join(localesDir, 'zh-CN.json')
const enPath = path.join(localesDir, 'en-US.json')

const zh = readJson(zhPath)
const en = readJson(enPath)

const zhFlat = flatten(zh)
const enFlat = flatten(en)

const zhKeys = new Set(Object.keys(zhFlat))
const enKeys = new Set(Object.keys(enFlat))

const missing = []
for (const k of zhKeys) {
  if (!enKeys.has(k)) missing.push({ key: k, missingIn: 'en-US' })
}
for (const k of enKeys) {
  if (!zhKeys.has(k)) missing.push({ key: k, missingIn: 'zh-CN' })
}

missing.sort((a, b) => a.key.localeCompare(b.key))

const outDir = path.join(root, 'docs', 'i18n')
ensureDir(outDir)

const mdPath = path.join(outDir, 'missing-keys.md')
const csvPath = path.join(outDir, 'missing-keys.csv')

const mdLines = [
  '# i18n 缺失键报表',
  '',
  `- zh-CN：${path.relative(root, zhPath)}`,
  `- en-US：${path.relative(root, enPath)}`,
  '',
  `- 总缺失数：${missing.length}`,
  '',
  '| key | missing_in |',
  '| --- | --- |',
  ...missing.map(r => `| ${r.key} | ${r.missingIn} |`),
  '',
]

fs.writeFileSync(mdPath, mdLines.join('\n'), 'utf8')
fs.writeFileSync(csvPath, toCsv(missing), 'utf8')

if (missing.length > 0) {
  console.error(`i18n missing keys: ${missing.length}`)
  process.exit(1)
}

console.log('i18n check passed')
