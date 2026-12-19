---
tags:
  - DB설계
  - PostgreSQL
  - 데이터품질
studied: 2026-12-19
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

**제약 조건**은 "이런 자료는 받지 않는다"는 규칙을 DB 표에 적어 두는 것이다. 수집 코드에 실수가 있어도 DB가 마지막에 거절하므로, 빈 값이나 중복이 쌓이지 않는다.

---

## 내용

### 자주 쓰는 규칙

| 규칙 | 막는 것 | 이번 표에서 쓴 곳 |
| --- | --- | --- |
| `PRIMARY KEY` | 중복과 빈 값 | 유튜브 영상 ID |
| `NOT NULL` | 값이 없는 것 | 제목, 채널, 업로드일 |
| `CHECK` | 조건에 맞지 않는 값 | 길이는 0보다 커야 함, 장르 태그는 1개 이상 |

```sql
CREATE TABLE videos (
    video_id      text PRIMARY KEY,
    title         text NOT NULL CHECK (btrim(title) <> ''),  -- 빈칸만 있는 제목도 막는다
    duration_ms   integer NOT NULL CHECK (duration_ms > 0),
    series_title  text,
    episode_start integer,
    episode_end   integer CHECK (episode_end >= episode_start),
    CHECK (num_nulls(series_title, episode_start, episode_end) IN (0, 3))
);
```

마지막 줄은 "셋 다 있거나 셋 다 없어야 한다"는 뜻이다. 드라마인데 회차가 빠진 자료를 막는다.

### 조심할 점

- **`CHECK`는 값이 NULL이면 통과시킨다.** 조건의 결과가 "거짓"일 때만 막고 "알 수 없음"은 막지 않기 때문이다. 꼭 있어야 하는 값에는 `NOT NULL`을 같이 쓴다.
- **`NOT NULL`은 빈 글자 `''`를 막지 못한다.** 빈 글자도 값이 있는 것으로 본다.
- **규칙은 모양만 본다.** 회차 번호가 실제와 다른 것은 DB가 알 수 없어서 원본과 비교해야 한다.

### 다시 실행해도 안전하게

`INSERT ... ON CONFLICT (video_id) DO NOTHING`을 쓰면 이미 있는 영상은 조용히 넘어간다. 수집이 도중에 끊겨도 처음부터 다시 실행할 수 있다.

---

## 관련 노트

- [[영상 파일은 S3, 정보는 DB에 나눠 저장하기]]
- [[멱등성과 안전한 재시도]]
- [[2026-12-19 영상 메타데이터 수집과 DB 설계]]
- [[15 나만의 무기 만들기 학습 지도]]

---

## 관련 자료

- PostgreSQL 제약 조건: https://www.postgresql.org/docs/current/ddl-constraints.html
- 바탕화면 `나만무\prototypes\hyeseong\schema.sql`
