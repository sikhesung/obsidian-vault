# Alarm Clock

[[07 PintOS 1주차 스레드 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

timer_sleep의 busy waiting을 제거하고, 깨어날 시점을 기록한 뒤 스레드를 재우는 구조를 구현·학습했습니다.

## 2. 핵심 질문

> 깨워야 하는 시간을 어디에 저장하고 누가 깨워야 할까?

## 3. 정리한 개념

wake_tick은 각 스레드가 언제 깨어나야 하는지를 보관합니다. sleep_list 등록과 block 사이의 경쟁을 막아야 하며 인터럽트 처리 중에는 잠들 수 없습니다. 필드·함수 이름은 팀 구현에 따라 다릅니다.

## 4. 예제로 이해하기

현재 tick=100, 대기=10이면 wake_tick=110입니다. READY가 된 즉시 실행되는지는 스케줄러가 결정합니다.

**처리 흐름:** wake_tick 계산 → 공유 목록 접근 보호 → sleep_list 등록 → thread_block → 타이머가 기한 확인 → 목록 제거 후 thread_unblock.

## 5. 코드·동작 예시

```txt
timer_sleep → thread_sleep
타이머 인터럽트 → thread_awake
now >= wake_tick → BLOCKED에서 READY로
```

## 6. 당시 확인한 내용

기존 대화에서 문제 해결 및 wake_tick·sleep_list·재우고 깨우는 흐름을 작성한 기록이 확인됩니다. 이번에 테스트를 다시 실행하지는 않았습니다.

## 7. 기억할 것

- wake_tick
- sleep_list
- timer_interrupt
- intr_disable·intr_set_level
- busy waiting

---
원래 노션 위치 · 크래프톤 정글 정리 / PintOS week 1/1. basic/02_alarm_clock
