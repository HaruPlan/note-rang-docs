---
title: '어디서 시작하나 · 폴더 구조'
description: '정본 예제를 복사해 시작하는 법과, 플러그인 폴더를 이루는 파일 세 개(manifest.json·main.js·README.md)를 설명한다.'
---

# 어디서 시작하나 · 폴더 구조

## 어디서 시작하나

**[`docs/plugin/examples/`](/plugin/examples)의 정본 예제를 복사해서 시작하라.** 각 예제는 `manifest.json` + `main.js` + `README.md` 완본이고, 가드 테스트가 매니페스트 검증·권한 선언·실제 등록 동작까지 매 커밋 확인한다(썩은 예제가 남지 않는다).

| 예제                                                           | 무엇을 보여주나                                                            |
| -------------------------------------------------------------- | -------------------------------------------------------------------------- |
| [`example-starter`](/plugin/examples#example-starter)               | 가장 작은 완본 — 인라인 패턴 하나 + `.catch` + `runtime.ready()`           |
| [`example-toolbar-button`](/plugin/examples#example-toolbar-button) | 툴바 버튼 + 바인딩된 `memo` + 실패를 사용자에게 보이기                     |
| [`example-window-calls`](/plugin/examples#example-window-calls)     | 여러 창-스코프 호출을 안전하게 순차 실행(왜 `Promise.all`+전역이 위험한지) |
| [`example-note-append`](/plugin/examples#example-note-append)       | `notes.write`(append 비파괴)로 현재 노트에 이어쓰기                        |
| [`example-status-menu`](/plugin/examples#example-status-menu)       | `ui.addStatusItem`·`ui.updateStatusItem`·`ui.addMenuItem`(ui 권한만)       |

> 위 예제는 API 하나씩만 보여주는 **최소 데모**다(+ CLI/하니스 테스트 픽스처 — `src/plugin/examples.test.ts`가 매 커밋 검증). **실제 기능이 어떻게 조합되는지 보려면 번들 플러그인(`src/plugin/builtin/plugins/*`, 19개)을 봐라** — 도그푸딩되고 테스트·드리프트 가드로 최신 유지되는 **살아있는 실사용 예**다. 이 문서 곳곳에서 해당 절마다 실례를 링크해 뒀다: 인라인 패턴 → [`wikilink`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/wikilink/)·[`kbd`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/kbd/), 툴바 버튼+설정 → [`template`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/template/)·[`copy-ai-prompt`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/copy-ai-prompt/), 창 컨트롤 → [`transparency`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/transparency/), 블록 임베드 → [`youtube-embed`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/youtube-embed/), 상태 아이템 → [`word-count`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/word-count/).

기계가 읽을 계약 전체는 [`docs/plugin/api-reference.json`](/plugin/api-reference.json) 한 파일에 있다 — 호출별 인자·반환·권한·창 스코프·오류 코드·예시(`calls`)에 더해, 인자가 참조하는 **`Memo*` 타입 정의와 그 값 어휘**(`types`)와 **manifest.json의 JSON Schema 정본**(`manifest`)까지 통째로 들어 있다. 전부 코드에서 생성되므로 문서가 거짓말할 여지가 없다. AI 에이전트에게 이 파일을 통째로 넣어 주면 된다.

> 값 어휘를 **추측하지 마라.** 창 컨트롤 id·툴바 존·인라인 스타일 속성처럼 호스트가 화이트리스트로 거르는 값은 틀려도 오류가 나지 않고 **조용히 버려지거나 기본값으로 대체된다**(등록은 "성공"한다). `types`에 그 전수가 실려 있다.

**예제를 손으로 복사하는 대신 CLI로 뼈대를 뽑을 수도 있다** — `npm run plugin -- scaffold my-plugin --template=toolbar-button`이 같은 정신으로 쓴 템플릿에서 완본을 낸다. 전체 워크플로(scaffold → 코드 작성 → 하니스 테스트 → 개발자 모드 실앱 확인 → validate/lint → 설치)는 이 문서 끝의 "도구 — CLI 워크플로" 절에 있다.

---

## 폴더 구조

플러그인 하나는 파일 세 개짜리 폴더다:

```
my-plugin/
├── manifest.json   메타데이터 + 선언 권한 (+ 선택: 설정 스키마)
├── main.js         샌드박스에서 실행되는 코드 (memo.* 호출)
└── README.md       사용법 문서 (설정창 상세 뷰에 마크다운으로 표시)
```

`README.md`는 GitHub 스타일 마크다운을 지원한다 — 제목(h1~h6)·문단·굵게/기울임/취소선(`~~`)·인라인/블록 코드·목록·**중첩 목록**·**작업목록(`- [ ]`/`- [x]`)**·**표**·인용(`>`)·수평선(`---`)·링크·이미지. 안전을 위해: 링크는 `https://`만 앵커가 되고(그 외는 텍스트), raw HTML·`<script>`는 텍스트로 강등된다. 이미지(`![]()`)는 **플러그인 폴더 안의 로컬 파일만** 실제로 렌더한다 — 상대경로(예: `![데모](demo.png)`, `![](images/x.png)`)로 폴더 안 파일을 가리키면 보여주고, 외부 URL(`http`/`https`/`data:`)·상위 이동(`..`)·절대경로는 불러오지 않고 alt 텍스트 칩으로 대체한다(추적·CSP 차단). README와 같은 폴더에 이미지 파일을 함께 두면 된다.

**README도 로케일 변형을 둘 수 있다(축 2, 선택).** `README.<locale>.md`(BCP47 소문자 단순형 — 예: `README.en.md`, `README.pt-br.md`)를 같은 폴더에 두면, 설정 창이 사용자의 활성 로케일과 일치하는 파일을 **우선** 찾는다 — 없으면 조용히 기본 `README.md`로 폴백한다(오류가 아니다). 로케일 하나만 번역해도 되고, 전부 번역할 필요는 없다.
