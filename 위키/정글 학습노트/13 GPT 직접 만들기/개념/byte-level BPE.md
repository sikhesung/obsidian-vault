---
tags:
  - 딥러닝
  - llm
  - gpt
  - bpe
studied: 2026-12-02
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

**byte-level BPE(Byte Pair Encoding)**는 텍스트를 UTF-8 바이트 시퀀스로 바꾼 뒤, 가장 자주 붙어 나오는 인접 token 쌍을 하나의 새 token ID로 반복 병합해 어휘(vocabulary)를 만드는 방식이다. `get_pair_counts`(빈도 세기), `merge_pair`(겹치지 않게 치환), `train`(반복 병합 및 사전 등록) 세 단계로 구현한다.

---

## 내용

### token ID 번호 배치

| 번호 구간 | 역할 | 비고 |
| --- | --- | --- |
| `0 ~ 3` | 특수 토큰 (`<pad>`, `<unk>`, `<bos>`, `<eos>`) | 고정 예약석 |
| `4 ~ 259` | 기본 UTF-8 바이트 256개 (`0~255 + 4`) | 고정 예약석 (`BYTE_OFFSET = 4`) |
| `260 ~ ...` | BPE 병합으로 새로 만든 토큰 | 학습하면서 `len(self.id_to_token)` 순서대로 뒤에 추가 |

새 병합 토큰을 앞번호에 끼워 넣으면 특수 토큰과 기본 바이트 번호가 모두 밀리므로, 고정된 `0~259` 뒤쪽인 `260`부터 차례대로 붙인다.

### 핵심 3함수 역할 분담 (`src/bpe.py`)

1. **`get_pair_counts(ids)`**: `zip(ids, ids[1:])`로 인접한 `(a, b)` 쌍이 몇 번 나오는지 딕셔너리로 센다.
2. **`merge_pair(ids, pair, new_id)`**: 왼쪽부터 훑으면서 `pair`가 나타나면 `new_id` 하나로 바꾼 새 리스트를 반환한다.
   - 한 번 합친 칸은 이미 소비했으므로 **2칸 점프(`i += 2`)**, 일치하지 않으면 원래 값 `ids[i]`를 넣고 **1칸 이동(`i += 1`)**한다. (예: `[5, 5, 5]`에서 `(5, 5)`를 `99`로 합치면 `[99, 5]`)
   - 마지막 칸에서 `ids[i + 1]`을 읽다가 `IndexError`가 나지 않도록 `i + 1 < len(ids)`를 `and` 앞에 먼저 검사한다.
   - 원본 `ids`는 수정하지 않고 새 리스트 `out = []`에 담아 반환한다.
3. **`BPETokenizer.train(corpus)`**: `len(self.id_to_token) < self.vocab_size` 동안 아래를 반복한다.
   - `get_pair_counts(ids)`로 빈도를 세고, 비어 있으면 `break`.
   - `max(counts, key=lambda p: (counts[p], -p[0], -p[1]))`로 최고 빈도 쌍을 고른다(동점이면 ID가 작은 쌍 우선).
   - 최고 빈도가 2 미만이면 `break`.
   - 새 토큰을 3곳에 모두 기록한다:
     - `self.id_to_token[new_id] = new_bytes` (번호 → 글자, `decode`에서 사용)
     - `self.token_to_id[new_bytes] = new_id` (글자 → 번호)
     - `self.merges.append(best_pair)` (병합 순서 기록, `encode`에서 순서대로 재적용)
   - `ids = merge_pair(ids, best_pair, new_id)`로 치환을 적용하고, 루프 종료 후 `return self`한다.

---

## 관련 노트

- [[token과 임베딩 공간]]
- [[13 GPT 직접 만들기 학습 지도]]

---

## 관련 자료

- 수업 폴더: `Desktop/23/week14/gpt-lab/src/bpe.py`, `tests/test_bpe.py`
