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

GPTModel은 위치마다 vocab 전체에 대한 점수표(logits, `(B, T, V)`)를 낸다. 이 점수표를 **두 가지로 쓴다.** 학습할 때는 위치마다 정답 token의 확률로 cross entropy loss를 계산하고, 생성할 때는 마지막 위치에서 1등 token을 골라 입력 뒤에 붙이는 일을 반복한다(greedy).

---

## 내용

### 조립된 GPTModel

```
in_idx (B, T)
 → tok_emb (B, T, C) + pos_emb (T, C)   ← 더할 때 B만큼 자동 복사(브로드캐스팅)
 → drop_emb → trf_blocks → final_norm
 → out_head → logits (B, T, V)
```

- 새로 나오는 부품은 `out_head` 하나다. C차원 벡터를 vocab 크기(V)만큼의 점수로 바꾼다.
- position embedding에는 자리 번호 `0, 1, …, T-1`을 넣는다. `torch.arange(T, device=입력.device)`로 만들고, 입력과 같은 장치에 둬야 더할 수 있다.
- forward는 `__init__`에서 만든 부품에 `x = self.부품(x)` 꼴로 차례로 통과시키는 일이다.

### 생성: 한 token씩 이어 쓰기 (greedy)

```
"나는"       → 모델 → 마지막 위치 점수 1등 "밥" → 붙이기
"나는 밥"    → 모델 → 1등 "을"               → 붙이기
"나는 밥을"  → 모델 → 1등 "먹"               → 붙이기 …
```

- **마지막 위치만 본다.** 앞 위치들의 점수는 이미 아는 token을 예측한 것이다.
- **뒤에서 context_size개만 잘라 넣는다.** position embedding이 context_length 칸까지만 있다.
- 매번 1등만 고르면 같은 말을 반복하기 쉽다. temperature·top-k는 이것을 푸는 확장이다.
- 학습 전 모델은 아무 말이나 낸다. 정상이다.

### 학습: next-token loss

Day 3에서 target을 한 칸 밀어 두었으므로 위치마다 정답 token이 하나 있다. 위치 하나를 샘플 하나로 보면 **V개 중 하나를 맞히는 분류를 B×T번** 하는 셈이다.

| | `밥` | `을` | `먹` |
| --- | --- | --- | --- |
| 모델 확률 | 0.2 | **0.7** | 0.1 |
| 정답 | | ✔ | |

loss = −ln(0.7) ≈ 0.36. 모든 위치에서 이 값을 구해 평균한다. 계산 원리는 [[Softmax-with-Loss 순전파 구현]]과 같다.

- `F.cross_entropy`는 `(N, V)` 점수와 `(N,)` 정답을 받는다. 그래서 logits `(B, T, V)`는 `(B·T, V)`로, target `(B, T)`는 `(B·T,)`로 같은 순서로 펼쳐서 넘긴다. softmax는 함수 안에서 하므로 logits를 그대로 넘긴다.
- **검증 기준:** 학습 전 모델은 모든 token을 비슷하게 찍으므로 확률이 약 1/V이고, loss는 **ln(V)** 근처에서 시작한다. vocab 300이면 약 5.7이다.
- **perplexity** = e^loss. "몇 개 중에서 헷갈리고 있나"라는 뜻이다.
- **train loss와 val loss:** 학습에 안 쓴 val 데이터로도 loss를 잰다. train만 내려가고 val이 오르면 외우고 있는 것이다(과적합).

### 학습 루프와 저장

```
반복:
  optimizer.zero_grad()   이전 gradient 지우기
  loss 계산
  loss.backward()         고칠 방향 계산
  optimizer.step()        파라미터 조금 고치기
```

`torch.save(model.state_dict(), 경로)`로 가중치를 저장한다. gpt-lab에서 이 파일은 checkpoint라 commit하지 않는다.

---

## 관련 노트

- [[트랜스포머 구조]]
- [[token과 임베딩 공간]]
- [[다음 token 예측 Dataset과 stride]]
- [[사전 학습과 미세 튜닝]]
- [[Softmax-with-Loss 순전파 구현]]
- [[13 GPT 직접 만들기 학습 지도]]

---

## 관련 자료

- 『밑바닥부터 만들면서 배우는 LLM』 4.6~4.7, 5.1.1~5.1.3, 5.2, 5.4
- 수업 폴더: `Desktop/23/week14/gpt-lab/src/model.py`(`GPTModel.forward`, `generate_text_simple`), `src/train.py`(`calc_loss_batch`), `HINTS.md` Day 7
