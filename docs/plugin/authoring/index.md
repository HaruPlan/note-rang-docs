---
title: '저작 가이드'
description: '노트랑 플러그인 저작 가이드의 챕터 목차 — 매니페스트·권한·memo.* API·CLI 워크플로를 순서대로 다룬다.'
---

# 저작 가이드

memo의 기능은 **격리 샌드박스에서 도는 플러그인**으로 확장한다. 플러그인은 raw DOM/CSS/네트워크에 직접 닿지 못하고, 호스트가 검증하는 **구조화 API(`memo.*`)** 로만 앱을 확장한다. 권한은 매니페스트로 선언하고, 민감 권한은 사용자가 기기에서 승인해야 실제로 행사된다.

이 문서는 외부 플러그인 저작자를 위한 레퍼런스다. **AI 에이전트로 플러그인을 만든다면** 먼저
[`docs/plugin/authoring-for-ai.md`](/plugin/authoring-for-ai)(압축 워크플로 + 자주 틀리는 함정)를
읽어라 — 앱 없이 만들고 검사하는 폐루프를 짧게 정리한 판이다.

## 챕터

1. **[어디서 시작하나 · 폴더 구조](/plugin/authoring/01-start)** — 정본 예제를 복사해 시작하는 법과, 플러그인 폴더를 이루는 파일 세 개(manifest.json·main.js·README.md)를 설명한다.
2. **[manifest.json](/plugin/authoring/02-manifest)** — 매니페스트의 필수·선택 필드, 자기 로컬라이즈(nls), 지원 OS(platforms), 설정 스키마(settings[])를 정리한다.
3. **[권한 · 호출 표](/plugin/authoring/03-permissions)** — 저위험·민감 권한 전수 표와, memo.* 호출별 권한·스코프·반환·상태를 담은 전수 호출 표다.
4. **[main.js — memo.* API](/plugin/authoring/04-api-basics)** — 인자 규약, 등록 마감(memo.runtime.ready()), 조용한 실패를 막는 .catch 규칙 등 memo.* API의 기본기를 다룬다.
5. **[editor · ui](/plugin/authoring/05-editor-ui)** — 인라인 패턴·자동완성·블록 임베드(editor)와 툴바 버튼·토스트·목록·프롬프트·상태 아이템(ui) 등록법이다.
6. **[메뉴 · 선택 액션 · 창 컨텍스트](/plugin/authoring/06-menus-window)** — 에디터 컨텍스트 메뉴, 선택 액션, 트레이 항목, 그리고 창-스코프 호출이 onClick(memo) 인자를 써야 하는 이유를 설명한다.
7. **[notes · network · 능력 등록](/plugin/authoring/07-notes-network)** — 노트 읽기·쓰기, 클립보드, 호스트가 대신 보내는 네트워크 요청, 그리고 테마·배경·폰트·창 컨트롤 능력 등록을 다룬다.
8. **[events · commands · storage](/plugin/authoring/08-events-storage)** — 생명주기 이벤트 구독, 버튼 없는 명령과 플러그인 간 호출, 플러그인 전용 저장소, 정리(onDispose)와 조건부 명령(when)이다.
9. **[contributes · 인라인 패턴 · 보안 모델](/plugin/authoring/09-contributes-patterns)** — JS 없이 매니페스트만으로 하는 등록(contributes·언어팩), 인라인 패턴의 모양·클릭 동작·스타일, 샌드박스가 막는 것들이다.
10. **[도구 — CLI 워크플로 · 설치](/plugin/authoring/10-tools-install)** — scaffold → types → 하니스 → 개발자 모드 → validate/lint → 설치로 이어지는 memo-plugin CLI 워크플로다.

## 함께 보기

- [기능 한눈에](/plugin/features) — 플러그인이 확장할 수 있는 지점 요약
- [AI 저작자용](/plugin/authoring-for-ai) — 압축 워크플로 + 자주 틀리는 함정
- [예제](/plugin/examples) — 복사해서 시작하는 정본 예제
- [매니페스트 레퍼런스](/plugin/manifest) · [API 레퍼런스](/plugin/api-reference) · [memo-plugin CLI](/plugin/cli)
