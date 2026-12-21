import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

// Guards the theme rebuild: the shell and UI primitives must use tokens, not literals,
// and the deleted Materialize layout code must not creep back.
const ROOT = path.resolve(__dirname, '..')
const GUARDED = ['app-shell', 'components/ui', 'design-system', 'features', 'components/admin', 'utils']
const SKIP = new Set(['muiBridge.jsx'])
// Literals that are deliberate, not drift:
//  - content/*Preview*: mock-ups of the customer app, they must not follow the admin theme
//  - LogDetailDrawer: a terminal-style panel that is dark in both modes (uses the always-dark `night` tokens)
//  - AdminGoogleSignIn: Google's brand button
//  - scrims/letterboxes over images and video, which must stay dark whatever the theme
const ALLOW = [
  /components\/admin\/content\//,
  /LogDetailDrawer\.jsx$/,
  /AdminGoogleSignIn\.jsx$/,
  /AdminErrorAlert\.jsx$/,
  /PublishedClipsPage\.jsx$/,
  /LibraryReviewPanel\.jsx$/,
  /user360Parts\.jsx$/,
  /AddEditCommision\.jsx$/,
  /User360Page\.jsx$/,
  /BannerEditor\.jsx$/
]
const RAW = /#[0-9a-fA-F]{3,8}\b|rgba?\(|bg-white\/|text-white\/|border-white\/|bg-\[#/

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) return walk(p)
    return /\.(jsx?|css)$/.test(e.name) && !/\.test\./.test(e.name) && !SKIP.has(e.name) ? [p] : []
  })
}

describe('theme hygiene', () => {
  it('guarded folders contain no raw colour literals', () => {
    const bad = []
    for (const d of GUARDED) {
      const abs = path.join(ROOT, d)
      if (!fs.existsSync(abs)) continue
      for (const f of walk(abs)) {
        if (ALLOW.some(a => a.test(f))) continue
        fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
          if (RAW.test(l)) bad.push(`${path.relative(ROOT, f)}:${i + 1}: ${l.trim().slice(0, 80)}`)
        })
      }
    }
    expect(bad).toEqual([])
  })

  it('nothing imports the removed @core layouts', () => {
    const bad = []
    for (const f of walk(ROOT)) {
      if (/@core\/layouts\/(Vertical|Horizontal|Layout)Layout|navigation\/(vertical|horizontal)|UserThemeOptions/.test(fs.readFileSync(f, 'utf8')))
        bad.push(path.relative(ROOT, f))
    }
    expect(bad).toEqual([])
  })
})
