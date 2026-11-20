---
tags:
  - React
  - Redis
  - DBMS
  - BPlusTree
  - Architecture
studied: 2026-11-12
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

- **Mini-React**, **Mini-Redis**, **Mini-DBMS** 세 코어 엔진이 각각 어떤 문제를 해결하는지 전체 아키텍처 지도를 정리했다.
- B+트리와 **COW(Copy-on-Write) B-Tree**의 구조적 차이와 트레이드오프를 비교했다.

---

## 내용

### 1. 3대 코어 엔진 전체 지도
- **Mini-React (`src/lib/`)**: Virtual DOM(`h()`), 5가지 Diff & LIS 이동 최적화(`diff.js`), `PathFinder` 기반 최소 DOM 패치(`patch.js`), `FunctionComponent` Hook 슬롯(`component.js`).
- **Mini-Redis (`week2/redis/`)**: `HashTable` (`fnv1a` · 점진적 리해시), TTL 만료(지연+주기 삭제), 태그 무효화, AOF 영속성(`everysec`, `always`, `no`).
- **Mini-DBMS (`week2/dbms/`)**: SQL 토크나이저/파서(`sql.js`), B+트리 인덱스(`bptree.js`), 읽기/쓰기 락(`lock.js`), 워커 스레드 풀(`pool.js`, `worker.js`), 파일 페이지 스토리지(`storage-file.js`).

### 2. COW B-Tree vs In-place B+트리 비교
- **In-place 수정 (일반 B+트리)**: 기존 노드 배열을 제자리에서 수정하므로 메모리 할당이 적고 빠르지만, 동시 읽기/쓰기 시 락이나 스냅샷 격리가 필요하다.
- **COW (Copy-on-Write)**: 수정 시 기존 노드를 덮어쓰지 않고 루트까지 경로상의 노드를 새로 복사해 새 루트 포인터만 교체한다. 읽는 쪽은 락 없이 옛 루트를 보면 되지만 쓰기 증폭(Write Amplification)과 가비지 회수 비용이 생긴다.

---

## 관련 노트

- [[2026-11-13 B+트리 희소 인덱스 실험 및 DBMS 병목 개선]]
- [[2026-11-16 웹 아키텍처 · API · RESP·TCP 및 캐시 576회 실측]]
- [[00 학습 지도]]

---

## 관련 자료

- [Web_React_Redis_DBMS_Architecture_Map.html](file:///C:/Users/강혜성/.gemini/antigravity/brain/36310ad3-c87f-47b3-87fa-93d90ffab44c/Web_React_Redis_DBMS_Architecture_Map.html)
- [COW_BTree_Master_Comparison.html](file:///C:/Users/강혜성/.gemini/antigravity/brain/36310ad3-c87f-47b3-87fa-93d90ffab44c/COW_BTree_Master_Comparison.html)
- [Redis_DBMS_Deep_Dive_Study.html](file:///C:/Users/강혜성/.gemini/antigravity/brain/36310ad3-c87f-47b3-87fa-93d90ffab44c/Redis_DBMS_Deep_Dive_Study.html)
