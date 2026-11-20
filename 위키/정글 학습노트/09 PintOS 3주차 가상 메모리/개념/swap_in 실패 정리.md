# swap_in 실패 정리

[[09 PintOS 3주차 가상 메모리 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

‘fin이 false인데 왜 별도로 정리해야 하느냐’는 질문에서 실패 반환과 자원 복구가 별개임을 배웠다.

## 2. 핵심 질문

> fin이 false일 때 그냥 반환하지 않고 정리하는 이유는 무엇일까?

## 3. 정리한 개념

당시 별도 할당한 frame을 쓰던 코드의 실패 처리다. palloc_free_page는 실제 페이지를 돌려주고 free(frame)은 관리 구조체를 해제한다. page 자체는 이 실패 경로에서 없애지 않는다. 프레임 풀·전역 목록을 도입하면 그 소유권과 목록 정리도 함께 맞춰야 한다.

## 4. 예제로 이해하기

pml4_clear_page의 첫 인자로 page를 넘기려 했지만, 필요한 것은 매핑을 지울 PML4다. 두 번째 인자가 page->va다.

**처리 흐름:** 매핑 제거 → 실제 페이지 메모리 반환 → frame 구조체 해제 → page->frame=NULL → 실패 반환.

## 5. 코드·동작 예시

```c
if (!fin) {
    pml4_clear_page(thread_current()->pml4, page->va);
    palloc_free_page(frame->kva);
    free(frame);
    page->frame = NULL;
}
return fin;
```

## 6. 당시 확인한 내용

사용자가 올린 코드에 위 정리 순서가 들어간 것을 대화에서 확인했다. 초기 프레임 할당 실패와 매핑 실패는 각각 확보된 자원만 정리하는 별도 경로다.

## 7. 기억할 것

- fin
- pml4_clear_page
- palloc_free_page
- free
- NULL
- 역순 정리

---
원래 노션 위치 · 크래프톤 정글 정리 / PintOS week 3/2. advanced/02_swap_in_cleanup
