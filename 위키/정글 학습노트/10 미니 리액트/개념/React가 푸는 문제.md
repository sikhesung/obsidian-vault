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

React는 상태에 따라 화면을 그려 주는 브라우저용 UI 라이브러리다. 풀려는 문제는 "DOM이 느리다"보다 "화면이 커지면 데이터가 바뀔 때 고칠 곳을 사람이 다 기억하지 못한다"에 가깝다. 개발자는 "이 상태면 화면은 이렇다"만 쓰고, 바뀐 곳을 찾아 고치는 일은 React가 한다.

---

## 내용

### 직접 DOM 조작과 비교

```js
// React 없이: 바뀔 곳을 직접 찾아 고친다
let count = 0;
button.addEventListener('click', () => {
  count++;
  document.querySelector('#count').textContent = count;
});

// React: 상태와 화면의 관계만 선언한다
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

| | 직접 DOM 조작 | React |
| --- | --- | --- |
| 개발자가 생각하는 것 | 데이터가 바뀌었으니 어디를 고치지? | 이 상태일 때 화면은 이렇게 생겼다 |
| 바뀐 곳 찾기 | 개발자 | React (diff) |
| 실수하면 | 화면 일부만 안 바뀌는 버그 | 거의 생기지 않음 |

### 핵심 세 가지

| 개념 | 하는 일 | 과제에서 |
| --- | --- | --- |
| Virtual DOM + Diff | 화면을 JS 객체로 두고 이전 것과 비교해 바뀐 부분만 DOM에 반영 | Phase 1 |
| Component | UI를 함수 단위로 나눠 조립 | Phase 2 |
| State + Hooks | 함수가 다시 실행돼도 값을 hooks 배열에 유지 | Phase 2 |

흐름: **상태 변경 → 새 Virtual DOM → 이전과 비교(diff) → 바뀐 곳만 실제 DOM에 반영(patch)**

### 내가 했던 질문과 정리

| 질문 | 정리 |
| --- | --- |
| 라이브 패치를 위해 최적화한 툴인가? | 반만 맞다. 바뀐 곳만 패치하는 건 "매번 전체를 새로 그리는 것처럼 코드를 써도 된다"는 방식을 쓸 만한 속도로 만들어 주는 수단이다 |
| 속도를 올리는 도구인가? | 아니다. 고칠 곳을 정확히 알고 DOM을 직접 고치면 React보다 빠르다. React는 순수 속도를 조금 내주고 개발 편의를 얻었다 |
| 서버를 편하게 해 주나? | 아니다. React는 사용자의 브라우저에서 돈다. 편해지는 쪽은 브라우저(DOM 조작과 Reflow 감소)와 개발자다 |
| 저장하면 화면이 바로 바뀌는 기능인가? | 그건 HMR(React에서는 Fast Refresh)이고, Vite 같은 개발 도구의 기능이다. Virtual DOM 패치와는 별개다 |
| 우리 프로젝트에 React가 들어 있나? | React 코드는 0줄이다. 원리만 보고 Vanilla JS로 직접 구현했다. "재구성"보다 "직접 구현"이 맞다 |

### 같은 목표, 다른 수단

Svelte, SolidJS는 Virtual DOM 비교 없이 빌드할 때 "이 값이 바뀌면 여기만 고친다"를 미리 계산한다. 목표(선언적 UI)는 같고 수단만 다르다. Virtual DOM은 선언적 UI를 이루는 방법 중 하나다.

### 게임과 비교

| | React | 게임 루프 |
| --- | --- | --- |
| 언제 그리나 | 상태가 바뀔 때만 | 1초에 60번 계속 |
| 어떻게 | 이전과 비교해 바뀐 곳만 | 매 프레임 화면 전체를 다시 |
| 그리는 곳 | HTML 요소(DOM) | Canvas, WebGL |
| 잘 맞는 화면 | 버튼, 목록, 폼 | 계속 움직이는 캐릭터 |

거의 모든 것이 매 프레임 움직이면 비교하는 비용이 낭비라서 게임은 전부 다시 그린다. 체력바나 인벤토리처럼 가끔 바뀌는 상태창은 React와 비슷한 방식이 잘 맞는다.

### 발표용 한 문장

> React는 화면을 상태에 따라 선언적으로 만들게 해 주고, 뒤에서 바뀐 부분만 골라 고쳐서 그 방식이 충분히 빠르게 돌아가게 하는 개발자 친화적인 UI 도구다.

"Virtual DOM은 왜 필요한가요?"에는 "빠르려고"보다 "선언적으로 개발하면서도 성능을 지키려고"가 정확하다.

---

## 관련 노트

- [[Virtual DOM과 Diff·Patch]]
- [[함수 컴포넌트·훅·state]]
- [[CSR과 빈 HTML]]
- [[2026-11-06 리액트를 직접 만들며 state와 훅 구분하기]]

---

## 관련 자료

- `Desktop/23/week 10/docs/index.html` — 설명서의 "실제 React와의 차이점" 표
- `Desktop/23/week 10/theory/` — React 이론 페이지
