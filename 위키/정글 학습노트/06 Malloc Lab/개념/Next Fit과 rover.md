# Next Fit과 rover

[[06 Malloc Lab 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

Next Fit에서 rover부터 끝까지 탐색한 뒤 처음으로 돌아오는 두 단계 탐색을 논의했습니다.

## 2. 핵심 질문

> Next Fit의 두 번째 탐색은 기존 First Fit 코드를 그대로 써도 될까?

## 3. 정리한 개념

2차 탐색의 종료 조건은 기존 First Fit의 epilogue 조건을 그대로 복사하는 것이 아니라 이미 본 구간을 고려해야 합니다. 병합으로 블록 내부를 가리키게 된 rover도 조정해야 합니다.

## 4. 예제로 이해하기

1차 rover→epilogue, 2차 처음→기존 rover 직전으로 탐색하면 같은 구간을 불필요하게 반복하지 않습니다.

**처리 흐름:** 탐색 시작 rover 보관 → 뒤쪽 탐색 → 앞쪽 탐색 → 성공 시 rover 정책에 따라 갱신 → 병합 시 rover 유효성 확인.

## 5. 코드·동작 예시

```txt
old_rover = rover
search [old_rover, epilogue)
if not found: search [first_block, old_rover)
if still not found: extend_heap
```

## 6. 당시 확인한 내용

당시 2차 탐색의 시작·증가·적합 조건은 재사용할 수 있지만 종료 경계는 달라야 한다고 논의했습니다. Next Fit의 최종 성능 향상은 확정하지 않습니다.

## 7. 기억할 것

- rover
- old_rover
- wrap-around
- 탐색 경계
- coalesce 후 포인터

---
원래 노션 위치 · 크래프톤 정글 정리 / week 6/2. advanced/01_next_fit_rover
