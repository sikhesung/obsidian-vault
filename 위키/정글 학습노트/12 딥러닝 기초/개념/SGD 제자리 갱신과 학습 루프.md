---
tags:
  - 딥러닝
  - SGD
  - 학습루프
studied: 2026-11-30
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

SGD는 모든 파라미터를 기울기 반대 방향으로 학습률만큼 옮긴다(W ← W − η·∂L/∂W). 파라미터 배열은 params 딕셔너리와 Affine 층이 같은 객체로 공유하므로 반드시 `-=`로 제자리에서 바꿔야 한다. train()은 미니배치마다 Forward → Loss → Backward → Update를 순서대로 부르고, 손실은 기록용으로 모아 에폭 평균을 남긴다.

---

## 내용

```python
for key in params:                         # "W1", "b1", "W2", "b2"를 하나씩
    params[key] -= self.lr * grads[key]    # 기울기 반대로 한 걸음, 제자리 갱신
```

- 기울기가 양수면 작아지고 음수면 커져서, 어느 쪽이든 손실이 줄어드는 쪽으로 간다(책 4.4.1).
- `params[key] = params[key] - ...`는 새 배열을 만들어 params에만 붙인다. 층은 옛 배열을 계속 봐서 에러 없이 학습이 안 된다. 실제 Affine으로 실행하면 `=` 방식은 층 출력이 [4, 6] 그대로였다.

train()의 한 미니배치:

| 순서 | 코드 | 이유 |
| --- | --- | --- |
| ① Forward | `logits = model.forward(x_batch, train=True)` | 점수가 있어야 손실을 계산 |
| ② Loss | `loss = criterion.forward(logits, y_batch)` | 손실이 있어야 기울기를 구함 |
| ③④ Backward | `dout = criterion.backward()`, `model.backward(dout)` | logits는 점수, dout은 기울기. grads가 채워짐 |
| ⑤ Update | `optimizer.update(model.params, model.grads)` | 기울기가 있어야 옮길 수 있음 |
| 기록 | `batch_losses.append(loss)` | 에폭마다 평균 → loss_history. 빠지면 빈 리스트 평균 = nan |

- 책 4.5.2는 `np.random.choice`로 매번 무작위로 뽑아(중복 가능) 반복하고, 과제는 에폭마다 섞어서 순서대로 잘라 모든 샘플을 한 번씩 쓴다.
- MNIST baseline(은닉 128, SGD lr=0.1, 10에폭, 배치 128): 손실 0.4561 → 0.0903, 정확도 97.05%.

---

## 관련 노트

- [[계층별 역전파 구현]]
- [[옵티마이저별 장단점]]
- [[12 딥러닝 기초 학습 지도]]

---

## 관련 자료

- 『밑바닥부터 시작하는 딥러닝』 4.4.1 경사법, 4.5.2 미니배치 학습 구현, 6.1.2 SGD
- 수업 폴더: `Desktop\23\week 13\mnist-lab\src\optimizers.py`, `training.py`
- SGD.update 움직여 보기: https://claude.ai/artifact/X1dZwBMMv15F551cBebSJE
