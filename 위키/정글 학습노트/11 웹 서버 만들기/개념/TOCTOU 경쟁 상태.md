---
tags:
  - 웹서버
  - 보안
  - 동시성
studied: 2026-11-25
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

TOCTOU(Time Of Check to Time Of Use)는 이름(경로)으로 검사한 뒤 다시 이름으로 사용하는 사이에, 다른 프로세스가 그 이름이 가리키는 대상을 바꿔 검사한 것과 다른 파일을 쓰게 만드는 경쟁 상태다. 막는 방법은 한 번 연 fd 를 검사하거나, 검사와 사용이 한 번에 되는 시스템 콜을 쓰거나, 공격자가 이름을 못 바꾸게 권한을 막는 것이다.

---

## 내용

### 모양

```c
if (검사(경로))      // ① check
    사용(경로);      // ② use   ← ①과 ② 사이에 경로가 다른 걸 가리킬 수 있다
```

경로는 파일 자체가 아니라 "따라가면 나오는 것"이다. ①·② 는 별개의 시스템 콜이라 커널이 묶어 주지 않고, 그 사이 다른 프로세스가 돈다.

### 틈이 마이크로초인데 공격이 되는 이유

- 한 번 시도하는 비용이 거의 0이라 무한 반복한다 (링크 바꾸기 루프 + 요청 루프). 한 번만 이기면 된다.
- 바꿔치기를 원자적으로 한다: 새 링크를 만들어 `rename` 으로 덮기, 리눅스 `renameat2(RENAME_EXCHANGE)` 로 두 이름 맞바꾸기.
- 틈을 넓힌다: 아주 깊은 경로, CPU 를 바쁘게, `inotify` 로 순간 맞추기.

### 처음부터 밖을 가리키는 링크와는 다른 문제

| 문제 | 시간 맞추기 | 막는 장치 (우리 `static_open`) |
| --- | --- | --- |
| 처음부터 밖을 가리키는 링크 | 필요 없음, 요청 한 번 | `realpath` 로 끝까지 풀고 `inside` 검사, 경로가 바뀌면 다시 (`index.html`) |
| 검사와 열기 사이 바꿔치기 (TOCTOU) | 필요함, 반복 | 마지막 이름은 `O_NOFOLLOW`, 종류는 `open` 뒤 `fstat`, FIFO 는 `O_NONBLOCK`. **중간 폴더는 못 막음** (`static_file.c:201` shortcut 주석) |

우리 서버의 틈: `realpath`(:169) → `stat`(:171) → `open`(:203). docroot 에 공격자가 쓸 수 있을 때만 생긴다 (예: docroot 안 업로드 폴더).

### 막는 원칙

1. **열고 나서 연 것을 검사한다.** fd 는 이름이 아니라 열린 파일 자체라, 이름이 바뀌어도 그대로다. `stat(경로)` 보다 `fstat(fd)`.
2. **검사와 사용이 한 번에 되는 시스템 콜을 쓴다.**

| 하고 싶은 일 | 틈 있는 방법 | 한 번에 |
| --- | --- | --- |
| 없을 때만 만들기 | `stat` 후 `open(O_CREAT)` | `open(O_CREAT \| O_EXCL)` |
| 링크면 거부 | `lstat` 후 `open` | `open(O_NOFOLLOW)` |
| 폴더 밖으로 못 나가게 | `realpath` 후 `open` | `openat2(RESOLVE_BENEATH)` (리눅스 5.6+), 이식성은 docroot fd 부터 `openat(…, O_NOFOLLOW \| O_DIRECTORY)` 로 한 칸씩 |

3. **이름을 못 바꾸게 한다.** docroot 쓰기 권한을 막고 업로드는 docroot 밖에. 리눅스 `fs.protected_symlinks`(3.6+)는 /tmp 같은 sticky 폴더에서 남의 링크를 따라가지 못하게 한다.

### 실제 사례

- setuid 프로그램의 `access()` 후 `open()` (/tmp 링크 바꿔치기). `access` man 페이지에 경고가 있다.
- Docker `docker cp` CVE-2018-15664: 경로 검사 뒤 복사 전에 중간 폴더를 `RENAME_EXCHANGE` 로 호스트 `/` 링크로 바꿔 호스트 파일에 접근. 우리 남은 구멍과 같은 모양.

### 파일 밖에서도 같은 모양

쿠폰 "사용 안 됨" 확인 → 사용, 잔액 확인 → 출금, 멱등 키 확인 → 결제. 해결도 같다: 확인과 행동을 원자적으로 묶거나 바뀌지 않는 것을 붙잡고 확인한다 → [[멱등성과 안전한 재시도]]

---

## 관련 노트

- [[경로 탈출과 퍼센트 디코딩]]
- [[멱등성과 안전한 재시도]]
- [[11 웹 서버 만들기 학습 지도]]

---

## 관련 자료

- 팀 저장소 `src/static_file.c` (`static_open`, `:201` shortcut 주석)
- `man 2 access`, `man 2 open`, `man 2 openat2`, `man 2 rename` (`renameat2`)
- CVE-2018-15664 (Docker `docker cp` 심볼릭 링크 교환 경쟁)
