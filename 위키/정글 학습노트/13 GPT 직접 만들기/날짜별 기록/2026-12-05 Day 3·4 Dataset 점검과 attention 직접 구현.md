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

Day 3 자가 점검 질문 3개를 다시 답해 통과하고, Day 4 `scaled_dot_product_attention`을 숫자 3개짜리 손계산으로 먼저 따라간 뒤 한 줄씩 직접 써서 테스트 10개를 통과했다(`325ca71 Day4 완성`). Day 4 자가 점검 질문에 답하고, REPORT 2~6절 초안을 커밋한 뒤 Day 5·6 작업량을 확인했다.

---

## 오늘 직접 질문하고 정리한 흐름

1. **Day 4가 무슨 뜻인지:** "DAY4 할 차례인데 이게 뭔 의미인지 모르겠어", "좀 더 자세하게" → 각 token이 다른 token을 얼마나 참고할지 점수를 매기고, 그 비율대로 정보를 섞어 오는 계산이라는 설명을 들음. Q(찾는 것)·K(꼬리표)·V(가져갈 내용)와 점수 → mask → softmax → 섞기 4단계. → [[scaled dot-product attention과 causal mask]]
2. **Day 3 자가 점검 다시 답하기:** 처음엔 "스트라이드 때문에", "앞으로 잘려서 용량이 급격히 상승함", "토큰을 넣는지 좌표를 넣는지?"로 답함 → 빈칸 문장으로 다시 답해 셋 다 통과. → [[다음 token 예측 Dataset과 stride]]
   - "다음 token을 예측하도록 학습하기 때문에, 각 위치의 정답은 +1이다" (직접 답함) → "+1"은 token ID가 아니라 **위치**가 한 칸 뒤라는 뜻으로 다듬음.
   - "stride를 max_length보다 작게 하면 샘플 수는 늘고, 이웃한 샘플끼리 겹치는 현상이 발생한다." (직접 답함, 그대로 통과)
3. **attention 손계산:** token `[1,0]`, `[0,1]`, `[1,1]`에서 token 1의 점수 `[0, 1, 1]`을 √2로 나누고 e^x 한 값까지 받은 뒤, 나머지를 직접 계산함.
   - 합 `5.06`은 직접 맞힘. 비율 `[0.2, 0.4, 0.4]`, 가중합 첫째 칸 `0.40`을 거쳐 새 벡터 `[0.6, 0.8]`까지 따라감.
   - 비율이 `[0, 1.0, 0]`이면? → "가운데"라고 직접 답함. 맞음. 결과는 token 1의 V `[0, 1]` 그대로다.
4. **코드로 옮기기:** 4단계를 한 줄씩 빈칸 채우기로 써 나감. `@`와 `*`의 차이, `masked_fill` 결과를 다시 담기, `queries.shape[-1]`, `dim=-1`, dropout 전·후 비율을 다른 변수에 두기를 차례로 고침.
5. **테스트와 커밋:** 고친 코드를 대화에만 붙이고 파일에 저장하지 않아 10개가 모두 실패했음 → 저장하고 `context_vec` 줄을 dropout 아래로 옮겨 10 passed. "커밋하고 푸시해 줘 Day4 완성으로"라고 요청함.
6. **Day 4 자가 점검:** 처음엔 "1. 행 열 / 2. 모름 / 3. 모름" → 빈칸 문장으로 다시 답함.
   - "(i, j)는 1번 token이 2번 token을 얼마나 참고할지 나타내는 점수" → 예시 숫자 대신 i, j로.
   - "D가 크면 점수가 커져서 softmax가 한 칸에 밀린다" → "쏠린다", 크기를 D와 상관없이 비슷하게 유지한다.
   - 대각선: "미래가 맞다"고 답함 → 자기 자신은 이미 받은 입력이라 미래가 아니다. 대각선까지 가리면 첫 행이 전부 −∞라 `nan`.
7. **미래를 가리는 이유:** "답변을 예측해서 다음 걸 주기 때문에" (직접 답함, 방향 맞음) → 정답을 보고 시험을 푸는 셈이고, 생성할 때는 미래 token이 아예 없어서 학습 때도 같은 조건으로 가린다는 이유를 보탬.
8. **REPORT와 다음 일정:** REPORT 초안을 "작성해 줘", "읽고 커밋해 줘"로 요청함. 이어서 "5일차 작업량, 6일차 작업량이 어느 정도야?" → Day 5는 함수 1개 약 8줄(테스트 12개)이고 head 나누기·합치기 shape 변환이 핵심, Day 6은 3곳 약 16줄(LayerNorm, FeedForward, TransformerBlock)이다.

---

## 막혔던 점

| 처음 생각 | 바로잡은 것 | 유형 |
| --- | --- | --- |
| input과 target이 한 칸 차이인 이유는 "스트라이드 때문에" | 다음 token 예측이라 각 위치의 정답이 바로 다음 위치의 token이다. stride와 상관없다 | 단계 역할 혼동 |
| stride를 줄이면 "앞으로 잘려서 용량이 급격히 상승함" | 창이 겹쳐서 샘플 수가 늘어난다. 잘리는 게 아니다 | 설계와 실제 동작 혼동 |
| position embedding은 "좌표", 두 임베딩을 "정제해서 넣는다" | 문장 안에서 몇 번째 자리인지이고, 두 벡터를 그냥 더한다. 다듬는 건 attention·FFN | 단계 역할 혼동 |
| 1 ÷ 5.06 = "5" | 작은 수를 큰 수로 나누면 1보다 작다. 약 0.2 | 계산 방향 혼동 |
| 가중합 둘째 칸을 "1" | 비율과 V를 먼저 곱한 뒤 더한다. 0 + 0.40 + 0.40 = 0.80 | 계산 순서 놓침 |
| 비율 `[1.0, 0, 0]`이면 새 벡터는 "5.0, 0, 0" | token 0의 V `[1, 0]`을 100% 가져온다. 비율의 합이 1이라 V 값들 범위를 넘지 않는다 | 가중합 의미 혼동 |
| `attn_scores = queries * keys.transpose(-2,-1)` | `*`는 같은 자리끼리 곱, 내적은 `@` | 연산자 혼동 |
| `if (mask == None): pass` 뒤에 `mask.tenser.masked_fill(mask, -torch.inf)` | 채울 대상은 점수표이고, 새 텐서를 돌려주므로 `attn_scores = attn_scores.masked_fill(...)`로 다시 담는다 | 반환값을 담지 않음 |
| `(shape[-1])`, 그다음 `(q.shape[-1])` | 함수에 들어온 이름 `queries.shape[-1]` | 없는 변수 사용 |
| softmax에 `dim=(T)` | 축 이름이 아니라 번호. key 방향인 마지막 축 `dim=-1` | 축 이름과 번호 혼동 |
| `return context_vec, weights`, 그다음 아래쪽 `context_vec` 줄을 지움 | 섞을 때는 dropout 적용한 `weights`, 돌려줄 때는 적용 전 `attn_weights`. 섞는 줄은 dropout 뒤에 둔다 | dropout 전후 값 혼동 |
| score의 (i, j)는 "행 열" | i번 token이 j번 token을 얼마나 참고할지 나타내는 점수(두 벡터의 내적) | 예시와 일반식 혼동 |
| 자기 자신(대각선)은 "미래가 맞다" | 자기 자신은 이미 받은 입력이다. 가릴 건 대각선 위쪽부터 | 개념 범위 혼동 |

- 코드를 대화창에만 고치고 파일에 저장하지 않아 테스트가 그대로 실패했다. 테스트가 이상하면 파일이 저장됐는지부터 본다.
- **남은 질문:** REPORT 0절(반·팀원), 7절(회고), 6절 마지막 줄("직접 검증한 방법")은 직접 써야 한다. Day 3에서 겪은 오류와 HINTS.md를 쓴 기록이 있으면 5·6절에 더한다. 다음은 Day 5(`src/attention.py`, `MultiHeadAttention.forward`).

---

## 구현 및 검증 기록 (도우미 작성·실행)

| 항목 | 결과 | 비고 |
| --- | --- | --- |
| `pytest tests/test_attention_practice.py -q` | 처음 10 failed → 저장 후 10 passed | 실패 원인은 파일에 첫 줄만 저장된 것 |
| Day 4 커밋·푸시 | `325ca71 Day4 완성` | `src/attention_practice.py`만. 공동 작성자 줄 없음 |
| REPORT 초안 | `c5cc7fc docs(report): Day 2~4 REPORT 초안` | 2.1~2.3, 3, 5(7줄), 6(8줄) 작성. 커밋 전 사실과 다른 5곳을 고침 |
| Day 5·6 작업량 | `src/attention.py`, `src/model.py`, 테스트 파일을 읽고 추정 | 예상 시간(각 2~3시간)은 Day 4 속도로 잡은 추정값 |

---

## 관련 노트

- [[다음 token 예측 Dataset과 stride]]
- [[scaled dot-product attention과 causal mask]]
- [[트랜스포머 구조]]
- [[token과 임베딩 공간]]
- [[13 GPT 직접 만들기 학습 지도]]

---

## 관련 자료

- 수업 폴더: `Desktop/23/week14/gpt-lab/src/dataset.py`, `src/attention_practice.py`, `tests/test_attention_practice.py`, `REPORT.md`
