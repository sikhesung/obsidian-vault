---
tags:
  - CSAPP
  - 네트워크
  - 웹서버
studied: 2026-11-19
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

CSAPP 11장을 기준으로 WSL2 Ubuntu C 개발 환경을 구축하고, 네트워크 핵심 키워드 13개와 BSD 소켓·FD의 실체를 정리했다. 이어 외부 HTTP 라이브러리 없이 POSIX 소켓 API만으로 멀티스레드 HTTP/1.1 웹 서버 및 Reverse Proxy(6개 C 모듈)를 구축·검증하고, 5라운드 탑다운 코드 해부로 내부 동작 원리를 점검했다.

---

## 오늘 직접 질문하고 정리한 흐름

1. **개발 환경 세팅:** WSL2 Ubuntu 설치 후 `build-essential`, `cmake`, `gdb`, `valgrind`, `curl`, `netcat-openbsd`, `apache2-utils(ab)`, `python3` 설치 및 Windows `localhost:8080` 포트 포워딩 확인.
2. **키워드 & 경계 질문:**
   - 도메인 계층(`.kr` → `.go.kr` → `hifive.go.kr` → `www`)의 차이는 서버 특권이 아니라 **이름 관리·할당 권한** 차이이며, `/` 뒤의 `/mobile_lms/report.do`는 DNS가 아닌 서버 경로(URI)임을 구분.
   - 소켓의 실체는 커널 메모리의 `[주소 + 상태 + 수신/송신 버퍼]` 구조체로, 가상 메모리 페이지/프레임보다는 `open()`으로 여는 **열린 파일의 네트워크 버전**임을 연결.
   - OSI 7계층에서 5·6층은 커널(소켓 아래)이 아니라 7층 응용 프로그램(내 C 서버) 안에 합쳐져 처리됨을 확인.
   - `SO_REUSEADDR`(재시작 시 `TIME_WAIT` 충돌 방지), `SIGPIPE` 무시, 빅 엔디안(`htons`/`htonl`, 256 나눗셈 기반 바이트 순서 통일), FD 누수와 `ulimit -n` 한도, `listenfd`(3번) vs `connfd`(4, 5번) 분리 이유를 반례 질문으로 정리.
   - 웹 서버(짧은 요청-응답, 무상태)와 게임 서버(장기 연결, 강한 상태 공유)의 차이, 소켓(공통 전화기) vs 정적/동적/프록시(결과물 출처 3갈래)의 구분을 정리.
3. **탑다운 5라운드 점검 결과:**
   - **스스로 추론한 부분:** `close(g_listenfd)`의 자원 정리, 스레드 풀 조건변수 `while` 재검사 필요성, 소켓 읽기와 HTTP 문자열 파싱의 관심사 분리, `waitpid()` 누락 시 PID와 데이터가 누적되는 좀비 프로세스 문제.
   - **설명을 듣고 보강한 부분:** `close(g_listenfd)`가 `accept()` 블로킹을 깨우는 역할, Reverse Proxy에서 백엔드에 원래 유저 IP를 넘기기 위한 `X-Forwarded-For` 헤더.

---

## 구현 및 검증 기록 (도우미 작성·실행)

| 항목 | 결과 | 비고 |
| --- | --- | --- |
| 모듈 구성 | 6개 C 파일 | `main.c`, `thread_pool.c`, `http_parser.c`, `static_handler.c`, `cgi_handler.c`, `proxy.c` |
| 단위 테스트 (`make test`) | **5 / 5 PASS** | GET/POST 파서, 400/405/413/414/505 엣지, MIME/보안, Proxy Round-Robin |
| 통합 테스트 (`make test-all`) | **13 / 13 PASS** | 정적/404/403/405/400/413/CGI/동시성(23ms)/Keep-Alive/Proxy(`8001↔8002`, 504, 502) |
| Valgrind 누수 검사 | **0 bytes / 0 errors** | `in use at exit: 0 bytes in 0 blocks` |
| `ab -n 2000 -c 50` | **19,123 RPS** (실패 0) | 평균 2.615 ms |
| `ab -n 2000 -c 50 -k` | **78 RPS** (실패 23) | 워커(8) < Keep-Alive 동시 연결(50) → 유휴 소켓 점유 병목(C10K 체감) |

---

## 연결된 개념 노트

- [[소켓과 FD 그리고 listenfd·connfd]]
- [[TCP 바이트 스트림과 HTTP 파싱]]
- [[정적 파일 서빙과 CGI 동적 처리]]
- [[Thread Pool 동시성과 C10K 트레이드오프]]
- [[Reverse Proxy와 로드 밸런싱]]
- [[11 웹 서버 만들기 학습 지도]]
