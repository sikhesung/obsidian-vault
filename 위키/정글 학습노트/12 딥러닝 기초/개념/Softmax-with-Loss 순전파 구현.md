---
tags:
  - 딥러닝
  - softmax
  - 교차엔트로피
  - numpy
studied: 2026-11-27
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

Softmax-with-Loss 순전파는 마지막 Affine이 낸 점수(logits)를 행마다 확률로 바꾸고, 샘플마다 정답 칸의 확률만 골라 −log를 취한 뒤 배치 평균을 내서 손실 스칼라 하나를 돌려준다. backward에서 쓰도록 확률과 정답은 `self`에 저장해 둔다.

---

## 내용

logits와 확률의 차이: logits는 범위 제한이 없는 날것의 점수이고, 확률은 softmax를 거쳐 0~1이며 행 합이 1이다. 크기 순서는 같다.

| 단계 | 할 일 | 문법 포인트 |
| --- | --- | --- |
| 1 | 행마다 최댓값 빼기 (오버플로 방지, 책 3.5.2) | `np.max(logits, axis=1, keepdims=True)` |
| 2 | exp → 행 합으로 나누기 | 분자와 분모가 같은 배열 `exp_a`, 합도 `axis=1, keepdims=True` |
| 3 | 확률과 정답을 `self`에 저장 | backward는 인자가 없어서 forward 때 저장해 둔다 |
| 4 | 정답 칸 확률 고르기 | `batch_size = logits.shape[0]`, `self.y_prob[np.arange(batch_size), y_true]` |
| 5 | clip → log → 부호 → 평균 | `np.clip(p, 1e-7, 1.0)`, `+1e-7`은 Day 2 gradient check에서 오차가 남 |

```python
shifted = logits - np.max(logits, axis=1, keepdims=True)
exp_a = np.exp(shifted)
self.y_prob = exp_a / np.sum(exp_a, axis=1, keepdims=True)
self.y_true = y_true
batch_size = logits.shape[0]
correct_prob = self.y_prob[np.arange(batch_size), y_true]
loss = -np.mean(np.log(np.clip(correct_prob, 1e-7, 1.0)))
```

- 최댓값을 빼도 결과가 같은 이유: 분자와 분모에 같은 e^(−max)가 곱해져 약분된다.
- 최댓값을 빼지 않으면 exp(800)이 `inf`, inf/inf = `nan`이 된다.
- 정답 칸 고르기에서 `p[:, y]`는 에러 없이 (N, N) 행렬이 나와 틀리고, `p[y]`는 정답 숫자를 행 번호로 써서 대개 `IndexError`가 난다.
- 확인 값: logits가 모두 같으면 확률이 모두 1/10이라 손실 = −log(1/10) = ln(10) = 2.3026. logits `[[1,2,3],[1,1,1]]`, 정답 `[2,0]`이면 손실 0.7531.

---

### 2026-11-30 보강

- 이 함수가 돌려주는 손실은 **확률의 평균이 아니라 −log(정답 확률)의 평균**이다. 예: 정답 확률 [0.6652, 0.3333]이면 확률 평균은 0.4993, 손실은 0.7531. 확률 평균은 클수록 좋은 값이라 방향이 반대이고, −log는 크게 틀린 샘플에 벌점을 세게 준다(0.1 → 2.30, 0.01 → 4.61).
- `np.clip`의 1e-7은 컴퓨터가 다룰 수 있는 가장 작은 값이 아니라 사람이 고른 바닥값이다(float64는 약 1e-308까지 표현). 바닥이 1e-7이면 최악의 손실이 약 16.1에서 멈춘다. 바닥을 1e-300처럼 낮추면 691까지 커져 학습을 흔든다.
- 책과 다른 점: 책 3.5.2의 softmax는 1차원용(`np.max(a)`)이라 배치에서는 `axis=1, keepdims=True`가 필요하고, 책 4.2.4의 `+ 1e-7` 대신 과제는 `np.clip`을 쓴다.

---

## 관련 노트

- [[계층별 역전파 구현]]
- [[NumPy axis와 keepdims]]
- [[신경망이 숫자 이미지를 판별하는 흐름]]
- [[12 딥러닝 기초 학습 지도]]

---

## 관련 자료

- 『밑바닥부터 시작하는 딥러닝』 3.5절 소프트맥스 함수, 4.2.2절 교차 엔트로피 오차, 4.2.4절 배치용 교차 엔트로피
- 수업 폴더: `Desktop\23\week 13\mnist-lab\src\losses.py`
