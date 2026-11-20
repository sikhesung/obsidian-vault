# create·remove·filesize

[[08 PintOS 2주차 사용자 프로그램 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

create·remove·filesize의 반환형과 파일 시스템 공통 락을 사용하는 순서를 학습했습니다.

## 2. 핵심 질문

> return 뒤에 lock_release를 두면 락이 해제될까?

## 3. 정리한 개념

sys_filesize(fd)를 파일 조회 함수로 다시 호출하면 재귀 호출이며 int 반환값을 포인터에 넣는 타입 문제도 생깁니다. lock_acquire/release에는 실제 공통 락 주소가 필요합니다.

## 4. 예제로 이해하기

return file_length(file) 뒤에 lock_release를 두면 해제가 실행되지 않습니다.

**처리 흐름:** 인자 검증·객체 조회 → 공통 락 획득 → 결과를 지역 변수에 저장 → 락 해제 → 반환.

## 5. 코드·동작 예시

```txt
filesize:
  file = FD 조회(fd)
  file이 없으면 오류
  공통 락 획득
  size = file_length(file)
  공통 락 해제
  size 반환
```

## 6. 당시 확인한 내용

기존 작성 코드에서 재귀 호출, 반환형 불일치, return 뒤의 도달 불가능한 해제를 확인했습니다. 수정 제안 후 빌드·통합 테스트는 이 기록만으로 확정하지 않습니다.

## 7. 기억할 것

- filesys_create
- filesys_remove
- file_length
- lock_acquire
- lock_release
- return

---
원래 노션 위치 · 크래프톤 정글 정리 / PintOS week 2/2. advanced/01_create_remove_filesize
