---
title: 'main.js — memo.* API'
description: '인자 규약, 등록 마감(memo.runtime.ready()), 조용한 실패를 막는 .catch 규칙 등 memo.* API의 기본기를 다룬다.'
---

# main.js — `memo.*` API

`main.js`는 격리 iframe에서 로드되어 최상위에서 동기로 실행된다. 등록 호출(패턴·버튼 등)은 이때 이뤄지고, 이벤트 핸들러(`onClick`)는 나중에 호출된다. `memo.*`는 전부 비동기(Promise 반환)다.

각 호출은 대응 권한이 **선언(+ 민감이면 부여)** 돼 있어야 통과한다.

## 인자는 언제나 객체 하나

```js
memo.settings.set({ key: "greeting", value: "안녕" }); // ✅ 정본
memo.settings.set("greeting", "안녕"); // ❌ 동기 TypeError로 즉시 죽는다
```

모든 호출은 `memo.<ns>.<method>(객체 1개)` 형태다. 인자를 2개 이상 주거나 객체가 아닌 값을 주면 **동기 `TypeError`** 가 난다. 예전에는 두 번째 인자가 조용히 버려져 `String(undefined)` 키로 저장을 시도했다 — 지금은 즉시 발견된다. 원시값을 받는 예외는 `memo.runtime.log("메시지")` 하나뿐이다 — 로그는 문자열로 부르는 것이 자연스럽고 진단 채널이 저작자의 유일한 피드백 루프라, 던져서 메시지를 버리는 대신 `{ message: "메시지" }`로 정규화한다. `memo.settings.get`은 예외가 아니다 — 문자열 축약형은 `INVALID_ARGS`로 거부되고 `{ key: "..." }`만 받는다.

## 등록 마감 — `memo.runtime.ready()`

등록은 **`memo.runtime.ready()`를 부른 시점**, 또는 부트스트랩의 조용-대기 폴백(미해결 브리지 호출이 0이 되고 한 틱 더 지나면 마감, 절대 상한 3초) 중 **먼저 오는 쪽**에 닫힌다. 폴백은 계약이 아니라 편의다 — 비동기 초기화가 있으면 명시하라.

```js
memo.settings
  .getAll()
  .then(function (cfg) {
    memo.editor.registerInlinePattern({
      id: "hl",
      open: cfg.mark,
      close: cfg.mark,
    });
    return memo.runtime.ready(); // 여기서 등록이 확정된다
  })
  .catch(function (e) {
    memo.runtime.log({ message: "부팅 실패: " + e.code });
  });
```

`memo.runtime.*`은 **권한이 필요 없다**(어떤 특권도 행사하지 않는다). `memo.runtime.info()`는 실행 환경 스냅샷 — `pluginId`·`hostVersion`·`os`·`reason`과 **자기 자신의** `declared`/`granted` 권한 — 을 돌려준다. 사용자가 민감 권한을 껐는지 확인하고 조용히 반쯤 죽는 대신 명시적으로 축소 동작하는 데 쓴다.

- `hostVersion`은 앱 버전이고, **읽지 못하면 빈 문자열**이다 — 빈 문자열을 "구버전"으로 해석하지 마라(진단·경고용이지 기능 분기용이 아니다).
- `reason`은 **`"reload"` 하나뿐이다.** 설치·갱신도 호스트에는 재빌드 신호 하나로 도착해 셋을 구분할 근거가 없다 — 그래서 관측되지 않는 값을 계약에 넣지 않았다(`api-reference.d.ts`의 유니온도 `"reload"` 하나다). 이 필드로 분기하지 마라.

## 실패는 조용하다 — `.catch`를 걸어라

`window.memo`는 이중 `Proxy`라 `memo.아무거나.아무거나(...)`가 전부 함수를 반환한다 — 존재하지 않는 호출(`memo.notes.currnet()` 같은 오타)도 문법적으로는 그냥 호출되고, 브리지가 거부하면 **reject되는 Promise**가 될 뿐이다. 플러그인은 불투명 origin iframe에서 도는 blob 스크립트라 devtools도 붙일 수 없다.

reject된 `Error`에는 **기계용 안정 코드**가 실려 있다. 한국어 문구(`err.message`)를 매칭하지 마라 — 문구는 다듬어지지만 코드는 안 바뀐다.

```js
memo.clipboard.write({ text: "안녕" }).catch(function (e) {
  // e.code: 안정 코드 · e.call: 호출명("clipboard.write") · e.message: 사람용 문구
  if (e.code === "PERMISSION_UNGRANTED") {
    memo.ui.toast({ title: "설정에서 클립보드 권한을 켜 주세요" });
  }
  memo.runtime.log({ message: e.call + " → " + e.code });
});
```

<!-- BEGIN GENERATED: errors -->

| `err.code`                  | 뜻                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `UNKNOWN_CALL`              | 그런 이름의 호출이 없다(오타이거나 존재하지 않는 API). 유효한 이름은 호출 표(=`api-reference.json`의 `calls`)에 있는 것뿐이다.                                                                                                                                                                                                                                                                                                                        |
| `RESERVED_CALL`             | 이름은 있지만 아직 실행 경로가 없다(예약). 권한을 선언하고 승인까지 받아도 거부된다.                                                                                                                                                                                                                                                                                                                                                                  |
| `WRONG_PLUGIN_KIND`         | 능력 등록(theme·background·font·window.register)을 `kind: "capability"`가 아닌 플러그인이 호출했다. 능력을 등록하려면 매니페스트에 `kind: "capability"`를 명시적으로 선언한다 — `kind: "action"`이거나 kind를 아예 안 적으면 권한(`theme` 등)을 채워도 통과하지 않는다.                                                                                                                                                                               |
| `PERMISSION_UNKNOWN`        | 호출이 요구하는 권한 이름을 호스트가 모른다(매핑표 자체의 오류 — 저작자 쪽 원인이 아니다).                                                                                                                                                                                                                                                                                                                                                            |
| `PERMISSION_UNDECLARED`     | manifest.json의 permissions에 그 권한을 적지 않았다. 호출 표의 「권한」 열(=`calls[].permission`)을 보고 채운다.                                                                                                                                                                                                                                                                                                                                      |
| `PERMISSION_UNGRANTED`      | 선언은 했지만 사용자가 승인하지 않았다(민감 권한). 축소 동작으로 폴백하고, 사용자에게 승인을 안내한다.                                                                                                                                                                                                                                                                                                                                                |
| `CONTEXT_UNAVAILABLE`       | 창-스코프 호출인데 대상 창 컨텍스트가 없고 인자에 `requireWindow: true`를 준 경우(옵트인 — 안 주면 오류 없이 null로 끝난다), **또는 민감 권한 호출의 창 컨텍스트가 유휴 만료됐다**(마지막 활동 후 5분 초과 — 이쪽은 옵트인과 무관하게 항상 난다. 바인딩된 memo의 토큰이든, 토큰 없는 호출이 타는 「마지막 클릭 창」 폴백이든 같은 규칙이다). 어느 쪽이든 호스트 진단에 남고, 교정은 같다: 새 클릭·이벤트 핸들러가 받은 바인딩된 memo로 다시 호출하라. |
| `NOTE_NOT_FOUND`            | `notes.read`에 준 id의 노트가 존재하지 않는다. id는 `notes.list`가 돌려준 값만 유효하다(노트가 그 사이 지워졌을 수도 있다 — 목록을 다시 읽어라).                                                                                                                                                                                                                                                                                                      |
| `INVALID_ARGS`              | 인자의 구조가 잘못됐다(예: editor.registerBlockEmbed의 sources/embedTemplate 검증 실패).                                                                                                                                                                                                                                                                                                                                                              |
| `QUOTA_EXCEEDED`            | `storage.set`이 그 서랍의 용량 상한(스코프 불문 256KB)을 넘겼다. 값은 저장되지 않았다(조용한 잘림이 아니다) — 오래된 키를 지우고 다시 시도하는 자리다.                                                                                                                                                                                                                                                                                                |
| `NETWORK_SCHEME`            | `network.fetch`의 url이 https가 아니다(http·file 등). https URL만 허용된다.                                                                                                                                                                                                                                                                                                                                                                           |
| `NETWORK_INVALID_URL`       | `network.fetch`의 url을 URL로 해석할 수 없다(형식 오류·호스트 없음).                                                                                                                                                                                                                                                                                                                                                                                  |
| `NETWORK_BLOCKED`           | 대상이 사설/내부/링크로컬 또는 클라우드 메타데이터 대역으로 해석됐다 — SSRF 방어로 차단된다(공개 인터넷 주소만 허용).                                                                                                                                                                                                                                                                                                                                 |
| `NETWORK_DNS`               | `network.fetch`의 호스트를 어떤 IP로도 해석하지 못했다(DNS 실패).                                                                                                                                                                                                                                                                                                                                                                                     |
| `NETWORK_METHOD`            | 허용 목록 밖 HTTP 메서드다 — GET·POST·PUT·PATCH·DELETE·HEAD만 쓸 수 있다.                                                                                                                                                                                                                                                                                                                                                                             |
| `NETWORK_TOO_LARGE`         | 응답이 크기 상한(5MiB)을 넘겼다. 본문은 돌려주지 않는다(부분 반환이 아니다).                                                                                                                                                                                                                                                                                                                                                                          |
| `NETWORK_TIMEOUT`           | 연결/전송이 시간 안에 끝나지 않았다(요청 30초·연결 10초 상한).                                                                                                                                                                                                                                                                                                                                                                                        |
| `NETWORK_FAILED`            | 그 외 전송 실패(연결 거부·TLS 오류 등). 사설대역·타임아웃·크기와 구분되는 나머지 전송 오류다.                                                                                                                                                                                                                                                                                                                                                         |
| `NETWORK_TOO_MANY_REQUESTS` | 동시 network.fetch 호출이 상한을 초과했다(플러그인당·전역). 큐잉하지 않고 즉시 거부하니, 진행 중 요청이 끝난 뒤 다시 호출한다.                                                                                                                                                                                                                                                                                                                        |
| `INVOKE_NO_TARGET`          | `commands.invoke`의 대상 플러그인이 지금 실행 중이 아니거나(꺼짐·미설치), 대상이 공개는 했지만 그 명령을 `commands.register`로 등록하지 않았다. 대상이 켜져 있는지·그 id를 실제로 등록하는지 확인하라.                                                                                                                                                                                                                                                |
| `INVOKE_NOT_EXPOSED`        | `commands.invoke`의 대상 플러그인이 그 commandId를 매니페스트 `exposes`로 **공개하지 않았다**(기본 비공개). 호출측이 `invoke:<대상>` 권한을 가졌어도, 대상이 명시적으로 열지 않은 명령은 부를 수 없다.                                                                                                                                                                                                                                                |
| `INVOKE_CYCLE`              | `commands.invoke`가 릴레이 깊이 상한을 넘었다(A→B→A… 순환·폭주 방어). 대상 명령이 다시 호출측을 부르는 구조가 아닌지 확인하라 — 깊이 추적은 핸들러가 받은 바인딩된 memo를 따라간다.                                                                                                                                                                                                                                                                   |
| `UNKNOWN`                   | 위 어디에도 분류되지 않은 실행부 예외. 부트스트랩이 code 없는 거부를 이 값으로 채우므로 err.code는 언제나 문자열이다.                                                                                                                                                                                                                                                                                                                                 |

<!-- END GENERATED: errors -->

호스트는 **플러그인이 `.catch`를 걸었든 아니든** 모든 브리지 거부를 플러그인별로 기록한다. 「설정 › 플러그인 › (해당 플러그인) › 최근 오류」에서 볼 수 있고, `memo.runtime.log({ message })`로 남긴 줄도 같은 자리에 모인다. 인자는 절대 기록되지 않으므로(노트 본문 유출 차단) 필요한 값은 메시지에 직접 넣어라.

**브리지 밖에서 난 실패도 같은 자리에 모인다.** 콜백(툴바 버튼 `onClick` 등) 안에서 던진 예외는 「핸들러 예외」로, 아무도 `.catch`를 걸지 않은 프라미스 거부는 「처리되지 않은 거부」로 기록된다. 플러그인은 불투명 origin iframe에서 돌아 devtools를 붙일 수 없으므로, **버튼을 눌러도 아무 일이 일어나지 않을 때 가장 먼저 볼 곳이 여기다**.

> **타입 선언**: 이 저장소에 [`api-reference.d.ts`](/plugin/api-reference.d.ts)를 뒀다 — 실제로 배선된
> `memo.*` 호출만 담은 앰비언트 타입 선언이다(예약 호출은 일부러 뺐다 — 넣으면 동작하는
> API처럼 자동완성된다). 플러그인 폴더에 복사해 `main.js` 맨 위에
> `/// <reference path="./plugin-api.d.ts" />` 한 줄을 추가하면(VS Code 등 TS 언어 서버가
> 붙는 편집기에서) `memo.*` 자동완성·오타 검출을 받는다. `main.js`를 그대로 실행하는 데는
> 영향이 없다 — 참조 주석은 타입 전용이라 런타임에서 무시된다. 이 파일과 `api-reference.json`은
> 둘 다 코드에서 생성되므로 구현과 어긋날 수 없다.
