---
tags: []
studied: 2026-11-08
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

클라이언트 전용 웹 데모(GitHub Pages)나 배포용 실행 파일(`.exe`)에 개발자의 API 키를 넣어 두면 소스 보기로 키가 노출되고 요금 폭탄(API Abuse)을 맞는다. CodeLens는 이를 막기 위해 **기본 분석은 브라우저 내장 파서(`LocalSmartEngine`)가 API 없이 처리**하고, **Gemini LLM 분석은 방문자가 자기 API 키를 브라우저 `localStorage`에 넣어 쓰는 BYOK(Bring Your Own Key)** 구조로 분리했다.

---

## 내용

### "라이브 데모가 작동한다는 건 내 API가 들어 있다는 뜻 아닌가?"

11월 8일에 GitHub Pages 라이브 데모를 올린 뒤 가장 먼저 확인한 질문이다. 결론은 **개발자의 API 키는 단 한 글자도 들어 있지 않다.** 데모가 즉시 돌아가는 이유는 **듀얼 엔진(Dual Engine)** 구조 때문이다.

```
[ 사용자 코드 입력 ]
        │
        ├─ API 키 없음 (기본) ──▶ LocalSmartEngine (브라우저 내장 구문·블록 파서)
        │                          └─ 비용 0원, 지연 0초, 오프라인·라이브 데모 즉시 동작
        │
        └─ API 키 있음 (선택) ──▶ GeminiService (BYOK: 방문자 브라우저 localStorage 키 사용)
                                   └─ 오류·한도 초과 시 LocalSmartEngine으로 자동 폴백
```

| 구분 | `LocalSmartEngine` (내장 엔진) | `GeminiService` (BYOK LLM 엔진) |
| --- | --- | --- |
| 실행 위치 | 사용자의 브라우저 (JS) | 사용자의 브라우저 → Google Gemini API 직접 호출 |
| API 키 | 필요 없음 | 방문자 본인이 입력 (`localStorage`에만 저장) |
| 네트워크·비용 | 오프라인 동작, 비용 0원 | 방문자 본인의 무료/유료 할당량 사용 |
| 역할 | 줄별 주석, 작동 블록(`for`/`if`/함수) 범위, 변수 추적, 이해도 채점 | 문맥 기반 심층 설명, 자유 질문 튜터링 |

### 왜 서버에 내 키를 두지 않고 BYOK로 했는가?

1. **키 노출 방지:** 백엔드 서버 없이 GitHub Pages나 `.exe`로 배포하는 프로그램에 API 키를 적으면 누구나 개발자 도구(F12)로 키를 꺼내 갈 수 있다.
2. **과금 방어(API Abuse):** 불특정 다수가 접속하는 포트폴리오 데모에서 내 키로 LLM이 호출되면 일일 한도가 금방 소진되거나 과금이 발생한다.
3. **항상 동작하는 데모:** 면접관이 API 키를 준비하지 않고 링크만 눌러도 `LocalSmartEngine`과 4종 알고리즘 프리셋(버블 정렬, 이진 탐색, 피보나치 재귀, 투 포인터)으로 모든 기능을 1초 만에 확인할 수 있다.

### 180KB 초경량 독립 실행 파일(`.exe`) 패키징

데스크톱 앱으로 만들 때 Electron을 쓰면 Chromium 전체를 묶어 용량이 150MB 이상으로 커진다. CodeLens는 "가볍고 접근성이 좋아야 한다"는 목표에 맞춰 Windows에 기본 내장된 C# 컴파일러(`csc.exe`)와 Edge/Chrome의 `--app` 모드(WebView)를 결합했다.

- `build_exe.py`가 HTML, CSS, JS를 단일 번들로 묶어 C# 런처 리소스에 내장한다.
- 결과물인 `CodeLens.exe`는 **약 180KB**이며, 검은색 콘솔(CMD) 창 없이 독립 앱 창으로 즉시 실행된다.
- `file://` 환경에서도 설정이 유지되도록 `localStorage` 접근을 `try/catch`와 메모리 폴백(`_memStore`)으로 감쌌다.

---

## 관련 노트

- [[코드 뷰어 정렬과 작동 블록 파싱]]
- [[역할 이해도 기반 주석 채점]]
- [[2026-11-08 CodeLens 기획과 UI·채점 기준 고도화]]

---

## 관련 자료

- `Desktop/사이드 프로젝트/CodeLens/gemini_service.js` — `GeminiService` BYOK 키 관리 및 폴백
- `Desktop/사이드 프로젝트/CodeLens/build_exe.py`, `CodeLensLauncher.cs` — 단일 `.exe` 패키징 스크립트
- GitHub 저장소: https://github.com/sikhesung/codeLens
