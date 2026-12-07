---
tags:
  - 딥러닝
  - gpt
  - loss
  - 텍스트생성
studied: 2026-12-07
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

Day 7 책 범위(4.6~4.7, 5.1, 5.2, 5.4)가 무슨 내용인지 몰라서 "조립 → 생성 → loss → 학습 → 저장" 한 줄 흐름으로 정리했다. 이어서 Day 7 첫 TODO인 `GPTModel.forward`를 시작했지만 빈칸 코드가 아직 잘 이해되지 않아, forward를 컨베이어 벨트로 보는 비유부터 다시 시작했다.

---

## 오늘 직접 질문하고 정리한 흐름

1. **Day 7 책이 무슨 내용인지:** "DAY 7 책 읽고 있는데 어떤 내용인지 잘 모르겠어" → Day 2~6에서 만든 부품을 조립해 실제로 돌려 보는 날이라는 설명을 들음. → [[next-token loss와 greedy 생성]]
   - 4.6: 부품을 순서대로 잇고, 새 부품은 점수표(logits)를 내는 `out_head` 하나뿐이다.
   - 4.7: 마지막 위치의 1등 token을 붙이고 다시 넣기를 반복해 문장을 만든다(greedy).
   - 5.1: 정답 칸 확률에 −ln을 취한 cross entropy가 loss이고, 학습 전에는 ln(vocab_size) 근처에서 시작한다.
   - 5.2: zero_grad → loss → backward → step 반복. `train.py`에 이미 있다.
   - 5.4: 가중치 저장. checkpoint라 commit하지 않는다.
2. **Day 7에 직접 채울 곳:** `GPTModel.forward`(약 7줄), `generate_text_simple`(약 7줄), `calc_loss_batch`(2줄). 다 채운 뒤 Smoke 학습에서 loss가 약 5.7에서 시작해 내려가는지 본다.
3. **"7일차 ㄱㄱ" → `GPTModel.forward` 시작:** docstring 화살표대로 부품을 부르고, 새로운 건 위치 번호 `torch.arange(T)`뿐이라는 설명과 빈칸 코드를 받음.
4. **"여전히 잘 모르겠어":** 빈칸을 채우기 전에 forward가 무엇인지부터 다시 봄. `__init__`은 기계를 들여놓는 곳, forward는 재료를 기계에 차례로 통과시키는 곳이고 규칙은 `x = self.기계(x)` 하나다(빵 공장 예시). GPTModel은 처음에만 tok_emb와 pos_emb 두 기계를 따로 돌려 더하고, 그다음은 한 줄로 이어진다.

---

## 막혔던 점

- 책 4.6~5.4가 한꺼번에 나와 무엇이 핵심인지 안 보였다 → 모양 변화 `(B,T) → (B,T,C) → (B,T,V)`와 "점수표를 생성에도, loss에도 쓴다"로 묶어 봤다.
- 빈칸 코드를 받아도 forward에서 무엇을 하는지 감이 오지 않았다 → 컨베이어 벨트 비유로 한 단계 낮춰 다시 시작했다.
- **남은 질문:** `in_idx = [[5, 9, 2], [7, 1, 4]]`일 때 `in_idx.shape`와 batch_size, seq_len은 각각 무엇인가. 여기서부터 `GPTModel.forward`를 한 줄씩 이어서 쓴다.

---

## 구현 및 검증 기록 (도우미 작성·실행)

| 항목 | 결과 | 비고 |
| --- | --- | --- |
| Day 7 범위 확인 | `README.md`, `HINTS.md`, `src/model.py`, `src/train.py` 읽음 | TODO 3곳, 테스트는 `TestGPTModel`, `TestGenerateTextSimple`, `tests/test_train.py` |
| Day 5·6 | 폴더 파일 기준: `698524c Day5, Day6 완성` (12-06 커밋) | 이 대화 밖에서 진행 |

---

## 관련 노트

- [[next-token loss와 greedy 생성]]
- [[트랜스포머 구조]]
- [[token과 임베딩 공간]]
- [[13 GPT 직접 만들기 학습 지도]]

---

## 관련 자료

- 『밑바닥부터 만들면서 배우는 LLM』 4.6~4.7, 5.1.1~5.1.3, 5.2, 5.4
- 수업 폴더: `Desktop/23/week14/gpt-lab/src/model.py`, `src/train.py`, `HINTS.md`
