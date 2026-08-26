---
title: 'events · commands · storage'
description: '생명주기 이벤트 구독, 버튼 없는 명령과 플러그인 간 호출, 플러그인 전용 저장소, 정리(onDispose)와 조건부 명령(when)이다.'
---

# events · commands · storage

## events (`settings`) — 생명주기 구독

```js
memo.events.on({
  name: "note:saved", // 닫힌 열거 — 목록 밖 이름은 INVALID_ARGS로 거부된다
  // 첫 인자는 **그 이벤트가 난 창에 바인딩된 memo**다(onClick과 같은 계약).
  // 둘째 인자가 페이로드 — 노트 본문은 어떤 이벤트에도 실리지 않는다.
  handler: function (memo, e) {
    memo.ui.toast({ title: "저장됨", message: e.path }).catch(function () {});
  },
});
```

| 이름               | 언제                                              | 추가 권한    |
| ------------------ | ------------------------------------------------- | ------------ |
| `note:opened`      | 그 창의 플러그인 스냅샷이 붙어 관측이 가능해질 때 | `notes:read` |
| `note:saved`       | 본문이 **파일에 실제로 들어간 뒤**                | `notes:read` |
| `note:focused`     | 창이 포커스를 얻을 때                             | `notes:read` |
| `note:blurred`     | 창이 포커스를 잃을 때                             | `notes:read` |
| `note:closed`      | 창이 닫힐 때(재빌드 리로드는 제외)                | `notes:read` |
| `settings:changed` | 이 플러그인의 설정 값 1건이 저장될 때             | 없음         |

`events.on`의 바닥 권한은 `settings`(저위험)이고, `note:*`는 그 위에 `notes:read`(민감)를 **더**
요구한다 — 자기 설정 변경만 듣고 싶은 플러그인이 노트 읽기 승인을 요구하지 않게 한 것이다.

- **구독 해제(`off`)는 없다.** 샌드박스는 설정 변경 재빌드마다 통째로 다시 서고 구독도 그때
  전부 새로 만들어진다 — 해제할 대상이 남지 않는다. 조건부로 무시하고 싶으면 핸들러 안에서
  걸러라.
- **키 입력마다 나는 텍스트 변경 이벤트는 없고 앞으로도 없다.** 목록에 없는 이름을 추측하지 마라.
- `settings:changed`는 `key`·`oldValue`·`newValue`·`origin`(`"form"`=사용자, `"plugin"`=코드)을
  싣는다. **자기가 쓴 값에도 이벤트가 온다** — 핸들러에서 다시 쓰면 무한 루프이므로 `origin`으로
  걸러라. 값은 `newValue`를 써라: 폼에서 바뀐 경우 뒤따르는 재빌드 전까지 `settings.get`은 아직
  옛 값을 줄 수 있다.

> 이 이벤트는 **통지일 뿐 재빌드를 대체하지 않는다.** 설정이 바뀌면 지금도 전체 재빌드가
> 일어난다 — `settings:changed`는 그 전에 정리할 시간을 주는 신호다. 재빌드가 노트 창에
> 무엇을 하는지는 바로 아래 절.

### 재빌드 — 저작자가 기대할 수 있는 것

설정 값 저장·플러그인 토글·설치·제거는 전부 **중앙 호스트 재빌드**로 수렴한다. 재빌드는
모든 샌드박스를 `dispose`하고 처음부터 다시 실행한다 — 플러그인 런타임 상태는 언제나
초기값으로 돌아가고, 등록·구독도 그때 전부 새로 만들어진다(그래서 `events.off`가 없다).
`memo.storage`의 `local`·`session`은 재빌드를 넘어 살아남는다(위 「storage」 절의 표).

**열려 있는 노트 창은 더 이상 함께 리로드되지 않는 것이 기본이다.** 창은 새 스냅샷을 예전
것과 비교해 바뀐 표면만 제자리에서 맞춘다:

- 툴바 버튼·상태 아이템·명령·컨텍스트 메뉴 항목 (키 단위 증분 패치)
- CM 확장 — 인라인 패턴·자동완성·블록 임베드·선택 액션과 플러그인 CSS
- 능력 — 테마·배경·폰트·창 컨트롤
- 사용자 설정 — 색 오버라이드·기본 글자 크기·글꼴·키맵

저작자 입장에서 이것이 바꿔 놓는 것 하나: **`note:opened`가 재빌드마다 다시 온다.** 창이
계속 열려 있어도 저쪽 샌드박스는 새 인스턴스이므로, 창이 그 인스턴스에 "이 노트가 열려
있다"를 다시 알려 주는 것이다(`note:closed`는 나지 않는다 — 창이 닫힌 적이 없다). 상태
아이템의 첫 값 채우기가 정확히 이 계약에 기대고 있다. 핸들러는 **여러 번 불릴 수 있다**는
전제로 쓰라(같은 노트에 대해 멱등하게).

노트 창이 여전히 통째로 리로드되는 경우는 남아 있다: 언어·언어팩 변경, 「설정 › 외형 › 툴바
배치」 변경, 저장 폴더 이동, 백업 복원·설정 초기화·전체 삭제, 그리고 **아무 표면도 등록하지
않는 플러그인**(언어팩이 그 모양이다)의 설치·삭제. 리로드되면 그 창의 스크롤·선택·IME 조합이
사라진다. 판정 규칙 자체는 앱 쪽 문서
([`docs/contributing/architecture.md`](/contributing/architecture))에 있다.

## commands (`commands`) — 버튼 없는 명령

툴바 자리를 차지하지 않는 동작이다. **노출 지점은 「설정 › 단축키 › 플러그인 동작」**(사용자가
키를 배정한다) · 에디터 우클릭 메뉴(커뮤니티/사이드로드 플러그인만 — 빌트인은 툴바 버튼과
중복이라 빠진다) · 매니페스트 설정 버튼(`type: "button"`) 셋이다.

```js
memo.commands.register({
  id: "upper", // 생략하면 호스트가 만든다. 같은 id로 다시 등록하면 치환(upsert)
  title: "선택 대문자로", // 단축키 화면에 보일 이름 — 필수
  when: ["!note.isEmpty"], // 선택 — 아래 `when` 절
  destructive: true, // 선택 — 실행 **전에** 그 창에 확인 팝업을 띄운다
  // 첫 인자는 이 실행에 바인딩된 memo(창-스코프 호출은 이것으로 하라).
  run: function (memo) {
    memo.ui.toast({ title: "실행" }).catch(function () {});
  },
});
```

- `title`·`run`이 없으면 `INVALID_ARGS`로 **거부**된다(단축키 화면에도 나타나지 않는다).
- 명령은 권한 우회로가 아니다 — 등록만 `commands`(저위험)이고, `run` 안에서 부르는 호출은 각자
  자기 권한 게이트를 그대로 탄다.
- 명령 팔레트(⌘K)는 아직 없다. 지금은 단축키·메뉴·설정 버튼이 전부다.

## 플러그인 간 호출 (`invoke:<대상>`) — `commands.invoke` (**실험적**)

한 플러그인이 **다른 플러그인이 공개한 명령**을 부른다. 호출은 **양쪽 동의**로만 성립한다:

1. **대상**은 매니페스트 `exposes`에 공개할 명령 id를 적는다(기본은 비공개 — 여기 없으면 못 부른다).
2. **호출측**은 `invoke:<대상 id>` 권한을 선언하고(민감 — `network:<도메인>`과 같은 접두 권한)
   사용자 승인을 받는다.

```json
// 대상(copy-ai-prompt)의 manifest.json
{ "permissions": ["commands"], "exposes": ["copy"] }
```

```js
// 대상: 공개한 id로 명령을 등록한다. run의 둘째 인자로 호출측이 보낸 args가 온다.
memo.commands.register({
  id: "copy",
  title: "AI 프롬프트 복사",
  run: function (memo, args) {
    memo.ui
      .toast({ title: "복사: " + (args && args.note) })
      .catch(function () {});
  },
});
```

```js
// 호출측의 manifest.json: { "permissions": ["invoke:copy-ai-prompt"] }
// 호출측 코드:
memo.commands
  .invoke({
    pluginId: "copy-ai-prompt",
    commandId: "copy",
    args: { note: "id-1" },
  })
  .catch(function () {});
```

- 두 플러그인은 **직접 통신하지 않는다** — 중앙 호스트가 중계한다. 대상의 `when`·`destructive`
  선언이 그대로 걸린다(단축키로 실행할 때와 같은 경로).
- **반환값은 없다(항상 `null`).** 명령의 `run`은 반환이 없으므로 돌려줄 결과 자체가 없다 —
  invoke는 대상 명령을 **디스패치**하고 끝난다. 대상이 한 일은 대상이 낸 효과(토스트·노트 쓰기
  등)로 확인한다.
- 실패는 각각 구분되는 코드로 온다: 대상 미실행·미등록 명령은 `INVOKE_NO_TARGET`, 공개 안 된
  명령은 `INVOKE_NOT_EXPOSED`, 자격 없음은 `PERMISSION_UNDECLARED`/`PERMISSION_UNGRANTED`,
  순환(A→B→A)은 `INVOKE_CYCLE`.
- 대상을 부를 때는 받은 **바인딩된 memo**를 쓰라 — 순환 방어의 깊이 추적이 그 토큰을 따라간다.
- **실험적 API다.** 실행하면 「설정 › 플러그인 › 최근 오류」에 경고가 남고, 다음 버전에서
  인자·반환·의미가 바뀔 수 있다.

## storage (`storage`) — 플러그인 전용 저장소

설정 폼에 노출되지 않는, **그 플러그인 자신의 데이터**를 담는다.

```js
await memo.storage.set({ key: "draft", value: { at: Date.now() } }); // 기본 scope: "local"
const v = await memo.storage.get({ key: "draft" }); // 없으면 null
await memo.storage.remove({ key: "draft" });
const all = await memo.storage.getAll({ scope: "session" }); // { key: value, … }
```

| `scope`       | 사는 곳                   | 사라지는 때                                |
| ------------- | ------------------------- | ------------------------------------------ |
| `local`(기본) | 디스크(플러그인별 파일)   | 사용자가 지울 때까지 — **재빌드에도 생존** |
| `session`     | 호스트 프로세스 메모리    | 앱을 끌 때(재빌드에는 생존)                |
| `window`      | 창 토큰으로 격리된 메모리 | 그 창을 다시 안 볼 때                      |

고르는 법: **사용자가 폼에서 고칠 값이면 `settings`**(매니페스트 스키마), 다음 실행에도 있어야
하면 `local`, 다시 계산할 수 있는 캐시면 `session`, 이 창에서만 뜻이 있는 상태면 `window`.

- `window` 스코프는 **창 컨텍스트가 필요하다** — 없으면 오류가 아니라 조용한 `null`
  (`getAll`이면 `{}`)이고 진단에 이유가 남는다. 다른 창-스코프 호출과 같은 계약이다.
- `window`의 폐기 시점은 정확히 「창이 닫힐 때」가 **아니다**(호스트가 창 닫힘을 통지받는 경로가
  없다). 실제로는 오래 안 쓴 창의 서랍부터 상한에 걸려 버려진다 — 닫히면 반드시 지워져야 하는
  값을 여기 두지 마라.
- 번들 플러그인과 설치 플러그인은 같은 id를 써도 파일이 겹치지 않는다.
- 플러그인을 제거하면 그 `local` 저장소도 함께 지워진다.

## `memo.runtime.onDispose` — 죽기 직전의 정리

설정 변경 한 번에 전 샌드박스가 파괴되고 런타임 상태가 통째로 사라진다. 그 순간을 알려 준다.

```js
memo.runtime.onDispose({
  handler: function (memo) {
    // 반환한 Promise를 호스트가 기다린다 — 다만 상한이 **300ms**다.
    return memo.storage.set({ key: "draft", value: draft });
  },
});
```

- 권한이 필요 없고 브리지로 나가지도 않는다(핸들러는 샌드박스 로컬에 남는다).
- **동기적으로 끝나는 정리만 사실상 보장된다.** 300ms를 넘기면 호스트는 진단만 남기고 파괴를
  강행한다. 지켜야 할 값은 그때그때 저장하고 마지막 flush만 여기 넣어라.
- **앱 종료 시점은 보장하지 않는다**(재빌드 경로에서만 확실히 불린다).

## `when` — 조건부 명령

`commands.register`의 `when`은 **닫힌 키 배열의 AND**다. 표현식 언어가 아니다 — `&&`·`||`·괄호·
정규식은 쓸 수 없고, 앞에 `!`를 붙인 부정만 추가로 허용한다. **목록 밖 키는 등록 시점에
`INVALID_ARGS`로 거부된다**(지어낸 키가 조용히 무시되지 않는다).

| 키                    | 참일 때                                                        |
| --------------------- | -------------------------------------------------------------- |
| `note.isEmpty`        | 대상 노트 본문이 비어 있다(공백만 있어도 빈 것)                |
| `platform.macos`      | 지금 OS가 macOS(`platform.windows`·`platform.linux`도 같은 꼴) |
| `plugin.<id>.enabled` | 그 id의 플러그인이 이번 빌드에서 켜져 있다                     |
| `settings.<key>`      | **자기 매니페스트에 선언한** 설정 키가 참(빈 문자열은 거짓)    |

```js
when: ["!note.isEmpty", "platform.macos", "settings.advanced"];
```

- 판정은 호스트에서만 일어나고 **결과는 플러그인에게 돌려주지 않는다** — 조건이 거짓이면 명령이
  그냥 실행되지 않고 그 사실만 진단에 남는다.
- `note.isEmpty`는 **메모 창에 물어봐야** 판정된다. 그래서 설정 화면 액션 버튼으로 들어온 실행
  (창 컨텍스트 없음)은 `note.isEmpty`가 붙어 있을 때만 거부되고 이유가 진단에 남는다 — 정적
  키(`platform.*`·`plugin.<id>.enabled`·`settings.<key>`)만 있는 `when`은 설정 버튼에서도
  그대로 판정된다.
- `note.hasSelection`은 **아직 없다** — 선택 영역을 읽는 경로는 있지만(`notes.current`의
  `selection`) `when` 판정부가 아직 그 값을 보지 않아, 키만 열면 언제나 참이 된다.

## 선택 영역 읽기

`memo.notes.current()`가 본문과 **같은 왕복으로** 지금 선택 영역을 함께 준다(`notes:read`).
전용 호출(`editor.getSelection`)은 만들지 않았다 — 같은 데이터에 권한 경로를 둘로 만들지 않기
위해서다.

```js
const note = await memo.notes.current();
if (note !== null && !note.selection.empty) {
  // mode 기본값이 "cursor"이고, 그것이 곧 "선택 영역 치환"이다 (+ notes:write).
  await memo.editor.insertText({ text: note.selection.text.toUpperCase() });
}
// note.selection === { text, from, to, empty, ranges, composing }
```

| 필드        | 뜻                                                                        |
| ----------- | ------------------------------------------------------------------------- |
| `text`      | 주 선택의 텍스트(빈 선택이면 `""`)                                        |
| `from` `to` | 주 선택의 문서 문자 오프셋(빈 선택이면 같다 = 커서 위치)                  |
| `empty`     | 커서만 있는지                                                             |
| `ranges`    | 선택 범위 개수(다중 커서면 2 이상). **0이면 선택을 읽지 못했다는 뜻**이다 |
| `composing` | IME 조합(한글 등) 중인지 — true일 때 되쓰면 조합이 깨진다                 |

**되쓰기에 오프셋 API는 없다.** `from`/`to`는 참고값이고, 실제 치환은
`editor.insertText({ mode: "cursor" })` 하나로만 간다 — 오프셋 경합은 CodeMirror 트랜잭션이
흡수한다. 비동기 작업 뒤에 `from`/`to`를 다시 써서 편집하려 들면 그 사이 사용자의 타이핑과
어긋난다. (`mode: "replace"`는 **문서 전체**를 덮어쓴다 — 선택 교체가 아니다.)
