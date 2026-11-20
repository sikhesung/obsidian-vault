---
tags:
  - CSAPP
  - Proxy
  - 로드밸런싱
studied: 2026-11-19
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

프록시는 소켓을 넘기는 것이 아니라, 양손에 소켓 2개(클라이언트용 `connfd` + 백엔드용 `backend_fd`)를 열고 한쪽에서 `read()`한 데이터를 다른 쪽에 `write()`로 중계하는 대리인 서버다. Reverse Proxy는 내부 백엔드 앞단에서 라우팅과 로드 밸런싱을 맡는다.

---

## 핵심 연계 사슬

```text
Reverse Proxy = 양손에 전화기 2대 (앞: 손님 connfd / 뒤: 백엔드 backend_fd)
 ├─ 경로 라우팅(/api/*) + Round-Robin 로드 밸런싱(Mutex로 인덱스 보호: 8001 → 8002 → 8001)
 ├─ 업스트림 연결: getaddrinfo() → socket() → connect() → freeaddrinfo()(누수 방지)
 ├─ 장애 방어: 백엔드 연결 실패(502 Bad Gateway) / 응답 타임아웃(504 Gateway Timeout)
 ├─ 원래 유저 IP 유실 문제 ──▶ X-Forwarded-For 헤더로 전달
 └─ 전 세계 확장판 ──▶ CDN (사용자 가까운 곳에 배치한 Reverse Proxy + 정적 캐시)
```

## 핵심 포인트

1. **Forward Proxy vs Reverse Proxy:** Forward는 **클라이언트 편 대리인**(캐싱, 방화벽, 클라이언트 IP 숨김), Reverse는 **서버 편 대리인**(경로 라우팅, Round-Robin 로드 밸런싱, 내부 서버 IP 보호).
2. **`getaddrinfo()` 패턴 (CSAPP 11.4.8):** IPv4/IPv6 프로토콜에 독립적으로 호스트·포트를 변환해 연결하며, 사용 후 반드시 `freeaddrinfo()`를 호출해야 메모리 누수가 생기지 않는다.
3. **`X-Forwarded-For` 헤더:** 백엔드 입장에서는 직접 `connect()`한 상대가 원래 유저가 아니라 프록시(`127.0.0.1`)로 보이므로, 원래 클라이언트 IP를 헤더에 실어 보내 로그·차단 등이 가능하게 한다.
4. **장애 상태 코드:** 백엔드가 꺼져 연결 실패 시 **`502 Bad Gateway`**, 연결은 됐으나 3초 타임아웃(`SO_RCVTIMEO`) 초과 시 **`504 Gateway Timeout`**을 반환한다.

---

## 관련 노트

- [[11 웹 서버 만들기 학습 지도]]
- [[정적 파일 서빙과 CGI 동적 처리]]
- [[Thread Pool 동시성과 C10K 트레이드오프]]

---

## 추가 정리 (2026-11-20 대화)

출처: Gemini(Antigravity) 대화

1. **L4 vs L7(HTTP) 프록시의 결정적 차이:** L4 장비는 IP/포트만 보고 패킷을 넘기지만, HTTP 리버스 프록시(L7)는 URL 경로(`/api/*` vs `/index.html`)와 헤더를 읽고 라우팅·캐싱·차단·압축을 처리할 수 있다.
2. **TLS Termination:** 실무에서는 리버스 프록시가 앞단에서 HTTPS(TLS) 암호를 풀어야 HTTP 경로를 읽고 분배할 수 있으며, 인증서 관리 일원화와 백엔드 CPU 절약 이점을 얻는다.
3. **클라이언트가 직접 처리해 보내지 못하는 이유:** ① 클라이언트는 신뢰/통제 불가(보안 검사는 서버 측에서 해야 함), ② 클라이언트는 백엔드 서버 상태·주소를 모름, ③ 공용 캐시(CDN) 공유 불가.
4. **실제 사이트 헤더 확인:** `hifive.go.kr`(`Server: Apache`, `WAF` 쿠키, `.tomcat2`)과 `yy-h.goesn.kr`(`Server` 은닉, `.tomcat1`) 모두 앞단 프록시/보안 계층과 다중 Tomcat 백엔드가 조합된 구조임을 확인했다.
