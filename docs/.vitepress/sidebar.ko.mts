import type { DefaultTheme } from 'vitepress'

/** 한국어(root) 로케일의 상단 네비게이션. */
export const navKo: DefaultTheme.NavItem[] = [
  { text: '가이드', link: '/guide/introduction', activeMatch: '^/guide/' },
  { text: '플러그인 개발', link: '/plugin/', activeMatch: '^/plugin/' },
  { text: '기여', link: '/contributing/', activeMatch: '^/contributing/' },
  { text: '다운로드', link: 'https://github.com/HaruPlan/note-rang/releases' },
]

/** 한국어(root) 로케일의 사이드바. 경로는 docs/ 아래 파일과 1:1로 대응한다. */
export const sidebarKo: DefaultTheme.Sidebar = {
  '/guide/': [
    {
      text: '시작하기',
      collapsed: false,
      items: [
        { text: '노트랑 소개', link: '/guide/introduction' },
        { text: '설치', link: '/guide/installation' },
        { text: '첫 실행과 시작 가이드', link: '/guide/getting-started' },
      ],
    },
    {
      text: '사용하기',
      collapsed: false,
      items: [
        { text: '노트 창', link: '/guide/note-window' },
        { text: '마크다운 편집', link: '/guide/editing' },
        { text: '마크다운 문법', link: '/guide/markdown-syntax' },
        { text: '노트 목록·검색', link: '/guide/panel' },
        { text: '툴바 배치', link: '/guide/toolbar' },
        { text: '테마와 색', link: '/guide/themes' },
        { text: '단축키와 트레이', link: '/guide/shortcuts' },
        { text: '설정 레퍼런스', link: '/guide/settings' },
        { text: '저장 폴더·백업·복구', link: '/guide/storage' },
      ],
    },
    {
      text: '플러그인',
      collapsed: false,
      items: [
        { text: '플러그인 사용', link: '/guide/plugins' },
        { text: '번들 플러그인', link: '/guide/bundled-plugins' },
        { text: 'FAQ·문제 해결', link: '/guide/faq' },
      ],
    },
  ],
  '/plugin/': [
    {
      text: '플러그인 개발',
      collapsed: false,
      items: [
        { text: '개요', link: '/plugin/' },
        { text: '기능 한눈에', link: '/plugin/features' },
        {
          text: '저작 가이드',
          collapsed: true,
          link: '/plugin/authoring/',
          items: [
            { text: '어디서 시작하나 · 폴더 구조', link: '/plugin/authoring/01-start' },
            { text: 'manifest.json', link: '/plugin/authoring/02-manifest' },
            { text: '권한 · 호출 표', link: '/plugin/authoring/03-permissions' },
            { text: 'main.js — memo.* API', link: '/plugin/authoring/04-api-basics' },
            { text: 'editor · ui', link: '/plugin/authoring/05-editor-ui' },
            { text: '메뉴 · 선택 액션 · 창 컨텍스트', link: '/plugin/authoring/06-menus-window' },
            { text: 'notes · network · 능력 등록', link: '/plugin/authoring/07-notes-network' },
            { text: 'events · commands · storage', link: '/plugin/authoring/08-events-storage' },
            { text: 'contributes · 인라인 패턴 · 보안 모델', link: '/plugin/authoring/09-contributes-patterns' },
            { text: '도구 — CLI 워크플로 · 설치', link: '/plugin/authoring/10-tools-install' },
          ],
        },
        { text: 'AI 저작자용', link: '/plugin/authoring-for-ai' },
        { text: '예제', link: '/plugin/examples' },
        { text: '매니페스트 레퍼런스', link: '/plugin/manifest' },
        { text: 'API 레퍼런스', link: '/plugin/api-reference' },
        { text: 'memo-plugin CLI', link: '/plugin/cli' },
      ],
    },
  ],
  '/contributing/': [
    {
      text: '기여',
      collapsed: false,
      items: [
        { text: '개요', link: '/contributing/' },
        { text: '코드 스타일', link: '/contributing/style' },
        { text: 'i18n 규약', link: '/contributing/i18n' },
        { text: '설정 반영 아키텍처', link: '/contributing/architecture' },
        { text: '릴리스', link: '/contributing/release' },
      ],
    },
  ],
}
