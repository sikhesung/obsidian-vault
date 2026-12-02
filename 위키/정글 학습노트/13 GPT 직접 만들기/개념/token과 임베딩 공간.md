---
tags:
  - 딥러닝
  - llm
  - gpt
  - 임베딩
studied: 2026-12-01
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

**token**은 텍스트를 잘게 쪼갠 조각 하나이고, **token ID**는 그 조각에 붙은 번호다. 모델은 ID를 `tok_emb` 표에서 찾아 길이 d의 벡터(임베딩)로 바꾼다. 비슷하게 쓰이는 단어는 학습하면서 비슷한 방향으로 모이기 때문에, `왕 − 남자 + 여자 ≈ 여왕` 같은 벡터 계산이 통한다.

---

## 내용

### token과 token ID

- byte-level BPE(gpt-lab Day 2)는 먼저 UTF-8 바이트 하나하나를 token으로 본다. 자주 붙어 나오는 쌍을 합쳐 새 token을 만든다.
- 번호 배치: 특수 token 0~3, 바이트 256개는 4~259, merge로 만든 token은 260부터.
- 그래서 token은 글자일 수도, 단어 조각일 수도, 단어 하나일 수도 있다.

### 모델 안에서 바뀌는 shape

| 단계 | shape |
| --- | --- |
| token ID | (B, T) |
| 임베딩 (`tok_emb` + `pos_emb`) | (B, T, d) |
| attention head로 나눔 | (B, h, T, d/h) |
| attention 점수 | (B, h, T, T) |
| FFN 안쪽 | (B, T, 4d) |
| 다음 token 점수 (logits) | (B, T, V) |
| 감성 분류 (Day 8) | (B, 2) |

### 방향이 뜻을 갖는 이유

- 비슷한 문맥에서 쓰이는 단어는 비슷한 뜻이라는 생각(분포 가설)이 바탕이다. 학습은 다음 token을 잘 맞히도록 벡터를 조금씩 옮기므로, 같은 자리에 오는 단어들은 비슷한 방향으로 모인다.
- 그 결과 "성별", "수도-나라" 같은 관계가 일정한 방향(벡터 차이)으로 남는다. `왕 − 남자 + 여자`를 계산하고, 입력 단어를 뺀 나머지 중 cosine 유사도가 가장 큰 단어를 고르면 `여왕`이 나온다(word2vec, Mikolov 2013).
- 방향은 특정 칸 하나가 아니다. `tok_emb`의 칸(축)에는 정해진 뜻이 없고, 여러 칸에 걸친 대각선 방향이 뜻을 가진다. 이렇게 축에 특별한 의미가 없는 공간을 **특권 없는 기저**라고 한다. → [[중첩(superposition)]]

### 비트와 파일로는 어떻게 저장되나

- 숫자 하나는 float32(IEEE 754, 32비트)다. 행렬은 한 줄씩 이어 붙여(row-major) 메모리에 놓인다.
- `.pt` 파일은 zip 묶음이다. 안에 shape·dtype 정보와 숫자 바이트가 들어 있다.
- 디스크 단편화는 운영체제가 파일 조각을 어디에 둘지의 문제다. 모델의 차원이나 의미와는 상관없다.

```python
# Day 7 이후 내 모델로 확인해 보기
E = model.tok_emb.weight.detach()
E = E / E.norm(dim=1, keepdim=True)
vec = lambda w: E[tokenizer.encode(w)].mean(0)
q = vec("최고") - vec("좋") + vec("별로")
print([tokenizer.decode([i]) for i in (E @ q).topk(10).indices.tolist()])
```

### 2026-12-02 보강

- **토큰화와 임베딩은 다른 단계다.** 토큰화(BPE)는 글자 조각에 번호를 붙이고, 임베딩은 `vocab_size × d` 표에서 그 번호째 줄을 꺼낸다. 처음에는 무작위 숫자이고 학습하면서 바뀐다.
- **파라미터**는 학습으로 바뀌는 숫자다. 숫자 하나를 파라미터 하나로 센다. `d`나 층 수처럼 사람이 정하는 값은 하이퍼파라미터, 계산 중에 잠깐 나오는 값은 활성값이라 파라미터가 아니다.
- 차원 수 d는 모델마다 다른 설정값이다. 12,288은 GPT-3 175B의 값이고, gpt-lab은 더 작다.

| 설정 | token 종류 수 | d | 임베딩 표의 파라미터 |
| --- | --- | --- | --- |
| Smoke | 300 | 64 | 19,200 |
| Light | 1,000 | 128 | 128,000 |
| Basic | 3,000 | 192 | 576,000 |

- 이 단계의 벡터는 문맥을 모른다. 같은 token이면 언제나 같은 벡터이고, 문맥에 맞게 바꾸는 것은 attention이다.
- 다음 token을 고를 때는 마지막 위치의 벡터로 **어휘 전체의 점수(logits)** 를 계산하고, softmax 확률에서 ID 하나를 골라 글자로 되돌린다.

---

## 관련 노트

- [[트랜스포머 구조]]
- [[중첩(superposition)]]
- [[13 GPT 직접 만들기 학습 지도]]

---

## 관련 자료

- 단어 벡터 공간 학습 페이지: https://claude.ai/artifact/NAFzENVydekLsXoEkNoP9F
- Mikolov et al. (2013) https://arxiv.org/abs/1301.3781
- 수업 폴더: `Desktop/23/week14/gpt-lab/src/bpe.py`, `src/model.py`, `src/configs.py`
