---
tags:
  - 웹서버
  - TCP
studied: 2026-11-24
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

상대가 보낸 데이터를 다 읽지 않은 채 `close` 하면 커널은 정상 종료(FIN) 대신 **RST** 를 보내고, 상대 커널은 아직 못 읽은 응답(431, 413 같은 오류 응답)까지 버린다. 그래서 응답을 보낸 뒤 **보내는 쪽만 닫고(`shutdown SHUT_WR`) 들어오는 건 잠깐 읽어 버리다가** 상대가 닫거나 마감이 되면 닫는다. 이걸 lingering close 라고 한다.

---

## 내용

### 바로 close 하면

```text
손님: 헤더 20KB 보냄
서버: 8KB 만 읽고 431 응답 → 바로 close
      남은 12KB 가 수신 버퍼에 있음 → 커널이 RST 를 보냄
손님: RST 를 받는 순간 수신 버퍼를 버림 → 431 을 읽기 전에 "connection reset"
```

### 팀 서버의 닫기 (`conn_linger`)

1. `shutdown(fd, SHUT_WR)`: FIN 으로 "응답은 여기까지"를 알린다.
2. state `CONN_LINGERING`: POLLIN 으로 지켜보며 들어오는 건 읽어서 버린다(`conn_drain`).
3. `read = 0`(상대가 닫음)이거나 2초(`CLIENT_LINGER_TIMEOUT_MS`)가 지나면 `conn_close`.

- 2초 상한은 상대가 끝까지 안 닫고 데이터를 계속 보내며 버티는 걸 막는다.
- keep-alive 가 아닌 응답, 파서 오류 응답, 프록시 응답(항상 닫음) 뒤에 모두 이 길로 간다.

### strace 로 본 모습

```text
write(6, "HTTP/1.1 200 OK...", 182) = 182
shutdown(6, SHUT_WR)
poll([... {fd=6, events=POLLIN}], 3, 2000)
read(6, "", 4096) = 0      ← 손님이 응답을 다 읽고 닫음
close(6)
```

---

## 관련 노트

- [[IO 다중화와 연결 상태 머신]]
- [[TCP 바이트 스트림과 HTTP 파싱]]
- [[strace로 시스템 콜 관찰하기]]
- [[11 웹 서버 만들기 학습 지도]]

---

## 관련 자료

- 팀 저장소 `src/server.c` `conn_linger`, `conn_drain`, `conn_response_done`
- RFC 9112 9.6 (Tear-down), `man 2 shutdown`
