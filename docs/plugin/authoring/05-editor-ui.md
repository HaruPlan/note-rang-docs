---
title: 'editor · ui'
description: '인라인 패턴·자동완성·블록 임베드(editor)와 툴바 버튼·토스트·목록·프롬프트·상태 아이템(ui) 등록법이다.'
---

# editor · ui

## editor (`editor`)

```js
// 인라인 패턴 — open/close 구분자 사이 텍스트를 스타일링(+ 선택적 클릭 동작)
memo.editor.registerInlinePattern({
  id: "hl",
  open: "==",
  close: "==",
  style: { backgroundColor: "rgba(250,204,21,0.35)", borderRadius: "2px" },
  styleHover: {/* :hover 상태(선택) */},
});

// 세 토막 패턴 — `mid`를 주면 캡처가 둘 생긴다. 보여 줄 토막은 `label`,
// 클릭 대상은 `target`이 고른다(`{{구글|https://google.com}}` → "구글"만 보이고 URL이 열린다)
memo.editor.registerInlinePattern({
  id: "link",
  open: "{{",
  mid: "|",
  close: "}}",
  label: "first",
  target: "second",
  action: "open-url", // browser:open 필요
  style: { color: "accent", textDecoration: "underline", cursor: "pointer" },
});

// 자동완성 — trigger 입력 시 노트 제목 제안, 고르면 wrap의 %가 (전부) 제목으로 치환.
// trigger는 임의 문자열이다("[["·"@"·"#" …). 호스트가 정규식을 만들지 않고 리터럴로 매칭한다.
memo.editor.registerCompletion({ id: "wiki", trigger: "[[", wrap: "[[%]]" }); // + notes:read

// 블록 임베드 — 코드펜스 안 URL을 위젯으로(구조·도메인 검증은 호스트가 수행)
memo.editor.registerBlockEmbed({
  id: "yt",
  fence: "youtube",
  sources: [{ host: "www.youtube.com", queryParam: "v" }],
  embedTemplate: "https://www.youtube-nocookie.com/embed/{id}",
}); // + embed:www.youtube-nocookie.com

// 메모별 글자 델타(%) 읽기/쓰기 — 실효 크기(전역+델타)는 호스트가 적용·영속화.
// 창-스코프라 컨텍스트가 없으면 null이 온다(아래 "창 컨텍스트" 절).
const cur = await memo.editor.getFontDelta();
if (cur !== null) await memo.editor.setFontDelta({ value: cur + 10 });

// 커서 위치(또는 문서 끝/전체)에 텍스트 삽입 — 템플릿 등. mode=cursor|append|replace,
// caret=삽입된 본문 내 최종 커서 오프셋(선택). 본문을 쓰므로 notes:write 게이트.
await memo.editor.insertText({ text: "삽입할 내용", mode: "cursor", caret: 3 }); // + notes:write
```

인라인 패턴에 **`notes:read` + `windows`** 를 함께 선언하면, 그 패턴을 클릭했을 때 안쪽 텍스트를 제목으로 하는 노트가 열린다(위키링크 동작). 별도 호출 없이 호스트가 배선한다. 이 동작이 곧 번들 [`wikilink`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/wikilink/)의 실제 구현이고, 클릭 없는 단순 스타일링은 번들 [`kbd`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/kbd/)를 봐라(도그푸딩). 블록 임베드의 실사용 예는 번들 [`youtube-embed`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/youtube-embed/)다.

에디터·능력 등록은 `{ id }`를 돌려주지만 **id 규칙은 셋으로 갈린다**(`ui.addToolbarButton`만 예외로 `null`을 돌려준다 — 위 호출 표의 「반환」 열이 정본이다):

- `registerInlinePattern`·`registerCompletion`·`ui.addToolbarButton` — `id`는 **선택**이다. 생략하면 호스트가 `<pluginId>:<call>:<seq>`로 만들어 주고, **같은 id로 다시 등록하면 덧붙이는 게 아니라 치환(upsert)** 한다(치환은 「최근 오류」에 «중복 등록»으로 남는다 — 복사-붙여넣기로 id를 안 바꾸면 버튼이 하나만 남는 이유가 거기 적힌다). 툴바 버튼만 반환이 `null`이라 만들어진 id를 돌려받을 수 없고, 그 id에 사용자의 툴바 배치·단축키가 붙으므로 버튼마다 직접 다른 값을 주는 편이 낫다.
- `registerBlockEmbed` — `id`는 **필수**다. 생략하거나 형식(소문자 영숫자로 시작, 이후 소문자·숫자·`.`·`-`·`_`)에 안 맞으면 디스크립터 검증에서 걸려 등록이 통째로 `INVALID_ARGS`로 거부된다. **`fence`도 `id`와 완전히 같은 형식이다** — `fence: "YouTube"`처럼 대문자를 쓰면 같은 이유로 등록 전체가 거부되니 `id`와 `fence`를 함께 확인하라. `sources`는 **1개 이상 32개 이하**여야 하고 빈 배열도 거부다. 오류 문구가 걸린 필드와 사유를 밝히므로(`잘못된 블록 임베드 디스크립터: fence — …`) 「최근 오류」에서 그대로 읽으면 된다. 같은 id 재등록은 치환이다.
- 능력 등록(`theme`·`background`·`font`·`window.register`) — `id` 인자를 **받지 않는다**(줘도 무시된다). 반환은 `<pluginId>:<call>` 형태의 안정 id이고, 다시 등록하면 능력별 병합 규칙을 따른다: theme=마지막 등록이 이김, background=처음 등록이 이김, font·window=합집합.

자동완성 후보를 실제로 받으려면 `notes:read`도 선언·부여돼야 한다 — 없으면 팝업은 뜨는데 후보가 영원히 0개다.

## ui (`ui`)

```js
memo.ui.addToolbarButton({
  id: "my-btn",
  label: "📋",
  title: "복사",
  // 실제 위치는 전역 「설정 › 외형 › 툴바 배치」가 정한다(사용자가 드래그&드롭으로 각 버튼을
  // 상/하 바의 존에 배치). position은 이 버튼을 **배치가 한 번도 본 적 없을 때**(설치 직후 등
  // 신규 버튼)만 쓰이는 자동 배치 존이다 — 배치가 그 버튼을 처음 보는 순간 이 존에 자동으로
  // 채워 넣는다. 사용자가 이미 자리를 잡아 준 버튼(옮겼든 그대로 두든)은 그 배치를 따르고,
  // 사용자가 팔레트로 빼내 미배치로 만든 버튼은 계속 숨는다("설치하면 이 존에 뜬다" 정도로
  // 이해하되, 사용자가 옮기거나 치우면 그 뒤로는 이 값을 다시 보지 않는다).
  position: "bottom-left", // top-left | top-right | bottom-left | bottom-right
  // onClick은 **필수**다(없으면 INVALID_ARGS로 거부돼 버튼이 등록되지 않는다 — 눌러도 아무
  // 일도 없는 버튼이 조용히 뜨지 않게). 첫 인자로 **이 클릭에 바인딩된 memo**를 받는다 —
  // 이름을 `memo`로 받아 전역을 가리는 것을 권장한다(아래 "창 컨텍스트" 절 참고).
  onClick: function (memo) {
    memo.ui.toast({ title: "안녕" });
  },
});

// 목록에서 하나 고르기 — 선택 id를 돌려준다(취소 시 null). 사용자 응답까지 대기.
const pick = await memo.ui.pickList({
  title: "템플릿 선택",
  items: [
    { id: "a", label: "주간회의" },
    { id: "b", label: "데일리" },
  ],
});

// 한 줄 입력 받기 — 입력값을 돌려준다(취소 시 null)
const name = await memo.ui.prompt({
  title: "이름",
  placeholder: "예: 주간회의",
});
```

툴바 버튼 + 설정을 실제로 조합한 실사용 예는 번들 [`template`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/template/)·[`copy-ai-prompt`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/copy-ai-prompt/)를 봐라(도그푸딩).

### 토스트의 상태와 갱신 — `style` · `id`

`ui.toast`는 **띄우기·갱신·닫기를 한 호출로** 한다. `id` 없이 부르면 새로 띄우고 `{ id }`를
돌려주며, 그 id를 다시 실어 부르면 같은 토스트가 제자리에서 바뀐다(`dismiss: true`면 닫힌다).
함수 핸들이 아니라 문자열 id인 이유는 브리지가 postMessage라 함수를 나를 수 없어서다.

```js
// 오래 걸리는 작업의 정본 패턴: progress로 시작 → 같은 id로 success/failure로 바꾼다.
const t = await memo.ui.toast({ title: "변환 중", style: "progress" });
try {
  await doWork();
  await memo.ui.toast({ id: t.id, title: "완료", style: "success" });
} catch (e) {
  // 실패를 사용자에게 알리는 표준 수단이 이것이다.
  await memo.ui.toast({
    id: t.id,
    title: "변환 실패",
    message: e.code,
    style: "failure",
  });
}
```

| 값                  | 동작                                                                     |
| ------------------- | ------------------------------------------------------------------------ |
| `style: "success"`  | 기본값. 잠시 뒤 자동으로 사라진다                                        |
| `style: "failure"`  | 자동으로 사라지되 더 오래 머문다                                         |
| `style: "progress"` | **자동으로 사라지지 않는다**(호스트가 30초 뒤 강제 소멸시켜 유령을 막음) |
| `message`           | 제목 아래 보조 설명(있으면 여러 줄로 넓어진다)                           |

**갱신은 부분 갱신이다** — 주지 않은 필드(`title`·`message`·`style`)는 그 토스트의 현재 값을
그대로 유지한다. 그래서 상태만 바꾸는 `memo.ui.toast({ id: t.id, style: "success" })` 한 번으로
충분하고, 그때 문구가 사라지지 않는다(진행 토스트에 `message`만 갱신해도 `progress` 상태와
자동 소멸 규칙이 그대로다).

`id`는 **그 창의 것**이다. 창 컨텍스트를 잃은 뒤(전역 `memo`로) 갱신하거나 이미 사라진 id로
갱신하면 무음 무시가 아니라 `INVALID_ARGS`로 거부된다. 모르는 `style`은 오류가 아니라
`success`로 접힌다. 반대로 **새** 토스트를 `title`(또는 `text`) 없이 띄우려 하면
`INVALID_ARGS`다 — 글자 없는 빈 알림은 사용자에게 아무것도 알리지 못한다.

### 항목마다 여러 액션 — `pickList`의 `actions` · `sublabel`

항목에 `actions`를 **하나라도** 선언하면 `pickList`의 반환이 `{ itemId, actionId }`로 넓어진다.
안 쓰면 예전 그대로 문자열 id다 — 기존 플러그인은 무변경으로 산다.

```js
const r = await memo.ui.pickList({
  title: "템플릿",
  items: [
    {
      id: "a",
      label: "주간회의",
      sublabel: "3줄 · 마지막 사용 어제", // 라벨 아래 회색 보조 정보(텍스트만)
      actions: [
        { id: "insert", label: "삽입" },
        { id: "del", label: "삭제", style: "destructive" }, // 빨간 강조
      ],
    },
    { id: "b", label: "데일리" }, // actions 없음 → actionId는 "select"
  ],
});
if (r !== null && r.actionId === "del") {
  /* … */
}
```

라벨·부제는 **텍스트로만** 그려진다(마크업은 글자로 보인다). 액션 `id`가 빈 문자열이면 그
액션은 버려진다 — 빈 id를 돌려주면 어느 액션인지 구분할 수 없기 때문이다. 섹션 분할·퍼지
검색은 없다.

### 여러 값을 한 번에 — `prompt`의 `fields`

`fields`를 주면 한 줄 입력이 **다중 필드 폼**이 되고, 반환이 `필드 id → 값` 맵으로 바뀐다
(취소하면 `null`). 별도의 `ui.form` 호출은 없다 — 같은 호출을 넓혔다.

```js
const v = await memo.ui.prompt({
  title: "새 템플릿",
  submitLabel: "만들기",
  fields: [
    { id: "name", label: "이름", type: "text", placeholder: "주간회의" },
    { id: "body", label: "본문", type: "textarea" },
    {
      id: "count",
      label: "줄 수",
      type: "number",
      default: 3,
      min: 1,
      max: 20,
    },
    { id: "pin", label: "고정", type: "toggle", default: false },
    {
      id: "kind",
      label: "종류",
      type: "select",
      options: [
        { value: "week", label: "주간" },
        { value: "day", label: "일간" },
      ],
    },
  ],
});
// v === { name: "…", body: "…", count: 3, pin: false, kind: "week" } | null
```

필드 타입은 매니페스트 `settings`의 어휘에서 `list`만 뺀 것이다(`text`·`textarea`·`toggle`·
`select`·`number`). **목록 밖 타입이나 빈 `id`는 조용히 접히지 않고 그 필드가 통째로 버려진다.**
그렇게 버리다 **필드가 하나도 남지 않으면(전부 오타·id 없음) 한 줄 입력으로 폴백하지 않고
`INVALID_ARGS`로 호출 자체가 거부된다** — 폴백하면 계약과 다른 UI가 뜨고 반환형까지 문자열로
달라지기 때문이다(거부 사유는 진단에도 남는다).
제출값 검증을 위한 호스트↔플러그인 왕복은 **일부러 없다** — 값을 받아 스스로 판단하고
`ui.toast({ style: "failure" })`로 알린 뒤 다시 `ui.prompt`를 부르는 것이 정본이다.

### 상태 아이템 — 툴바에 라이브 텍스트 (`ui`)

`ui.addStatusItem`은 툴바에 **기본적으로 클릭 버튼이 아니라 텍스트·카운트를 보여주는** 아이템을
등록한다(단어 수·글자 수 같은 라이브 표시). 버튼과 **같은 툴바 배치 시스템**을 타므로 사용자가
「설정 › 외형 › 툴바 배치」에서 버튼과 동급으로 끌어 옮기고 숨길 수 있다.

> **배치가 기억하는 키에는 `status:` 접두가 붙는다** — 상태 아이템은
> `plugin:<pluginId>:status:<itemId>`, 툴바 버튼은 `plugin:<pluginId>:<buttonId>`다(명령의
> `cmd:`·메뉴의 `menu:`와 같은 방식). 한 플러그인이 버튼과 상태 아이템에 **같은 `id`를 써도**
> 배치에서 충돌하지 않는다는 뜻이고, 그것이 접두를 붙인 이유다. 저작자가 직접 다룰 값은
> 아니지만, `id`를 바꾸면 사용자가 잡아 둔 자리가 초기화된다는 점은 버튼과 같다.

`text`는 **초기값**일 뿐이다. 값은 **창마다 다를 수 있어**(각 노트의 단어 수가 다르다) 등록이
아니라 **창-스코프** `ui.updateStatusItem`이 나른다 — `note:opened`(첫 값)·`note:saved`(이후 값)
이벤트 핸들러의 첫 인자로 오는 **바인딩된 `memo`**로 부르면 그 창의 아이템만 갱신된다. 갱신하려면
`id`를 직접 줘라(생략하면 호스트가 만들어 갱신 대상 id를 알 수 없다). 등록은 다른 등록과 같은
마감(`runtime.ready()`) 전에 한다.

```js
// 등록(호스트 스코프) — 초기값·자동 배치 존만 준다.
memo.ui
  .addStatusItem({
    id: "word-count",
    text: "0 단어",
    title: "단어 수",
    position: "bottom-right",
  })
  .then(function () {
    // 열릴 때·저장될 때 그 창의 값을 갱신(핸들러의 memo가 그 창에 바인딩돼 있다).
    memo.events.on({ name: "note:opened", handler: refresh });
    memo.events.on({ name: "note:saved", handler: refresh });
    return memo.runtime.ready();
  });

function refresh(memo) {
  return memo.notes.current().then(function (note) {
    var words = (((note && note.content) || "").match(/\S+/g) || []).length;
    return memo.ui.updateStatusItem({
      id: "word-count",
      text: words + " 단어",
    });
  });
}
```

이 패턴이 번들 [`word-count`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/word-count/)의 실제 구현의 뼈대다(도그푸딩) — 실물은 "N 단어"·"M 자" 두
아이템을 각각 등록하고 아래처럼 `onClick`을 얹어 클릭 시 그 문구를 클립보드에 복사한다.
`updateStatusItem`을 등록 전에 부르거나 이 창에 없는 id로 부르면 무음 무시가 아니라
`INVALID_ARGS`로 거부된다.

`onClick`(선택)을 주면 이 아이템이 **클릭 가능**해진다 — 렌더는 여전히 텍스트지만(버튼 박스로
바뀌지 않는다) 커서·hover가 붙고, 클릭하면 `addToolbarButton`의 `onClick`과 **완전히 같은 규약**
으로 그 클릭에 바인딩된 `memo`가 온다:

```js
memo.ui.addStatusItem({
  id: "word-count-words",
  text: "0 단어",
  position: "bottom-right",
  onClick: function (memo) {
    memo.clipboard
      .write({ text: "3 단어" }) // 지금 표시된 그 문구를 그대로
      .then(function () {
        return memo.ui.toast({ title: "복사됨" });
      });
  },
});
```

> **주의 — `events.on`은 `settings` 권한을 요구한다.** 위 예제처럼 `.then` 안에서 `events.on`을
> 부르려면 매니페스트 `permissions`에 `"settings"`를 넣어야 한다(없으면 `PERMISSION_UNDECLARED`).
> 그리고 예제의 두 `events.on`은 반환·`.catch` 없이 흘려보내는 형태라, 권한을 빠뜨리면 그 거부
> 프라미스가 미처리로 새어 나간다. 마감을 잇는 체인 끝(`runtime.ready()` 앞)에서 `.catch`로 감싸
> 실패를 「최근 오류」/`run` 진단으로 보이게 하라(함정 #10).
