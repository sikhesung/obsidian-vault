---
tags:
  - numpy
  - 브로드캐스트
studied: 2026-11-27
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

`np.max`, `np.sum`, `np.mean`에서 `axis`는 어느 방향의 값끼리 묶어 계산할지 정하고, `keepdims=True`는 줄어든 축을 지우지 않고 크기 1로 남긴다. 행마다 계산한 값을 다시 그 행에 빼거나 나눌 때는 `axis=1, keepdims=True`를 함께 써야 행끼리 짝이 맞는다.

---

## 내용

```python
a = np.array([[ 1,  2,  3],
              [10, 20, 30]])      # (2, 3), 행 = 샘플
np.max(a)                          # 30           전체
np.max(a, axis=0)                  # [10 20 30]   열마다(위아래 비교)
np.max(a, axis=1)                  # [ 3 30]      행마다(좌우 비교), shape (2,)
np.max(a, axis=1, keepdims=True)   # [[3] [30]]   shape (2, 1)
```

- `a - (2, 1)`: 세로 한 줄이 오른쪽으로 복사되어 행마다 자기 최댓값이 빠진다. 원하는 결과.
- `a - (2,)`: `(2,)`는 가로줄로 취급되어 끝 차원 3과 비교 → `ValueError: operands could not be broadcast together with shapes (2,3) (2,)`.
- **정사각형이면 가장 위험하다.** 배치 크기와 클래스 수가 같으면(예: 10×10) keepdims 없이도 에러가 안 나고, 열 방향으로 빠져서 값만 조용히 틀린다.
- `x.max(axis=1)`처럼 배열 메서드로 써도 `np.max(x, axis=1)`과 결과가 같다.
- 마지막에 손실 하나를 만드는 `np.mean`처럼 스칼라가 필요한 곳에는 keepdims를 붙이지 않는다.

---

## 관련 노트

- [[Softmax-with-Loss 순전파 구현]]
- [[12 딥러닝 기초 학습 지도]]

---

## 관련 자료

- 『밑바닥부터 시작하는 딥러닝』 1.5.5절 브로드캐스트, 3.6.3절 배치 처리(`argmax(axis=1)`)
- Softmax 문법 연습장 2단계: https://claude.ai/artifact/Rqvb1KjwDWXLiunceMysNX
