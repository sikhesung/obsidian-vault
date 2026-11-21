---
tags:
  - 웹서버
  - HTTP
  - C
studied: 2026-11-20
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

HTTP 응답은 상태 줄 → 헤더 → 빈 줄(`\r\n\r\n`) → 본문이다. Tiny는 이걸 고정 배열에 `sprintf`로 써서 오버플로·XSS·`Content-Length` 누락 문제가 있었고, 우리 서버는 길이를 재고 늘어나는 버퍼에 덧붙이며 실패하면 통째로 되돌린다.

---

## 내용

### Tiny 함수와 문제

| Tiny | 문제 | 우리 서버 (트랙 C) |
| --- | --- | --- |
| `clienterror` | `Content-Length` 없음 → keep-alive 불가 | 본문을 먼저 만들고 길이를 헤더에 |
| `clienterror` | 사용자 경로(`cause`)를 HTML에 그대로 → **반사형 XSS** | 오류 본문은 고정 문구만 |
| `clienterror`, `serve_static` | `sprintf` + `buf[MAXLINE]` → 긴 URI면 오버플로 | `vsnprintf`로 길이를 먼저 재고 버퍼 확보 |
| `get_filetype` | `strstr`라 `a.html.txt`가 html, 대소문자 구분 | `strrchr('.')` + `strcasecmp`, 모르면 `application/octet-stream` |
| `serve_static` | `Rio_writen`이 다 보낼 때까지 블로킹 | `offset` 저장, 보낼 수 있는 만큼만 |

### snprintf 반환값

```c
int n = snprintf(buf, cap, "HTTP/1.1 %d %s\r\n", status, reason);
if (n < 0 || (size_t)n >= cap) return -1;  /* 잘려도 "쓰려던 길이"를 돌려준다 */
```

### 헤더 규칙

- `Content-Length`가 있어야 받는 쪽이 본문 끝을 안다 → 그래야 연결을 재사용(keep-alive)할 수 있다.
- 405를 보낼 때는 **`Allow` 헤더 필수**(RFC 9110). 자원마다 값이 다르다(`/api/echo`는 `POST`, 정적은 `GET, HEAD`).
- `Content-Length`는 본문 **바이트 수와 정확히 같아야** 한다. 본문이 `3`이면 1, `3\n`이면 2. 예: `<h1>400 Bad Request</h1>\n`은 25, `<h1>405 Method Not Allowed</h1>\n`은 32.
- 오류 응답도 `http_append_error`로 만들면 `Content-Type`·`Content-Length`·`Connection`이 항상 들어간다. 앱 오류는 `extra_headers`에 `X-Instance`(405면 `Allow`도)를 넣는다.
- MIME: `.js`는 `text/javascript`(RFC 9239, `application/javascript`는 옛 표기), `.ico`는 `image/x-icon`.
- HEAD는 헤더(길이 포함)는 GET과 같고 본문만 없다.
- 시계가 있는 서버는 `Date`를 보내야 한다(RFC 9110).

### 실패 시 되돌리기 (원자성)

여러 번 나눠 덧붙이다 중간에 실패하면 반쯤 쓴 응답이 나가면 안 된다. 그래서 "실패하면 버퍼는 호출 전 그대로"를 지킨다. 이때 기준점은 compact로 바뀌는 `len`이 아니라 **남은 바이트 수(`len - off`)**여야 한다. `realloc`·`memmove`가 일어나면 예전 위치와 포인터는 무효가 된다는 점도 같은 원리다.

### 2026-11-21 보강

실제 `http_append_header`를 만들며 정한 것들이다.

- **줄마다 `if (...) goto fail;`인 이유:** 헤더 한 줄을 붙일 때마다 실패할 수 있고, 어디서 실패하든 `fail:`에서 `buffer_rollback(out, mark)` 한 번으로 되돌린다. if문이 많아 보이지만, 정리 코드를 한 곳에 모으는 C의 흔한 방식이다.

```c
mark = buffer_mark(out);
if (buffer_appendf(out, "HTTP/1.1 %d %s\r\n", ...) < 0) goto fail;
...
return 0;
fail:
buffer_rollback(out, mark);
return -1;
```

- **헤더 순서:** 상태 줄 → `Date` → `Server` → `Content-Type` → `Content-Length` → `Connection` → `extra_headers` → 빈 줄.
- **`Date`는 영어 이름을 직접:** `strftime`의 `%a %b`는 locale에 따라 "토", "11월"로 바뀔 수 있다. 그래서 요일·월 배열을 직접 두고 `gmtime_r`로 만든다. 길이는 항상 29자(IMF-fixdate).
- **길이를 모르면 keep-alive 불가:** `content_length < 0`이면 `Connection: close`를 강제한다. 받는 쪽이 응답 끝을 연결 종료로만 알 수 있기 때문이다.
- **상태 코드는 100~599:** 상태 줄은 숫자 3자리여야 응답으로 읽힌다. 범위 밖이면 -1.
- **응답 분할 막기:** 헤더 값에 줄바꿈이 들어가면 그 뒤가 새 헤더나 새 응답이 된다.
  - `extra_headers`: 모든 `\r` 바로 뒤에 `\n`, `\r` 없는 `\n` 금지, 빈 줄 금지, 마지막도 CRLF로 끝나야 한다. `"Allow: POST\n\r\n"`은 LF만으로 줄을 끊는 클라이언트에게 빈 줄로 보여서 거절한다.
  - `content_type`: `\r`·`\n`이 있으면 -1.
- **오류 본문에는 요청 값을 넣지 않는다:** `<html><body><h1>404 Not Found</h1></body></html>\n` 고정. Tiny `clienterror`의 반사형 XSS를 다시 만들지 않는다.

---

## 관련 노트

- [[경로 탈출과 퍼센트 디코딩]]
- [[TCP 바이트 스트림과 HTTP 파싱]]
- [[정적 파일 서빙과 CGI 동적 처리]]
- [[11 웹 서버 만들기 학습 지도]]

---

## 관련 자료

- CS:APP 11.5~11.6 (`clienterror`, `serve_static`, `get_filetype`), 10장 Rio
- RFC 9110 (상태 코드, `Allow`, `Date`), RFC 9112 (메시지 구조)
- 수업 폴더 `Desktop/23/week 12/taste_response.c`, `tiny_분석.md`
