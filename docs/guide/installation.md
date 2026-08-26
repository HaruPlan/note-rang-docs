---
title: 설치
description: macOS와 Windows에 노트랑을 설치하고, 자동 업데이트를 이해하고, 필요하면 다시 지우는 방법을 안내합니다.
---

# 설치

노트랑은 macOS와 Windows에서 동작합니다. macOS는 Homebrew 개인 tap으로, Windows는 릴리스 페이지의 설치 파일로 설치합니다. 설치한 뒤에는 앱이 스스로 새 버전을 확인하므로, 처음 한 번만 아래 절차를 밟으면 됩니다.

## 시스템 요구 사항

| 항목 | macOS | Windows |
| --- | --- | --- |
| 최소 버전 | macOS 10.15 Catalina 이상 | 별도로 공지된 최소 버전이 없습니다 |
| 아키텍처 | Apple Silicon·Intel 겸용(유니버설 빌드) | 64비트(x64) |
| 코드 서명 | Apple Developer ID 서명·공증 없음 | 코드 서명 없음 |

::: warning 서명되지 않은 빌드입니다
노트랑은 Apple Developer ID로 서명·공증하지 않았고, Windows 쪽에도 코드 서명 인증서가 없습니다. 그래서 macOS에서는 Gatekeeper를, Windows에서는 SmartScreen을 한 번 넘겨야 합니다. 아래 각 플랫폼 절차에 그 방법이 있습니다.
:::

## macOS — Homebrew로 설치 (권장)

터미널에 다음 한 줄을 붙여 넣습니다.

```bash
brew install --cask --no-quarantine haruplan/tap/note-rang
```

설치가 끝나면 `/Applications/Note Rang.app`이 생기고, Launchpad나 Spotlight에서 "Note Rang"으로 실행할 수 있습니다.

### `--no-quarantine`이 필요한 이유

::: danger 이 플래그를 빼면 앱이 실행되지 않습니다
노트랑은 Apple Developer ID로 서명·공증되어 있지 않습니다. 브라우저나 Homebrew가 내려받은 파일에는 macOS가 `com.apple.quarantine` 속성을 붙이고, 이 속성이 붙은 미서명 앱은 Gatekeeper가 실행을 막습니다. `--no-quarantine`은 그 속성을 **애초에 붙이지 않아** 검사 자체가 일어나지 않게 합니다.

즉 이 플래그는 macOS의 보안 검사를 의도적으로 건너뛰는 것입니다. 배포자를 신뢰한다는 전제가 필요하며, 그래서 공식 homebrew-cask가 아니라 개인 tap(`haruplan/tap`)으로 배포합니다.
:::

설치 이후의 업데이트는 앱이 직접 내려받아 교체하므로 quarantine 속성이 붙지 않습니다. **자동 업데이트에는 이 플래그가 필요 없습니다.**

### Homebrew로 다시 받기

앱이 스스로 업데이트하므로 평소에는 Homebrew로 올릴 일이 없습니다. cask에 `auto_updates true`가 선언되어 있어서 `brew upgrade`는 노트랑을 건너뜁니다(자체 업데이트로 앞서간 설치본을 brew가 되돌리지 않게 하려는 것입니다).

그래도 Homebrew 쪽 최신 버전으로 다시 받고 싶다면 `--greedy`를 붙입니다.

```bash
brew update
brew upgrade --cask --greedy --no-quarantine haruplan/tap/note-rang
```

## macOS — DMG로 직접 설치

Homebrew를 쓰지 않는다면 [릴리스 페이지](https://github.com/HaruPlan/note-rang/releases)에서 `Note Rang_<버전>_universal.dmg`를 내려받아, 열고 `Note Rang.app`을 `응용 프로그램` 폴더로 끌어다 놓습니다.

::: warning 이 경우에는 Gatekeeper를 직접 넘겨야 합니다
브라우저로 내려받은 DMG에는 quarantine 속성이 붙습니다. 처음 실행할 때 "확인되지 않은 개발자" 류의 경고가 뜨고 실행이 막힐 수 있습니다. 「시스템 설정 › 개인정보 보호 및 보안」에서 실행을 허용하거나, 터미널에서 속성을 직접 제거합니다.

```bash
xattr -dr com.apple.quarantine "/Applications/Note Rang.app"
```

경고 화면과 허용 절차는 macOS 버전마다 조금씩 다릅니다. 이 과정을 자동으로 처리해 주기 때문에 Homebrew 설치를 권합니다.
:::

## Windows — 설치 파일로 설치

[릴리스 페이지](https://github.com/HaruPlan/note-rang/releases)에서 Windows 설치 파일을 내려받아 실행합니다.

::: tip `.exe`(NSIS)로 설치하십시오
릴리스에는 `.exe`(NSIS)와 `.msi`가 함께 올라옵니다. **자동 업데이트는 NSIS 설치본을 기준으로 준비되므로 `.exe`로 설치하십시오.** MSI 갱신은 관리자 권한 상승을 요구해, 노트랑이 쓰는 무인 설치 방식과 맞지 않습니다.
:::

### SmartScreen 경고 넘기기

서명되지 않은 빌드라 실행할 때 "Windows에서 PC를 보호했습니다"(Windows protected your PC) 화면이 뜰 수 있습니다.

1. 「추가 정보」(More info)를 누릅니다.
2. 나타난 「실행」(Run anyway) 버튼을 누릅니다.

macOS의 `--no-quarantine` 같은 우회 옵션은 Windows에 없습니다. 이 경고를 없애려면 코드 서명 인증서가 필요합니다.

## 자동 업데이트

설치 이후에는 앱이 GitHub 릴리스를 채널로 삼아 스스로 새 버전을 확인하고 설치합니다. 내려받은 패키지는 앱에 내장된 공개키로 서명을 검증한 뒤에만 설치되며, 이는 Apple의 공증과는 별개 체계입니다.

### 언제 확인하나요

확인 경로는 정확히 두 가지입니다. 몇 시간마다 다시 확인하는 주기적 검사는 없습니다.

| 경로 | 언제 | 어떻게 알려 주나 |
| --- | --- | --- |
| 시작 직후 자동 확인 | 앱을 켤 때 한 번, 조용히 | **새 버전이 있을 때만** 말을 겁니다. 최신이거나 오프라인이어도 아무 창이 뜨지 않습니다 |
| 트레이 「업데이트 확인…」 | 사용자가 직접 누를 때 | 최신이든 실패든 **항상** 결과를 알려 줍니다 |

트레이(macOS 메뉴 막대 / Windows 시스템 트레이) 아이콘을 누르면 「업데이트 확인…」 항목이 있습니다.

### 새 버전이 있을 때

「업데이트」 제목의 창이 뜨고, "새 버전 …이(가) 나왔습니다. 현재 버전은 …입니다. 지금 내려받아 설치할까요? 설치가 끝나면 앱이 다시 시작됩니다."라고 묻습니다. 버튼은 「설치」와 「나중에」입니다.

「설치」를 고르면 곧바로 내려받아 설치합니다. 진행률 창은 따로 없습니다.

- **macOS**: 설치가 끝나면 앱이 스스로 다시 시작합니다.
- **Windows**: 설치 프로그램이 실행되어 진행률 바만 보여 주고 사용자 입력을 요구하지 않습니다. 실행 중이던 앱을 종료한 뒤 교체하고, 설치가 끝나면 설치 프로그램이 앱을 다시 띄웁니다.

### 그 밖의 안내 문구

| 상황 | 문구 |
| --- | --- |
| 이미 최신(트레이에서 직접 확인했을 때만) | 최신 버전을 쓰고 있습니다. |
| 확인 실패 | 업데이트를 확인하지 못했습니다. |
| 설치 실패 | 업데이트를 설치하지 못했습니다. |

::: info 업데이트가 안 보인다면
시작 직후의 자동 확인은 조용하게 동작하도록 만들어져 있어, 네트워크가 없거나 확인에 실패해도 화면에 아무 흔적을 남기지 않습니다. 새 버전이 나왔는지 확실히 알고 싶다면 트레이의 「업데이트 확인…」을 눌러 직접 확인하십시오.
:::

## 제거

### macOS

Homebrew로 설치했다면 다음 명령으로 앱을 지웁니다.

```bash
brew uninstall --cask haruplan/tap/note-rang
```

기기 고유 설정과 캐시까지 함께 지우려면 `--zap`을 붙입니다.

```bash
brew uninstall --cask --zap haruplan/tap/note-rang
```

DMG로 직접 설치했다면 `응용 프로그램` 폴더의 `Note Rang.app`을 지우면 됩니다.

### Windows

Windows의 「설정 › 앱 › 설치된 앱」에서 Note Rang을 찾아 제거합니다.

### 지워지는 것과 남는 것

::: tip 메모는 지워지지 않습니다
앱을 제거해도 **저장 폴더 안의 메모와 첨부 파일은 그대로 남습니다.** 메모는 앱의 내부 데이터가 아니라 사용자의 문서이기 때문입니다. 완전히 정리하려면 저장 폴더를 직접 지우십시오.
:::

| 데이터 | 위치 | 앱 제거 시 |
| --- | --- | --- |
| 메모 본문·첨부(저장 폴더) | macOS `~/Documents/note-rang`<br>Windows `C:\Users\<사용자>\Documents\note-rang`<br>(기본값. 옮겼다면 그 위치) | 남습니다 |
| 기기별 설정·플러그인(`config.json` 등) | macOS `~/Library/Application Support/com.haruplan.note-rang/`<br>Windows `%APPDATA%\com.haruplan.note-rang\` | macOS에서 `--zap`을 붙였을 때만 지워집니다 |

저장 폴더의 구조와 그 안의 파일이 각각 무엇인지는 [저장 폴더·백업·복구](/guide/storage)에서 다룹니다.

## 다음 단계

설치를 마쳤다면 [첫 실행과 시작 가이드](/guide/getting-started)로 이동하십시오. 처음 켰을 때 무엇이 뜨는지, 메모를 만들고 다시 찾는 기본 흐름은 어떻게 되는지 안내합니다.
