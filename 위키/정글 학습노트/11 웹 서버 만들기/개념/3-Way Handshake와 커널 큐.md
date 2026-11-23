---
tags:
  - 웹서버
  - TCP
  - 소켓
studied: 2026-11-23
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

3-Way Handshake 는 "3번 검증"이라기보다 **양쪽이 자기 시작 순서 번호를 알리고 상대가 받았는지 확인하는 과정**이다. 이 과정은 전부 커널 TCP 스택이 하고, 커널은 `listen()` 한 포트마다 **SYN 큐**(반쯤 맺어진 연결)와 **accept 큐**(다 맺어진 연결)를 둔다. `accept()` 는 연결을 맺는 함수가 아니라 accept 큐에서 이미 맺어진 연결을 **꺼내는** 함수다.

---

## 내용

### 순서 번호 교환

```text
클라이언트                       서버(커널)
   │── SYN (내 시작 번호 x) ──────▶│  SYN 큐에 넣고
   │◀── SYN-ACK (y, x+1 받음) ─────│
   │── ACK (y+1 받음) ────────────▶│  accept 큐로 옮김
                                      accept() 가 꺼내면 connfd
```

- TCP 는 바이트마다 순서 번호를 붙여 순서를 맞추고 재전송한다 → 양쪽 시작 번호를 맞춰야 한다.
- "내 번호 알리기 + 상대 번호 확인" 을 양쪽이 하면 4번인데, 서버의 SYN 과 ACK 를 합쳐 3번.
- SYN = SYNchronize, ACK = ACKnowledge, FIN = FINish, RST = ReSeT.

### 큐가 차면

| 상황 | 클라이언트가 보는 것 |
| --- | --- |
| 아무도 그 포트를 듣지 않음 | 커널이 RST → 즉시 `Connection refused` |
| accept 큐 꽉 참 (리눅스 기본) | 패킷을 버림 → 재전송하며 기다림 → 늦게 성공하거나 시간 초과 |
| accept 큐 꽉 참 + `tcp_abort_on_overflow=1` | RST → 즉시 `Connection reset` |

- 꽉 찼을 때 클라이언트의 마지막 ACK 까지 버려지면, 클라이언트는 연결됐다고 생각하고 요청을 보내는데 응답이 한참 안 오는 상태가 된다.

### 우리 프로젝트에서 본 장면

- **Tiny 가 `nc` 하나에 멈췄을 때 다른 curl 은 "Connected"**: Tiny 가 `read` 에 막혀 있어도 커널이 handshake 를 끝내 accept 큐에 쌓아 둔다. Tiny 가 `accept()` 를 못 불러 응답만 멈춘다.
- **`net.c` 의 `listen(fd, NET_BACKLOG)`**: `SOMAXCONN`(시스템 최대). Tiny 의 `LISTENQ`(1024)와 같은 역할.
- **동시성 1000 실패는 큐 때문이 아니었다**: accept 큐에서 꺼낸 **뒤** 우리 서버의 연결 상한(1024)에 걸려 바로 닫은 것. 커널 단계 거절과 서버 단계 거절은 다르다.
- **백엔드 꺼짐 → 502 즉시**: 듣는 포트가 없어 업스트림 `connect` 가 RST 로 바로 거절된다(504 가 아님).

### 직접 보기 (WSL)

```bash
ss -ltn 'sport = :8080'                             # Recv-Q 지금 쌓인 연결 / Send-Q 최대(backlog)
nstat -az TcpExtListenOverflows TcpExtListenDrops   # accept 큐가 넘쳐 버린 횟수(누적)
```

---

## 관련 노트

- [[소켓과 FD 그리고 listenfd·connfd]]
- [[SYN flood와 DDoS 방어]]
- [[Nagle 알고리즘과 지연 ACK]]
- [[IO 다중화와 연결 상태 머신]]
- [[11 웹 서버 만들기 학습 지도]]

---

## 관련 자료

- 『컴퓨터 시스템』 11.4 소켓 인터페이스 (`listen`, `accept`)
- `man 2 listen`, `man 7 tcp` (`tcp_abort_on_overflow`)
- 팀 저장소 `src/net.c`, `src/server.c` `accept_ready`
- 수업 폴더 `webserver_summary.html`
