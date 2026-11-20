# claim과 writable

[[09 PintOS 3주차 가상 메모리 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

vm_do_claim_page에서 프레임 확보·상호 연결·매핑·내용 준비를 연결했다. writable=false를 실패로 생각했던 부분을 바로잡았다.

## 2. 핵심 질문

> writable이 false여도 pml4_set_page는 true를 반환할 수 있을까?

## 3. 정리한 개념

이 코드는 대화에서 다룬 연결·매핑 부분이다. writable은 bool로 쓰기 허용 여부를 나타낸다. pml4_set_page의 반환값은 매핑 작업의 성공 여부다. 두 bool의 의미를 각각 말할 수 있어야 한다.

## 4. 예제로 이해하기

읽기 전용 매핑도 성공할 수 있다. writable=false와 함수 반환 false는 같은 의미가 아니다.

**처리 흐름:** vm_get_frame → NULL 확인 → page·frame 연결 → pml4_set_page → swap_in → 성공 반환.

## 5. 코드·동작 예시

```c
frame->page = page;
page->frame = frame;
bool mapped = pml4_set_page(thread_current()->pml4,
                            page->va, frame->kva,
                            page->writable);
```

## 6. 당시 확인한 내용

대화에서 writable의 잘못된 포인터 타입을 bool로 수정했다고 확인했다. vm_do_claim_page는 보여준 코드 기준으로 마무리했지만 빌드·실행 확인은 남아 있었다.

## 7. 기억할 것

- vm_get_frame
- pml4_set_page
- swap_in
- bool
- 권한과 성공 여부

---
원래 노션 위치 · 크래프톤 정글 정리 / PintOS week 3/2. advanced/01_claim_writable
