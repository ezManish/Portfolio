import test from 'node:test'
import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import { projects } from '../src/projects/projects.js'

test('gallery loads as a native module and all referenced assets exist', async () => {
  assert.ok(projects.length)
  for (const project of projects) {
    await access(new URL(project.src))
    for (const [, icon] of project.stack) await access(new URL('../assets/tech/' + icon, import.meta.url))
    for (const [, screen] of project.screens) {
      if (screen) await access(new URL('../assets/work/' + screen, import.meta.url))
    }
  }
})
