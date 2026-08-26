#!/usr/bin/env node
/**
 * 플러그인 레퍼런스 페이지 생성기 — 생성물(JSON) → 마크다운.
 *
 * 왜: 매니페스트 필드와 `memo.*` 호출은 앱 쪽에서 코드로부터 생성된다
 *     (`manifest.schema.json`·`api-reference.json`). 그 표를 사람이 손으로 옮기면
 *     반드시 어긋나므로, 문서 페이지도 같은 파일에서 기계로 만든다.
 *
 * 입력(모두 `npm run sync`가 앱 저장소에서 가져온 그대로):
 *   docs/public/plugin/manifest.schema.json
 *   docs/public/plugin/api-reference.json
 *
 * 출력(덮어쓴다 — 손으로 고치지 마라):
 *   docs/plugin/manifest.md        (한국어)
 *   docs/plugin/api-reference.md   (한국어)
 *   docs/en/plugin/manifest.md      (영어 미러)
 *   docs/en/plugin/api-reference.md (영어 미러)
 *
 * 영어 미러 페이지: 제목·안내문·섹션 헤딩·표 헤더·라벨 같은 "틀" 텍스트만 영어로
 * 옮긴다. 입력 JSON에서 온 설명 문자열(필드 description, 호출 summary/doc,
 * 오류 코드 설명 등)은 원문(한국어) 그대로 싣는다 — 그 문장은 앱 쪽 생성물이
 * 한국어로만 나오기 때문이다. 영어 페이지 위쪽에 이를 밝히는 안내 박스를 넣는다.
 * 이 구분은 아래 STRINGS(로케일별 라벨 테이블)로 처리한다 — 스크립트를 통째로
 * 복제하지 않는다.
 *
 * 실행: npm run gen   (npm run sync 가 동기화 직후 자동으로 부른다)
 *
 * 마크다운 안전장치(이 파일의 핵심 복잡도):
 *   - 표 셀의 `|`는 `\|`로 이스케이프한다(markdown-it이 인라인 파싱 전에 백슬래시를
 *     떼므로 코드 스팬 안에서도 안전하다).
 *   - 코드 스팬 밖의 `<`는 `&lt;`로 바꾼다(`<도메인>` 같은 문자열이 HTML 태그로
 *     파싱돼 Vue 컴파일이 깨지는 것을 막는다).
 *   - 코드 스팬 밖의 `{{`는 문자 참조로 바꾸고, `{{`를 담은 코드 스팬은
 *     `<span v-pre>`로 감싼다(VitePress가 마크다운을 Vue 템플릿으로 컴파일하므로
 *     `{{ }}`는 그대로 두면 보간식이 되어 빌드가 실패한다).
 *   - 코드 스팬/코드 펜스의 백틱 개수는 내용에 맞춰 늘린다.
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(scriptDir, '..')
const inputDir = join(repoRoot, 'docs', 'public', 'plugin')

/** 로케일별 출력 폴더. 입력은 공용(docs/public/plugin) — 로케일이 없다. */
const OUT_DIRS = {
  ko: join(repoRoot, 'docs', 'plugin'),
  en: join(repoRoot, 'docs', 'en', 'plugin'),
}

const GENERATOR = 'scripts/gen-plugin-reference.mjs'
const LOCALES = ['ko', 'en']

// ---------------------------------------------------------------------------
// 마크다운 안전 헬퍼
// ---------------------------------------------------------------------------

/** 문자열 안의 가장 긴 백틱 연속 길이. */
function longestTickRun(text) {
  let max = 0
  let run = 0
  for (const ch of text) {
    if (ch === '`') {
      run += 1
      if (run > max) max = run
    } else {
      run = 0
    }
  }
  return max
}

/**
 * CommonMark 백틱 런 규칙으로 인라인 텍스트를 코드/일반 조각으로 쪼갠다.
 * 여는 런과 **같은 길이**의 런만 닫는다 — 짝이 없으면 그 백틱들은 그냥 글자다.
 */
function splitInline(text) {
  const segments = []
  let buffer = ''
  let i = 0
  while (i < text.length) {
    if (text[i] !== '`') {
      buffer += text[i]
      i += 1
      continue
    }
    let open = 0
    while (text[i + open] === '`') open += 1
    let j = i + open
    let close = -1
    while (j < text.length) {
      if (text[j] === '`') {
        let run = 0
        while (text[j + run] === '`') run += 1
        if (run === open) {
          close = j
          break
        }
        j += run
      } else {
        j += 1
      }
    }
    if (close === -1) {
      buffer += text.slice(i, i + open)
      i += open
      continue
    }
    if (buffer) {
      segments.push({ code: false, text: buffer })
      buffer = ''
    }
    segments.push({ code: true, text: text.slice(i + open, close), ticks: open })
    i = close + open
  }
  if (buffer) segments.push({ code: false, text: buffer })
  return segments
}

/** 코드 스팬 밖의 글자: HTML 태그로 오해될 `<`와 Vue 보간식 `{{`를 무해화한다. */
function escapePlain(text) {
  return text.replace(/</g, '&lt;').replace(/\{\{/g, '&#123;&#123;')
}

/** 코드 스팬 재조립. `{{`를 담고 있으면 Vue가 건드리지 못하게 v-pre로 감싼다. */
function rebuildCode(text, ticks) {
  const fence = '`'.repeat(ticks)
  const pad = text.startsWith('`') || text.endsWith('`') ? ' ' : ''
  const span = `${fence}${pad}${text}${pad}${fence}`
  return text.includes('{{') ? `<span v-pre>${span}</span>` : span
}

/** 원본 문서 문장을 본문(블록)에 그대로 실을 수 있는 형태로 바꾼다. */
function prose(text) {
  return splitInline(String(text ?? ''))
    .map((seg) => (seg.code ? rebuildCode(seg.text, seg.ticks) : escapePlain(seg.text)))
    .join('')
}

/** 표 셀용: prose + 줄바꿈 제거 + 파이프 이스케이프. */
function cell(text) {
  return prose(text).replace(/\s*\r?\n\s*/g, ' ').replace(/\|/g, '\\|')
}

/** 임의 문자열을 코드 스팬으로. 내용에 백틱이 있어도 안전하다. */
function code(value) {
  const text = String(value)
  const fence = '`'.repeat(longestTickRun(text) + 1)
  const pad = text.startsWith('`') || text.endsWith('`') ? ' ' : ''
  const span = `${fence}${pad}${text}${pad}${fence}`
  return text.includes('{{') ? `<span v-pre>${span}</span>` : span
}

/** 코드 펜스. 내용에 백틱 3연속이 있어도 안전하게 울타리를 늘린다. */
function fenced(lang, body) {
  const fence = '`'.repeat(Math.max(3, longestTickRun(body) + 1))
  return `${fence}${lang}\n${body}\n${fence}`
}

/** 문서 doc 배열(줄 단위) → 문단. 빈 줄은 문단 구분으로 살린다. */
function docBlock(lines) {
  if (!lines || lines.length === 0) return ''
  return prose(lines.join('\n'))
}

/** 표 셀에 넣을 한 줄 요약(첫 문장). 너무 길면 자른다. */
function firstSentence(text, limit = 150) {
  const source = String(text ?? '').replace(/\s*\r?\n\s*/g, ' ')
  if (!source) return ''
  const matched = source.match(/^[\s\S]*?[.!?](?=\s|$)/)
  let out = matched ? matched[0] : source
  if (out.length > limit) out = `${out.slice(0, limit - 1).trimEnd()}…`
  if ((out.match(/`/g) || []).length % 2 === 1) out += '`'
  return out
}

/** 앵커 id — 헤딩에 `{#id}`로 직접 박아 링크가 흔들리지 않게 한다. */
function slug(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** 표 한 덩어리. rows는 이미 이스케이프된 셀 문자열 배열. */
function table(headers, rows) {
  const head = `| ${headers.join(' | ')} |`
  const sep = `| ${headers.map(() => '---').join(' | ')} |`
  const body = rows.map((row) => `| ${row.join(' | ')} |`)
  return [head, sep, ...body].join('\n')
}

function jsonInline(value) {
  return JSON.stringify(value)
}

/**
 * 페이지 내부 링크(다른 문서 페이지)에 로케일 접두사를 붙인다.
 * 정적 산출물(스키마 JSON, .d.ts, 생성물 JSON)은 로케일이 없으므로 이 함수를
 * 거치지 않고 `/plugin/...`을 그대로 쓴다.
 */
function pageLink(path, locale) {
  return locale === 'en' ? `/en${path}` : path
}

// ---------------------------------------------------------------------------
// 로케일 문자열 테이블 — 여기 아래만 고치면 두 언어 페이지가 함께 바뀐다.
// (입력 JSON에서 온 description/summary/doc류는 여기 없다 — 원문 그대로 싣는다.)
// ---------------------------------------------------------------------------

const STRINGS = {
  ko: {
    generatedWarningTitle: '생성된 페이지',
    generatedNotice: (file) =>
      `이 페이지는 ${code(GENERATOR)} 가 ${code(file)} 에서 생성한다. 손으로 고치지 마라.`,
    koreanInfoBox: null,
    manifest: {
      title: '매니페스트 레퍼런스',
      description:
        '플러그인 manifest.json의 모든 필드를 앱이 검증에 쓰는 정본 JSON 스키마에서 그대로 생성한 레퍼런스입니다.',
      intro:
        `${code('manifest.json')}은 플러그인의 신원(id·이름·버전)과 진입 파일, 요구 권한, 선언형 설정과 기여를 담는 유일한 필수 파일입니다. ` +
        '이 페이지는 앱이 실제 검증에 쓰는 JSON 스키마에서 생성하므로 앱 동작과 어긋나지 않습니다. ' +
        '각 필드의 설명은 스키마 원문을 그대로 싣습니다.',
      schemaOverviewHeading: '스키마 한눈에',
      overviewHeaders: ['항목', '값'],
      overviewRequiredFields: '필수 필드',
      overviewUnknownFields: '모르는 필드',
      overviewUnknownFieldsValue: (additionalPropsBadge) => `무시한다(거부 아님) — ${additionalPropsBadge}`,
      overviewSourceSchema: '원본 스키마',
      fieldSummaryHeading: '필드 요약',
      summaryHeaders: ['필드', '타입', '필수', '기본값', '설명'],
      required: '**필수**',
      optional: '선택',
      fieldDetailHeading: '필드 상세',
      settingsPointer: (link) => `각 항목의 필드는 [설정 필드(${code('settings[]')})](${link})에 있습니다.`,
      settingFieldHeading: (link) => `설정 필드(${code('settings[]')}) {#${link}}`,
      settingFieldIntro: (requiredList) =>
        `${code('settings')} 배열의 항목 하나가 설정 폼의 입력 하나입니다. 필수 필드는 ${requiredList} 입니다.`,
      conditionalHeading: '조건부 규칙',
      conditionalIntro: '아래 조건을 어기면 매니페스트가 통째로 거부되어 설치 자체가 되지 않습니다.',
      conditionalRule: (whenBadge, needs, extras) =>
        `${whenBadge} 이면 ${needs} 가 필수입니다.${extras ? ` (${extras})` : ''}`,
      itemShapesHeading: '항목 모양:',
      itemShorthand: `- ${code('string')} — 축약형.`,
      itemObject: (fields) => `- ${code('object')} — ${fields}`,
      exampleHeading: '전체 예시',
      exampleIntro: '모든 필드를 한 번씩 쓴 예시입니다. 실제 플러그인은 필요한 것만 적습니다.',
      sourceSchemaHeading: '원본 스키마',
      sourceSchemaText: (schemaLink) =>
        `정본은 [${code('manifest.schema.json')}](${schemaLink})입니다. ` +
        `편집기에서 자동완성과 검증을 받으려면 이 파일을 내려받아 두고 ${code('manifest.json')} 맨 위에서 ` +
        `${code('$schema')}로 그 경로를 가리킵니다.`,
      sourceSchemaFollowup: (apiLink, cliLink) =>
        `호출 계약은 [API 레퍼런스](${apiLink})에 있고, 매니페스트가 실제로 통과하는지는 ` +
        `[memo-plugin CLI](${cliLink})의 ${code('validate')} 명령으로 확인합니다.`,
      constraints: {
        values: (list) => `값 ${list}`,
        default: (v) => `기본값 ${v}`,
        pattern: (v) => `패턴 ${v}`,
        minLength: (n) => `최소 길이 ${n}`,
        maxLength: (n) => `최대 길이 ${n}`,
        minItems: (n) => `최소 ${n}개`,
        itemMinLength: (n) => `각 항목 최소 길이 ${n}`,
        forbiddenPattern: (v) => `금지 패턴 ${v}`,
        forbiddenValues: (list) => `금지 값 ${list}`,
        nestedRequired: (list) => `하위 필수 ${list}`,
      },
    },
    api: {
      title: 'API 레퍼런스',
      description:
        '플러그인이 쓸 수 있는 memo.* 호출과 인자·반환·권한·오류 코드를 앱 생성물에서 그대로 옮긴 레퍼런스입니다.',
      intro: (callCount, typeCount, errorCount) =>
        `플러그인은 샌드박스 안에서 ${code('memo.<네임스페이스>.<메서드>()')} 호출로만 앱에 요청합니다. ` +
        `이 페이지는 그 호출 ${callCount}개와 타입 ${typeCount}종, 오류 코드 ${errorCount}개를 담습니다. ` +
        '각 호출의 설명은 생성물 원문을 그대로 싣습니다.',
      conventionsHeading: '호출 규약',
      howToReadHeading: '이 페이지 읽는 법',
      howToReadHeaders: ['표기', '뜻'],
      permissionLabel: '**권한**',
      permissionMeaning: '이 호출을 통과시키는 권한. 민감 권한은 사용자가 이 기기에서 승인해야 합니다.',
      siteLabel: '**처리 자리**',
      windowScopeLabel: '**창 스코프**',
      windowScopeMeaning: '창이 필요한 호출. 창 컨텍스트가 없으면 오류가 아니라 `null`이 옵니다.',
      kindLabel: '**kind**',
      kindMeaning: (capBadge, kindBadge) => `${capBadge} 를 요구하는 호출은 매니페스트에 ${kindBadge} 가 있어야 합니다.`,
      mergeLabel: '**병합**',
      reservedLabel: '**예약**',
      reservedMeaning: '이름과 권한만 있고 실행 경로가 없습니다. 승인해도 거부됩니다.',
      experimentalLabel: '**실험적**',
      experimentalMeaning: '지금 동작하지만 계약이 굳지 않았습니다. 다음 버전에서 바뀔 수 있습니다.',
      permissionsHeading: '권한',
      permissionsHeaders: ['권한', '등급', '승인 화면 라벨', '설명', '게이트하는 호출'],
      reservedSuffix: ' · 예약',
      domainScopedNames: { embed: 'embed:<도메인>', network: 'network:<도메인>', invoke: 'invoke:<대상 플러그인 id>' },
      domainScopedText: (embedBadge, networkBadge, invokeBadge, permsBadge) =>
        `이름이 고정된 위 권한 외에, 대상마다 이름이 달라지는 권한이 있습니다: ` +
        `${embedBadge} · ${networkBadge} · ${invokeBadge}. ` +
        `${permsBadge} 배열에 도메인·대상까지 적어 하나씩 선언합니다.`,
      callsHeading: '호출',
      callPermission: (link, grade) => `**권한** ${link}(${grade})`,
      callNoPermission: '**권한** 필요 없음',
      callSite: (siteBadge) => `**처리 자리** ${siteBadge}`,
      callWindowScoped: (yn) => `**창 스코프** ${yn}`,
      yes: '예',
      no: '아니오',
      callKindRequired: (kindBadge) => `**kind** ${kindBadge} 필요`,
      callMerge: (mergeBadge, label) => `**병합** ${mergeBadge}(${label})`,
      reservedWarningTitle: '예약 — 아직 동작하지 않습니다',
      reservedWarningBody: (errBadge) =>
        `이름과 권한만 있고 실행 경로가 없습니다. 권한을 선언하고 승인까지 받아도 ${errBadge}로 거부됩니다.`,
      experimentalWarningTitle: '실험적 — 계약이 바뀔 수 있습니다',
      experimentalWarningBody:
        '지금 동작하지만 인자·반환·의미가 다음 버전에서 바뀔 수 있습니다. 실행하면 「설정 › 플러그인 › 최근 오류」에 경고가 남습니다.',
      requiredArg: '필수',
      optionalArg: '선택',
      argsHeaders: ['인자', '타입', '필수', '설명'],
      returnsLabel: (link) => `**반환** ${link}`,
      errorsLabel: (links) => `**오류** ${links}`,
      typesHeading: '타입',
      typesIntro:
        `인자·반환이 참조하는 ${code('Memo*')} 타입입니다. 유니온 값은 여기 적힌 것이 전부입니다 — ` +
        '목록 밖 값은 오류가 아니라 조용히 버려지거나 기본값으로 대체됩니다.',
      valuesLabel: (list, negatable) =>
        `**값** ${list}` + (negatable ? ` · 앞에 ${code('!')}를 붙여 부정할 수 있습니다.` : ''),
      aliasLabel: (badge) => `**별칭** ${badge}`,
      typeFieldsHeaders: ['필드', '타입', '필수', '설명'],
      sourceLabel: (badge) => `출처: ${badge}`,
      errorCodesHeading: '오류 코드',
      errorCodesIntro:
        `실패는 reject입니다. reject된 ${code('Error')}에는 안정 코드가 ${code('err.code')}로, ` +
        `호출명이 ${code('err.call')}로 실려 옵니다 — 한국어 문구(${code('err.message')})를 매칭하지 마세요.`,
      errorCodesHeaders: ['코드', '언제 나는가'],
      editorTypesHeading: '편집기 타입 정의',
      editorTypesText: (dtsLink, jsonLink, cliLink) =>
        `자동완성을 받으려면 플러그인 폴더에 타입 선언을 두고 씁니다. 정본 파일은 ` +
        `[api-reference.d.ts](${dtsLink})이고, 이 페이지의 원본 데이터는 ` +
        `[api-reference.json](${jsonLink})입니다. ` +
        `[memo-plugin CLI](${cliLink})의 ${code('types')} 명령이 같은 파일을 플러그인 폴더에 동봉해 줍니다.`,
      manifestPointer: (link) => `매니페스트 계약은 [매니페스트 레퍼런스](${link})에 있습니다.`,
      generationInfoHeading: '생성 정보',
      generationInfoText: (genBadge) => `생성기: ${genBadge} · 근거 소스:`,
      siteLabels: {
        sandbox: '샌드박스(브리지 왕복 없이 그 자리에서 처리)',
        host: '중앙 호스트가 직접 처리',
        registrar: '등록 수집기 — 부팅 시점의 등록',
        window: '그 호출을 낳은 클릭의 노트 창으로 위임',
        none: '실행 경로 없음(예약)',
      },
      mergeLabels: {
        LastWins: '마지막 등록이 이김',
        FirstWins: '먼저 등록한 쪽이 이김',
        Union: '합집합',
      },
      gradeLabels: { low: '저위험', sensitive: '민감', none: '권한 없음' },
    },
  },
  en: {
    generatedWarningTitle: 'Generated page',
    generatedNotice: (file) =>
      `This page is generated by ${code(GENERATOR)} from ${code(file)}. Do not edit by hand.`,
    koreanInfoBox:
      '::: info Korean descriptions\n' +
      "The field and call descriptions below come from the app's generated contract (api-reference.json / manifest.schema.json), which is currently Korean-only. " +
      'The typed declarations in [api-reference.d.ts](/plugin/api-reference.d.ts) are language-neutral.\n' +
      ':::',
    manifest: {
      title: 'Manifest Reference',
      description:
        "Reference for every field of a plugin manifest.json, generated directly from the canonical JSON schema the app uses for validation.",
      intro:
        `${code('manifest.json')} is a plugin's only required file — it holds identity (id, name, version), the entry file, required permissions, declarative settings, and contributions. ` +
        "This page is generated from the same JSON schema the app uses for validation, so it can't drift from actual app behavior. " +
        "Each field's description is carried over verbatim from the schema.",
      schemaOverviewHeading: 'Schema at a Glance',
      overviewHeaders: ['Item', 'Value'],
      overviewRequiredFields: 'Required fields',
      overviewUnknownFields: 'Unknown fields',
      overviewUnknownFieldsValue: (additionalPropsBadge) => `Ignored, not rejected — ${additionalPropsBadge}`,
      overviewSourceSchema: 'Source schema',
      fieldSummaryHeading: 'Field Summary',
      summaryHeaders: ['Field', 'Type', 'Required', 'Default', 'Description'],
      required: '**Required**',
      optional: 'Optional',
      fieldDetailHeading: 'Field Details',
      settingsPointer: (link) => `Each item's fields are listed under [Setting Field (${code('settings[]')})](${link}).`,
      settingFieldHeading: (link) => `Setting Field (${code('settings[]')}) {#${link}}`,
      settingFieldIntro: (requiredList) =>
        `Each item in the ${code('settings')} array is one input on the settings form. The required fields are ${requiredList}.`,
      conditionalHeading: 'Conditional Rules',
      conditionalIntro:
        "Violating any of the conditions below gets the whole manifest rejected — the plugin can't even be installed.",
      conditionalRule: (whenBadge, needs, extras) =>
        `When ${whenBadge}, ${needs} is required.${extras ? ` (${extras})` : ''}`,
      itemShapesHeading: 'Item shapes:',
      itemShorthand: `- ${code('string')} — shorthand.`,
      itemObject: (fields) => `- ${code('object')} — ${fields}`,
      exampleHeading: 'Full Example',
      exampleIntro: 'An example that uses every field once. A real plugin only writes what it needs.',
      sourceSchemaHeading: 'Source Schema',
      sourceSchemaText: (schemaLink) =>
        `The canonical source is [${code('manifest.schema.json')}](${schemaLink}). ` +
        `To get autocomplete and validation in your editor, download this file and point ` +
        `${code('$schema')} at its path from the top of ${code('manifest.json')}.`,
      sourceSchemaFollowup: (apiLink, cliLink) =>
        `The call contract is in the [API Reference](${apiLink}), and you can check whether a manifest actually ` +
        `passes with the ${code('validate')} command of the [memo-plugin CLI](${cliLink}).`,
      constraints: {
        values: (list) => `values ${list}`,
        default: (v) => `default ${v}`,
        pattern: (v) => `pattern ${v}`,
        minLength: (n) => `min length ${n}`,
        maxLength: (n) => `max length ${n}`,
        minItems: (n) => `min ${n} items`,
        itemMinLength: (n) => `each item min length ${n}`,
        forbiddenPattern: (v) => `forbidden pattern ${v}`,
        forbiddenValues: (list) => `forbidden values ${list}`,
        nestedRequired: (list) => `nested required ${list}`,
      },
    },
    api: {
      title: 'API Reference',
      description:
        "Reference for every memo.* call a plugin can use — arguments, return values, permissions, and error codes — carried over as-is from the app's generated artifact.",
      intro: (callCount, typeCount, errorCount) =>
        `From inside the sandbox, a plugin can only ask the app for things through ${code('memo.<namespace>.<method>()')} calls. ` +
        `This page covers ${callCount} calls, ${typeCount} types, and ${errorCount} error codes. ` +
        "Each call's description is carried over verbatim from the generated artifact.",
      conventionsHeading: 'Call Conventions',
      howToReadHeading: 'How to Read This Page',
      howToReadHeaders: ['Notation', 'Meaning'],
      permissionLabel: '**Permission**',
      permissionMeaning: 'The permission that gates this call. Sensitive permissions must be granted by the user on that device.',
      siteLabel: '**Execution Site**',
      windowScopeLabel: '**Window Scoped**',
      windowScopeMeaning: 'Calls that need a window. Without a window context you get `null`, not an error.',
      kindLabel: '**kind**',
      kindMeaning: (capBadge, kindBadge) => `Calls that require ${capBadge} need ${kindBadge} in the manifest.`,
      mergeLabel: '**Merge**',
      reservedLabel: '**Reserved**',
      reservedMeaning: 'Has a name and permission but no execution path. Rejected even if approved.',
      experimentalLabel: '**Experimental**',
      experimentalMeaning: "Works now, but the contract isn't final. It may change in a future version.",
      permissionsHeading: 'Permissions',
      permissionsHeaders: ['Permission', 'Grade', 'Approval Screen Label', 'Description', 'Gated Calls'],
      reservedSuffix: ' · reserved',
      domainScopedNames: { embed: 'embed:<domain>', network: 'network:<domain>', invoke: 'invoke:<target plugin id>' },
      domainScopedText: (embedBadge, networkBadge, invokeBadge, permsBadge) =>
        `Besides the fixed-name permissions above, some permissions vary by target: ` +
        `${embedBadge} · ${networkBadge} · ${invokeBadge}. ` +
        `Declare each one in the ${permsBadge} array with the domain or target spelled out.`,
      callsHeading: 'Calls',
      callPermission: (link, grade) => `**Permission** ${link} (${grade})`,
      callNoPermission: '**Permission** none required',
      callSite: (siteBadge) => `**Execution Site** ${siteBadge}`,
      callWindowScoped: (yn) => `**Window Scoped** ${yn}`,
      yes: 'Yes',
      no: 'No',
      callKindRequired: (kindBadge) => `**kind** ${kindBadge} required`,
      callMerge: (mergeBadge, label) => `**Merge** ${mergeBadge} (${label})`,
      reservedWarningTitle: 'Reserved — not functional yet',
      reservedWarningBody: (errBadge) =>
        `Has a name and permission but no execution path. Even if you declare the permission and get it approved, it's rejected with ${errBadge}.`,
      experimentalWarningTitle: 'Experimental — the contract may change',
      experimentalWarningBody:
        'Works now, but arguments, return values, or semantics may change in a future version. Running it leaves a warning under "Settings › Plugins › Recent Errors."',
      requiredArg: 'Required',
      optionalArg: 'Optional',
      argsHeaders: ['Argument', 'Type', 'Required', 'Description'],
      returnsLabel: (link) => `**Returns** ${link}`,
      errorsLabel: (links) => `**Errors** ${links}`,
      typesHeading: 'Types',
      typesIntro:
        `The ${code('Memo*')} types referenced by arguments and return values. For union types, what's listed here is exhaustive — ` +
        'a value outside the list is silently dropped or replaced with a default, not rejected as an error.',
      valuesLabel: (list, negatable) =>
        `**Values** ${list}` + (negatable ? ` · prefix with ${code('!')} to negate.` : ''),
      aliasLabel: (badge) => `**Alias** ${badge}`,
      typeFieldsHeaders: ['Field', 'Type', 'Required', 'Description'],
      sourceLabel: (badge) => `Source: ${badge}`,
      errorCodesHeading: 'Error Codes',
      errorCodesIntro:
        `Failures reject. The rejected ${code('Error')} carries a stable code at ${code('err.code')} and the call name ` +
        `at ${code('err.call')} — don't match against the message text (${code('err.message')}).`,
      errorCodesHeaders: ['Code', 'When It Occurs'],
      editorTypesHeading: 'Editor Type Definitions',
      editorTypesText: (dtsLink, jsonLink, cliLink) =>
        `To get autocomplete, put a type declaration in your plugin folder and use it. The canonical file is ` +
        `[api-reference.d.ts](${dtsLink}), and this page's source data is ` +
        `[api-reference.json](${jsonLink}). ` +
        `The ${code('types')} command of the [memo-plugin CLI](${cliLink}) bundles the same file into your plugin folder for you.`,
      manifestPointer: (link) => `The manifest contract is in the [Manifest Reference](${link}).`,
      generationInfoHeading: 'Generation Info',
      generationInfoText: (genBadge) => `Generator: ${genBadge} · Source basis:`,
      siteLabels: {
        sandbox: 'sandbox (handled in place, no bridge round trip)',
        host: 'handled directly by the central host',
        registrar: 'registration collector — registered at boot',
        window: 'delegated to the note window that raised the click',
        none: 'no execution path (reserved)',
      },
      mergeLabels: {
        LastWins: 'last registration wins',
        FirstWins: 'first registration wins',
        Union: 'union',
      },
      gradeLabels: { low: 'low-risk', sensitive: 'sensitive', none: 'no permission' },
    },
  },
}

// ---------------------------------------------------------------------------
// 입력 읽기
// ---------------------------------------------------------------------------

function readJson(name) {
  const path = join(inputDir, name)
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    console.error(
      `\n[gen-plugin-reference] 입력을 읽지 못했다: ${path}\n` +
        `  npm run sync 로 앱 저장소 생성물을 먼저 가져온다.\n  (${error.message})\n`,
    )
    process.exit(1)
  }
}

const schema = readJson('manifest.schema.json')
const api = readJson('api-reference.json')

// 입력 모양이 바뀌면 빈 페이지를 조용히 내보내지 말고 여기서 멈춘다.
if (!schema.properties || Object.keys(schema.properties).length === 0) {
  console.error('\n[gen-plugin-reference] manifest.schema.json에 properties가 없다 — 입력 형식이 바뀌었다.\n')
  process.exit(1)
}
if (!Array.isArray(api.calls) || api.calls.length === 0) {
  console.error('\n[gen-plugin-reference] api-reference.json에 calls가 없다 — 입력 형식이 바뀌었다.\n')
  process.exit(1)
}

// ---------------------------------------------------------------------------
// 매니페스트 레퍼런스
// ---------------------------------------------------------------------------

/** JSON Schema 조각 → 사람이 읽는 타입 문자열(TS 표기). 언어 중립적이라 로케일이 없다. */
function schemaType(node) {
  if (!node || typeof node !== 'object') return 'any'
  if (node.$ref) return `${node.$ref.split('/').pop()}`
  if (node.enum) return node.enum.map((v) => jsonInline(v)).join(' | ')
  if (node.oneOf) return node.oneOf.map(schemaType).join(' | ')
  if (node.type === 'array') {
    const item = schemaType(node.items)
    return item.includes(' | ') ? `(${item})[]` : `${item}[]`
  }
  if (node.type === 'object' || node.properties || node.additionalProperties) {
    if (node.additionalProperties && typeof node.additionalProperties === 'object') {
      return `Record<string, ${schemaType(node.additionalProperties)}>`
    }
    return 'object'
  }
  if (Array.isArray(node.type)) return node.type.join(' | ')
  return node.type ?? 'any'
}

/** 배열·유니온처럼 항목 모양을 따로 펼쳐 줘야 하는 필드인가. */
function hasItemShape(node) {
  return Boolean(node.oneOf || node.items?.oneOf || node.items?.properties)
}

/** 필드 제약(패턴·길이·금지값 등)을 한 줄 배지로. */
function schemaConstraints(node, locale) {
  const t = STRINGS[locale].manifest.constraints
  const parts = []
  if (node.enum) parts.push(t.values(node.enum.map((v) => code(jsonInline(v))).join(' · ')))
  if (node.default !== undefined) parts.push(t.default(code(jsonInline(node.default))))
  if (node.pattern) parts.push(t.pattern(code(node.pattern)))
  if (node.minLength !== undefined) parts.push(t.minLength(node.minLength))
  if (node.maxLength !== undefined) parts.push(t.maxLength(node.maxLength))
  if (node.minItems !== undefined) parts.push(t.minItems(node.minItems))
  if (node.items && node.items.minLength !== undefined) {
    parts.push(t.itemMinLength(node.items.minLength))
  }
  if (node.not && node.not.pattern) parts.push(t.forbiddenPattern(code(node.not.pattern)))
  if (node.not && node.not.enum) {
    parts.push(t.forbiddenValues(node.not.enum.map((v) => code(v)).join(' · ')))
  }
  if (node.required) parts.push(t.nestedRequired(node.required.map((v) => code(v)).join(' · ')))
  return parts
}

function manifestPage(locale) {
  const t = STRINGS[locale].manifest
  const common = STRINGS[locale]
  const required = new Set(schema.required ?? [])
  const props = schema.properties ?? {}
  const settingField = (schema.$defs ?? {}).settingField ?? {}
  const settingProps = settingField.properties ?? {}
  const settingRequired = new Set(settingField.required ?? [])
  const contributes = props.contributes?.properties ?? {}

  const apiLink = pageLink('/plugin/api-reference', locale)
  const cliLink = pageLink('/plugin/cli', locale)
  const schemaLink = '/plugin/manifest.schema.json' // 정적 산출물 — 로케일 없음

  let fieldCount = 0
  const out = []

  out.push('---')
  out.push(`title: ${t.title}`)
  out.push(`description: ${t.description}`)
  out.push('---')
  out.push('')
  out.push(`# ${t.title}`)
  out.push('')
  out.push(t.intro)
  out.push('')
  if (common.koreanInfoBox) {
    out.push(common.koreanInfoBox)
    out.push('')
  }
  out.push(`::: warning ${common.generatedWarningTitle}`)
  out.push(common.generatedNotice('manifest.schema.json'))
  out.push(':::')
  out.push('')

  // --- 스키마 한눈에
  out.push(`## ${t.schemaOverviewHeading}`)
  out.push('')
  out.push(
    table(t.overviewHeaders, [
      ['JSON Schema', cell(code(schema.$schema ?? '—'))],
      ['`$id`', cell(code(schema.$id ?? '—'))],
      [t.overviewRequiredFields, [...required].map((k) => code(k)).join(' · ')],
      [
        t.overviewUnknownFields,
        cell(
          t.overviewUnknownFieldsValue(
            code(`additionalProperties: ${jsonInline(schema.additionalProperties ?? false)}`),
          ),
        ),
      ],
      [t.overviewSourceSchema, `[manifest.schema.json](${schemaLink})`],
    ]),
  )
  out.push('')
  if (schema.description) {
    out.push(docBlock([schema.description]))
    out.push('')
  }

  // --- 필드 요약
  // 명시적 앵커: 자동 슬러그(예: "Field Summary" → "field-summary")가 실제 필드
  // 앵커(`summary` 필드의 `#field-summary`)와 부딪히지 않게 고정한다.
  out.push(`## ${t.fieldSummaryHeading} {#fields-summary}`)
  out.push('')
  const summaryRows = Object.entries(props).map(([name, node]) => {
    fieldCount += 1
    const type =
      name === 'settings'
        ? `[${code(schemaType(node))}](#setting-field)`
        : code(schemaType(node))
    return [
      `[${code(name)}](#field-${slug(name)})`,
      cell(type),
      required.has(name) ? t.required : t.optional,
      node.default === undefined ? '—' : cell(code(jsonInline(node.default))),
      cell(firstSentence(node.description ?? '')) || '—',
    ]
  })
  out.push(table(t.summaryHeaders, summaryRows))
  out.push('')

  // --- 필드 상세
  // 위와 같은 이유로 명시적 앵커를 고정한다(예: 앞으로 `details`라는 필드가 생겨도
  // "Field Details" 자동 슬러그와 부딪히지 않는다).
  out.push(`## ${t.fieldDetailHeading} {#fields-detail}`)
  out.push('')
  for (const [name, node] of Object.entries(props)) {
    out.push(`### ${code(name)} {#field-${slug(name)}}`)
    out.push('')
    const badges = [code(schemaType(node)), required.has(name) ? t.required : t.optional, ...schemaConstraints(node, locale)]
    out.push(badges.join(' · '))
    out.push('')
    if (node.description) {
      out.push(docBlock([node.description]))
      out.push('')
    }
    if (name === 'settings') {
      out.push(t.settingsPointer('#setting-field'))
      out.push('')
    }
    if (name === 'contributes') {
      for (const [child, childNode] of Object.entries(contributes)) {
        fieldCount += 1
        out.push(`#### ${code(`contributes.${child}`)} {#field-contributes-${slug(child)}}`)
        out.push('')
        out.push([code(schemaType(childNode)), ...schemaConstraints(childNode, locale)].join(' · '))
        out.push('')
        if (childNode.description) {
          out.push(docBlock([childNode.description]))
          out.push('')
        }
      }
    }
  }

  // --- 설정 필드
  out.push(`## ${t.settingFieldHeading('setting-field')}`)
  out.push('')
  out.push(t.settingFieldIntro([...settingRequired].map((k) => code(k)).join(' · ')))
  out.push('')
  const settingRows = Object.entries(settingProps).map(([name, node]) => {
    fieldCount += 1
    const hasDetail = Boolean(node.description) || hasItemShape(node)
    return [
      hasDetail ? `[${code(name)}](#setting-${slug(name)})` : cell(code(name)),
      cell(code(schemaType(node))),
      settingRequired.has(name) ? t.required : t.optional,
      node.default === undefined ? '—' : cell(code(jsonInline(node.default))),
      cell(firstSentence(node.description ?? '')) || '—',
    ]
  })
  out.push(table(t.summaryHeaders, settingRows))
  out.push('')

  // 조건부 규칙(allOf의 if/then) — 편집기는 통과시켜도 앱이 거부하는 조합을 못박는다.
  const conditionals = (settingField.allOf ?? []).filter((rule) => rule.if && rule.then)
  if (conditionals.length > 0) {
    out.push(`### ${t.conditionalHeading} {#setting-field-conditional}`)
    out.push('')
    out.push(t.conditionalIntro)
    out.push('')
    for (const rule of conditionals) {
      const whenType = rule.if.properties?.type?.const
      const needs = rule.then.required ?? []
      const extras = Object.entries(rule.then.properties ?? {})
        .flatMap(([key, sub]) =>
          schemaConstraints(sub, locale).map((constraint) => `${code(key)} ${constraint}`),
        )
        .join(' · ')
      out.push(
        `- ${t.conditionalRule(
          code(`"type": ${jsonInline(whenType)}`),
          needs.map((k) => code(k)).join(' · '),
          extras,
        )}`,
      )
    }
    out.push('')
  }

  // 설명이 있거나 하위 구조가 있는 설정 필드를 하나씩 편다.
  for (const [name, node] of Object.entries(settingProps)) {
    if (!node.description && !hasItemShape(node)) continue
    out.push(`### ${code(`settings[].${name}`)} {#setting-${slug(name)}}`)
    out.push('')
    out.push(
      [code(schemaType(node)), settingRequired.has(name) ? t.required : t.optional, ...schemaConstraints(node, locale)].join(
        ' · ',
      ),
    )
    out.push('')
    if (node.description) {
      out.push(docBlock([node.description]))
      out.push('')
    }
    if (hasItemShape(node)) {
      out.push(t.itemShapesHeading)
      out.push('')
      const variants = node.items?.oneOf ?? node.oneOf ?? [node.items]
      for (const variant of variants) {
        if (variant.type === 'string') {
          out.push(t.itemShorthand)
          continue
        }
        const objectProps = variant.properties ?? {}
        const objectRequired = new Set(variant.required ?? [])
        out.push(
          t.itemObject(
            Object.entries(objectProps)
              .map(([key, sub]) =>
                code(`${key}${objectRequired.has(key) ? '' : '?'}: ${schemaType(sub)}`),
              )
              .join(' · '),
          ),
        )
      }
      out.push('')
    }
  }

  // --- 전체 예시
  out.push(`## ${t.exampleHeading}`)
  out.push('')
  out.push(t.exampleIntro)
  out.push('')
  out.push(fenced('json', EXAMPLE_MANIFEST))
  out.push('')

  // --- 원본
  out.push(`## ${t.sourceSchemaHeading}`)
  out.push('')
  out.push(t.sourceSchemaText(schemaLink))
  out.push('')
  out.push(fenced('json', '{\n  "$schema": "./manifest.schema.json",\n  "id": "my-plugin"\n}'))
  out.push('')
  out.push(t.sourceSchemaFollowup(apiLink, cliLink))
  out.push('')

  return { text: `${out.join('\n')}\n`, fieldCount }
}

/**
 * 모든 필드를 한 번씩 쓴 예시 매니페스트(스키마·생성물의 값 어휘만 사용).
 * 두 언어 페이지가 공유한다 — 이 값들은 JSON 스키마의 description이 아니라
 * "실제 한국어 노트 앱에서 쓰는 예시 콘텐츠"이므로 원문 그대로 싣는다
 * (nls 블록이 보여 주듯, 다국어 대응 자체가 이 예시의 일부다).
 */
const EXAMPLE_MANIFEST = `{
  "$schema": "./manifest.schema.json",
  "id": "example-toolbar-button",
  "name": "%name%",
  "version": "1.0.0",
  "entry": "main.js",
  "kind": "action",
  "minHostVersion": "0.1.0",
  "platforms": ["macos", "windows"],
  "summary": "%summary%",
  "purpose": "지금 메모의 파일 경로를 클립보드에 복사한다",
  "llmContext": "툴바 버튼 1개(copy-path)를 등록한다. 클릭하면 notes.current로 경로를 읽어 clipboard.write하고 ui.toast로 알린다. 설정 키: prefix(text, 기본값 빈 문자열).",
  "permissions": ["ui", "settings", "editor", "notes:read", "clipboard"],
  "permissionReasons": {
    "ui": "툴바 버튼과 결과 토스트를 띄웁니다",
    "settings": "복사할 때 앞에 붙일 문구를 설정에서 읽습니다",
    "editor": "== 로 감싼 구간을 강조 표시합니다",
    "notes:read": "지금 열린 메모의 파일 경로를 읽습니다",
    "clipboard": "읽은 경로를 클립보드에 씁니다"
  },
  "exposes": ["copy-path"],
  "settingsCategory": "도구",
  "settingsDescription": "복사 동작을 조정합니다.",
  "settings": [
    {
      "key": "prefix",
      "label": "복사할 때 앞에 붙일 문구",
      "type": "text",
      "default": "",
      "placeholder": "예: 경로: ",
      "description": "비워 두면 경로만 복사합니다."
    },
    {
      "key": "format",
      "label": "복사 형식",
      "type": "select",
      "default": "path",
      "options": [
        { "value": "path", "label": "파일 경로" },
        { "value": "title", "label": "메모 제목" }
      ]
    },
    {
      "key": "maxLength",
      "label": "최대 길이",
      "type": "number",
      "default": 200,
      "min": 10,
      "max": 2000,
      "step": 10
    },
    {
      "key": "notify",
      "label": "복사 후 알림 띄우기",
      "type": "toggle",
      "default": true
    },
    {
      "key": "snippets",
      "label": "자주 쓰는 문구",
      "type": "list",
      "itemLabel": "문구",
      "itemNamePlaceholder": "이름",
      "itemBodyPlaceholder": "본문",
      "hints": [{ "token": "{path}", "label": "파일 경로" }]
    },
    {
      "key": "runNow",
      "label": "지금 복사",
      "type": "button",
      "command": "copy-path",
      "confirm": "지금 메모의 경로를 복사할까요?"
    }
  ],
  "contributes": {
    "inlinePatterns": [
      {
        "id": "hl",
        "open": "==",
        "close": "==",
        "style": { "backgroundColor": "rgba(250,204,21,0.35)" }
      }
    ],
    "completions": [{ "id": "wiki", "trigger": "[[", "wrap": "[[%]]" }]
  },
  "nls": {
    "default": {
      "name": "Copy Note Path",
      "summary": "Copies the current note's file path"
    },
    "ko": {
      "name": "메모 경로 복사",
      "summary": "지금 메모의 파일 경로를 복사합니다"
    }
  }
}`

// ---------------------------------------------------------------------------
// API 레퍼런스
// ---------------------------------------------------------------------------

function apiPage(locale) {
  const t = STRINGS[locale].api
  const common = STRINGS[locale]
  const out = []
  const permById = new Map((api.permissions ?? []).map((p) => [p.id, p]))
  const errorSet = new Set((api.errorCodes ?? []).map((e) => e.code))
  const typeSet = new Set((api.types ?? []).map((ty) => ty.name))

  const cliLink = pageLink('/plugin/cli', locale)
  const manifestLink = pageLink('/plugin/manifest', locale)
  const dtsLink = '/plugin/api-reference.d.ts' // 정적 산출물 — 로케일 없음
  const jsonLink = '/plugin/api-reference.json' // 정적 산출물 — 로케일 없음

  /** 권한 id → 표 링크(고정 이름 권한만 링크한다). */
  const permLink = (id) =>
    permById.has(id) ? `[${code(id)}](#perm-${slug(id)})` : code(id)
  const errLink = (c) => (errorSet.has(c) ? `[${code(c)}](#err-${slug(c)})` : code(c))
  /** 타입 이름이 생성물에 있으면 그 절로 링크한다(배열 접미사 유지). */
  const typeLink = (raw) => {
    const name = String(raw).replace(/\[\]$/, '')
    return typeSet.has(name) ? `[${code(raw)}](#type-${slug(name)})` : code(raw)
  }

  out.push('---')
  out.push(`title: ${t.title}`)
  out.push(`description: ${t.description}`)
  out.push('---')
  out.push('')
  out.push(`# ${t.title}`)
  out.push('')
  out.push(t.intro((api.calls ?? []).length, (api.types ?? []).length, (api.errorCodes ?? []).length))
  out.push('')
  if (common.koreanInfoBox) {
    out.push(common.koreanInfoBox)
    out.push('')
  }
  out.push(`::: warning ${common.generatedWarningTitle}`)
  out.push(common.generatedNotice('api-reference.json'))
  out.push(':::')
  out.push('')

  // --- 호출 규약
  out.push(`## ${t.conventionsHeading}`)
  out.push('')
  for (const line of api.conventions ?? []) out.push(`- ${prose(line)}`)
  out.push('')

  // --- 읽는 법
  out.push(`## ${t.howToReadHeading}`)
  out.push('')
  out.push(
    table(t.howToReadHeaders, [
      [t.permissionLabel, t.permissionMeaning],
      [
        t.siteLabel,
        cell(
          Object.entries(t.siteLabels)
            .map(([k, v]) => `${code(k)} ${v}`)
            .join(' · '),
        ),
      ],
      [t.windowScopeLabel, t.windowScopeMeaning],
      [t.kindLabel, cell(t.kindMeaning(code('capability'), code('"kind": "capability"')))],
      [t.mergeLabel, cell(Object.entries(t.mergeLabels).map(([k, v]) => `${code(k)} ${v}`).join(' · '))],
      [t.reservedLabel, t.reservedMeaning],
      [t.experimentalLabel, t.experimentalMeaning],
    ]),
  )
  out.push('')

  // --- 권한
  out.push(`## ${t.permissionsHeading}`)
  out.push('')
  out.push(
    table(
      t.permissionsHeaders,
      (api.permissions ?? []).map((p) => [
        `${code(p.id)} <a id="perm-${slug(p.id)}"></a>`,
        (t.gradeLabels[p.grade] ?? p.grade) + (p.reserved ? t.reservedSuffix : ''),
        cell(p.label ?? '—'),
        cell(p.desc ?? '—'),
        (p.calls ?? []).length === 0
          ? '—'
          : p.calls.map((c) => `[${code(c)}](#call-${slug(c)})`).join(' · '),
      ]),
    ),
  )
  out.push('')
  out.push(
    t.domainScopedText(
      code(t.domainScopedNames.embed),
      code(t.domainScopedNames.network),
      code(t.domainScopedNames.invoke),
      code('permissions'),
    ),
  )
  out.push('')

  // --- 호출
  out.push(`## ${t.callsHeading}`)
  out.push('')
  const namespaces = []
  for (const call of api.calls ?? []) {
    let group = namespaces.find((g) => g.ns === call.ns)
    if (!group) {
      group = { ns: call.ns, calls: [] }
      namespaces.push(group)
    }
    group.calls.push(call)
  }

  for (const group of namespaces) {
    out.push(`### ${code(group.ns)} {#ns-${slug(group.ns)}}`)
    out.push('')
    for (const call of group.calls) {
      out.push(`#### ${code(`memo.${call.call}`)} {#call-${slug(call.call)}}`)
      out.push('')
      out.push(prose(call.summary ?? ''))
      out.push('')

      // 시그니처
      const argList = (call.args ?? [])
        .map((a) => `${a.name}${a.optional ? '?' : ''}`)
        .join(', ')
      const returnType =
        call.returns.type === 'never'
          ? 'never'
          : call.returns.nullable
            ? `${call.returns.type} | null`
            : call.returns.type
      const signature = `memo.${call.call}(${argList ? `{ ${argList} }` : ''}): Promise<${returnType}>`
      out.push(fenced('ts', signature))
      out.push('')

      // 메타
      const meta = []
      meta.push(
        call.permission
          ? t.callPermission(permLink(call.permission), t.gradeLabels[call.permissionGrade] ?? call.permissionGrade)
          : t.callNoPermission,
      )
      meta.push(t.callSite(code(call.site)))
      meta.push(t.callWindowScoped(call.windowScoped ? t.yes : t.no))
      if (call.requiresKind) meta.push(t.callKindRequired(code(call.requiresKind)))
      if (call.merge) {
        meta.push(t.callMerge(code(call.merge), t.mergeLabels[call.merge] ?? call.merge))
      }
      out.push(meta.join(' · '))
      out.push('')

      if (call.reserved) {
        out.push(`::: warning ${t.reservedWarningTitle}`)
        out.push(t.reservedWarningBody(errLink('RESERVED_CALL')))
        out.push(':::')
        out.push('')
      }
      if (call.experimental) {
        out.push(`::: warning ${t.experimentalWarningTitle}`)
        out.push(t.experimentalWarningBody)
        out.push(':::')
        out.push('')
      }

      const body = docBlock(call.doc)
      if (body) {
        out.push(body)
        out.push('')
      }

      if ((call.args ?? []).length > 0) {
        out.push(
          table(
            t.argsHeaders,
            call.args.map((a) => [
              cell(code(a.name)),
              cell(typeLink(a.type)),
              a.optional ? t.optionalArg : t.requiredArg,
              cell(a.doc ?? '—'),
            ]),
          ),
        )
        out.push('')
      }

      out.push(t.returnsLabel(typeLink(returnType)))
      out.push('')
      if (call.returns.doc) {
        out.push(docBlock([call.returns.doc]))
        out.push('')
      }

      if ((call.errors ?? []).length > 0) {
        out.push(t.errorsLabel(call.errors.map(errLink).join(' · ')))
        out.push('')
      }

      if (call.example) {
        out.push(fenced('js', call.example))
        out.push('')
      }
    }
  }

  // --- 타입
  out.push(`## ${t.typesHeading}`)
  out.push('')
  out.push(t.typesIntro)
  out.push('')
  for (const type of api.types ?? []) {
    out.push(`### ${code(type.name)} {#type-${slug(type.name)}}`)
    out.push('')
    const body = docBlock(type.doc)
    if (body) {
      out.push(body)
      out.push('')
    }
    if (type.values) {
      out.push(t.valuesLabel(type.values.map((v) => code(jsonInline(v))).join(' · '), Boolean(type.negatable)))
      out.push('')
    }
    if (type.alias) {
      out.push(t.aliasLabel(code(type.alias)))
      out.push('')
    }
    if (type.fields) {
      out.push(
        table(
          t.typeFieldsHeaders,
          type.fields.map((f) => [
            cell(code(f.name)),
            cell(typeLink(f.type)),
            f.optional ? t.optionalArg : t.requiredArg,
            cell((f.doc ?? []).join(' ') || '—'),
          ]),
        ),
      )
      out.push('')
    }
    if (type.ts) {
      out.push(fenced('ts', type.ts))
      out.push('')
    }
    if (type.source) {
      out.push(t.sourceLabel(code(type.source)))
      out.push('')
    }
  }

  // --- 오류 코드
  out.push(`## ${t.errorCodesHeading}`)
  out.push('')
  out.push(t.errorCodesIntro)
  out.push('')
  out.push(
    table(
      t.errorCodesHeaders,
      (api.errorCodes ?? []).map((e) => [
        `${code(e.code)} <a id="err-${slug(e.code)}"></a>`,
        cell(e.doc ?? '—'),
      ]),
    ),
  )
  out.push('')

  // --- 편집기 타입 정의
  out.push(`## ${t.editorTypesHeading}`)
  out.push('')
  out.push(t.editorTypesText(dtsLink, jsonLink, cliLink))
  out.push('')
  out.push(t.manifestPointer(manifestLink))
  out.push('')

  // --- 생성 정보
  out.push(`## ${t.generationInfoHeading}`)
  out.push('')
  out.push(t.generationInfoText(code(api.generator ?? '—')))
  out.push('')
  for (const source of api.sources ?? []) out.push(`- ${code(source)}`)
  out.push('')

  return {
    text: `${out.join('\n')}\n`,
    callCount: (api.calls ?? []).length,
    typeCount: (api.types ?? []).length,
    permCount: (api.permissions ?? []).length,
    errorCount: (api.errorCodes ?? []).length,
  }
}

// ---------------------------------------------------------------------------
// 실행
// ---------------------------------------------------------------------------

for (const locale of LOCALES) {
  const manifestResult = manifestPage(locale)
  const apiResult = apiPage(locale)

  const outDir = OUT_DIRS[locale]
  const manifestPath = join(outDir, 'manifest.md')
  const apiPath = join(outDir, 'api-reference.md')

  writeFileSync(manifestPath, manifestResult.text, 'utf8')
  writeFileSync(apiPath, apiResult.text, 'utf8')

  console.log(
    `[gen-plugin-reference] (${locale}) ${relative(repoRoot, manifestPath)}  ` +
      `필드 ${manifestResult.fieldCount}개`,
  )
  console.log(
    `[gen-plugin-reference] (${locale}) ${relative(repoRoot, apiPath)}  ` +
      `호출 ${apiResult.callCount}개 · 타입 ${apiResult.typeCount}종 · ` +
      `권한 ${apiResult.permCount}개 · 오류 코드 ${apiResult.errorCount}개`,
  )
}
