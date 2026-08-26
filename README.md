# note-rang-docs

[노트랑 / Note Rang](https://github.com/HaruPlan/note-rang) 공식 문서 사이트. VitePress로 만들고
GitHub Pages로 배포한다. 한국어(기본)와 영어(`/en/`) 두 로케일을 쓴다.

- 문서: https://haruplan.github.io/note-rang-docs/
- 앱 저장소: https://github.com/HaruPlan/note-rang

## 로컬에서 실행

Node 24 / npm 11 을 쓴다(저장소 루트의 `.prototools`가 [proto](https://moonrepo.dev/proto)로 버전을
고정한다).

```bash
npm install
npm run docs:dev      # http://localhost:5173/note-rang-docs/
```

| 스크립트               | 하는 일                                       |
| ---------------------- | --------------------------------------------- |
| `npm run docs:dev`     | 개발 서버(핫 리로드)                          |
| `npm run docs:build`   | 정적 사이트 빌드 → `docs/.vitepress/dist`     |
| `npm run docs:preview` | 빌드 결과를 로컬에서 확인                     |
| `npm run sync`         | 앱 저장소의 생성물을 가져오고 레퍼런스를 다시 만든다(아래 참고) |
| `npm run gen`          | 레퍼런스 페이지를 생성물에서 다시 만든다(아래 참고) |

빌드는 깨진 링크가 하나라도 있으면 실패한다(`ignoreDeadLinks: false`). 즉 사이드바에 올린 페이지는
반드시 실제 파일이 있어야 한다.

## 배포

`main`에 푸시하면 `.github/workflows/deploy.yml`이 빌드해서 GitHub Pages로 올린다. 수동 실행은
Actions 탭의 **Deploy docs to GitHub Pages › Run workflow**.

처음 한 번은 저장소 설정이 필요하다.

1. 저장소 **Settings › Pages**로 간다.
2. **Source**를 **GitHub Actions**로 바꾼다(Deploy from a branch 아님).

`lastUpdated`(마지막 수정 시각)는 git 히스토리에서 읽으므로 워크플로가 `fetch-depth: 0`으로
체크아웃한다. `docs/public/.nojekyll`은 Pages가 `_`로 시작하는 자산을 버리지 않게 막는다.

### base 경로 바꾸기

`docs/.vitepress/config.mts` 맨 위의 `base` 상수 하나만 고치면 된다.

```ts
const base = '/note-rang-docs/' // https://<계정>.github.io/note-rang-docs/
```

- 저장소 이름이 바뀌면 → `'/새-저장소-이름/'`
- 커스텀 도메인(예: `docs.note-rang.app`)이나 사용자/조직 페이지(`<계정>.github.io`)면 → `'/'`
- 커스텀 도메인을 쓸 때는 `docs/public/CNAME` 파일에 도메인을 한 줄로 적어 둔다.

`base`는 `head`의 favicon·og:image 경로에도 쓰이므로 그 상수만 고치면 전체가 따라온다.

## 앱 저장소 생성물 동기화

플러그인 API 타입 정의·매니페스트 스키마·예제 플러그인은 앱 저장소에서 생성·관리한다. 손으로
옮기면 어긋나므로 스크립트로만 가져온다.

```bash
# note-rang 저장소를 형제 폴더로 받아둔 경우
npm run sync

# 다른 곳에 있으면 경로를 지정
NOTE_RANG_SRC=/path/to/note-rang npm run sync
```

가져오는 것(모두 `docs/public/plugin/` 아래, 원본 그대로 내려받을 수 있는 파일):

- `api-reference.d.ts`, `api-reference.json`
- `manifest.schema.json`
- `examples/**` (예제 플러그인 전체)

마크다운 본문은 일부러 복사하지 않는다. 문서 페이지는 사람이 손봐서 옮긴다 — 단, 아래 두
레퍼런스 페이지만 예외로 기계가 만든다.

## 레퍼런스 페이지 생성

플러그인 레퍼런스 두 페이지는 위 생성물에서 **기계로 만든다**. 손으로 고치면 다음 생성 때
지워지므로, 고칠 것이 있으면 앱 저장소의 원본이나 `scripts/gen-plugin-reference.mjs`를 고친다.
같은 실행이 한국어 페이지와 함께 영어 미러(`docs/en/plugin/`)도 만든다 — 틀(제목·헤딩·표
헤더·라벨)만 영어이고, JSON에서 온 설명 문자열은 한국어 원문 그대로 싣는다.

| 입력(`docs/public/plugin/`) | 출력(한국어)              | 출력(영어)                   |
| --------------------------- | ------------------------- | ----------------------------- |
| `manifest.schema.json`      | `docs/plugin/manifest.md` | `docs/en/plugin/manifest.md` |
| `api-reference.json`        | `docs/plugin/api-reference.md` | `docs/en/plugin/api-reference.md` |

```bash
npm run gen    # 생성만 다시 한다
npm run sync   # 앱 저장소에서 가져온 뒤 gen까지 이어서 한다
```

생성기는 표 셀의 `|`, 코드 밖의 `<`, Vue 보간식이 되는 `{{`를 이스케이프하고 헤딩 앵커를
`{#id}`로 고정한다 — 링크가 흔들리지 않도록 앵커는 손으로 바꾸지 않는다.

## 폴더 구조

```
.
├─ .github/workflows/deploy.yml   GitHub Pages 배포 워크플로
├─ .prototools                    node/npm 버전 고정
├─ scripts/
│  ├─ sync-upstream.mjs           앱 저장소 생성물 동기화
│  └─ gen-plugin-reference.mjs    플러그인 레퍼런스 페이지 생성
└─ docs/
   ├─ index.md                    한국어 홈(hero + features)
   ├─ guide/                      사용 가이드(한국어)
   ├─ plugin/                     플러그인 개발(한국어)
   ├─ contributing/               기여 가이드(한국어)
   ├─ en/                         영어 로케일(위와 같은 구조)
   ├─ public/                     정적 자산(logo/favicon, plugin 생성물, .nojekyll)
   └─ .vitepress/
      ├─ config.mts               사이트 설정(base, 로케일, 검색, 푸터)
      ├─ sidebar.ko.mts           한국어 nav/sidebar
      ├─ sidebar.en.mts           영어 nav/sidebar
      └─ theme/                   기본 테마 확장(브랜드 색 #449300, 글꼴)
```

### 페이지를 추가할 때

1. `docs/<섹션>/<이름>.md`와 `docs/en/<섹션>/<이름>.md`를 만든다(두 로케일 구조는 동일하게 유지).
2. `docs/.vitepress/sidebar.ko.mts`와 `sidebar.en.mts`에 항목을 넣는다.
3. `npm run docs:build`로 링크가 깨지지 않는지 확인한다.

## 라이선스

MIT
