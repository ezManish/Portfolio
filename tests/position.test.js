import test from 'node:test'
import assert from 'node:assert/strict'
import { positionAt, resolvePosition } from '../src/navigation/position.js'

const desktop = { home: 0, about: 1000, finale: 6000, stageEnd: 6500, work: 7200, footer: 9000, contact: 9250 }
const mobile = { home: 0, about: 800, finale: 4000, stageEnd: 4400, work: 5200, footer: 9200, contact: 9400 }

test('a reload preserves exact positions within every section', () => {
  for (const y of [0, 25, 999.75, 1000, 4250, 6000, 6245, 6620, 7200, 8072, 9099, 9250]) {
    assert.ok(Math.abs(resolvePosition(positionAt(y, desktop), desktop) - y) < 1e-6)
  }
})

test('resize preserves landmarks and relative progress', () => {
  for (const name of Object.keys(desktop)) {
    assert.equal(resolvePosition(positionAt(desktop[name], desktop), mobile), mobile[name])
  }
  assert.equal(resolvePosition(positionAt(8100, desktop), mobile), 7200)
})

test('collapsed reduced-motion intervals resolve to the next visible section', () => {
  const reduced = { ...desktop, stageEnd: desktop.work, footer: desktop.contact }
  assert.equal(positionAt(reduced.work, reduced).anchor, 'work')
  assert.equal(positionAt(reduced.contact, reduced).anchor, 'contact')
  assert.equal(resolvePosition(positionAt(6800, desktop), reduced), reduced.work)
})

test('overscroll stays within the document', () => {
  assert.equal(resolvePosition(positionAt(-50, desktop), mobile), 0)
  assert.equal(resolvePosition(positionAt(10000, desktop), mobile), mobile.contact)
})
