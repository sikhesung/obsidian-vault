# OOM 재현과 trace 검사

[[06 Malloc Lab 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

다섯 trace의 OOM을 저장·빌드 반영 문제와 free 공간 재사용 문제로 나누어 추적했습니다.

## 2. 핵심 질문

> 메모리를 해제했는데도 왜 OOM이 날까? 수정한 코드가 실제로 실행되고 있을까?

## 3. 정리한 개념

명령은 당시 학습 흐름의 예시로 trace 경로는 실제 저장소에 맞춰야 합니다. OOM을 단순한 총 메모리 부족으로 단정하지 않고 탐색·병합·재사용 흐름을 확인합니다.

## 4. 예제로 이해하기

재빌드에서 heap_listp 선언, 삼항연산자 문법, 반환 경로 문제가 드러났습니다.

**처리 흐름:** 실행 파일과 소스 일치 확인 → clean build → 컴파일 오류 해결 → coalescing 재사용 확인 → 단일 trace → 전체 trace.

## 5. 코드·동작 예시

```bash
make clean && make
./mdriver -f traces/coalescing-bal.rep -V
./mdriver -V
```

## 6. 당시 확인한 내용

기존 학습·발표 기록에서 coalescing-bal.rep의 valid yes, 이후 전체 11개 trace 통과가 보고되었습니다. 이번 정리는 그 당시 기록이며 지금 새로 실행한 결과가 아닙니다.

## 7. 기억할 것

- OOM
- stale binary
- clean build
- 단일 재현
- regression
- valid

---
원래 노션 위치 · 크래프톤 정글 정리 / week 6/2. advanced/03_oom_trace_debug
