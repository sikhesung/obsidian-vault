---
tags:
  - 웹서버
  - C
  - 논블로킹
studied: 2026-11-21
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

poll 이벤트 루프 서버는 큰 파일을 한 번에 다 보내려고 기다리면 다른 손님 전부가 멈춘다. 그래서 정적 파일을 **조각(16KB)씩, 보낼 수 있는 만큼만** 보내고, 어디까지 보냈는지(`offset`)를 저장해 두었다가 다음 `POLLOUT` 때 이어서 보낸다.

---

## 내용

### Tiny와의 차이

| | Tiny `serve_static` | 우리 `static_send_some` |
| --- | --- | --- |
| 방식 | `mmap` 후 `Rio_writen`으로 다 쓸 때까지 반복 | `pread` 16KB → `write` 한 번 → 돌아감 |
| 소켓이 가득 차면 | 그 자리에서 막힘 (서버 전체 대기) | `EAGAIN` → 0을 돌려주고 poll로 복귀 |
| 진행 상태 | 없음 | `f->offset`에 저장 |

### 한 번 부를 때 하는 일

```c
if (f->offset >= f->size) return 1;                 /* 다 보냄 */
got = pread(f->fd, chunk, min(남은 양, 16384), f->offset);
wrote = write(sock, chunk, got);                    /* 한 번만 */
if (wrote < 0) return (errno == EAGAIN || errno == EINTR) ? 0 : -1;
f->offset += wrote;                                 /* 실제로 쓴 만큼만 */
return f->offset >= f->size ? 1 : 0;
```

- 반환값: **1 = 끝**, **0 = 아직 남음** (EAGAIN 포함), **-1 = 오류** (상대가 끊으면 `EPIPE`).
- **일부만 써져도 바이트를 잃지 않는다:** 다음 호출이 `offset`부터 다시 `pread`하기 때문이다. 그래서 읽은 조각을 따로 들고 있을 필요가 없다.
- `pread`는 파일 위치를 바꾸지 않고 지정한 위치에서 읽는다. 같은 파일을 여러 연결이 열어도 서로 섞이지 않는다.
- `pread`가 0을 돌려주면 연 뒤에 파일이 줄어든 것이다. Content-Length를 채울 수 없으니 오류(`EIO`)로 본다.
- 지역 버퍼 16KB는 팀 규칙(큰 배열은 스택에 두지 않는다, 16KB 이하)에 맞춘 크기다.
- `sendfile`은 OS마다 함수 모양이 달라 쓰지 않는다. `SIGPIPE`는 서버 시작 때 `SIG_IGN`으로 무시한다.

### 테스트하는 법 (소켓 대신 pipe)

- non-blocking pipe를 소켓 대신 넘긴다. 리눅스 pipe 용량은 64KB라 200KB 파일을 비우지 않고 계속 보내면 4번 만에 가득 차서 0이 나오고 `offset`이 멈춘다.
- 그다음 읽는 쪽을 비우면서 계속 부르면 1로 끝나고, 받은 바이트가 원본과 같다.
- 읽는 쪽을 닫고 부르면 -1, `errno == EPIPE`.

### open이 멈추는 경우 (FIFO)

- FIFO(이름 있는 파이프)를 읽기로 `open`하면 쓰는 쪽이 올 때까지 멈춘다. 이벤트 루프 서버에서는 서버 전체가 멈춘다.
- 그래서 `open` 전에 일반 파일인지 검사하고, 검사와 `open` 사이에 바꿔치기되는 경우를 위해 `O_NONBLOCK`으로 연다.

---

## 관련 노트

- [[경로 탈출과 퍼센트 디코딩]]
- [[HTTP 응답 생성과 버퍼 안전]]
- [[정적 파일 서빙과 CGI 동적 처리]]
- [[시그널 처리와 안전한 종료]]
- [[11 웹 서버 만들기 학습 지도]]

---

## 관련 자료

- CS:APP 11.6 Tiny `serve_static`, 10장 Rio
- 팀 저장소 `src/static_file.c`, `tests/unit/test_static_file.c` (브랜치 `feat/static-file`)
