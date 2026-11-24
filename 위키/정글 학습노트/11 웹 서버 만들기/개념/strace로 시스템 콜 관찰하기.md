---
tags:
  - 리눅스
  - 디버깅
  - strace
studied: 2026-11-24
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

`strace` 는 프로그램이 커널에 부탁한 일(시스템 콜)을 한 줄씩 찍어 준다. 코드를 읽고 추측하는 대신 서버가 **실제로** `poll → accept → read → write → close` 를 어떤 순서로 했는지 볼 수 있다. 읽는 규칙은 두 개(오류는 `-1` 뿐, 새 fd 는 어느 함수에서 나왔나)와, fd 숫자를 사람 이름으로 바꿔 읽는 것이면 충분하다.

---

## 내용

### 띄우는 법

```bash
strace -o /tmp/t.txt -s 48 \
  -e trace=poll,accept,socket,connect,getsockopt,read,write,openat,pread64,close,shutdown \
  ./webserver -p 18700 -r www &
curl -s localhost:18700/        # 다른 손님 역할
```

- `-e trace=` 로 볼 시스템 콜만 고른다. 시작할 때 라이브러리를 여는 `openat` 잡음은 `grep -v` 로 뺀다.
- 이미 실행 중인 서버에 붙는 `strace -p PID` 는 리눅스 보안 설정(ptrace 제한) 때문에 거부될 수 있다 → strace 로 서버를 처음부터 띄운다.

### 줄 읽는 법

```text
read(6, "GET / HTTP/1.1\r\n...", 4096) = 79
 함수  fd   읽어 온 내용 (앞부분)   최대    결과: 79바이트 성공

poll([{fd=6, events=POLLIN}, {fd=8, events=POLLOUT}], 3, 4999) = 1 ([{fd=8, revents=POLLOUT}])
       └──────── 부탁한 것 ─────────────────────┘  최대 ms   └─ 실제로 깨어난 이유 ─┘
```

- **규칙 1:** 오류는 `= -1` 일 때만이다. 0 이상의 숫자는 성공이고 처리한 바이트 수다. `-1 EAGAIN` 은 "지금은 없음", `-1 EINPROGRESS` 는 "진행 중".
- **규칙 2:** fd 번호의 정체는 **처음 나온 함수**로 정한다. `accept` → 손님, `socket` → 백엔드, `openat` → 파일. 그다음 번호를 이름으로 바꿔 읽는다.
- `read = 0` 은 "가득 참"이 아니라 상대가 닫았다(EOF)는 뜻이다.
- `events=0` 은 그 fd 를 지금은 지켜보지 않는다는 뜻(오류·끊김만 받음).

### 팀 서버에서 본 것

| 장면 | 로그에서 보인 것 |
| --- | --- |
| 손님 등록 | `accept(5) = 6` 다음 poll 목록에 `{fd=6, POLLIN}` 이 추가됨 (state READING) |
| 상태 전환 | 응답을 만들면 fd 6 이 `POLLOUT` 으로 바뀜 (WRITING) |
| Nagle 사건의 모양 | 헤더 `write 167` 과 본문 `write 309` 가 따로 나감 |
| 반쪽 요청 | `read = 25` 뒤 응답 없이 poll, 그사이 다른 손님 처리, 나머지는 `read(6, ..., 8167)` 로 앞 데이터 뒤에 이어 붙음 |
| 프록시 | `connect = -1 EINPROGRESS` → POLLOUT → `getsockopt(SO_ERROR) = 0` → 백엔드에서 `read 182` → 손님에게 `write 182` |
| 닫기 | `shutdown(6, SHUT_WR)` → `poll(..., 2000)` → `read = 0` → `close` |

---

## 관련 노트

- [[IO 다중화와 연결 상태 머신]]
- [[Lingering close와 RST]]
- [[소켓과 FD 그리고 listenfd·connfd]]
- [[Nagle 알고리즘과 지연 ACK]]
- [[11 웹 서버 만들기 학습 지도]]

---

## 관련 자료

- `man 1 strace`
- [[2026-11-24 문답과 strace로 따라간 요청 흐름]] 의 실험 세 개
