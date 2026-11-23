---
tags:
  - CSAPP
  - 정적파일
  - CGI
studied: 2026-11-19
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

소켓(`connfd`)은 정적·동적·프록시 모두가 공통으로 쓰는 전화기이며, 정적 파일 서빙과 동적 CGI는 요청받은 결과물을 **디스크 파일에서 읽을지(`www/`), 프로그램을 즉석 실행해 만들지(`fork+execve`)**의 차이다.

---

## 핵심 연계 사슬

```text
요청 도착 (connfd)
 ├─ [정적: static_handler.c] www/ 울타리 내 파일 읽기 ──▶ 확장자별 MIME(Content-Type) 매핑
 │                                                  └─ ".." 경로 탈출 공격은 403 Forbidden 차단
 ├─ [동적: cgi_handler.c]    프로그램 즉석 실행 ──▶ pipe → fork → dup2 → execve
 │                                            └─ 자식 수거 안 하면 좀비 프로세스 ──▶ waitpid() 필수!
 └─ [프록시: proxy.c]        다른 백엔드 서버에 중계 ──▶ [[Reverse Proxy와 로드 밸런싱]]
```

## 핵심 포인트

1. **정적 파일 루트(`www/`)와 보안:** URL의 `/`는 리눅스 루트가 아니라 웹 서버가 공개를 허용한 홈 디렉토리(`www/`)다. `..`가 포함된 경로 탈출 시도는 `is_safe_path()`에서 `403 Forbidden`으로 차단한다.
2. **MIME 타입 매핑:** `.html`, `.css`, `.js`, `.png` 등 확장자에 맞는 `Content-Type` 헤더를 붙여야 브라우저가 올바르게 렌더링한다.
3. **CGI 실행과 좀비 방지:** 부모가 `pipe()` 2개를 만들고 `fork()` 후 자식이 `dup2()`로 `stdin`/`stdout`을 파이프로 바꾼 뒤 `setenv()` + `execve()`를 실행한다. 종료 후 부모가 `waitpid()`로 수거하지 않으면 커널 프로세스 테이블에 좀비 프로세스가 쌓여 PID가 고갈된다.
4. **자원 누수 방지:** `goto cleanup` 패턴으로 에러가 발생해도 `free(file_buf)`와 `close(filefd)`를 누락 없이 실행한다.

### 2026-11-21 보강

- **CS:APP 11.5.4 CGI 환경변수(그림 11.26) ↔ 내장 `app.c` 대응:**
  - `QUERY_STRING` → `req->query` (`GET /api/add?a=1&b=2`)
  - `SERVER_PORT` → `instance_port` 인자 → 모든 `/api/` 응답(4xx 포함)의 `X-Instance: <port>` 헤더
  - `REQUEST_METHOD` → `req->method` (`GET`/`HEAD`/`POST` 분기, 불일치 시 `405` + `Allow`)
  - `CONTENT_LENGTH` + `stdin` → `req->body` + `req->body_len` (`POST /api/echo`)
  - 출력: `dup2(fd, STDOUT_FILENO)` + `printf` 대신 `buffer *out`에 `http_append_header` / `http_append_error`로 조립
- **책 `adder.c`(그림 11.27) 대비 `app.c`에서 꼭 보완할 4가지:**
  1. `atoi()` 대신 `strtol()`로 빈 문자열·앞공백·쓰레기 문자·`ERANGE` 거절 + 더하기 전에 `LONG_MAX`/`LONG_MIN` 오버플로 검사(실패 시 `400`).
  2. `POST /api/echo` 본문은 NUL 종료 문자열이 아니므로 `strlen()` 금지, 반드시 `req->body_len` 바이트 그대로 복사.
  3. `app_match()`는 디코딩된 `req->path`가 아니라 원본 `req->target`으로 `"/api/"`를 검사해 `/%61pi/add` 같은 프록시 우회를 차단.
  4. `app_handle()`은 `400`/`404`/`405` 오류를 버퍼에 정상 기록한 경우에도 `0`을 반환하고, 버퍼 부족 등으로 실패했을 때만 롤백 후 `-1`을 반환.

### 2026-11-23 보강

- **CGI 가 무거운 이유:** 요청 하나마다 `fork`(프로세스 생성, 주소 공간 준비) → `execve`(프로그램을 디스크에서 새로 적재, 라이브러리 연결) → 실행 → 종료·`waitpid` 정리를 반복한다. 덧셈 하나 하는 일보다 프로세스를 만들고 없애는 비용이 더 크다. 그래서 프로그램을 계속 띄워 두고 요청만 넘기는 FastCGI 같은 방식이 나왔다.
- **Tiny 가 운영에 쓰이지 않는 이유:** 연결을 하나씩만 처리하는 반복 서버, 요청마다 CGI 프로세스, 오류가 나면 `exit` 로 서버 전체 종료, HTTP/1.0 만. 구조를 배우려고 일부러 작게 만든 교재용 서버다 (핀토스와 같은 자리).

---

## 관련 노트

- [[11 웹 서버 만들기 학습 지도]]
- [[TCP 바이트 스트림과 HTTP 파싱]]
- [[Reverse Proxy와 로드 밸런싱]]

---

## 추가 관찰 (2026-11-20 Tiny 재현)

1. **Tiny `..` 경로 탈출 실제 확인:** `classic/` 디렉터리에서 `./tiny 8000`을 띄운 뒤 `curl --path-as-is -i http://localhost:8000/../Makefile`을 보내자, `parse_uri()`가 `..`를 거르지 못해 웹 루트 바깥의 `Makefile`이 `HTTP/1.0 200 OK`로 그대로 노출되었다.
2. **팀 과제(`jungle-webserver`)에서의 CGI 대체 결정:** `poll()` 단일 이벤트 루프 안에서 CGI용 `fork()` 파이프와 `waitpid()`를 쓰면 이벤트 루프가 블로킹될 위험이 있어, 팀 설계에서는 CGI 대신 내장 앱 라우트(`app.c`: `GET /api/add`, `POST /api/echo`)로 처리하기로 합의했다.
