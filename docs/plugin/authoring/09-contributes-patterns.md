---
title: 'contributes · 인라인 패턴 · 보안 모델'
description: 'JS 없이 매니페스트만으로 하는 등록(contributes·언어팩), 인라인 패턴의 모양·클릭 동작·스타일, 샌드박스가 막는 것들이다.'
---

# contributes · 인라인 패턴 · 보안 모델

## 매니페스트 선언형 기여 — `contributes`

JS 없이 **매니페스트만으로** 하는 등록이다.

```jsonc
{
  "id": "my-plugin",
  "entry": "main.js",
  "permissions": ["editor"], // 선언형이어도 권한은 그대로 필요하다
  "contributes": {
    "inlinePatterns": [
      {
        "id": "hl",
        "open": "==",
        "close": "==",
        "style": { "fontWeight": "700" },
      },
    ],
    "completions": [{ "id": "wiki", "trigger": "[[", "wrap": "[[%]]" }],
    "blockEmbeds": [/* editor.registerBlockEmbed의 인자와 동일 */],
    "windowControls": ["transparency"], // window.register({controls}) — window-control + kind:"capability"
  },
}
```

| 종류             | 대응 호출                      | 필요 권한                               |
| ---------------- | ------------------------------ | --------------------------------------- |
| `inlinePatterns` | `editor.registerInlinePattern` | `editor`                                |
| `completions`    | `editor.registerCompletion`    | `editor`                                |
| `blockEmbeds`    | `editor.registerBlockEmbed`    | `editor`(+ 렌더 시 `embed:<도메인>`)    |
| `windowControls` | `window.register`의 `controls` | `window-control` + `kind: "capability"` |
| `translations`   | **없음**(코어가 직접 읽는다)   | `i18n` + `kind: "capability"`           |

위 넷은 **대응 호출의 인자와 필드가 완전히 같다**. `translations`만 성격이 다르므로 아래에서
따로 설명한다.

- 호스트는 `main.js` 실행이 끝난 뒤 **같은 게이트키퍼·같은 검증기**로 이 데이터를 등록한다.
  권한이 없으면 선언형도 똑같이 거부된다.
- 같은 id가 매니페스트와 `main.js` 양쪽에 있으면 **매니페스트가 이긴다**(정적 검증을 통과한 쪽이
  정본). 대체된 사실은 진단 채널에 남는다.
- 기여가 전부 여기 있고 `entry` 파일이 비어 있으면 호스트는 **샌드박스를 아예 띄우지 않는다**
  (부팅 비용 0 · JS 타이밍 실패 모드 0).
- 모르는 종류(오타 포함)는 매니페스트를 거부하지 않고 무시하되 진단과
  `npm run plugin -- validate <폴더>`가 표면화한다.
- **제외된 것과 이유**: `background`(FirstWins)·`font`(스택 선착순)는 병합이 등록 **순서**에
  의존하고, 툴바 버튼·명령은 핸들러 함수가 필요해 JSON으로 표현할 수 없다.

### 언어팩 — `contributes.translations`

앱 화면 문구(`src/i18n/ko.json`의 키)를 다른 언어로 제공한다. **선언이 유일한 계약이다 —
대응하는 런타임 등록 API는 없다.** 언어팩의 실체는 코드가 아니라 사전 데이터라, 코어가
설치 매니페스트를 직접 읽어 각 창에 공급한다(플러그인 샌드박스도 호스트도 경로에 없다 —
그래서 첫 화면이 그려지기 전에 이미 그 언어로 뜬다).

```jsonc
{
  "id": "language-pack-fr",
  "entry": "main.js", // 비워 두라 — 실행할 코드가 없다
  "kind": "capability",
  "permissions": ["i18n"],
  "contributes": {
    "translations": [
      {
        "locale": "fr", // BCP47 소문자 단순형(fr · pt-br). 대문자·언더스코어는 거부
        "label": "Français", // 언어 드롭다운에 그대로 보일 이름
        "entries": { "panel.search.placeholder": "Rechercher" },
      },
    ],
  },
}
```

- **수집 조건은 넷이다**(하나라도 어긋나면 **오류 없이 그냥 수집되지 않는다** — 반드시
  `npm run plugin -- lint <폴더>`로 미리 확인하라): 플러그인이 켜져 있을 것 · 현재 OS를
  지원할 것(`platforms`) · `kind: "capability"` · `i18n` 권한 선언.
- `entries`는 키→문장 평탄 맵, 직렬화 **256KB** 이내. 값이 문자열이 아닌 키는 그 키만 버려진다.
- **콘텐츠 검증은 소비 시점**이다: 각 창이 기준 언어(ko) 사전과 대조해, ko에 없는 키와
  `{플레이스홀더}` 집합이 다른 문장은 **그 키만** 조용히 버린다 — 한 문장의 실수가 팩 전체를
  죽이지 않는다. 항목(`translations[]`의 한 원소) 하나가 형식을 어겨도 그 항목만 건너뛴다.
- **덮어쓸 수 없는 코드**: `ko`(기준 언어)와, 앱에 내장돼 **켜져 있는** 언어팩의 코드(예: `en`).
  사용자가 내장 팩을 끄면 그 코드는 풀리므로 커뮤니티 팩이 대신 채울 수 있다.
- 같은 코드를 여러 팩이 공급하면 플러그인 id 사전순으로 **뒤가 앞을 키 단위로 덮는다**(LastWins).
- 키 목록의 정본은 앱 저장소의 `src/i18n/ko.json`이고, 살아 있는 예제는
  `docs/plugin/examples/language-pack-en/`이다.

---

## 인라인 패턴 — 모양과 클릭 동작

패턴은 **두 토막**(`open`…`close`)이 기본이고, `mid`를 주면 **세 토막**(`open`…`mid`…`close`)이 되어 캡처가 둘 생긴다. `[텍스트](url)`처럼 **보여 줄 글자와 클릭 대상이 다른 토막에 있는** 모양이 이렇게 표현된다.

| 필드     | 뜻                                                                  |
| -------- | ------------------------------------------------------------------- |
| `mid`    | 중간 구분자(선택). 주면 세 토막이 된다.                             |
| `label`  | 화면에 남길 토막(`"first"` 기본). 나머지는 구분자와 함께 숨는다.    |
| `target` | 클릭 대상 토막(세 토막이면 `"second"` 기본, 두 토막이면 `"first"`). |
| `action` | 클릭 동작(`"open-note"` 기본 · `"open-url"` · `"none"`).            |

**동작마다 권한이 다르다.** `"open-note"`는 `notes:read` + `windows`(대상 토막을 제목으로 하는 노트를 연다 — 위키링크), `"open-url"`은 `browser:open`(시스템 기본 브라우저로 연다), `"none"`은 권한 없이 스타일만 입힌다.

> **권한이 없으면 그 패턴의 동작은 조용히 `"none"`이 된다** — 등록은 성공하고 스타일도 붙지만, 링크 표식(손 모양 커서·클릭)이 달리지 않는다. 눌러도 아무 일이 없는 가짜 링크를 만들지 않기 위해서다. 「스타일은 나오는데 클릭이 안 된다」면 먼저 권한 부여를 확인하라.

구분자는 **비어있지 않은 8자 이하** 문자열이고 줄바꿈을 담을 수 없다. 어기면 `INVALID_ARGS`로 등록이 거부된다 — 어느 필드가 왜인지가 오류 문구와 진단에 남는다. `label`/`target`에 `"second"`를 쓰면서 `mid`를 주지 않는 것도 같은 거부 대상이다.

::: v-pre
**패턴 안의 패턴도 그려진다(중첩).** 채택된 매치가 화면에 남기는 토막(`label`) 안에 **완전히 들어가는** 다른 매치는 버려지지 않고 함께 렌더된다 — `{{[[제목]]을 보라\|#3a5}}`의 위키링크는 색을 입은 채로 클릭도 된다(안쪽 구분자도 함께 숨는다). 겹침 해소 규칙 자체는 그대로다: 같은 자리에서 시작하면 더 구체적인 패턴이 이기고, **부분만 겹치는**(안에서 시작해 밖에서 닫히는) 매치는 여전히 버려진다. 중첩은 톱레벨 아래로 두 겹까지 판다.
:::

> `open: "["`, `mid: "]("`, `close: ")"`로 마크다운 링크 모양을 그대로 등록할 수도 있지만, **본문 마크다운 링크는 코어 라이브 프리뷰가 이미 렌더한다**(구문 트리 기반이라 코드펜스 안·`[[위키링크]]`를 정확히 가려낸다). 같은 구간을 둘이 함께 꾸미면 어느 쪽이 클릭을 받는지 예측하기 어려우니, 플러그인은 자기만의 구분자를 쓰는 편이 낫다.

---

## 인라인 패턴 스타일

`registerInlinePattern`의 `style`/`styleHover`는 **구조화 화이트리스트**다 — raw CSS 문자열이나 셀렉터를 주지 못한다. 호스트가 값을 검증하고 `.cm-x-<plugin>-<pattern>` 규칙으로 노트 창에 주입한다.

**색-값 속성**(`color`·`backgroundColor`·`borderColor`)은 안전한 리터럴(hex, 숫자 `rgb()/rgba()`) 또는 **의미 토큰**을 받는다. 토큰은 호스트가 앱 변수로 해석해, 테마·배경 대비를 따라가게 한다:

| 토큰                                | 해석                       |
| ----------------------------------- | -------------------------- |
| `accent` / `danger`                 | 활성 테마 강조/삭제색      |
| `contrast`                          | 배경 밝기 대비색(불투명)   |
| `contrast-border` / `contrast-fill` | 대비색 저투명(테두리/채움) |

**허용 속성**(camelCase): `color` · `backgroundColor` · `borderColor` · `borderWidth` · `borderStyle` · `borderRadius` · `padding` · `textDecoration` · `textUnderlineOffset` · `verticalAlign` · `fontSize` · `fontWeight` · `fontStyle` · `fontFamily` · `filter`(`none`·`blur()`) · `transition` · `cursor` · `opacity`.

화이트리스트 밖 속성, `url()`·`expression`·원문 `var()` 등은 조용히 버려진다. 예제는 [`kbd`](https://github.com/HaruPlan/note-rang/blob/main/src/plugin/builtin/plugins/kbd/main.js)(대비 토큰) · [`wikilink`](https://github.com/HaruPlan/note-rang/blob/main/src/plugin/builtin/plugins/wikilink/main.js)(테마 강조색).

---

## 보안 모델 — 못 하는 것

- **앱에 직접 못 닿음** — 불투명 origin iframe이라 노트 DOM·앱 데이터·파일에 접근할 수 없다. 앱 확장은 `memo.*` 구조화 호출로만.
- **셀렉터를 못 정함** — 스타일은 자기 데코레이션에만 적용(앱/CodeMirror 클래스 하이재킹 불가).
- **미선언·미부여 호출 차단** — 게이트키퍼가 모든 호출을 검사, 통과할 때만 실행.
- **정규식을 못 줌** — 인라인 패턴은 구분자(open/close)만, 호스트가 리터럴로 이스케이프(ReDoS 차단).
- **임베드 도메인 게이트** — 블록 임베드는 최종 URL 도메인이 `embed:<도메인>` 부여와 일치할 때만 렌더.

자세한 근거는 [`README.md`](https://github.com/HaruPlan/note-rang/blob/main/README.md)의 "플러그인 보안" 절 참고.
