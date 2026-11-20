# SPT 구현의 다음 단계

[[09 PintOS 3주차 가상 메모리 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

현재 작성한 claim 경로와 이후 공부할 페이지 생성·퇴거·스왑·파일 매핑을 구분했다.

## 2. 핵심 질문

> 지금 어디까지 했고, 다음에 무엇을 해야 할까?

## 3. 정리한 개념

victim은 다른 프로세스 소유일 수 있으므로 현재 프로세스의 PML4를 무조건 지우면 안 된다. mmap·munmap·dirty/accessed 비트·스왑·COW는 전체 지도를 공부할 범위로 논의되었고 현재 구현 완료 목록과는 구분한다.

## 4. 예제로 이해하기

퇴거 후에도 page 정보는 남겨야 나중에 재접근할 때 내용을 다시 가져올 수 있다.

**처리 흐름:** spt_find_page 마무리 → SPT 조회·중복 검증 → 빌드 → 페이지 생성·등록 → claim 연결 → 이후 퇴거·swap·파일 매핑 확장.

## 5. 코드·동작 예시

```txt
퇴거 개념:
victim 선택 → 내용 보존 → victim 주인의 매핑 제거
→ page와 frame 연결 정리 → 프레임 재사용
재접근: 폴트 → 남아 있는 page 정보로 복원
```

## 6. 당시 확인한 내용

당시 다음 작업은 spt_find_page 마무리와 SPT 동작 검증이었다. vm_alloc_page_with_initializer, 전체 빌드·실행과 이후 VM 기능이 남아 있었다.

## 7. 기억할 것

- vm_alloc_page_with_initializer
- stack growth
- eviction
- swap
- mmap·munmap
- COW

---
원래 노션 위치 · 크래프톤 정글 정리 / PintOS week 3/2. advanced/04_vm_next_steps
