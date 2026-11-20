---
tags: []
studied: 2026-11-06
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

함수 컴포넌트는 화면 설계도를 돌려주는 함수다. 함수는 실행이 끝나면 안의 변수를 잃기 때문에, 값은 컴포넌트 바깥의 **hooks 배열**에 둔다. 훅은 그 배열에서 호출 순서대로 칸을 꺼내 주는 함수이고, state는 그 칸들 중 바뀌면 화면을 다시 그리게 하는 "지금 값"이다.

---

## 내용

### 세 가지 한 줄 정의

| | 무엇 | 비유 |
| --- | --- | --- |
| 함수 컴포넌트 | props와 state를 받아 화면 설계도(Virtual DOM)를 돌려주는 **함수** | 붕어빵 틀 |
| 훅 | 함수 컴포넌트가 기억하고 행동하게 해 주는 **도구 함수** | 냉장고 문 열기 |
| state | 바뀌면 화면을 다시 그리게 하는 **값** | 냉장고 속 재료 |
| hooks 배열 | 컴포넌트 하나에 하나씩 있는 칸들의 **저장소** | 냉장고 |
| 함수 컴포넌트 + diff/patch | state를 보고 화면을 만들어 실제 DOM에 반영 | 요리사와 서빙 |
| 서버 DB | 새로고침하거나 나갔다 와도 남는 장기 보관 | 창고 |

### 코드 한 줄을 나눠 읽기

```js
const [count, setCount] = useState(0);
//      ↑ state (지금 값)  ↑ 훅        ↑ 초기값 (칸을 처음 만들 때 한 번만)
//  실제 값은 comp.hooks[0] 에 들어 있다  ← 저장소
```

| 시점 | 일어나는 일 | `count` |
| --- | --- | --- |
| 첫 렌더 | `hooks[0]`이 비어 있어 초기값 `0`으로 칸을 만든다 | 0 |
| 클릭 | `setCount(1)` → 칸의 값을 바꾸고 다시 그리기를 예약한다 | 1 |
| 클릭 | `setCount(2)` | 2 |
| 다시 렌더 | `useState(0)`을 또 부르지만 `0`은 무시하고 칸의 값을 돌려준다 | 2 |
| 새로고침 | hooks 배열이 사라져 초기값부터 다시 시작한다 | 0 |

### 함수는 매번 새로 실행되는데 상태는 어떻게 유지할까

```
render() 시작 → currentComponent = 이 컴포넌트, hookIndex = 0
  useState(...)  → hooks[0] 꺼냄
  useEffect(...) → hooks[1] 꺼냄
  useMemo(...)   → hooks[2] 꺼냄
render() 끝 → 함수 안 변수는 사라져도 hooks 배열은 남는다
```

훅에는 이름이 없어서 **호출 순서가 곧 칸 번호**다. 조건문 안에서 훅을 부르면 다음 렌더에 순서가 밀려 다른 칸을 꺼낸다. miniReact는 훅의 개수나 종류가 렌더마다 달라지면 에러를 낸다.

### 모든 훅이 state를 만드는 것은 아니다

| 훅 | 기억하는 것 | 바뀌면 다시 그리나 | state인가 |
| --- | --- | --- | --- |
| `useState` | 화면에 쓰일 데이터 | 그린다 | state |
| `useReducer` | 화면에 쓰일 데이터 (바꾸는 규칙을 한곳에) | 그린다 | state |
| `useRef` | 타이머 id, DOM 요소 | 안 그린다 | 아니다 |
| `useMemo` | state에서 계산한 결과 | state를 따라 다시 계산 | 아니다 |
| `useEffect` | 의존성 목록, cleanup 함수 | 해당 없음. 그린 **뒤에** 바깥과 맞추는 일 | 아니다 |

state를 가르는 기준은 "바뀌면 화면을 다시 그리게 하느냐"다. state로 계산할 수 있는 값(완료 개수, 합계)은 따로 저장하지 않는다. 두 곳에 두면 서로 어긋난다.

### state가 "결정한다"는 말의 뜻

```
① state 가 바뀜          ② 함수가 다시 계산          ③ 바뀐 곳만 적용
liked: false → true  →  '♡' 대신 '♥' 반환     →  버튼 글자만 교체 (TEXT 패치)
   기준(입력)                 계산                      적용
```

state는 화면에 직접 글씨를 쓰지 않는다. 같은 state를 넣으면 함수는 항상 같은 화면을 돌려준다(**UI = f(state)**). 그래서 개발자는 어디를 고칠지 대신 state만 바꾸면 된다.

### setState가 하는 일

1. 새 값을 계산한다. 함수를 넘기면 최신 값을 기준으로 계산한다.
2. 이전 값과 같으면(`Object.is`) 아무것도 하지 않는다.
3. 칸에 값을 저장하고 다시 그리기를 **예약**한다. 한 핸들러 안의 여러 setState는 microtask 하나로 모여 렌더링 1번이 된다(Batching).

### state는 훅보다 오래된 개념이다

| 방식 | state를 쓰는 법 |
| --- | --- |
| 클래스 컴포넌트 (예전) | `this.state`, `this.setState`, `componentDidMount` |
| 함수 컴포넌트 + 훅 (React 16.8 이후) | `useState`, `useEffect` |
| 외부 상태 관리 | Redux, Zustand |

훅은 그냥 함수라서 기억을 못 하던 함수 컴포넌트에 state를 쓸 수 있게 하려고 나중에 생겼다. 그래서 "훅의 하위 개념이 state"가 아니라, 두 개념이 `useState`·`useReducer`에서 **겹친다**.

### 이번 과제의 제약

- 훅과 state는 **루트 컴포넌트(App)** 에만 있다.
- 자식 컴포넌트는 props만 받는 순수 함수다(Lifting State Up). 자식에서 훅을 부르면 miniReact가 에러를 던진다.
- 실제 React는 모든 컴포넌트가 자기 훅을 가질 수 있다. 이 제약은 과제가 정한 설계다.

---

## 관련 노트

- [[2026-11-06 리액트를 직접 만들며 state와 훅 구분하기]]
- [[React가 푸는 문제]]
- [[Virtual DOM과 Diff·Patch]]
- [[React·Redis·DBMS의 층]]

---

## 관련 자료

- `Desktop/23/week 10/src/lib/component.js` — `FunctionComponent`, `getHookSlot`, `useState`, `useEffect`, `useMemo`
- `Desktop/23/week 10/phase2/app.js` — 루트 `App`과 Stateless 자식 컴포넌트
- 스터디 플래너 페이지에서 콘솔에 `__app.hooks`를 입력하면 hooks 배열을 직접 볼 수 있다
