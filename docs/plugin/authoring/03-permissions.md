---
title: '권한 · 호출 표'
description: '저위험·민감 권한 전수 표와, memo.* 호출별 권한·스코프·반환·상태를 담은 전수 호출 표다.'
---

# 권한 · 호출 표

## 권한

권한은 **저위험**(선언만으로 허용)과 **민감**(선언 + 사용자 승인 필요)으로 나뉜다. 매니페스트에 선언하지 않은 권한의 호출은 게이트키퍼가 차단한다.

아래 표는 코드에서 생성된다(`src/plugin/permissions.ts`의 권한 어휘 + `src/settings/install-flow.ts`의 승인 화면 문구 + `src/plugin/host.ts`의 호출 매핑) — 문서만 낡는 일이 구조적으로 없다.

<!-- BEGIN GENERATED: permissions -->

| 권한               | 등급   | 무엇을 여는가                                                                                                    | 게이트하는 호출                                                                                                                                                               |
| ------------------ | ------ | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `commands`         | 저위험 | 앱 명령을 추가할 수 있어요                                                                                       | `commands.register`                                                                                                                                                           |
| `ui`               | 저위험 | 화면에 UI 요소를 추가할 수 있어요                                                                                | `ui.addToolbarButton` · `ui.addStatusItem` · `ui.updateStatusItem` · `ui.toast` · `ui.pickList` · `ui.prompt` · `ui.addMenuItem` · `ui.addSelectionAction` · `ui.addTrayItem` |
| `editor`           | 저위험 | 에디터 동작(패턴·자동완성)을 확장해요                                                                            | `editor.registerInlinePattern` · `editor.registerCompletion` · `editor.registerBlockEmbed` · `editor.getFontDelta` · `editor.setFontDelta` · `editor.registerWidget`†         |
| `settings`         | 저위험 | 플러그인 설정 항목을 추가할 수 있어요                                                                            | `settings.get` · `settings.getAll` · `settings.set` · `events.on`                                                                                                             |
| `storage`          | 저위험 | 이 플러그인 자신의 데이터를 기기에 저장할 수 있어요(노트는 읽지 못해요)                                          | `storage.get` · `storage.set` · `storage.remove` · `storage.getAll`                                                                                                           |
| `theme`            | 저위험 | 테마 색을 정할 수 있어요                                                                                         | `theme.register`                                                                                                                                                              |
| `background`       | 저위험 | 노트 배경색을 제공해요                                                                                           | `background.register`                                                                                                                                                         |
| `font`             | 저위험 | 글꼴 후보를 제공해요                                                                                             | `font.register`                                                                                                                                                               |
| `window-control`   | 저위험 | 투명도·항상 위 같은 노트 창 옵션을 제공해요                                                                      | `window.register`                                                                                                                                                             |
| `i18n`             | 저위험 | 다른 언어의 화면 문구를 제공해요                                                                                 | —                                                                                                                                                                             |
| `notes:read`       | 민감   | 지금 열려 있는 메모의 내용과 전체 노트 제목 목록을 읽을 수 있어요                                                | `notes.current`                                                                                                                                                               |
| `notes:all-read`   | 민감   | 숨긴 메모를 포함한 모든 메모의 제목과 내용을 읽을 수 있어요                                                      | `notes.list` · `notes.read`                                                                                                                                                   |
| `notes:write`      | 민감   | 지금 열려 있지 않은 메모를 포함해 노트 내용을 덮어쓸 수 있어요(덮어쓴 내용은 「메모 복구」에서 되돌릴 수 있어요) | `editor.insertText` · `notes.duplicate` · `notes.resetOptions` · `notes.write`                                                                                                |
| `vault:read`       | 민감   | 저장 폴더의 파일을 읽을 수 있어요 **(예약)**                                                                     | `vault.read`†                                                                                                                                                                 |
| `vault:write`      | 민감   | 저장 폴더에 파일을 쓸 수 있어요 **(예약)**                                                                       | `vault.write`†                                                                                                                                                                |
| `clipboard`        | 민감   | 클립보드에 쓸 수 있어요                                                                                          | `clipboard.write` · `clipboard.read`†                                                                                                                                         |
| `windows`          | 민감   | 위키링크를 눌렀을 때 그 노트 창을 열 수 있어요                                                                   | `windows.open`†                                                                                                                                                               |
| `browser:open`     | 민감   | 링크를 시스템 기본 브라우저로 열 수 있어요                                                                       | `browser.open`                                                                                                                                                                |
| `embed:<도메인>`   | 민감   | 그 도메인의 블록 임베드만 렌더 허용(호출이 아니라 렌더 시점 게이트)                                              | —                                                                                                                                                                             |
| `network:<도메인>` | 민감   | 그 호스트로만 `network.fetch` 허용(호스트가 대신 요청 — URL 호스트마다 선언·부여)                                | `network.fetch`                                                                                                                                                               |
| `invoke:<대상 id>` | 민감   | 그 플러그인이 공개한(exposes) 명령만 `commands.invoke`로 실행 허용(대상마다 선언·부여)                           | `commands.invoke`                                                                                                                                                             |

† 아직 실행 경로가 없는 예약 호출. **(예약)** 권한은 그 권한의 호출이 전부 예약이라 승인해도 지금은 아무 효과가 없다.

<!-- END GENERATED: permissions -->

> **(예약)** 은 권한 모델은 인식하지만 아직 브리지 호출이 배선되지 않은 것 — 지금 선언해도 대응 호출은 동작하지 않는다. 예약 권한은 승인 시점에 "선언됐지만 부여 보류"로 기록되지만, **살아나는 순간 자동으로 부여되지는 않는다**(사용자가 다시 승인해야 한다). 그러니 지금 쓰지 않을 권한은 선언하지 마라 — 승인 화면만 무겁게 만든다.

민감 권한은 설치·업데이트 시 승인 프롬프트로 노출되고, 사용자가 끈 권한은 존중된다. **최종 강제는 항상 호스트**(선언 ∩ 부여)가 한다. 사용자가 어떤 권한을 껐는지는 `memo.runtime.info().granted`로 확인할 수 있다 — 조용히 반쯤 죽는 대신 축소 동작하라.

---

## 호출 표 (전수)

`memo.*` 호출 전수와 각각의 권한·스코프·반환·상태다. **스코프 「창」** 은 그 호출을 낳은 클릭의 노트 창으로 위임된다는 뜻이고(아래 "창 컨텍스트" 절), **상태 「예약」** 은 이름과 권한만 있고 실행 경로가 없다는 뜻이다(호출하면 `RESERVED_CALL`로 거부된다).

<!-- BEGIN GENERATED: calls -->

| 호출                                | 권한                | 스코프 | 반환                                                            | 상태         |
| ----------------------------------- | ------------------- | ------ | --------------------------------------------------------------- | ------------ |
| `memo.editor.registerInlinePattern` | `editor`            | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.editor.registerCompletion`    | `editor`            | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.editor.registerBlockEmbed`    | `editor`            | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.editor.getFontDelta`          | `editor`            | 창     | `number \| null`                                                | 동작         |
| `memo.editor.setFontDelta`          | `editor`            | 창     | `number \| null`                                                | 동작         |
| `memo.editor.insertText`            | `notes:write`       | 창     | `null`                                                          | 동작         |
| `memo.editor.registerWidget`        | `editor`            | 전역   | —                                                               | 예약(미구현) |
| `memo.ui.addToolbarButton`          | `ui`                | 전역   | `null`                                                          | 동작         |
| `memo.ui.addStatusItem`             | `ui`                | 전역   | `null`                                                          | 동작         |
| `memo.ui.updateStatusItem`          | `ui`                | 창     | `MemoStatusItem \| null`                                        | 동작         |
| `memo.ui.toast`                     | `ui`                | 창     | `MemoToast \| null`                                             | 동작         |
| `memo.ui.pickList`                  | `ui`                | 창     | `string \| MemoPickResult \| null`                              | 동작         |
| `memo.ui.prompt`                    | `ui`                | 창     | `string \| Record<string, string \| number \| boolean> \| null` | 동작         |
| `memo.ui.addMenuItem`               | `ui`                | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.ui.addSelectionAction`        | `ui`                | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.ui.addTrayItem`               | `ui`                | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.settings.get`                 | `settings`          | 전역   | `unknown`                                                       | 동작         |
| `memo.settings.getAll`              | `settings`          | 전역   | `Record<string, unknown>`                                       | 동작         |
| `memo.settings.set`                 | `settings`          | 전역   | `null`                                                          | 동작         |
| `memo.events.on`                    | `settings`          | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.commands.register`            | `commands`          | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.commands.invoke`              | `invoke:<pluginId>` | 전역   | `null`                                                          | 동작(실험적) |
| `memo.storage.get`                  | `storage`           | 전역   | `unknown`                                                       | 동작         |
| `memo.storage.set`                  | `storage`           | 전역   | `null`                                                          | 동작         |
| `memo.storage.remove`               | `storage`           | 전역   | `null`                                                          | 동작         |
| `memo.storage.getAll`               | `storage`           | 전역   | `Record<string, unknown>`                                       | 동작         |
| `memo.notes.current`                | `notes:read`        | 창     | `MemoCurrentNote \| null`                                       | 동작         |
| `memo.notes.duplicate`              | `notes:write`       | 창     | `null`                                                          | 동작         |
| `memo.notes.resetOptions`           | `notes:write`       | 창     | `null`                                                          | 동작         |
| `memo.notes.list`                   | `notes:all-read`    | 전역   | `MemoNoteSummary[]`                                             | 동작         |
| `memo.notes.read`                   | `notes:all-read`    | 전역   | `MemoNoteContent`                                               | 동작         |
| `memo.notes.write`                  | `notes:write`       | 전역   | `null`                                                          | 동작         |
| `memo.clipboard.write`              | `clipboard`         | 창     | `null`                                                          | 동작         |
| `memo.clipboard.read`               | `clipboard`         | 전역   | —                                                               | 예약(미구현) |
| `memo.theme.register`               | `theme`             | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.background.register`          | `background`        | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.font.register`                | `font`              | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.window.register`              | `window-control`    | 전역   | `MemoRegistration`                                              | 동작         |
| `memo.i18n.locale`                  | —(무권한)           | 전역   | `string`                                                        | 동작         |
| `memo.runtime.ready`                | —(무권한)           | 전역   | `null`                                                          | 동작         |
| `memo.runtime.onDispose`            | —(무권한)           | 전역   | `null`                                                          | 동작         |
| `memo.runtime.info`                 | —(무권한)           | 전역   | `MemoRuntimeInfo`                                               | 동작         |
| `memo.runtime.log`                  | —(무권한)           | 전역   | `null`                                                          | 동작         |
| `memo.network.fetch`                | `network:<도메인>`  | 전역   | `MemoNetworkResponse`                                           | 동작         |
| `memo.vault.read`                   | `vault:read`        | 전역   | —                                                               | 예약(미구현) |
| `memo.vault.write`                  | `vault:write`       | 전역   | —                                                               | 예약(미구현) |
| `memo.browser.open`                 | `browser:open`      | 전역   | `null`                                                          | 동작         |
| `memo.windows.open`                 | `windows`           | 전역   | —                                                               | 예약(미구현) |

<!-- END GENERATED: calls -->
