---
tags:
  - 웹서버
  - TCP
  - 보안
studied: 2026-11-23
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

SYN flood 는 가짜 출발 주소로 SYN 만 잔뜩 보내 서버의 **SYN 큐를 채우는** 공격이고, SYN 쿠키는 SYN 큐에 저장하지 않고 연결 정보를 **서버 시작 순서 번호에 계산해 넣어** 돌려받는 방어다. 현대 DDoS 는 증폭·반사 → IoT 봇넷 → 정상처럼 보이는 L7 공격으로 진화했고, 대역폭 공격은 서버 혼자 못 막아 더 큰 망(CDN·통신사)에 맡긴다. 우리 서버가 직접 막는 건 연결을 맺은 **뒤** 단계(Slowloris)다.

---

## 내용

### SYN flood 와 SYN 쿠키

```text
보통:      SYN → [SYN 큐에 저장] → SYN-ACK → ACK → 큐에서 찾아 완성
SYN 쿠키:  SYN → (저장 안 함, y = 해시(비밀값, 주소·포트, 시각 …)) → SYN-ACK(y)
           → ACK(y+1) → 다시 계산해 맞으면 완성
```

- 공격자는 싸고(SYN 하나) 서버는 비싸다(큐 한 칸 + SYN-ACK 재전송으로 수십 초).
- 쿠키는 정보를 서버 메모리 대신 패킷에 담아 상대가 들고 다니게 한다.
- 단점: 32비트에 담을 수 있는 TCP 옵션이 적다 → 리눅스는 SYN 큐가 넘칠 때만 쓴다 (`/proc/sys/net/ipv4/tcp_syncookies` = 1).

### 공격 위치별로 누가 막나

| 공격 | 단계 | 누가 막나 | 우리 서버 |
| --- | --- | --- | --- |
| SYN flood | 연결 맺기 전 | 커널 (SYN 쿠키) | 상관없음 |
| 대역폭(증폭·반사) | 회선 | 네트워크·CDN | 서버에 오면 이미 늦음 |
| Slowloris | 연결 맺은 뒤 | 애플리케이션 | poll + 요청 30초·유휴 10초 제한으로 막음 |
| HTTP 요청 폭주 (L7) | 애플리케이션 | 앞단 프록시·WAF | 연결 상한 1024뿐, IP별 제한 없음 |

### 현대 DDoS 의 흐름

- **증폭·반사**: UDP 출발 주소를 피해자로 위조해 DNS·NTP·memcached 에 질의 → 큰 응답이 피해자에게 (2018 GitHub 약 1.3Tbps).
- **IoT 봇넷**: 2016 Mirai(기본 비밀번호 카메라·공유기) → Dyn DNS 공격. 대여 서비스·협박형 DDoS 도 흔해짐.
- **L7**: 문법이 맞는 HTTP 라 커널 방어로 못 막음. 2023 HTTP/2 Rapid Reset(요청 보내고 바로 취소 반복).
- **혼합·흩뿌리기**: 여러 방식을 섞고, IP 대역 전체에 조금씩 보내 탐지를 피한다(carpet bombing).

### 개인·국가는 어떻게 막나

- 회선을 채우는 공격은 회선 **앞**에서 걸러야 한다 → 개인은 CDN(무료 요금제에도 기본 방어), 원래 서버 IP 숨기기, L7 은 내 서버·nginx 에서 요청 제한.
- 한국: 2009 7·7 DDoS 이후 체계화. 정부 시스템은 국가정보자원관리원, 통신사 망 단계 정제, 중소기업은 KISA "사이버 대피소" (무료).
- 방어 업체가 볼 수 있는 것: L7 까지 거르는 CDN 은 HTTPS 를 **풀어서** 평문을 본다. L3/L4 만 거르는 정제는 내용은 못 보고 메타데이터만 본다. 그 업체가 속한 나라의 법(예: 미국 CLOUD Act)이 요구하면 넘겨야 할 수 있다 → 공공기관은 인증 제도(한국 CSAP, 미국 FedRAMP)와 나눠 맡기기로 위험을 줄인다.

---

## 관련 노트

- [[3-Way Handshake와 커널 큐]]
- [[IO 다중화와 연결 상태 머신]]
- [[Reverse Proxy와 로드 밸런싱]]
- [[11 웹 서버 만들기 학습 지도]]

---

## 관련 자료

- `/proc/sys/net/ipv4/tcp_syncookies`, `man 7 tcp`
- RFC 4987 (TCP SYN Flooding Attacks and Common Mitigations)
- 팀 저장소 `tests/run.sh` "stalled connections do not block others"
