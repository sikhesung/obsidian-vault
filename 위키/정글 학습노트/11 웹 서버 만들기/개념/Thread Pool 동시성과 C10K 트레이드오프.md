---
tags:
  - CSAPP
  - 동시성
  - 스레드풀
studied: 2026-11-19
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

단일 스레드 서버는 느린 요청 1건에 모든 뒷손님이 멈추는(블로킹) 한계가 있다. 미리 워커 스레드를 띄워두는 Thread Pool과 `Connection: keep-alive`·타임아웃으로 동시 요청을 처리하되, 유휴 Keep-Alive 연결이 워커 수를 초과하면 병목(C10K 문제)이 발생한다.

---

## 핵심 연계 사슬

```text
단일 스레드(앞사람 3초면 뒷사람도 3초 멈춤) ──▶ Thread Pool(메인: accept만 / 워커 8명: 병렬 처리)
 ├─ 큐 동시 접근(경쟁 조건) ──▶ Mutex(열쇠) + Cond(기상 벨, while로 재검사!)
 ├─ 매번 3-way Handshake 절감 ──▶ Connection: keep-alive (단일 TCP 연결 재사용)
 ├─ 유휴 연결 무한 점유(Slowloris) ──▶ SO_RCVTIMEO(5초) 타임아웃으로 강제 종료
 └─ 한계(C10K): 워커(8) < Keep-Alive 연결(50) ──▶ 19,123 RPS → 78 RPS 급감
                                                └─ 대규모 동시 연결 해결책: epoll(I/O 멀티플렉싱)
```

## 핵심 포인트

1. **왜 요청마다 스레드를 안 만들고 Pool을 쓰나:** 매 요청 `pthread_create()` 비용을 없애고, 접속 폭주 시 스레드 과다 생성으로 RAM이 터지는 것을 막는다.
2. **조건변수 `while (count == 0 && !shutdown)`:** 깨어나는 사이 다른 워커가 일을 먼저 가져갔거나 OS의 가짜 기상(Spurious Wakeup)이 발생할 수 있어 `if`가 아닌 `while`로 재검사한다.
3. **실측 트레이드오프 (`ab -n 2000 -c 50`):**
   - 비-Keep-Alive: **19,123 req/sec** (실패 0, 평균 2.615ms)
   - Keep-Alive (`-k`): **78 req/sec** (실패 23, 평균 640.4ms) — 8개 블로킹 워커가 50개 유휴 소켓 타임아웃에 묶여 병목 발생. 대규모 Keep-Alive에는 `epoll`/`kqueue` 이벤트 루프가 필요하다.

---

## 관련 노트

- [[11 웹 서버 만들기 학습 지도]]
- [[소켓과 FD 그리고 listenfd·connfd]]
- [[Reverse Proxy와 로드 밸런싱]]
