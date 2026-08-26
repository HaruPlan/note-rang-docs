#!/usr/bin/env node
/**
 * 앱 저장소(note-rang)에서 생성물(generated artifacts)을 문서 저장소로 복사한다.
 *
 * 왜: API 타입 정의·매니페스트 스키마·플러그인 예제는 앱 쪽에서 생성/관리한다.
 *     손으로 옮기면 반드시 어긋나므로 스크립트로만 가져온다.
 *
 * 소스 루트: 환경변수 NOTE_RANG_SRC, 없으면 이 저장소의 형제 폴더 ../memo
 *
 *   NOTE_RANG_SRC=/path/to/note-rang npm run sync
 *
 * 마크다운(.md)은 일부러 복사하지 않는다. 문서 본문은 사람이 손봐서 옮긴다.
 */

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(scriptDir, '..')

const srcRoot = resolve(process.env.NOTE_RANG_SRC ?? join(repoRoot, '..', 'memo'))
const publicPluginDir = join(repoRoot, 'docs', 'public', 'plugin')

/** 개별 파일: [소스 상대경로, 대상 상대경로(docs/public 기준)] */
const FILES = [
  ['docs/plugin/api-reference.d.ts', 'plugin/api-reference.d.ts'],
  ['docs/plugin/api-reference.json', 'plugin/api-reference.json'],
  ['docs/plugin/manifest.schema.json', 'plugin/manifest.schema.json'],
]

/** 통째로 복사하는 폴더: [소스 상대경로, 대상 상대경로(docs/public 기준)] */
const DIRS = [['docs/plugin/examples', 'plugin/examples']]

function fail(message) {
  console.error(`\n[sync-upstream] ${message}\n`)
  process.exit(1)
}

if (!existsSync(srcRoot) || !statSync(srcRoot).isDirectory()) {
  fail(
    `소스 저장소를 찾지 못했다: ${srcRoot}\n` +
      `  - note-rang(memo) 저장소를 이 저장소의 형제 폴더로 두거나\n` +
      `  - NOTE_RANG_SRC=/path/to/note-rang npm run sync 로 경로를 지정한다.`,
  )
}

if (!existsSync(join(srcRoot, 'docs', 'plugin'))) {
  fail(`소스 저장소에 docs/plugin 폴더가 없다: ${srcRoot}\n  경로가 note-rang 저장소 루트인지 확인한다.`)
}

const publicRoot = join(repoRoot, 'docs', 'public')
mkdirSync(publicPluginDir, { recursive: true })

let copiedFiles = 0

for (const [from, to] of FILES) {
  const src = join(srcRoot, from)
  const dest = join(publicRoot, to)
  if (!existsSync(src)) {
    fail(`복사할 파일이 없다: ${src}`)
  }
  mkdirSync(dirname(dest), { recursive: true })
  cpSync(src, dest)
  copiedFiles += 1
  console.log(`  file  ${from}  ->  docs/public/${to}`)
}

function countFiles(dir) {
  let n = 0
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) n += countFiles(join(dir, entry.name))
    else n += 1
  }
  return n
}

for (const [from, to] of DIRS) {
  const src = join(srcRoot, from)
  const dest = join(publicRoot, to)
  if (!existsSync(src) || !statSync(src).isDirectory()) {
    fail(`복사할 폴더가 없다: ${src}`)
  }
  // 지워진 예제가 남지 않도록 대상 폴더를 비우고 다시 채운다.
  rmSync(dest, { recursive: true, force: true })
  mkdirSync(dirname(dest), { recursive: true })
  cpSync(src, dest, { recursive: true })
  const n = countFiles(dest)
  copiedFiles += n
  console.log(`  dir   ${from}/  ->  docs/public/${to}/  (${n} files)`)
}

console.log(
  `\n[sync-upstream] 소스: ${srcRoot}\n[sync-upstream] 파일 ${copiedFiles}개를 ${relative(repoRoot, publicRoot)} 아래로 복사했다.`,
)
