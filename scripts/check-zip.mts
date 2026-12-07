#!/usr/bin/env node
// Self-check for src/core/zip.ts: node scripts/check-zip.mts — reads two UTF-8 files back from the headers and, when the
// system has `unzip`, lets it test the archive too. Exits 1 on any mismatch.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { crc32 } from 'node:zlib'
import { zip } from '../src/core/zip.ts'

const files = [
  { path: 'thu-thap-video-koc/SKILL.md', body: '---\nname: thu-thap-video-koc\n---\n# Gom video KOC ✓' },
  { path: 'thu-thap-video-koc/scripts/a.py', body: String.raw`re.compile(r'\d+')` },
]
const z = Buffer.from(zip(files, new Date(2026, 11, 7, 9, 30)))
let at = 0
for (const f of files) {
  const data = Buffer.from(f.body)
  assert.equal(z.readUInt32LE(at), 0x04034b50, 'local header')
  assert.equal(z.readUInt16LE(at + 6) & 0x0800, 0x0800, 'UTF-8 flag')
  assert.equal(z.readUInt32LE(at + 14), crc32(data), 'crc')
  const n = z.readUInt16LE(at + 26)
  assert.equal(z.toString('utf8', at + 30, at + 30 + n), f.path)
  assert.ok(z.subarray(at + 30 + n, at + 30 + n + data.length).equals(data), 'body')
  at += 30 + n + data.length
}
const end = z.length - 22
assert.equal(z.readUInt32LE(end), 0x06054b50, 'end record')
assert.equal(z.readUInt16LE(end + 10), files.length)
assert.equal(z.readUInt32LE(end + 16), at, 'central directory offset')

const tmp = path.join(os.tmpdir(), `aizen-zip-${process.pid}.zip`)
fs.writeFileSync(tmp, z)
try {
  execFileSync('unzip', ['-tq', tmp], { stdio: 'pipe' })
  console.log('✓ zip ok (headers + unzip -t)')
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e
  console.log('✓ zip ok (headers; unzip not installed)')
} finally {
  fs.rmSync(tmp, { force: true })
}
