# malloc과 sizeof

[[04 C와 연결 리스트 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

Widget \*w = malloc(sizeof \*w)의 의미를 학습했습니다. 포인터 변수의 선언과 실제 객체 공간의 확보는 서로 다른 단계입니다.

## 2. 핵심 질문

> Widget \*w = malloc(sizeof \*w);는 어떤 뜻일까?

## 3. 정리한 개념

일반적인 고정 크기 Widget 타입에서는 sizeof \*w가 피연산자의 값을 읽지 않고 타입 크기를 구합니다. malloc이 반환한 메모리 내용은 자동으로 0으로 초기화되지 않습니다.

## 4. 예제로 이해하기

sizeof \*w는 포인터의 크기가 아니라 w가 가리킬 Widget의 크기입니다.

**처리 흐름:** 대상 객체 크기 계산 → 할당 → NULL 검사 → 필드 초기화 → 사용 → 해제.

## 5. 코드·동작 예시

```c
Widget *w = malloc(sizeof *w);
if (w == NULL) {
    /* 할당 실패 처리 */
} else {
    /* 필드를 초기화한 뒤 사용 */
    free(w);
    w = NULL;
}
```

## 6. 당시 확인한 내용

학습용 코드 조각입니다. Widget 정의와 호출 환경에 따라 크기가 달라지므로 8바이트 등으로 고정하지 않습니다.

## 7. 기억할 것

- sizeof \*w
- malloc
- NULL
- free
- 객체 수명

---
원래 노션 위치 · 크래프톤 정글 정리 / week 4/1. basic/02_malloc_sizeof
