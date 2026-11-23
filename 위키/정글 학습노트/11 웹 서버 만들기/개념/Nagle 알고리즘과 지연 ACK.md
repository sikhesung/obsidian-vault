---
tags:
  - 웹서버
  - TCP
  - 성능
studied: 2026-11-23
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

TCP 는 작은 조각을 아끼려고, 앞서 보낸 데이터의 ACK 가 오기 전에는 작은 데이터를 바로 보내지 않고 모아 둔다 (Nagle 알고리즘). 받는 쪽은 ACK 를 바로 안 보내고 잠깐(리눅스 약 40ms) 미룬다 (지연 ACK). 서버가 응답을 **두 번에 나눠 `write`** 하면 두 규칙이 서로 기다려 요청마다 약 40ms 가 멈춘다. 소켓에 `TCP_NODELAY` 를 켜면 사라진다.

---

## 내용

### 어떻게 멈추나

```text
서버: write(응답 머리)  → 바로 나감 (앞에 대기 중인 데이터 없음)
서버: write(본문)       → Nagle: 머리의 ACK 가 아직 없음 → 모아 두고 기다림
클라이언트: 머리만 받음 → 응답이 덜 와서 다음 요청을 안 보냄
                        → 지연 ACK: 보낼 데이터가 없으니 ACK 를 ~40ms 미룸
~40ms 뒤 ACK 도착 → 서버가 본문을 보냄 → 요청 하나 끝
```

- 연결을 매번 닫으면 안 보인다: 닫을 때 남은 데이터를 바로 내보내기 때문이다. **keep-alive 에서만** 드러난다.
- 동시성이 높으면 다른 연결의 일로 시간이 채워져 덜 보이지만, 요청 하나의 지연은 그대로 40ms 대다.

### 팀 서버에서 본 것 (2026-11-23 측정)

- `ab -k` (keep-alive) 동시성 1: 초당 23 요청, p50 44ms. 동시성 10: 227 요청/초.
- 실험용 복사본에서 `accept` 직후 한 줄을 넣자 동시성 1 → 8,302, 10 → 38,381 요청/초, p50 0ms.

```c
int one = 1;
setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, sizeof one);   /* <netinet/tcp.h> */
```

- 고치는 방법: `TCP_NODELAY` 켜기 (nginx 도 keep-alive 연결에 기본으로 켬), 또는 머리와 본문을 한 번에 보내기 (`writev`, 버퍼에 합치기).
- `server.c` 는 건호 님 파트라 저장소 코드는 고치지 않고 `docs/benchmark.md` 에 기록만 했다.

### 2026-11-23 보강

- 건호 님 PR #43 이 `conn_open` 에서 받은 연결마다 `TCP_NODELAY` 를 켜서 해결했다. `run.sh` 에 "keep-alive static: no per-request stall" 회귀 검사도 들어갔다.
- 같은 `ab -k` 로 다시 재니 keep-alive 가 이제 연결 재사용 없음보다 1.7~2.1배 빠르다 (동시성 10: 227 → 61,523 요청/초, p50 44 → 0ms).
- 내장 앱 응답(`/api/add`)은 머리와 본문을 한 번에 `write` 해서 처음부터 멈춤이 없었다. 멈춤은 **나눠 쓰는** 정적 파일 응답에서만 났다.

---

## 관련 노트

- [[HTTP 응답 생성과 버퍼 안전]]
- [[논블로킹 파일 전송과 offset]]
- [[TCP 바이트 스트림과 HTTP 파싱]]
- [[11 웹 서버 만들기 학습 지도]]

---

## 관련 자료

- `man 7 tcp` (`TCP_NODELAY`, `TCP_CORK`)
- RFC 896 (Nagle), RFC 1122 4.2.3.2 (지연 ACK)
- nginx `tcp_nodelay` 지시어
- 팀 저장소 `docs/benchmark` 브랜치 `docs/benchmark.md`, `src/server.c` `accept_ready`
