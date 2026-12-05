---
tags:
  - 딥러닝
  - gpt
  - attention
  - pytorch
studied: 2026-12-05
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

**scaled dot-product attention**은 각 token이 다른 token을 얼마나 참고할지 점수(Q와 K의 내적)를 매기고, √D로 나눠 softmax한 비율대로 V를 섞어 문맥이 반영된 벡터를 만드는 계산이다. GPT는 **causal mask**로 대각선 위쪽(미래) 점수를 −∞로 만들어 앞쪽 token만 보게 한다. 공식과 전체 구조는 [[트랜스포머 구조]]에 있다.

---

## 내용

### 4단계와 shape

| 단계 | 하는 일 | 코드 | shape |
| --- | --- | --- | --- |
| 1 점수 | Q와 뒤집은 K의 행렬 곱 | `queries @ keys.transpose(-2, -1)` | (B, T, D) → (B, T, T) |
| 2 가리기 | mask가 True인 칸을 −∞로 | `s = s.masked_fill(mask, -torch.inf)` | (B, T, T) |
| 3 비율 | √D로 나누고 key 방향 softmax | `torch.softmax(s / queries.shape[-1] ** 0.5, dim=-1)` | (B, T, T) |
| 4 섞기 | 비율로 V를 가중합 | `weights @ values` | (B, T, D) |

- 점수의 (i, j): **i번 token이 j번 token을 얼마나 참고할지**. 행은 참고하는 쪽, 열은 참고당하는 쪽.
- `*`는 같은 자리끼리 곱이고, 내적(곱해서 더하기)은 `@`다.
- `masked_fill`은 새 텐서를 돌려주므로 결과를 다시 담는다.
- 축은 음수(`-2, -1`, `dim=-1`, `shape[-1]`)로 쓴다. 그래야 head 축이 붙은 `(B, H, T, D)`에서도 그대로 동작한다.

### 손계산 예

token `[1,0]`, `[0,1]`, `[1,1]` (Q = K = V, D = 2). token 1의 점수 `[0, 1, 1]`:

```
÷√2      → [0, 0.707, 0.707]
e^x      → [1, 2.03, 2.03]      합 5.06
÷합      → [0.2, 0.4, 0.4]      (행 합 1)
가중합   → 0.2·[1,0] + 0.4·[0,1] + 0.4·[1,1] = [0.6, 0.8]
```

비율이 `[1.0, 0, 0]`이면 결과는 token 0의 V `[1, 0]` 그대로다. 비율의 합이 1이라 결과는 늘 V 값들 사이에 있다.

### causal mask

```
      0    1    2
0  [  1   −∞   −∞ ]
1  [  0    1   −∞ ]
2  [  1    1    2 ]
```

- **0이 아니라 −∞인 이유:** softmax는 e^x를 쓴다. e^0 = 1이라 0은 비율을 받아 가고, e^(−∞) = 0이어야 정확히 0%다.
- **대각선을 가리지 않는 이유:** 첫 token은 자기 자신만 볼 수 있어서, 대각선까지 가리면 행 전체가 −∞이고 0 ÷ 0 = `nan`이 된다. 자기 자신은 이미 받은 입력이지 미래가 아니다.
- **미래를 가리는 이유:** 미래 token은 맞혀야 할 정답이라 보여 주면 답을 보고 시험을 푸는 셈이다. 생성할 때는 미래 token이 아예 없으므로 학습 때도 같은 조건으로 가린다.

### √D로 나누는 이유

| 점수 | softmax |
| --- | --- |
| [1, 2, 3] | [0.09, 0.24, 0.67] |
| 8배 [8, 16, 24] | [0.0000001, 0.0003, 0.9997] |

D가 크면 내적이 커져 softmax가 한 칸에 쏠리고 나머지 칸의 기울기가 거의 0이 된다. √D로 나눠 점수 크기를 D와 상관없이 비슷하게 유지한다.

### dropout 순서

```python
weights = attn_weights
if dropout is not None:
    weights = dropout(attn_weights)
context_vec = weights @ values      # 섞을 때: dropout 적용한 비율
return context_vec, attn_weights    # 돌려줄 때: 적용 전 비율 (행 합 1)
```

---

## 관련 노트

- [[트랜스포머 구조]]
- [[다음 token 예측 Dataset과 stride]]
- [[13 GPT 직접 만들기 학습 지도]]

---

## 관련 자료

- 수업 폴더: `Desktop/23/week14/gpt-lab/src/attention_practice.py`, `tests/test_attention_practice.py`
- 다음 단계: `src/attention.py` (Day 5 `MultiHeadAttention`)
