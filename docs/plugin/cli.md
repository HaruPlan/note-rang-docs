---
title: memo-plugin CLI
description: 앱을 띄우지 않고 플러그인을 만들고 검사·실행하는 개발용 CLI — scaffold·types·run·test·validate·lint 6개 명령.
---

# memo-plugin CLI

`memo-plugin`은 앱을 띄우지 않고 플러그인 폴더를 만들고(scaffold·types), 헤드리스로 실행해 등록·호출을 확인하고(run·test), 정적으로 검사하는(validate·lint) 저작용 CLI다. 앱 저장소([note-rang](https://github.com/HaruPlan/note-rang))에 함께 들어 있고, AI 에이전트가 자기 산출물을 스스로 검증하는 창구이기도 하다.

## 실행 방법

앱 저장소를 클론한 뒤 **저장소 루트에서** 실행한다.

```bash
# 권장 — package.json의 plugin 스크립트를 거친다. 명령·인자 앞의 `--`를 빠뜨리지 않는다
npm run plugin -- <명령> <인자> [옵션]

# npm 실행 배너 없이 직접(Node 22의 내장 TS 타입 스트리핑으로 별도 빌드가 필요 없다)
node src/cli/memo-plugin/cli.ts <명령> <인자> [옵션]

# 도움말
npm run plugin -- --help
```

::: warning `--json`을 파싱한다면 `--silent`가 필요하다
`npm run`은 표준출력에 실행 배너(`> memo@0.1.0 plugin` 두 줄)를 먼저 찍기 때문에, 그대로 파싱하면 `JSON.parse`가 `Unexpected token '>'`로 죽는다. 기계가 읽을 때는 `npm run plugin --silent -- lint <dir> --json`으로 부르거나, 배너가 아예 없는 `node src/cli/memo-plugin/cli.ts lint <dir> --json`을 쓴다.
:::

## 명령 한눈에

| 명령 | 인자 | 무엇을 하나 |
| --- | --- | --- |
| [`scaffold`](#scaffold) | `<id>` | 동작하는 플러그인 뼈대를 새로 만든다 |
| [`types`](#types) | `<dir>` | 편집기 자동완성용 타입 선언을 폴더에 동봉·갱신한다 |
| [`run`](#run) | `<dir>` | 앱 없이 로드해 등록 결과를 덤프한다 |
| [`test`](#test) | `<dir>` + 발화 플래그 하나 | 클릭·명령·이벤트·메뉴·트레이·선택 액션 하나를 발화시켜 호출 시퀀스를 덤프한다 |
| [`validate`](#validate) | `<dir>` | 매니페스트 구조·entry 실존·생성물 신선도를 검사한다 |
| [`lint`](#lint) | `<dir>` | 코드의 정적 저작 실수를 검사한다 |

`<dir>`는 플러그인 폴더(그 안에 `manifest.json`이 있는 폴더) 경로다. 상대 경로는 현재 작업 폴더 기준으로 해석된다.

## scaffold

동작하는 뼈대를 새 폴더에 만든다. `manifest.json`·`main.js`·`README.md`를 쓰고, 기본값으로 타입 선언(`plugin-api.d.ts`·`plugin-manifest.schema.json`, 설정이 있으면 `settings.d.ts`)까지 동봉한다.

```bash
npm run plugin -- scaffold my-plugin --template=toolbar-button --dir=./my-plugin
```

| 옵션 | 뜻 |
| --- | --- |
| `--template=<이름>` | `inline-pattern` · `toolbar-button` · `settings-driven` · `command` 중 하나(기본 `toolbar-button`) |
| `--name=<이름>` | `manifest.json`의 표시 이름(생략하면 `id`를 그대로 쓴다 — 나중에 손으로 바꾼다) |
| `--dir=<경로>` | 출력 폴더(생략하면 현재 폴더 아래 `./<id>`) |
| `--force` | 출력 폴더가 이미 있고 비어 있지 않아도 덮어쓴다 |
| `--no-types` | 타입 선언 동봉과 `main.js` 참조 주석을 건너뛴다(기본은 동봉) |
| `--json` | 기계가 파싱할 JSON 출력 |

::: tip scaffold는 생성 직후 스스로 lint를 돌린다
파일을 쓰고 끝나지 않고 마지막 단계로 실물 `lint`를 자기 산출물에 돌려 결과를 함께 보고한다. 여기서 오류가 나면 그건 템플릿의 버그다.
:::

템플릿 4종이 각각 무엇을 내는지는 [example-scaffold-output](/plugin/examples#example-scaffold-output)에서 실제 산출물로 볼 수 있다.

## types

플러그인 폴더에 편집기 자동완성용 생성물을 동봉·갱신한다. `scaffold`도 내부에서 같은 함수를 부르므로 두 명령의 결과가 갈라지지 않는다.

```bash
npm run plugin -- types ./my-plugin
```

하는 일은 넷이다.

1. 정본 타입 선언 [api-reference.d.ts](/plugin/api-reference.d.ts)를 `plugin-api.d.ts`로 폴더에 복사한다.
2. 정본 스키마 [manifest.schema.json](/plugin/manifest.schema.json)을 `plugin-manifest.schema.json`으로 복사한다 — 매니페스트의 `"$schema"`가 가리키는 파일이 폴더 안에 있어야 편집기가 읽는다.
3. 매니페스트 `settings[]`에서 `settings.d.ts`를 생성한다(설정 스키마가 없거나 값을 저장하지 않는 `button` 필드뿐이면 만들지 않는다).
4. entry 파일 첫 줄에 `/// <reference path="./plugin-api.d.ts" />`를 넣는다(이미 있으면 건드리지 않는다).

파일이 없거나 내용이 다를 때만 쓰기 때문에, 바뀐 것이 없으면 `(바뀐 것 없음 — 이미 최신)`으로 끝난다.

## run

앱 없이 플러그인을 로드해 **무엇이 등록됐는지**를 덤프한다. 저작자의 진짜 `main.js`를 실제 권한 게이트키퍼와 등록 수집기에 통과시켜 실행한다.

```bash
npm run plugin -- run ./my-plugin
```

출력에 담기는 것:

- 등록 개수 — 버튼·패턴·자동완성·임베드·명령·구독·메뉴·선택 액션·상태 아이템·트레이 항목
- 능력 등록 여부 — 테마·배경·폰트·창 컨트롤
- `runtime.ready` 호출 여부
- 호출·거부·진단·예외 건수, 그리고 `memo.runtime.log`로 남긴 메시지 전문

| 옵션 | 뜻 |
| --- | --- |
| `--settings=<경로>` | 저장된(디스크) 설정 값 JSON 파일. 생략하면 매니페스트 기본값만 쓴다 |
| `--granted=<a,b>` | 승인 권한 재정의(쉼표 구분). 생략하면 매니페스트 선언 권한을 전부 승인한 것으로 본다 |
| `--stub=<경로>` | 창-스코프·호스트 호출의 응답 JSON **파일** 경로(인라인 JSON이 아니다) |
| `--json` | 기계가 파싱할 JSON 출력 |

`--stub` 파일의 내용은 "호출 이름 → 응답" 맵이다.

```json
{ "notes.current": { "id": "n1", "path": "/notes/오늘.md", "content": "" } }
```

`--granted`로 권한을 일부러 빼 보면 거부 경로(`PERMISSION_UNGRANTED`)를 앱 없이 재현할 수 있다.

## test

`run`과 같은 로드를 한 뒤 **액션 하나를 발화시켜** 그 발화가 낸 호출 시퀀스를 덤프한다. 발화 플래그는 여섯 중 **정확히 하나**여야 한다.

| 플래그 | 무엇을 발화하나 |
| --- | --- |
| `--click=<id>` | 툴바 버튼 클릭(`onClick`) |
| `--command=<id>` | 명령 실행(`run`) |
| `--event=<이름>` | 그 이름의 모든 구독 `handler` |
| `--menu=<id>` | 컨텍스트 메뉴 항목 선택(`run`) |
| `--tray=<id>` | 메뉴바 트레이 항목 클릭(`run`, 창 컨텍스트·payload 없음) |
| `--selection=<id>` | 선택 액션 실행(`run`, 앱과 같은 `match` 판정을 태운다) |

`run`의 옵션(`--settings`·`--granted`·`--stub`·`--json`)을 그대로 쓰고, 여기에 `--payload=<JSON 문자열>`이 더해진다. `--payload`는 역호출에 실어 보낼 값이라 유효한 JSON이어야 한다(아니면 그 자리에서 실패한다).

```bash
npm run plugin -- test ./my-plugin --click=copy-path --stub=./stubs.json
npm run plugin -- test ./my-plugin --command=where-am-i
npm run plugin -- test ./my-plugin --event=note:saved --payload='{"path":"x.md"}'
npm run plugin -- test ./my-plugin --menu=bump
npm run plugin -- test ./my-plugin --tray=my-tray-item
npm run plugin -- test ./my-plugin --selection=calc --payload='{"selectedText":"1+1"}'
```

출력은 `run`의 덤프 뒤에 발화 결과가 붙는 형태다 — 발화 종류·대상·payload, 그리고 그 발화가 낸 호출을 하나씩 `성공` 또는 `거부(<코드>)`로 나열한다.

## validate

매니페스트가 구조적으로 유효한지 검사한다. 스키마를 손으로 옮겨 적은 사본이 아니라 앱이 실제로 쓰는 검증기(`parseManifest`)를 그대로 부르므로, 여기서 통과하면 앱도 통과한다.

```bash
npm run plugin -- validate ./my-plugin
```

| 코드 | 언제 |
| --- | --- |
| `MANIFEST_MISSING` | 폴더에 `manifest.json`이 없다 |
| `MANIFEST_JSON_INVALID` | JSON 파싱 실패 |
| `MANIFEST_INVALID` | 구조·필드·권한 이름 검증 실패 |
| `ENTRY_MISSING` | `entry`가 가리키는 파일이 없다 |
| `ID_DIR_MISMATCH` | 매니페스트 `id`와 폴더 이름이 다르다(앱의 스캔이 탈락시키는 조건) |
| `SETTINGS_DTS_ORPHANED` | 설정이 없어졌는데 `settings.d.ts`가 남아 있다 |
| `SETTINGS_DTS_STALE` | `settings[]`가 바뀌었는데 `settings.d.ts`가 낡았다 |
| `PLUGIN_API_DTS_STALE` | 동봉한 `plugin-api.d.ts`가 정본보다 낡았다 |

뒤의 셋은 `types`를 다시 돌리면 사라진다.

## lint

코드를 정적으로 읽어 저작 실수를 잡는다. `validate`가 매니페스트만 보는 데 비해, `lint`는 `main.js`가 부르는 호출과 매니페스트 선언을 **맞대어** 본다.

```bash
npm run plugin -- lint ./my-plugin
```

잡는 것(코드 일부):

| 코드 | 무엇 |
| --- | --- |
| `UNKNOWN_CALL` · `REMOVED_CALL` · `RESERVED_CALL` | 존재하지 않는·없어진·아직 실행 경로가 없는 `memo.*` 호출 |
| `PERMISSION_UNDECLARED` · `UNUSED_PERMISSION` | 쓰는데 선언 안 한 권한 / 선언했는데 한 번도 안 쓰는 권한 |
| `RENDER_GATE_UNDECLARED` | 렌더 시점 게이트 권한(`embed:<도메인>` 등) 미선언 |
| `WRONG_PLUGIN_KIND` | `kind: "action"`인데 능력 등록 호출을 부른다 |
| `TOO_MANY_ARGS` | 인자를 객체 하나가 아니라 여러 개 준다 |
| `MISSING_CATCH` | 최상위 호출에 `.catch`가 없다(경고) |
| `MISSING_RUN` · `MISSING_ONCLICK` · `MISSING_LABEL` · `MISSING_TITLE` | 필수 필드 누락 |
| `DUPLICATE_BUTTON_ID` | 같은 id로 두 번 등록해 앞의 것이 치환된다 |
| `INVALID_WHEN` · `UNKNOWN_EVENT_NAME` · `UNKNOWN_SETTING_KEY` · `UNKNOWN_COMMAND_ID` | 닫힌 어휘 밖의 `when` 키·이벤트 이름·설정 키, 설정 버튼이 가리키는 없는 명령 id |
| `UNKNOWN_CONTRIBUTION` · `INVALID_CONTRIBUTION` | `contributes`의 알 수 없거나 잘못된 항목 |

## 공통 옵션과 출력

| 옵션 | 뜻 |
| --- | --- |
| `--json` | 사람용 텍스트 대신 기계가 파싱할 JSON을 표준출력에 낸다 |
| `--help` · `-h` | 도움말 |

문제가 없으면 `✓ <명령> <dir> — 문제 없음` 한 줄로 끝나고, 있으면 `오류 N건, 경고 M건` 머리줄 뒤에 항목마다 `[오류] CODE (파일:줄:열)`과 메시지가 붙는다. `--json`의 고정 필드는 `command` · `dir` · `ok` · `errorCount` · `warnCount` · `findings`이고, 명령별로 `wrote`(scaffold·types) · `dump`(run·test) · `action`(test)이 더 붙는다.

**종료 코드**는 `error` 등급이 하나라도 있으면 `1`, 없으면 `0`이다 — 경고만 있으면 통과한다(정확도를 100% 확신하지 못하는 규칙은 경고로 두고 빌드를 막지 않는다). CI에서는 그대로 실패 조건으로 쓸 수 있다.

## 어디까지 검사하나

::: info 정직한 경계
`validate`·`lint`는 **정적 검사**만 한다 — 등록 마감 타이밍이나 창 컨텍스트 전파 같은 실행 의미론은 재현하지 않는다. `run`·`test`는 그 실행 의미론을 헤드리스 하니스로 재현하지만, iframe·postMessage·CSP 격리 자체와 다중 창 토큰 라우팅("A 창에서 눌렀는데 B 창에 삽입")은 범위 밖이다 — 그건 앱의 e2e가 지킨다.
:::

그래서 **마지막 단계는 언제나 실제 설치**다. 앱의 「설정 › 플러그인 › 로컬 폴더」로 그 폴더를 설치해 눈으로 확인한다. 고치면서 반복할 때는 상세 화면의 「폴더에서 로드(핫리로드)」를 켜 두면 저장할 때마다 그 플러그인 하나만 다시 실행된다([플러그인 사용](/guide/plugins) 참고).

## 권장 워크플로

```bash
# 1. 뼈대
npm run plugin -- scaffold my-plugin --template=toolbar-button --dir=./my-plugin

# 2. 코드를 쓰고, 타입 동봉을 최신으로
npm run plugin -- types ./my-plugin

# 3. 앱 없이 등록 결과 확인 → 액션 하나 발화
npm run plugin -- run  ./my-plugin
npm run plugin -- test ./my-plugin --click=<buttonId>

# 4. 정적 검사로 마무리
npm run plugin -- validate ./my-plugin
npm run plugin -- lint     ./my-plugin

# 5. 앱에 로컬 폴더로 설치해 실제 확인
```

각 단계에서 흔히 걸리는 실수는 [AI 저작자용](/plugin/authoring-for-ai)의 「자주 틀리는 함정」에 모여 있고, 전체 저작 설명은 [저작 가이드](/plugin/authoring/)에 있다.
