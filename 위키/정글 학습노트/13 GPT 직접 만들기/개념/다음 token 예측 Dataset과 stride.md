---
tags:
  - 딥러닝
  - gpt
  - dataset
  - pytorch
studied: 2026-12-05
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

GPT의 학습 데이터는 긴 token 열에서 길이 `max_length`짜리 창을 잘라 만든다. **target은 input을 한 칸 민 것**이라 위치마다 정답이 바로 다음 token이고, 문장 하나로 문제 T개를 한 번에 푼다. 창의 시작 위치를 `stride`씩 옮기며, stride가 `max_length`보다 작으면 샘플이 늘고 서로 겹친다.

---

## 내용

### input과 target

```
input : 나는  영화를  정말  좋아
target: 영화를  정말  좋아  했다
```

| 위치 | 모델이 본 것 | 맞혀야 할 것 |
| --- | --- | --- |
| 0 | 나는 | 영화를 |
| 1 | 나는 영화를 | 정말 |
| 3 | 나는 영화를 정말 좋아 | 했다 |

- "+1"은 token ID에 1을 더한다는 뜻이 아니라 **위치가 한 칸 뒤**라는 뜻이다.
- 정답이 텍스트 안에 이미 있어서 레이블이 필요 없다. → [[사전 학습과 미세 튜닝]]

### 자르는 코드 (gpt-lab `GPTDatasetV1`)

```python
for i in range(0, len(token_ids) - max_length, stride):
    input_chunk  = token_ids[i : i + max_length]
    target_chunk = token_ids[i + 1 : i + max_length + 1]
```

범위 끝이 `len - max_length`인 이유: target이 한 칸 더 필요해서, 마지막 시작 위치에서도 `시작 + max_length`번째 token이 있어야 한다.

### stride

token 10개, `max_length` 4일 때:

| stride | 샘플 수 | 겹침 | 대가 |
| --- | --- | --- | --- |
| 4 (= max_length) | 2 | 없음 | 데이터를 한 번씩만 씀 |
| 1 (< max_length) | 6 | 이웃 창끼리 3칸 | 같은 token을 여러 번 봐서 과적합 위험, 학습 시간 증가 |

### 모델 입력: 두 임베딩을 더한다

| | 나타내는 것 | 꺼내는 기준 | 표 크기 |
| --- | --- | --- | --- |
| token embedding | 무슨 token인지 | token ID | vocab_size × d |
| position embedding | 문장 안에서 몇 번째 자리인지 | 위치 0, 1, 2, … | context_length × d |

길이가 둘 다 d라서 같은 자리끼리 **더한다**. 다듬는 단계는 없고, 문맥에 맞게 바꾸는 건 그다음의 attention과 FFN이다. → [[token과 임베딩 공간]]

---

## 관련 노트

- [[token과 임베딩 공간]]
- [[사전 학습과 미세 튜닝]]
- [[13 GPT 직접 만들기 학습 지도]]

---

## 관련 자료

- 수업 폴더: `Desktop/23/week14/gpt-lab/src/dataset.py`, `tests/test_dataset.py`
