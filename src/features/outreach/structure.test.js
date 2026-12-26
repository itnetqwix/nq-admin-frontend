import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'

const ROOT = __dirname
const MODULES = path.join(ROOT, 'modules')
const IMPORT_RE = /(?:from\s+|import\s*\(\s*|require\s*\(\s*)['"]([^'"]+)['"]/g

const walk = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name)
    return e.isDirectory() ? walk(p) : [p]
  })

/** Which module folder (if any) an import in `file` lands in. */
const targetModule = (file, spec) => {
  let abs
  if (spec.startsWith('.')) abs = path.resolve(path.dirname(file), spec)
  else if (spec.startsWith('src/features/outreach/')) abs = path.resolve(ROOT, '..', '..', '..', spec)
  else return null
  const rel = path.relative(MODULES, abs)
  return rel.startsWith('..') ? null : rel.split(path.sep)[0]
}

describe('outreach module boundaries', () => {
  const mods = fs.readdirSync(MODULES, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name)

  it('has the expected modules', () => {
    expect(mods.sort()).toEqual(['agents', 'campaigns', 'drafts', 'inbox', 'paid', 'playbook', 'prospects', 'queue', 'results', 'rules', 'settings', 'social', 'team', 'today'])
  })

  it('no module imports from another module', () => {
    const offences = []
    for (const mod of mods) {
      for (const file of walk(path.join(MODULES, mod)).filter(f => /\.(jsx?|mjs)$/.test(f) && !/\.test\./.test(f))) {
        const src = fs.readFileSync(file, 'utf8')
        for (const m of src.matchAll(IMPORT_RE)) {
          const target = targetModule(file, m[1])
          if (target && target !== mod) offences.push(`${path.relative(ROOT, file)} imports ${m[1]}`)
        }
      }
    }
    expect(offences).toEqual([])
  })

  it('never uses dangerouslySetInnerHTML or innerHTML', () => {
    const hits = walk(ROOT)
      .filter(f => /\.(jsx?)$/.test(f) && !/\.test\./.test(f))
      .filter(f => /dangerouslySetInnerHTML|innerHTML/.test(fs.readFileSync(f, 'utf8')))
      .map(f => path.relative(ROOT, f))
    expect(hits).toEqual([])
  })

  it('takes warning and status colours from the theme, so they can be read in light and dark', () => {
    const fixed = /\b(?:text|bg|border)-(?:amber|yellow|red|rose|green|emerald|blue|sky)-\d{2,3}/
    const hits = walk(ROOT)
      .filter(f => /\.(jsx?)$/.test(f) && !/\.test\./.test(f))
      .filter(f => fixed.test(fs.readFileSync(f, 'utf8')))
      .map(f => path.relative(ROOT, f))
    expect(hits).toEqual([])
  })
})
