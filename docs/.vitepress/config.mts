import { defineConfig } from 'vitepress'
import { navKo, sidebarKo } from './sidebar.ko.mts'
import { navEn, sidebarEn } from './sidebar.en.mts'

/** GitHub Pages 프로젝트 사이트 경로. 커스텀 도메인을 쓰면 '/'로 바꾼다. */
const base = '/note-rang-docs/'

/** 앱 저장소 / 문서 저장소 */
const appRepo = 'https://github.com/HaruPlan/note-rang'
const docsRepo = 'https://github.com/HaruPlan/note-rang-docs'

/**
 * 헤딩 id 생성기. VitePress 기본 slugify(@mdit-vue/shared)와 같은 규칙이되 마지막에 NFC로
 * 되돌린다 — 기본 구현은 NFKD로 분해한 채 두어 한글 헤딩 id가 자모 분해형이 되고, 본문에
 * NFC로 적은 `#한글-앵커` 링크가 getElementById와 맞지 않아 스크롤이 되지 않는다.
 */
const rControl = /[\u0000-\u001f]/g
const rSpecial = /[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g
const rCombining = /[\u0300-\u036F]/g
const slugify = (str: string): string =>
  str
    .normalize('NFKD')
    .replace(rCombining, '')
    .replace(rControl, '')
    .replace(rSpecial, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()
    .normalize('NFC')

export default defineConfig({
  base,
  title: '노트랑 / Note Rang',
  description: '떠다니는 마크다운 스티키 메모 — 노트랑 공식 문서',

  lastUpdated: true,
  cleanUrls: true,
  ignoreDeadLinks: false,

  // docs/public 은 그대로 내려받는 정적 자산이다(플러그인 예제의 README 포함).
  // 페이지로 해석하지 않는다 — 해석하면 예제 안의 상대 링크가 죽은 링크로 잡힌다.
  srcExclude: ['public/**'],

  markdown: {
    anchor: { slugify },
  },

  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${base}favicon.png` }],
    ['meta', { name: 'theme-color', content: '#449300' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: '노트랑 / Note Rang' }],
    ['meta', { property: 'og:image', content: `${base}logo.png` }],
  ],

  locales: {
    root: {
      label: '한국어',
      lang: 'ko-KR',
      title: '노트랑',
      description: '떠다니는 마크다운 스티키 메모 — 노트랑 공식 문서',
      themeConfig: {
        nav: navKo,
        sidebar: sidebarKo,
        outline: { level: [2, 3], label: '이 페이지 목차' },
        lastUpdatedText: '마지막 수정',
        docFooter: { prev: '이전', next: '다음' },
        returnToTopLabel: '맨 위로',
        sidebarMenuLabel: '메뉴',
        darkModeSwitchLabel: '테마',
        lightModeSwitchTitle: '라이트 모드로 전환',
        darkModeSwitchTitle: '다크 모드로 전환',
        langMenuLabel: '언어 변경',
        editLink: {
          pattern: `${docsRepo}/edit/main/docs/:path`,
          text: '이 페이지 수정 제안하기',
        },
        footer: {
          message: 'MIT 라이선스로 배포됩니다.',
          copyright: `MIT Licensed | Copyright © 2025 <a href="${appRepo}">Note Rang</a>`,
        },
      },
    },

    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      title: 'Note Rang',
      description: 'Floating markdown sticky notes — official Note Rang documentation',
      themeConfig: {
        nav: navEn,
        sidebar: sidebarEn,
        outline: { level: [2, 3], label: 'On this page' },
        lastUpdatedText: 'Last updated',
        docFooter: { prev: 'Previous', next: 'Next' },
        returnToTopLabel: 'Return to top',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Appearance',
        lightModeSwitchTitle: 'Switch to light theme',
        darkModeSwitchTitle: 'Switch to dark theme',
        langMenuLabel: 'Change language',
        editLink: {
          pattern: `${docsRepo}/edit/main/docs/:path`,
          text: 'Edit this page on GitHub',
        },
        footer: {
          message: 'Released under the MIT License.',
          copyright: `MIT Licensed | Copyright © 2025 <a href="${appRepo}">Note Rang</a>`,
        },
      },
    },
  },

  themeConfig: {
    logo: '/logo.png',

    socialLinks: [{ icon: 'github', link: appRepo }],

    search: {
      provider: 'local',
      options: {
        // root 로케일(한국어) 번역
        translations: {
          button: {
            buttonText: '검색',
            buttonAriaLabel: '검색',
          },
          modal: {
            displayDetails: '자세히 보기',
            resetButtonTitle: '검색어 지우기',
            backButtonTitle: '닫기',
            noResultsText: '검색 결과가 없습니다',
            footer: {
              selectText: '선택',
              selectKeyAriaLabel: 'Enter',
              navigateText: '이동',
              navigateUpKeyAriaLabel: '위쪽 화살표',
              navigateDownKeyAriaLabel: '아래쪽 화살표',
              closeText: '닫기',
              closeKeyAriaLabel: 'Escape',
            },
          },
        },
        locales: {
          en: {
            translations: {
              button: {
                buttonText: 'Search',
                buttonAriaLabel: 'Search',
              },
              modal: {
                displayDetails: 'Display detailed list',
                resetButtonTitle: 'Reset search',
                backButtonTitle: 'Close search',
                noResultsText: 'No results for',
                footer: {
                  selectText: 'to select',
                  selectKeyAriaLabel: 'enter',
                  navigateText: 'to navigate',
                  navigateUpKeyAriaLabel: 'up arrow',
                  navigateDownKeyAriaLabel: 'down arrow',
                  closeText: 'to close',
                  closeKeyAriaLabel: 'escape',
                },
              },
            },
          },
        },
      },
    },
  },
})
