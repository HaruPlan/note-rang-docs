---
title: '도구 — CLI 워크플로 · 설치'
description: 'scaffold → types → 하니스 → 개발자 모드 → validate/lint → 설치로 이어지는 memo-plugin CLI 워크플로다.'
---

# 도구 — CLI 워크플로 · 설치

## 도구 — CLI 워크플로(scaffold·types·하니스·개발자 모드)

`memo-plugin` CLI(`src/cli/memo-plugin/`)는 앱을 띄우지 않고 플러그인을 만들고·타입을 붙이고·실행해 보고·검사하는 명령 6개를 묶는다. 전부 저장소 안의 실제 검증기·실행기를 그대로 재사용한다(CLI가 규칙을 따로 베끼지 않는다) — 그래서 여기를 통과하면 앱에서도 같은 결과가 나온다는 보장이 있다.

```
memo-plugin scaffold <id> [옵션]   동작하는 뼈대를 새로 만든다
memo-plugin types <dir>            plugin-api.d.ts·settings.d.ts를 동봉/갱신한다
memo-plugin run <dir> [옵션]        앱 없이 로드해 등록 결과를 덤프한다
memo-plugin test <dir> --click|--command|--event <값> [옵션]
                                    로드 후 클릭/명령/이벤트 하나를 발화시켜 호출 시퀀스를 덤프한다
memo-plugin validate <dir>         매니페스트 구조 검증
memo-plugin lint <dir>             정적 저작 실수 검사(존재하지 않는 호출·미선언 권한 등)
```

`--json`을 쓰면 사람용 텍스트 대신 기계가 파싱할 JSON을 낸다(AI 에이전트·CI용). `npm run` 경유로 파싱할 때는 npm의 실행 배너가 stdout 앞에 섞이므로 `npm run plugin --silent -- …`를 쓰거나, 배너 자체를 피하려면 `node src/cli/memo-plugin/cli.ts …`로 직접 실행한다. 전체 옵션은 `npm run plugin -- --help`.

아래는 저작자의 실제 작업 순서다.

### 1. `scaffold` — 뼈대로 시작한다

```
$ npm run plugin -- scaffold demo-plugin --template=settings-driven
✓ scaffold ./demo-plugin — 문제 없음
생성됨(./demo-plugin):
  - manifest.json
  - main.js
  - README.md
  - plugin-api.d.ts
  - plugin-manifest.schema.json
  - settings.d.ts
  - main.js(참조 주석 추가)
```

템플릿은 4종(`inline-pattern`·`toolbar-button`·`settings-driven`·`command`) — 위 "어디서 시작하나" 절의 정본 예제와 같은 골격을 낸다(등록 → `runtime.ready()` → `.catch`). `$schema`·`kind`를 자동으로 채우고, 기본으로 타입까지 동봉한다(`--no-types`로 끌 수 있음). 설정 스키마가 있는 `settings-driven` 템플릿은 위처럼 `settings.d.ts`도 함께 낸다(다른 템플릿은 설정이 없어 내지 않는다). `minHostVersion`은 **채우지 않는다** — 출시 전이라 사용자 대면 버전 정책이 아직 없고, 참조할 기준(앱 버전)이 흔들리기 때문이다. **생성 직후 스스로 `lint`를 돌려 결과를 함께 보고한다** — 방금 본 "문제 없음"이 그 자기검증의 결과다. 오류가 나면 그건 템플릿 자체의 버그다(저작자 코드가 아직 없으니까).

### 2. 코드를 쓴다 — `types`로 자동완성을 받는다

`scaffold`가 이미 `plugin-api.d.ts`(전체 `memo.*` 계약)와 `main.js` 첫 줄의 `/// <reference path="./plugin-api.d.ts" />`를 넣어 뒀으므로, VS Code 등 TS 언어 서버가 붙는 편집기라면 이 시점부터 `memo.` 뒤에서 자동완성·오타 검출이 된다.

`settings-driven` 템플릿은 설정 스키마(`manifest.json`의 `settings[]`)가 있으므로 `scaffold`가 `settings.d.ts`도 함께 냈다(위 생성 목록). 매니페스트의 `greeting`(text)·`style`(select)에서 유도한 타입이다:

```ts
// settings.d.ts (생성됨 — 손으로 고치지 마라)
export interface PluginSettings {
  /** 인사말 — 버튼을 누르면 이 문구를 보여줍니다. */
  greeting: string;
  /** 말투 */
  style: "formal" | "casual";
}
export type PluginSettingKey = keyof PluginSettings;
```

타입 유도 규칙: `text`/`textarea` → `string`, `toggle` → `boolean`, `number` → `number`, `list` → `{ name, body }[]`, `select` → `options[].value`의 유니온 리터럴(라벨이 아니다). `memo.settings.getAll()`은 모든 플러그인 공통이라 `Record<string, unknown>`을 돌려준다 — `unknown`을 한 번 거쳐 이 플러그인의 설정 타입으로 좁힌다(생성된 `settings.d.ts` 헤더에 그대로 베낄 스니펫이 들어 있다):

```js
memo.settings.getAll().then(function (cfg) {
  // getAll()은 Record<string, unknown>을 주므로 unknown을 거쳐 이 플러그인 설정 타입으로 좁힌다.
  var s = /** @type {import("./settings.d.ts").PluginSettings} */ (
    /** @type {unknown} */ (cfg)
  );
  // 이제 s.greeting·s.style은 타입이 잡혀 편집기가 오타(cfg.greetng)·리터럴 오타("casaul")를 잡는다.
});
```

`Record<string, unknown>`은 좁힌 타입에 그냥 대입되지 않으므로(`unknown`을 거치는 이중 캐스트가 필요하다 — tsc도 그렇게 안내한다) 위 형태가 checkJs에서 실제로 컴파일되는 유일한 형태다. **매니페스트와 코드 두 파일의 설정 키를 손으로 맞추지 않아도 된다** — 오타는 여기서 편집기가 잡는다(전에는 런타임에서 조용히 `null`이 왔다).

매니페스트 설정 스키마를 바꾼 뒤에는 `types`를 다시 돌려 `settings.d.ts`를 갱신한다. 까먹어도 `validate`가 "생성물이 지금 스키마와 다르다"를 `SETTINGS_DTS_STALE` 경고로 알려준다(2번째 항목 참고).

### 3. 하니스로 테스트한다 — 앱 없이 `run`/`test`

`run`은 매니페스트+코드를 헤드리스 하니스(`src/plugin/test-host.ts`)로 로드해 실제 권한 게이트키퍼·등록 수집기를 태운 뒤 결과를 덤프한다 — **신규 실행 엔진이 아니라 1st-party 테스트가 쓰는 것과 같은 코드**를 CLI 표면으로 노출한 것이다.

```
$ npm run plugin -- run ./demo-plugin
✓ run ./demo-plugin — 문제 없음
등록: 버튼 1개 · 패턴 0개 · 자동완성 0개 · 임베드 0개 · 명령 0개 · 구독 0개
능력: 테마 없음 · 배경 없음 · 폰트 없음 · 창 컨트롤 0개
runtime.ready 호출됨: 예
호출 2건 · 거부 0건 · 진단 0건 · 예외 0건
```

`test`는 여기에 더해 클릭/명령/이벤트를 발화시켜 그 호출 시퀀스를 보여준다:

```
$ npm run plugin -- test ./demo-plugin --click=show-path
발화: click(show-path)
  이 발화가 낸 호출 2건:
    - notes.current 성공
    - ui.toast 성공
```

옵션:

| 플래그                          | 뜻                                                                                                                           |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `--settings=<경로>`             | 저장된(디스크) 설정 값 JSON 파일(생략하면 매니페스트 기본값)                                                                 |
| `--granted=<a,b>`               | 승인 권한 재정의(생략하면 매니페스트 선언 권한 전부 승인) — 권한 거부 경로를 일부러 테스트할 때 씀                           |
| `--stub=<경로>`                 | 창-스코프·호스트 호출 응답 JSON(예: `{"notes.current": {"id":"n1","path":"/a.md"}}`) — 실제 노트 창이 없으니 응답을 주입한다 |
| `--payload=<JSON>`              | `test` 전용 — 역호출에 실어 보낼 payload                                                                                     |
| `--click`/`--command`/`--event` | `test` 전용, 셋 중 정확히 하나 — 각각 버튼 클릭·명령 실행·이벤트 발화를 시뮬레이션                                           |

`--granted`를 좁히면 실행 의미론이 그대로 재현된다 — 예를 들어 이벤트 구독에 필요한 권한을 빼면 그 등록이 거부되고 `runtime.ready 호출됨: 아니오`까지 정확히 나온다(`.then` 체인이 그 지점에서 `.catch`로 빠지므로). **무엇을 검사 못 하나(정직한 경계)**: 하니스는 단일 창 컨텍스트를 모델링한다 — iframe·postMessage·CSP 격리 자체와 "A 창에서 눌렀는데 B 창에 삽입" 같은 다중 창 토큰 라우팅은 범위 밖이다(그건 e2e가 지킨다).

### 4. 개발자 모드로 실앱에서 확인한다

하니스가 못 잡는 것(실제 렌더, 다른 플러그인과의 상호작용)은 결국 앱에서 봐야 한다. 그런데 코드 변경은 **전체 재빌드**를 태운다 — 번들·설치 플러그인의 샌드박스가 전부 다시 실행된다. **개발자 모드**는 이 비용을 없앤다: 지금 편집 중인 플러그인 **하나만** 다시 실행한다.

1. 플러그인을 **로컬 폴더로** 사이드로드한다(설정 › 플러그인 › 추가 › 폴더에서 설치). 개발자 모드는 원본 폴더가 이 기기에 있는 로컬 사이드로드에만 적용된다(URL/Git 설치는 원본이 없다).
2. 설정 › 플러그인에서 그 플러그인 상세를 열면 "개발자 모드" 섹션에 **폴더에서 로드(핫리로드)** 토글이 있다. 켠다.
3. `main.js`/`manifest.json`/스타일을 저장할 때마다 **이 플러그인의 샌드박스 하나만** 다시 실행되고, 열려 있는 노트 창들은 이 플러그인의 CM 확장과 툴바 항목(버튼·상태 아이템·명령·메뉴 항목)만 제자리에서 다시 맞춘다(전체 `location.reload()` 없음 — 스크롤·선택·IME 조합·다른 플러그인 상태가 그대로 유지된다).
4. 구독 집합이 바뀌거나 테마/배경/폰트/창 컨트롤처럼 **등록 순서에 의존하는 병합**이 걸리면 단일 핫리로드 경로를 쓸 수 없어, 호스트가 일반 재빌드 방송으로 폴백한다(설정 › 플러그인 › 「최근 오류」에 사유가 남는다). 그때도 노트 창은 새 스냅샷을 보고 리로드할지 제자리에서 조정할지 스스로 가르므로, 폴백이 곧 리로드는 아니다(위 「재빌드」 절). 버튼·명령·상태 아이템·메뉴 항목을 고치는 것은 애초에 폴백 사유가 아니다 — 노트 창이 그 넷을 키로 diff해 제자리에서 맞춘다.
5. 개발자 모드는 **세션 한정**이다 — 앱을 재시작하면 자동으로 꺼진다(프로덕션에 남지 않는다). 한 번에 하나의 플러그인만 감시할 수 있고, 다른 플러그인으로 켜면 이전 감시가 자동으로 대체된다.

### 5. `validate`/`lint`로 마무리 확인

```
$ npm run plugin -- validate ./demo-plugin
✓ validate ./demo-plugin — 문제 없음
$ npm run plugin -- lint ./demo-plugin
✓ lint ./demo-plugin — 문제 없음
```

`validate`는 매니페스트 구조(JSON Schema와 동형)·entry 실존·id/폴더명 일치, 그리고 **생성물 신선도**(`settings.d.ts`·`plugin-api.d.ts`가 지금의 매니페스트/저장소 계약과 다르면 `SETTINGS_DTS_STALE`/`PLUGIN_API_DTS_STALE` 경고)를 검사한다. `lint`는 존재하지 않는 호출·미선언 권한·`.catch` 누락·중복 등록 id 같은 정적 저작 실수를 잡는다 — 둘 다 실행 의미론(등록 마감 타이밍·창 컨텍스트 전파)은 재현하지 않는다(그건 3단계의 `run`/`test`가 한다).

### 6. 설치

여기까지 통과했으면 다음 절 "설치"로 사이드로드하거나 배포한다.

---

## 설치

설정 창의 "플러그인" 탭에서 설치한다:

- **URL/Git** — `https://` 저장소 URL. `#태그` 또는 `#커밋`으로 버전을 핀할 수 있다.
- **Zip** — `.zip`으로 끝나는 `https://` URL.
- **로컬** — 로컬 폴더 선택.

민감 권한을 선언한 플러그인은 승인 프롬프트를 거친다. 업데이트로 새 민감 권한이 추가되면 재승인을 요구한다.
