---
title: 'notes · network · 능력 등록'
description: '노트 읽기·쓰기, 클립보드, 호스트가 대신 보내는 네트워크 요청, 그리고 테마·배경·폰트·창 컨트롤 능력 등록을 다룬다.'
---

# notes · network · 능력 등록

## settings (`settings`) · notes (`notes:read`) · clipboard (`clipboard`)

```js
const tmpl = await memo.settings.get({ key: "template" }); // 매니페스트 settings 키
await memo.settings.set({ key: "template", value: "{path}" });

// 선언된 모든 키를 한 번에(기본값 병합된 스냅샷) — 키 이름을 하나씩 맞출 필요가 없다.
const cfg = await memo.settings.getAll(); // { template: "{path}", ... }
// list 타입은 배열로 온다. 쓸 때도 배열 그대로 — 직렬화는 호스트가 한다.
const items = await memo.settings.get({ key: "templates" }); // [{ name, body }, ...]
await memo.settings.set({
  key: "templates",
  value: items.concat([{ name: "새것", body: "본문" }]),
});

const note = await memo.notes.current(); // { id, path, content } | null   + notes:read
if (note !== null) await memo.clipboard.write({ text: note.path }); // + clipboard

// 현재 노트를 복제(내용·설정 override 동일)해 새 노트 창을 연다 — 복제/열기는 네이티브가 수행.
await memo.notes.duplicate(); // + notes:write   (복제 플러그인 참고)

// 이 메모만의 옵션(배경·글자 크기·투명도·핀 등)을 전역 기본값으로 되돌린다 — 실제 초기화
// (override 비우기·재적용·툴바 재동기화·영속화 + 확인 다이얼로그)는 네이티브가 수행한다.
// **이름은 복수형** `memo.notes.resetOptions()` 하나뿐이다(단수 `memo.note.resetOptions()`는
// 게이트에 없어 UNKNOWN_CALL — 옵션 초기화 플러그인 참고).
await memo.notes.resetOptions(); // + notes:write
```

## 전체 노트 읽기 (`notes:all-read`)

`notes:read`가 여는 것은 「지금 열린 메모 + 전체 제목 목록」까지다. **컬렉션 전체**(전체 검색·
백링크·통계·데일리 노트류)가 필요하면 별도 민감 권한 `notes:all-read`를 선언한다 — 승인 문구
그대로 "숨긴 메모를 포함한 모든 메모의 제목과 내용"이 열리므로, 정말 필요한 플러그인만
요구해라.

```js
// 1) 목록 — 메타만 온다(본문 없음). 호스트 스코프라 창 컨텍스트가 필요 없다.
const notes = await memo.notes.list(); // [{ id, title, hidden, createdAt }]
// 숨긴 노트도 포함돼 온다 — 사용자의 숨김 의도를 존중하려면 걸러라.
const visible = notes.filter(function (n) {
  return !n.hidden;
});

// 2) 본문 — id 하나로 한 건씩 읽는다(컬렉션 전체 본문을 한 번에 나르는 API는 없다).
const note = await memo.notes.read({ id: visible[0].id }); // { id, content }
```

- `list`는 기본 500건, 상한 1000건이다(초과 요청은 1000으로 클램프). 더 큰 컬렉션은
  `offset`으로 페이지를 넘긴다: `memo.notes.list({ limit: 1000, offset: 1000 })`.
- `read`의 id는 `list`가 돌려준 **불투명 식별자**다 — 경로가 아니고, 존재하지 않는 id는
  `code: "NOTE_NOT_FOUND"`로 reject된다(고른 사이 노트가 지워진 경우 — 목록을 다시 읽어라).
  동작하는 전체 예제: [`docs/plugin/examples/example-note-picker`](/plugin/examples#example-note-picker) —
  목록에서 골라 그 본문을 커서에 삽입한다.

### notes.write — 열려 있지 않은 노트에 쓰기 (`notes:write`)

`editor.insertText`가 **열린 창의 커서**에 쓰는 것과 달리, `memo.notes.write`는 `notes.list`로 찾은
**임의 id의 노트**를 직접 쓴다(창 컨텍스트가 필요 없는 호스트 스코프 — `notes.list`/`notes.read`와
같은 결). 권한은 `editor.insertText`와 **같은 `notes:write`**다(별도 권한을 새로 만들지 않았다).

`mode`가 파괴성을 가른다:

- **`append`(생략 시 기본)** — 본문 끝에 이어붙인다. 비파괴 · 저마찰.
- **`overwrite`** — 본문을 통째로 덮는다. 파괴적이지만, 호스트가 덮기 **전에** 이전 본문을 앱
  소유 **복구 슬롯에 스냅샷**하므로 되돌릴 수 있다(memo에는 undo도 휴지통도 없어 이 스냅샷이
  유일한 안전망이다 — 복구는 앱이 소유하고, 플러그인에 스냅샷 접근 API는 열지 않았다).

`id`는 `notes.list`가 준 **불투명 식별자**여야 한다 — 경로 형태(구분자·`..`·`:`)면 `INVALID_ARGS`로
거부된다(경로 해석은 호스트 독점, vault 밖 접근 차단). 없는 id는 `NOTE_NOT_FOUND`.

```js
// 열려 있지 않은 노트 끝에 한 줄 덧붙인다(비파괴).
await memo.notes.write({
  id: "노트id",
  content: "\n덧붙일 줄",
  mode: "append",
});

// 통째로 덮어쓴다 — 덮기 전 이전 본문이 복구 슬롯에 스냅샷된다.
await memo.notes.write({
  id: "노트id",
  content: "새 전체 본문",
  mode: "overwrite",
});
```

## 네트워크 (`network:<도메인>`) — 호스트가 대신 보내는 https 요청

`memo.network.fetch`는 외부 서버에 https 요청을 보낸다. **샌드박스는 네트워크에 직접 닿지
못하므로 호스트(Rust)가 대신 요청하고 응답을 돌려준다.** 그래서 승인 단위가 **도메인**이다:
URL의 호스트마다 `network:<호스트>`를 따로 선언·부여해야 하고(예 `network:api.github.com`),
선언 밖 호스트로는 나갈 수 없다.

```js
const res = await memo.network.fetch({
  url: "https://api.github.com/zen", // https만. 이 호스트의 network:<호스트> 권한 필요
  method: "POST", // 생략하면 GET. GET·POST·PUT·PATCH·DELETE·HEAD만
  headers: [{ name: "Accept", value: "application/json" }], // 요청·응답 모두 { name, value }[]
  body: JSON.stringify({ a: 1 }), // 문자열만(객체는 직접 stringify)
});
// res = { status, headers: [{ name, value }], body }
// 리다이렉트는 따라가지 않는다 — 3xx면 status가 3xx이고 Location이 headers에 온다.
if (res.status >= 200 && res.status < 300) {
  // res.body는 문자열(최대 5MiB)
}
```

호스트가 강제하는 것(플러그인이 우회할 수 없다):

- **https 전용**(`NETWORK_SCHEME`) · **허용 메서드 6종**(`NETWORK_METHOD`).
- **SSRF 차단** — 사설/내부 IP·링크로컬·클라우드 메타데이터(169.254.169.254 등)로 해석되는
  주소는 `NETWORK_BLOCKED`으로 거부한다. DNS로 해석한 IP를 핀해 리바인딩도 막는다.
- **리다이렉트 미추적** — 3xx를 그대로 반환한다(따라가면 검사를 우회하므로). 새 URL로 다시
  부르면 그 URL도 도메인 승인·SSRF 검사를 처음부터 다시 받는다.
- **자격증명 미전달** — 앱 쿠키·인증 없이 새 요청으로 나간다. 요청 헤더의 `Host`·`Cookie`·
  `Authorization` 등은 호스트가 떼어낸다(자격증명 주입·핀 우회 차단).
- **상한** — 응답 5MiB(`NETWORK_TOO_LARGE`) · 요청 30초(`NETWORK_TIMEOUT`).

실패는 항상 `err.code`로 분기하라(한국어 문구가 아니라). 동작하는 전체 예제:
[`docs/plugin/examples/example-network-fetch`](/plugin/examples#example-network-fetch) — 공개 API의
응답 한 줄을 커서에 삽입한다.

## theme (`theme`) · background (`background`) · font (`font`)

```js
memo.theme.register({
  // hex만. 의미색(accent·danger·warning)은 라이트/다크 공통 단일 값.
  // 표면색(surface·card·border·text·panel·panel-text)은 라이트(`<key>`)와 다크(`<key>-dark`)를
  // 따로 준다(크롬이 시스템 외관을 따르므로). 안 준 토큰은 CSS 폴백을 쓴다.
  // panel·panel-text는 노트 목록·검색 패널 창 전용 배경/글자색이다(설정 창은 surface·text).
  tokens: {
    accent: "#37506a",
    danger: "#c0392b",
    warning: "#b7791f",
    surface: "#fbfbf8",
    "surface-dark": "#1f1f1f",
    card: "#ffffff",
    "card-dark": "#2b2b2b",
    border: "#dcdcd6",
    "border-dark": "#454545",
    text: "#1f2328",
    "text-dark": "#ededed",
    panel: "#fbfbf8",
    "panel-dark": "#1f1f1f",
    "panel-text": "#1f2328",
    "panel-text-dark": "#ededed",
  },
});
memo.background.register({
  swatches: ["#e5dbc3", "#fdf6e3"],
  autoTextContrast: true,
});
memo.font.register({
  families: [
    { label: "세리프", stack: "Georgia, 'Times New Roman', serif" }, // stack은 CSS 폰트 스택
  ],
  includeSystem: true, // OS에 설치된 글꼴도 후보에 넣는다(목록은 호스트가 열거)
});
```

> **테마 샌드박스 제약**: 활성 테마로 선택된 플러그인은 다른 코드 플러그인과 다른(더 좁은)
> 실행 경로를 탄다 — 그 경로에서 실행되는 호출은 **`theme.register` 하나뿐**이다. 그 밖의
> 호출은 매니페스트에 권한을 선언해 게이트를 통과시켜도
> `테마 플러그인은 theme.register만 사용할 수 있습니다: <호출명>` 오류로 **거부된다**
> (`background.register`·`font.register`·`editor.*`·`window.register` 같은 순수 등록 호출도
> 예외가 아니다 — 테마 샌드박스는 등록을 수집한 즉시 폐기되므로 상주 능력을 실을 자리가 없다).
> 권한 문제가 아니라 테마 실행 경로의 구조적 제약이니, 테마는 색 토큰만 등록하는 순수 선언
> 코드로 작성하라.
>
> 배경·폰트 능력을 함께 내고 싶으면 **별도 플러그인으로 나눠** 「플러그인」 목록에서 켜라 —
> 위 `background.register`/`font.register` 예제는 (테마가 아닌) 일반 코드 플러그인의 실행
> 경로에서 동작하는 호출이다.

테마는 `theme` 권한만 선언하는 저위험 코드 플러그인이다([`SJ_D`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/themes/SJ_D/) 참고).
배경([`background`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/background/))·폰트([`font`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/font/))도 같은 결의 선택형 능력 번들이다 — 각각 노트 배경 스와치와 설정 폰트 피커 후보를 공급하고, 플러그인을 끄면 그 능력이 사라진다(고정 배경·시스템 폰트). `font`의 `stack`은 등록 시점에 CSS 이탈 문자(`;{}<>\`)를 걸러 스타일 인젝션을 막는다.

배경·창 컨트롤과 달리 **폰트는 여러 플러그인이 함께 공급한다** — 후보는 등록 순서를 보존한 합집합이고, 같은 `stack`은 먼저 등록한 쪽만 남는다. 빌트인 「폰트」를 끄지 않아도 외부 폰트 플러그인의 후보가 그대로 붙는다.

`includeSystem: true`는 **목록이 아니라 스위치**다 — OS에 설치된 글꼴을 훑는 일과 그 출처 표시(설치 글꼴인지·한글을 담았는지·지역화 이름이 무엇인지)는 호스트가 한다. 그래야 설정 피커가 「기본」·「한글」·「설치된 글꼴」 구역을 믿고 나눌 수 있고, 수백 벌짜리 목록이 샌드박스 경계를 왕복하지 않는다. 같은 이유로 항목에 `system`·`korean`·`alias`를 직접 넣어도 등록 시점에 **떼어낸다**(호스트 소유 필드).

설치 글꼴의 이름은 폰트 파일의 영문 이름을 쓴다(CSS가 매칭하는 정규 이름). 지역화 이름은 `alias`로 따로 들고 있다가 **검색에만** 쓴다 — 그래야 "NanumGothic"으로 보이는 줄이 "나눔"으로도 걸린다.

## window (`window-control`)

```js
// 노트 툴바의 창 컨트롤(투명도 슬라이더·항상 위 토글·모든 데스크탑 토글)을 "제공"하는 능력 선언.
// 컨트롤 id만 선언하고, 실제 창 제어(투명도 적용 등)는 네이티브 노트 창이 수행한다.
memo.window.register({ controls: ["transparency"] }); // transparency | always-on-top | all-desktops
```

> **혼동 주의**: `memo.window.register`(단수 `window`)와 `memo.windows.open`(복수 `windows`)은
> 이름이 한 글자 차이지만 완전히 다른 API다. `window.register`는 "이 창 컨트롤을 제공한다"는
> 저위험(`window-control`) 선언이고, `windows.open`은 "임의 창을 연다"는 민감(`windows`) 권한이며
> 아직 브리지에 배선되지 않은 예약 호출이다(위 호출 표의 「상태」 열 참고). 오타·자동완성으로
> 서로 바꿔 쓰면 의도와 다른 권한 검사 경로를 타거나 조용히 거부되니 철자를 확인하라.

투명도·항상 위·모든 데스크탑은 각각 **토글 가능한 능력 번들**이다([`transparency`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/transparency/)·[`always-on-top`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/always-on-top/)·[`all-desktops`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/all-desktops/)) — 켜면 그 컨트롤이 노트 툴바에 나타나고, 끄면 사라지며 기능이 기본값으로 되돌아간다(배경·폰트와 같은 결). 투명도·모든 데스크탑은 macOS `NSWindow`에 의존하므로 `platforms: ["macos"]`로 선언한다(다른 OS에서 자동 비활성).
