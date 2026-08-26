---
title: 예제
description: 복사해서 시작할 수 있는 최소 플러그인 예제 11개 — 각각 memo.* 호출 하나씩을 보여 준다.
---

# 예제

각 폴더는 `memo.*` API를 하나씩(많아야 두셋) 보여 주는 **최소 단일-API 데모**다 — 동시에 CLI/하니스의 테스트 픽스처이기도 하다(앱 저장소의 `src/cli/memo-plugin/cli.test.ts`·`scaffold.test.ts`·`run-cmd.test.ts`가 특정 예제를 하드코딩해 부르고, `src/plugin/examples.test.ts`는 매 커밋 전수를 검증한다).

- `manifest.json`이 실제 검증기(`parseManifest`)를 통과한다
- `main.js`가 부르는 모든 `memo.*` 호출이 **존재하고**(예약이 아니고) 그 권한이 매니페스트에 선언돼 있다
- 선언했는데 한 번도 안 쓰는 권한이 없다
- `main.js`를 **실제 권한 게이트키퍼와 등록 수집기에 통과시켜 실행**했을 때 기대한 등록·호출이 일어난다

즉 이 예제들은 "예전에는 동작했던 코드"가 아니라 **지금 동작하는 것이 증명된 코드**다 — 다만 하나의 `memo.*` 호출을 어떻게 부르는지 보여 줄 뿐, 실제 기능이 여러 호출·설정·권한을 어떻게 엮는지는 보여 주지 않는다. 그건 번들 플러그인이 실사용 예다([아래](#실제-기능은-번들-플러그인을-보라) 참고).

::: info 이 페이지의 파일 링크
각 절의 `manifest.json`·`main.js` 링크는 앱 저장소에서 그대로 복사해 이 사이트가 서빙하는 **원본 파일**이다(문서 저장소에서 `npm run sync`로 갱신된다). 폴더 전체를 내려받으려면 GitHub 링크를 쓴다.
:::

## 예제 목록

| 예제(= 폴더 이름 = 매니페스트 `id`) | 무엇을 보여주나 |
| --- | --- |
| [example-starter](#example-starter) | 가장 작은 완본 — 등록 → `runtime.ready()` → `.catch`의 3단 골격 |
| [example-toolbar-button](#example-toolbar-button) | 툴바 버튼 + 바인딩된 `memo` + 설정 기본값 + 실패를 사용자에게 보이기 |
| [example-window-calls](#example-window-calls) | 여러 창-스코프 호출을 안전하게 순차 실행(왜 `Promise.all`+전역이 위험한지) |
| [example-settings-button](#example-settings-button) | 설정 폼의 액션 버튼(`type: "button"` → `commands.register`)과 창 없는 실행의 계약 |
| [example-note-picker](#example-note-picker) | `notes:all-read`(전체 노트 목록·읽기) 최소 사용례 |
| [example-headless-test](#example-headless-test) | 버튼 + 설정 + 이벤트 구독 — 헤드리스 하니스(`memo-plugin run`/`test`)로 앱 없이 테스트하는 법 |
| [example-scaffold-output](#example-scaffold-output) | `memo-plugin scaffold`가 그대로 낸 산출물 — `memo-plugin types`로 타입 동봉 워크플로 안내 |
| [example-network-fetch](#example-network-fetch) | `memo.network.fetch` 최소 사용례 — 도메인별 권한, https 전용·SSRF 차단·자격증명 미전달 |
| [example-note-append](#example-note-append) | `notes.write`(mode:`append`) 최소 사용례 — 비파괴 이어붙이기 |
| [example-status-menu](#example-status-menu) | `ui.addStatusItem`/`ui.updateStatusItem`/`ui.addMenuItem` 최소 사용례 |
| [language-pack-en](#language-pack-en) | `contributes.translations` 최소 사용례 — 선언형 전용 언어팩 템플릿 |

## 쓰는 법

1. 폴더를 통째로 복사한다.
2. `manifest.json`의 `id`·`name`·`summary`·`purpose`를 자기 것으로 바꾸고 **폴더 이름도 `id`와 같게** 맞춘다(설치된 플러그인은 `id` 이름의 폴더에 놓이고, 스캔이 폴더명≠id를 탈락시킨다). `id`는 전역 고유여야 한다.
3. **테마·배경·폰트·창 컨트롤 능력을 등록한다면 `kind`를 `"capability"`로 바꾼다.** 능력을 쓰지 않는 예제는 전부 `kind: "action"`이라, 그대로 두고 능력을 등록하면 런타임에서 전부 `WRONG_PLUGIN_KIND`로 거부된다(`lint`가 이것을 잡는다).
4. 편집기 자동완성: 각 예제의 `manifest.json`·`main.js`는 앱 저장소 안에 있는 동안만 유효한 **상대경로**로 정본 스펙을 가리킨다(`"$schema": "../../manifest.schema.json"`, `/// <reference path="../../api-reference.d.ts" />`). 폴더를 저장소 밖으로 복사하면 그 경로가 깨지므로, 복사한 폴더에서 저장소 루트 기준으로 `npm run plugin -- types <복사한 폴더>`를 돌려라 — [api-reference.d.ts](/plugin/api-reference.d.ts)·[manifest.schema.json](/plugin/manifest.schema.json)을 그 폴더에 실제로 복사하고 참조를 로컬 경로(`./plugin-api.d.ts`)로 갈아 끼운다(런타임에는 영향 없음).
5. 앱의 「설정 › 플러그인 › 로컬 폴더」로 그 폴더를 설치한다.
6. 저장소 루트에서 `npm run plugin -- lint <폴더>`로 자기 산출물을 검사한다(존재하지 않는 호출·미선언 권한·인자 개수·`kind` 게이트·**렌더 시점 게이트 권한** 등). `validate`는 매니페스트만 본다.

::: warning `--json`을 파싱한다면 `--silent`
기계가 파싱할 때(AI 에이전트·CI)는 **`npm run plugin --silent -- lint <폴더> --json`** — `--silent`가 없으면 npm 실행 배너(`> memo@0.1.0 plugin` 두 줄)가 JSON 앞에 붙어 `JSON.parse`가 죽는다. 배너를 아예 피하려면 `node src/cli/memo-plugin/cli.ts lint <폴더> --json`으로 직접 부른다.
:::

계약 전체(호출별 인자·반환·권한·오류 코드)는 [api-reference.json](/plugin/api-reference.json), 사람이 읽는 설명은 [저작 가이드](/plugin/authoring/)에 있다.

## example-starter

**예제: 스타터** — `==강조==`로 감싼 텍스트를 노란 형광펜 스타일로 그린다.

`kind: "action"` · 권한 `editor` · 설정 없음

memo 플러그인의 뼈대 3단을 보여 준다.

1. **등록** — `memo.editor.registerInlinePattern({ id, open, close, style })`
2. **마감 선언** — `memo.runtime.ready()`
3. **실패 기록** — `.catch`에서 `memo.runtime.log`

왜 이 3단인가:

- **등록은 부팅 시점에만 유효하다.** 등록은 `memo.runtime.ready()`를 부른 시점, 또는 부트스트랩의 조용-대기 폴백(미해결 호출이 0이 되고 한 틱 더, 상한 3초) 중 **먼저 오는 쪽**에 닫힌다. 폴백에 기대면 나중에 비동기 초기화(`settings.getAll().then(...)`)를 넣었을 때 조용히 등록이 누락될 수 있다.
- **`.catch`가 없으면 실패가 사라진다.** 플러그인은 불투명 origin iframe에서 도는 blob 스크립트라 devtools를 붙일 수 없다. reject된 Promise를 붙잡지 않으면 콘솔에도 아무것도 안 남는다(호스트가 브리지 거부를 별도로 기록해 「설정 › 플러그인 › 최근 오류」에 보여 주지만, 원인을 좁히는 것은 결국 저작자의 메시지다).
- **스타일은 구조화 값이다.** 문자열 CSS도 셀렉터도 줄 수 없다. 호스트가 값을 검증하고 `.cm-x-<plugin>-<pattern>` 규칙으로 주입한다.

파일: [manifest.json](/plugin/examples/example-starter/manifest.json) · [main.js](/plugin/examples/example-starter/main.js) · [GitHub 폴더](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-starter)

## example-toolbar-button

**예제: 툴바 버튼** — 노트 툴바에 📋 버튼을 단다. 누르면 지금 메모의 파일 경로를 클립보드에 복사하고 토스트로 알린다.

`kind: "action"` · 권한 `ui` · `settings` · `notes:read` · `clipboard` · 설정 `prefix`(text, 복사할 때 경로 앞에 붙일 문구)

- **`onClick(memo)` — 바인딩된 브리지.** 노트 창은 여러 개가 동시에 열린다. 호스트는 클릭마다 불투명 토큰을 발급하고, `onClick`의 **첫 인자로 오는 `memo`**가 그 토큰을 클로저에 물고 있다. 인자 이름을 `memo`로 두면 전역 `memo`를 가려서 본문 코드를 그대로 두고도 안전해진다. 전역 `memo`는 `.then`/`.catch`/`.finally` 체인과 브리지 호출의 직접 `await`까지만 정확하고, `Promise.all`·`setTimeout`·비-브리지 `await` 뒤에는 "마지막으로 클릭한 창"으로 폴백한다.
- **`null`을 인정하기.** 창-스코프 호출은 컨텍스트를 못 찾으면 오류 없이 `null`로 끝난다(임의 창을 타깃으로 삼는 것을 막기 위해 폴백하지 않는다). 성공과 구분되지 않으므로 반환값을 그냥 쓰면 `note.path`에서 죽는다.
- **실패를 두 곳에 남기기.** 사용자에게는 `ui.toast`, 기록에는 `runtime.log`. `e.code`는 기계용 안정 코드(`PERMISSION_UNGRANTED`·`UNKNOWN_CALL` 등)이고 `e.call`은 호출명이다. 한국어 문구(`e.message`)를 매칭하면 문구를 다듬는 순간 조용히 깨진다.
- **기본값은 매니페스트가 정본.** `settings.getAll()`은 매니페스트 `default`가 병합된 스냅샷을 돌려준다. `main.js`에 기본값을 다시 적으면 두 곳이 벌어진다.

파일: [manifest.json](/plugin/examples/example-toolbar-button/manifest.json) · [main.js](/plugin/examples/example-toolbar-button/main.js) · [settings.d.ts](/plugin/examples/example-toolbar-button/settings.d.ts) · [GitHub 폴더](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-toolbar-button)

## example-window-calls

**예제: 창-스코프 호출 잇기** — 툴바의 **H** 버튼을 누르면 머리말을 물어보고, 커서 위치에 `# 머리말`을 넣고, 글자를 5% 키운 뒤 결과를 알린다.

`kind: "action"` · 권한 `ui` · `editor` · `notes:write` · 설정 없음

창-스코프 호출 **네 개**(`ui.prompt` → `editor.insertText` → `editor.getFontDelta`/`setFontDelta` → `ui.toast`)를 한 창에서 순서대로 잇는 정본 형태다.

왜 어려운가: 호스트는 클릭마다 불투명 토큰을 발급해 "이 호출이 어느 창에서 나왔는가"를 되짚는데, **전역 `memo`**는 그 토큰을 최선 노력으로만 전파한다. 다음 경계에서 토큰이 유실되고 호스트는 "그 플러그인을 마지막으로 클릭한 창"으로 폴백한다.

- `Promise.all` / `Promise.race` / `Promise.allSettled` / `Promise.resolve(브리지호출)`로 감싼 뒤의 콜백
- `setTimeout` · `requestAnimationFrame` · DOM 이벤트 콜백 안의 호출
- 브리지가 아닌 프라미스(`await new Promise(...)`)를 기다린 **뒤**의 호출

창이 하나뿐이면 폴백이 우연히 맞아떨어져 **버그가 보이지 않는다.** 창을 두 개 열고 A에서 눌렀을 때 B에 삽입되는 것을 보고서야 알게 된다.

```js
// ❌ 전역 memo + Promise.all — 콜백 안에서 토큰이 유실된다
onClick: function () {
  Promise.all([memo.ui.prompt({ title: "머리말" }), memo.editor.getFontDelta()])
    .then(function (r) {
      memo.editor.insertText({ text: r[0] }); // 다른 창에 들어갈 수 있다
    });
}
```

```js
// ✅ 정본 — 인자가 전역을 가린다
onClick: function (memo) {
  memo.ui.prompt({ title: "머리말" })
    .then(function (title) {
      if (title === null) return null;        // 취소·컨텍스트 부재
      return memo.editor.insertText({ text: title });
    })
    .catch(function (e) { memo.runtime.log({ message: e.call + " → " + e.code }); });
}
```

그 밖에: `ui.prompt`는 취소 시 `null`, 창 컨텍스트가 없어도 `null`이라 단계마다 확인이 필요하다. `setFontDelta`는 클램프된 실제 값을 돌려주므로 요청값이 아니라 반환값을 토스트에 써야 표시가 정직해진다. `caret`은 삽입된 본문 안에서의 오프셋이다.

파일: [manifest.json](/plugin/examples/example-window-calls/manifest.json) · [main.js](/plugin/examples/example-window-calls/main.js) · [GitHub 폴더](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-window-calls)

## example-settings-button

**예제: 설정 화면 액션 버튼** — 설정 › 도구 › 이 플러그인 페이지에 「지금 메모 확인」 버튼을 놓는다. 누르면 확인을 한 번 받고, 지금 메모의 경로를 토스트로 알린다.

`kind: "action"` · 권한 `commands` · `notes:read` · `ui` · 설정 `whereAmI`(button, `command: "where-am-i"`, `confirm` 있음)

- **매니페스트 한 필드 + 명령 하나.** 설정 필드의 `command`와 `commands.register`의 `id`가 **글자 그대로 같아야** 한다. 버튼 전용 콜백 API는 없다 — 설정 버튼과 단축키가 같은 명령을 실행하므로 핸들러·권한 게이트·진단이 한 벌이다. 어긋나면 버튼은 뜨는데 눌러도 아무 일이 없고, `npm run plugin -- lint <폴더>`가 그 어긋남을 `UNKNOWN_COMMAND_ID`로 잡는다. `button`은 **값을 저장하지 않는 유일한 필드 타입**이다.
- **설정 창에는 메모가 없다.** 이 경로로 들어온 실행에는 창 컨텍스트가 없다 — 창-스코프 호출은 마지막으로 쓴 메모 창이 있으면 거기로 가고, 없으면 오류가 아니라 `null`이다. 그때는 토스트도 못 뜨므로 `memo.runtime.log`가 유일한 창구이고, 그 줄은 두 곳에서 보인다: 누른 직후 **버튼 아래 상태 줄**(설정 창이 클릭 뒤 최대 2초까지 지켜본다)과 「설정 › 플러그인 › 이 플러그인 › 최근 오류」. 그래서 설정 버튼에는 **창이 필요 없는 동작**이 가장 잘 맞는다(캐시 비우기, 값 다시 계산, 외부 상태 초기화).
- **`when`·`destructive` 대신 `confirm`.** `when`(메모 창의 상태)과 `destructive`(메모 창의 확인 팝업)는 판정·표시할 창이 없어 실행 거부 + 진단으로 끝난다. 되돌릴 수 없는 동작이면 설정 필드의 `confirm`으로 확인을 받아라 — 설정 창이 직접 띄운다.
- **설정 창은 완료를 기다리지 않는다.** 버튼을 누르면 "실행을 요청했어요"까지만 말하고 폼은 계속 살아 있다. 느린 플러그인이 설정 창을 인질로 잡을 수 없다는 뜻이고, 대신 **결과를 사용자에게 알리는 책임은 플러그인에게 있다**(토스트 또는 진단).

파일: [manifest.json](/plugin/examples/example-settings-button/manifest.json) · [main.js](/plugin/examples/example-settings-button/main.js) · [GitHub 폴더](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-settings-button)

## example-note-picker

**예제: 노트 골라 삽입** — 노트 툴바에 📚 버튼을 단다. 누르면 전체 노트 제목이 팝업으로 뜨고, 하나 고르면 그 노트의 본문이 지금 메모의 커서 위치에 삽입된다.

`kind: "action"` · 권한 `ui` · `notes:all-read` · `notes:write` · 설정 없음

- **`notes:all-read` — 전체 노트 컬렉션 읽기(민감 권한).** `notes.list()`는 `{ id, title, hidden, createdAt }`를, `notes.read({ id })`는 `{ id, content }`를 준다. `notes:read`(지금 열린 메모 + 제목 목록)와 별개 권한이다. 승인 문구 그대로 **숨긴 메모를 포함한 모든 메모**를 읽으므로, 사용자의 숨김 의도를 존중하려면 `hidden` 플래그로 걸러라(이 예제가 그렇게 한다).
- **목록은 메타만, 본문은 id로 한 건씩.** `notes.list`는 본문을 싣지 않는다(기본 500건, 상한 1000건 — 더 크면 `offset`으로 페이지). 고른 사이 노트가 지워졌으면 `e.code === "NOTE_NOT_FOUND"`로 거부된다 — 문구가 아니라 코드로 분기하라.
- **호스트 스코프 vs 창 스코프.** `notes.list`/`notes.read`는 호스트 스코프라 창 컨텍스트가 필요 없다. 반면 `ui.pickList`·`editor.insertText`는 창-스코프이므로 반드시 `onClick`의 첫 인자로 오는 바인딩된 `memo`로 부른다.
- **취소는 오류가 아니다.** `ui.pickList`는 취소(Esc·바깥 클릭) 시 `null`을 돌려준다. `catch`가 아니라 정상 분기로 조용히 끝낸다.

파일: [manifest.json](/plugin/examples/example-note-picker/manifest.json) · [main.js](/plugin/examples/example-note-picker/main.js) · [GitHub 폴더](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-note-picker)

## example-headless-test

**예제: 헤드리스 테스트 대상** — 툴바 버튼 하나(📌 `stamp-path`)와 이벤트 구독 하나(`note:saved`)를 등록한다. 버튼을 누르면 설정 `stamp`를 앞에 붙여 지금 메모의 경로를 클립보드에 복사하고, 메모가 저장되면 토스트로 알린다.

`kind: "action"` · 권한 `ui` · `settings` · `notes:read` · `clipboard` · 설정 `stamp`(text, 기본 `✓ `)

이 예제의 목적은 **플러그인을 앱 없이 테스트하는 법**을 보이는 것이다 — 앱 저장소 `src/plugin/test-host.ts`의 헤드리스 하니스가 저작자의 진짜 `main.js`를 **실제 권한 게이트키퍼와 등록 수집기에 통과시켜** 같은 프로세스에서 실행하므로, 버튼 클릭·설정 주입·창-스코프 호출·이벤트 발화를 코드로 단언할 수 있다.

| 무엇 | 어떻게 |
| --- | --- |
| 등록 조회 | `plugin.buttons` · `patterns` · `commands` · `subscriptions` · `theme` 등 |
| 실행 | `plugin.clickButton(id)` · `runCommand(id)` · `emitEvent(name)` |
| 창-스코프 호출 가로채 단언 | `plugin.calls` · `plugin.callsTo("ui.toast")` · `stub(call, 값\|함수)` |
| 설정 주입/조회 | `plugin.setSetting(k, v)` · `getSetting(k)` (또는 로드 시 `settings` 옵션) |
| 거부·마감 검사 | `plugin.rejections`(권한·인자 오류) · `plugin.ready`(runtime.ready 여부) |

::: info 무엇을 검사하지 못하나 (정직한 경계)
하니스는 **단일 창 컨텍스트**를 모델링한다. iframe·postMessage·CSP 격리 자체와 **다중 창 토큰 라우팅**("A 창에서 눌렀는데 B 창에 삽입")은 재현하지 않는다 — 그 경계는 앱 단위 테스트(`central-host.test.ts`)와 e2e가 지킨다. 하니스가 검증하는 것은 "무엇이 등록됐고, 클릭·이벤트가 어떤 호출 시퀀스를 냈고, 무엇이 권한·인자 때문에 거부됐는가"다.
:::

`events.on`의 `handler`도 `onClick`과 같은 규약이다 — 첫 인자는 그 이벤트가 난 창에 바인딩된 `memo`다. `note:saved` 같은 노트 이벤트는 이름별 추가 권한(`notes:read`)을 요구한다.

```js
memo.events.on({
  name: "note:saved", // 닫힌 열거 — 오타는 INVALID_ARGS로 거부된다
  handler: function (memo) {
    memo.ui.toast({ title: "저장됨" });
  },
});
```

파일: [manifest.json](/plugin/examples/example-headless-test/manifest.json) · [main.js](/plugin/examples/example-headless-test/main.js) · [settings.d.ts](/plugin/examples/example-headless-test/settings.d.ts) · [GitHub 폴더](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-headless-test)

## example-scaffold-output

**`memo-plugin scaffold` 산출물** — 손으로 쓴 예제가 아니라 실제 명령이 그대로 낸 결과물이다(도그푸딩).

```bash
npm run plugin -- scaffold example-scaffold-output --template=settings-driven --no-types
```

`kind: "action"` · 권한 `ui` · `settings` · 설정 `greeting`(text, 기본 "안녕하세요") · `style`(select, `formal`/`casual`)

- **scaffold는 생성 직후 스스로 검사한다.** 파일을 쓰고 끝나지 않고 마지막 단계로 **실물 `lint`를 자기 산출물에 돌려** 결과를 함께 보고한다. 템플릿에 버그가 있으면(존재하지 않는 호출, 미선언 권한, `.catch` 누락 등) 그 자리에서 오류로 드러난다.
- **`memo-plugin types`로 타입을 동봉한다.** 이 폴더는 `--no-types`로 만들어 다른 예제와 같은 3파일 구성을 유지한다. 편집기 자동완성을 받으려면 저장소 루트에서 `npm run plugin -- types docs/plugin/examples/example-scaffold-output`을 돌린다. 그러면 두 파일이 생긴다.
  - **`settings.d.ts`** — `manifest.json`의 `settings[]`에서 유도한 타입. `greeting: string`, `style: "formal" | "casual"`(옵션의 **value** 리터럴 유니온 — 라벨이 아니다). `getAll()`은 `Record<string, unknown>`을 돌려주므로 `main.js`에서 `unknown`을 한 번 거쳐 이 타입으로 좁혀 쓴다(생성된 `settings.d.ts` 헤더에 그대로 베낄 스니펫이 들어 있다).
  - **`plugin-api.d.ts`** — 앱 저장소의 `docs/plugin/api-reference.d.ts` 그대로 복사본. `main.js` 첫 줄에 `/// <reference path="./plugin-api.d.ts" />`가 자동으로 붙는다.
- 그 두 파일을 폴더에 커밋해 두지 않는 이유: `plugin-api.d.ts`는 앱이 진화할 때마다 함께 바뀌는 **움직이는 목표**라 박아 두면 언젠가 낡는다. 그 낡음은 `memo-plugin validate`가 `PLUGIN_API_DTS_STALE` 경고로 잡는다.

같은 명령으로 템플릿 3개를 더 받을 수 있다.

```bash
npm run plugin -- scaffold my-plugin --template=inline-pattern    # 가장 작은 완본(등록 하나)
npm run plugin -- scaffold my-plugin --template=toolbar-button    # 툴바 버튼 + 바인딩된 memo
npm run plugin -- scaffold my-plugin --template=command           # 버튼 없는 명령(단축키 전용)
```

파일: [manifest.json](/plugin/examples/example-scaffold-output/manifest.json) · [main.js](/plugin/examples/example-scaffold-output/main.js) · [GitHub 폴더](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-scaffold-output)

## example-network-fetch

**예제: 네트워크 요청** — 툴바 버튼 하나(🌐)를 등록한다. 누르면 `https://api.github.com/zen`에 GET 요청을 보내(호스트가 대신 전송), 받은 한 줄을 지금 노트의 커서 위치에 삽입한다.

`kind: "action"` · 권한 `ui` · `notes:write` · `network:api.github.com` · 설정 없음

- **네트워크는 도메인별 권한이다.** `network:api.github.com`을 선언·부여받아야 그 호스트로만 나갈 수 있다 — URL의 호스트가 곧 필요한 권한이다.
- **샌드박스는 네트워크에 직접 닿지 못한다.** 호스트(Rust)가 대신 fetch하고 응답을 돌려주므로 모든 방어를 호스트가 소유한다.
  - **https 전용** — http·file 등은 `NETWORK_SCHEME`으로 거부.
  - **SSRF 차단** — 사설/내부 IP·링크로컬·클라우드 메타데이터로 해석되면 `NETWORK_BLOCKED`.
  - **리다이렉트 미추적** — 3xx는 그대로 반환(따라가면 검사를 우회하므로). 새 URL로 다시 부르면 그 URL도 도메인 승인·SSRF 검사를 다시 받는다.
  - **자격증명 미전달** — 앱 쿠키·인증 헤더를 싣지 않는다. 요청 헤더의 Host·Cookie·Authorization 등은 호스트가 떼어낸다.
  - **상한** — 응답 5MiB(`NETWORK_TOO_LARGE`)·요청 30초(`NETWORK_TIMEOUT`).
- **응답은 `{ status, headers, body }`.** `status`는 3xx도 그대로이니 직접 확인한다. `headers`는 `{ name, value }` 배열(중복 보존), `body`는 문자열(최대 5MiB).
- **실패는 code로 분기한다** — `NETWORK_BLOCKED`·`NETWORK_TIMEOUT`·`NETWORK_TOO_LARGE`·`NETWORK_DNS`·`NETWORK_METHOD` 등. 한국어 문구(`err.message`)를 매칭하지 마라.

```js
memo.network.fetch({
  url: "https://api.example.com/v1/x", // https만. 이 호스트의 network:<호스트> 권한 필요
  method: "POST", // 생략하면 GET. GET·POST·PUT·PATCH·DELETE·HEAD만
  headers: [{ name: "Accept", value: "application/json" }], // 응답과 같은 배열 형태
  body: JSON.stringify({ a: 1 }), // 문자열만(객체는 직접 stringify)
});
```

앱에 설치해 확인하려면 「설정 › 플러그인 › 로컬 폴더」로 이 폴더를 설치하고, 승인 화면에서 "api.github.com 네트워크"를 승인한다.

파일: [manifest.json](/plugin/examples/example-network-fetch/manifest.json) · [main.js](/plugin/examples/example-network-fetch/main.js) · [GitHub 폴더](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-network-fetch)

## example-note-append

**예제: 현재 노트에 추가** — 툴바 버튼을 누르면 지금 열려 있는 노트 끝에 타임스탬프 한 줄을 **비파괴로** 이어붙인다.

`kind: "action"` · 권한 `ui` · `notes:read` · `notes:write` · 설정 없음

- **`notes.write` append** — 본문 끝에 이어붙인다. 데이터를 잃지 않는 저마찰 기본 모드다(`overwrite`는 통째로 덮되 Rust가 덮기 전에 이전 본문을 복구 슬롯에 스냅샷한다. 이 예제는 안전한 append만 쓴다).
- **호스트 스코프 × 창 스코프 잇기** — 대상 노트 id는 창-스코프 호출(`notes.current`)에서 얻고, 쓰기(`notes.write`, 호스트 스코프)는 그 id로 한다. 둘을 한 `onClick` 안에서 잇는다.
- **바인딩된 `memo`** — `onClick(memo)`의 첫 인자를 써서 "클릭한 그 창"의 노트를 가리킨다.
- **열린 노트 안전** — 이 쓰기가 열려 있는 노트를 바꾸면 호스트가 그 창을 디스크에서 다시 읽어 반영한다(낡은 버퍼가 다음 자동저장에서 이 추가분을 덮지 않게).

```bash
npm run plugin -- run   docs/plugin/examples/example-note-append
npm run plugin -- test  docs/plugin/examples/example-note-append --click=append-stamp \
  --stub=<{"notes.current": {"id":"n1","path":"/notes/n1.md","content":""}} 파일>
```

파일: [manifest.json](/plugin/examples/example-note-append/manifest.json) · [main.js](/plugin/examples/example-note-append/main.js) · [GitHub 폴더](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-note-append)

## example-status-menu

**예제: 상태 아이템 + 컨텍스트 메뉴** — 툴바에 상태 아이템 하나를 띄우고, 우클릭 메뉴 항목을 누를 때마다 카운터를 올려 그 값을 갱신한다.

`kind: "action"` · 권한 `ui`(하나뿐) · 설정 없음

- **`ui.addStatusItem`** — 툴바에 라이브 텍스트 아이템을 등록한다(호스트 스코프 — 스냅샷에 모여 모든 창의 툴바에 뜬다).
- **`ui.updateStatusItem`** — 그 아이템의 텍스트를 갱신한다. **창-스코프**다: 값이 창마다 다를 수 있어 갱신은 그 갱신을 낳은 창으로 위임된다 → `run`이 받은 **바인딩된 memo**로 부른다.
- **`ui.addMenuItem`** — 우클릭(컨텍스트) 메뉴 항목. `run`은 필수이고, 첫 인자는 바인딩된 memo, 둘째 인자는 `payload`다. `when`을 생략하면 항상 표시되고, 창 상태 두 키(`note.isEmpty`·`note.hasSelection`)로 좁힐 수 있다.

`payload.selectedText`(선택 텍스트)는 이 예제가 쓰지 않으므로 `notes:read`를 선언하지 않는다 — 선택 텍스트를 쓰려면 `notes:read`를 선언·부여받아야 그 필드가 채워진다.

이 예제를 사이드로드(「설정 › 플러그인 › 로컬 폴더」)로 설치하면 커뮤니티 플러그인으로 실행되므로 `bump` 메뉴 항목이 노트 우클릭 메뉴에 실제로 나열되고 눌러진다(빌트인 번들만 그 자리에서 빠진다).

```bash
npm run plugin -- run   docs/plugin/examples/example-status-menu
npm run plugin -- test  docs/plugin/examples/example-status-menu --menu=bump
```

파일: [manifest.json](/plugin/examples/example-status-menu/manifest.json) · [main.js](/plugin/examples/example-status-menu/main.js) · [GitHub 폴더](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-status-menu)

## language-pack-en

**언어팩 템플릿(영어 예시)** — `contributes.translations` 하나로 로케일을 공급하는 **선언형 전용** 예제. 이 저장소에서 유일하게 실행할 JS가 없는 플러그인이다.

`kind: "capability"` · 권한 `i18n` · `contributes.translations`(대표 키 5개만) · `main.js`는 공백 한 줄

::: warning 문서 전용 템플릿
영어는 앱에 **번들 언어팩**으로 함께 실린다([`src/plugin/builtin/language-packs/language-pack-en`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/language-packs/language-pack-en)). 이 폴더는 그 원천이 아니라 **언어팩을 어떻게 만드는지 보여 주는 축약 템플릿**이고, 어떤 테스트도 픽스처로 쓰지 않는다. `locale`이 `"en"`이라 실제 앱에 설치해도 조용히 무시된다 — `ko`(기준 언어)와 번들 팩이 등록한 `en`은 보호 집합이라 서드파티가 덮어쓸 수 없다.
:::

- **언어팩은 능력(capability)이다.** `kind: "capability"` + `permissions: ["i18n"]`가 있어야 수집된다 — 테마·배경·폰트·창 컨트롤과 같은 게이트다. 다만 **어긋나도 오류가 뜨지 않는다**: 이 선언을 읽는 것은 브리지 게이트키퍼가 아니라 코어(Rust)이고, 자격이 없는 플러그인은 그냥 수집 대상에서 빠진다. 그래서 `lint`가 실질적인 안전망이다.
- **`main.js`는 공백 하나(개행)뿐이다.** `entry` 필드 자체는 필수라 파일은 있어야 하지만, **내용이 공백뿐**이면 호스트는 이 플러그인의 샌드박스(iframe)를 아예 띄우지 않는다. 주석만 있는 파일은 "공백뿐"이 아니라 이 최적화를 못 받는다(트리밍만 보는 얕은 판정이라 그렇다).
- **호스트도 샌드박스도 이 데이터를 만지지 않는다.** 코어(Rust)가 설치 매니페스트를 직접 스캔해 각 창에 공급하므로, 창이 첫 화면을 그리기 **전에** 이미 그 언어로 뜬다.
- **콘텐츠 검증은 수집이 아니라 소비 시점(각 창)에** 일어난다. `entries`의 각 키는 그 창의 ko 사전과 대조돼, (1) ko에 없는 키는 조용히 버려지고 (2) `{플레이스홀더}` 집합이 ko 문장과 다른 키만 그 키 하나만 거부된다 — 언어팩 하나의 실수가 로드 전체를 막지 않는다.

### 나만의 언어팩 만들기

1. 이 폴더를 통째로 복사하고 `manifest.json`의 `id`·`name`을 바꾼다(폴더 이름도 `id`와 같게). `locale`도 목표 언어(en 이외)로 바꾼다 — 예: 프랑스어라면 `"fr"`.
2. 앱 저장소의 `src/i18n/ko.json`을 기준으로 `entries`를 채운다 — **키는 그대로**, 값만 옮긴다. 이 예제의 5개 키는 시작점일 뿐이고, 실전 언어팩은 ko.json이 가진 키 전부를 채워야 커버리지가 100%가 된다(완성형 예: 번들 영어 팩).
   - `{이름}` 형태의 플레이스홀더는 이름까지 **정확히** 같아야 한다(순서는 상관없다). 하나라도 빠지거나 오타가 나면 그 키만 등록에서 빠지고 나머지는 살아남는다.
   - ko에 없는 키를 추가해도 무시된다.
   - 조사 병기(`…을(를)`)처럼 한국어 전용 표기는 대상 언어의 자연스러운 어순으로 풀어 쓴다.
3. `locale`은 BCP47 소문자 단순형(`en`·`en-us`·`pt-br`)만 허용된다. `label`은 언어 드롭다운에 보일 표시 이름이다(빈 문자열 불가).
4. 등록할 JS가 정말 없다면 `entry`가 가리키는 파일을 **공백(개행 하나)만으로** 둔다 — 그러면 샌드박스가 뜨지 않는다.
5. 저장소 루트에서 `npm run plugin -- lint <폴더>`로 검사한다 — `entries`의 항목별 유효성은 런타임 소비 시점 검증(ko 대조)이라 lint가 대신 잡지 못한다. 실제로 화면이 그 언어로 뜨는지는 앱을 켜고 「설정 › 언어」의 언어 드롭다운에서 바꿔 확인하는 것이 정본이다.

계약 전문은 [manifest.schema.json](/plugin/manifest.schema.json)의 `contributes.translations`, 사람이 읽는 설명은 [저작 가이드](/plugin/authoring/)의 「언어팩」 절, UI 문자열 규약(키 형식·조사 병기·폴백 체인)은 [i18n 규약](/contributing/i18n)을 참고한다.

파일: [manifest.json](/plugin/examples/language-pack-en/manifest.json) · [main.js](/plugin/examples/language-pack-en/main.js) · [GitHub 폴더](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/language-pack-en)

## 실제 기능은 번들 플러그인을 보라

여기 예제는 API 하나씩만 최소로 보여 준다. **여러 호출·설정·권한이 실제로 어떻게 엮이는지는 [`src/plugin/builtin/plugins`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins)의 번들 19개를 봐라** — 도그푸딩되고(노트랑 앱 자체가 이 플러그인들로 돈다) 테스트·드리프트 가드로 매 커밋 최신 유지되는 **살아있는 실사용 예**다.

| 무엇 | 번들 플러그인 |
| --- | --- |
| 인라인 패턴 | `wikilink` · `kbd` |
| 툴바 버튼 + 설정 | `template` · `copy-ai-prompt` |
| 창 컨트롤 | `transparency` |
| 블록 임베드 | `youtube-embed` |
| 상태 아이템 | `word-count` |

::: warning 번들은 복사용 골격이 아니다
번들은 예제와 목적이 달라 그대로 복사하기엔 잡음이 섞여 있다 — 플랫폼 게이트·능력 선언 같은 앱 전용 배선이 들어 있고, `.catch()`를 건 것이 하나도 없어 실패가 조용하다. **복사해서 시작할 골격은 위 최소 예제, 실제로 어떻게 짜는지 읽을 참고는 번들** — 이 둘을 나눠 써라.
:::

사용자 관점의 번들 플러그인 설명은 [번들 플러그인](/guide/bundled-plugins)에 있다.
