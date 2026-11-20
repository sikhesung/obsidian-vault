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

React로 만든 페이지의 HTML 파일은 거의 비어 있다. HTML은 `<div id="root">`라는 빈 그릇과 JS를 불러오는 태그만 갖고, CSS는 class 이름을 보고 꾸미기만 한다. 화면의 내용은 브라우저에서 JS가 실행된 뒤에 만들어진다. 이것이 CSR(Client-Side Rendering)이다.

---

## 내용

### 역할 나누기

| 파일 | 역할 | 비유 |
| --- | --- | --- |
| `phase2/index.html` | 빈 그릇. `<div id="root"></div>`와 `<script type="module">` | 빈 도화지 |
| `phase2/phase2.css` | 색, 간격, 레이아웃 | 물감 스타일 |
| `src/lib/` | 직접 만든 미니 리액트 (Virtual DOM, diff, patch, hooks) | 그림 그리는 손 |
| `phase2/app.js` | 무엇을 그릴지 적은 컴포넌트들 | 밑그림 |

"HTML과 CSS에는 리액트가 안 보인다"는 관찰이 맞았다. 리액트 역할은 JS 쪽에 있다. 이 과제는 React 라이브러리를 쓸 수 없어서 `import React`가 없고, `app.js` 맨 위에서 직접 만든 `h`와 `useState`를 불러온다.

### 화면이 채워지는 순서

1. 브라우저가 `index.html`을 연다. `#root`는 비어 있다.
2. `<script type="module" src="./main.js">`가 실행된다.
3. `new FunctionComponent(App).mount(root)`가 `App()`을 실행해 Virtual DOM을 만든다.
4. Virtual DOM을 실제 요소로 바꿔 `#root` 안에 넣는다.
5. CSS가 들어온 요소의 class(`.todo`, `.panel`)를 보고 스타일을 입힌다.

확인 방법: 페이지에서 **소스 보기(Ctrl+U)**를 누르면 빈 칸만 있고, 개발자 도구의 Elements 탭에는 할 일 목록이 있다. 그 차이를 JS가 채웠다.

### HTML과 React의 차이

| | HTML | React |
| --- | --- | --- |
| 정체 | 화면을 적어 둔 문서 | 화면을 만들어 내는 JS 함수 |
| 바뀜 | 직접 고치기 전엔 그대로 | state가 바뀌면 다시 만든다 |
| 조건·반복 | 못 한다 | `if`, `map` |
| 재사용 | 어렵다 | 컴포넌트를 부품처럼 |

JSX(`<ul><li>…</li></ul>`)가 HTML처럼 보이지만, 빌드할 때 `h('ul', …)` 같은 함수 호출로 바뀐다.

### 실제 React 프로젝트도 같다

Vite로 만든 React 프로젝트의 `index.html`도 `<div id="root"></div>`와 `<script type="module" src="/src/main.jsx">`가 거의 전부다.

### CSR과 이 과제의 초점

CSR은 "첫 화면을 어디서 만드나"에 대한 이야기다. 과제의 예시들은 그다음 단계인 "상태가 바뀔 때 바뀐 곳만 고친다"를 보여 준다.

| 방식 | 첫 화면을 만드는 곳 |
| --- | --- |
| CSR | 브라우저 (빈 HTML + JS) |
| SSR | 서버가 HTML을 채워서 보내고, 브라우저가 이어받아 이벤트를 연결한다(Hydration) |

Phase 1의 "실제 영역"은 이미 있는 HTML을 읽어 Virtual DOM으로 만든다(`domToVNode`). 이어받는다는 점은 Hydration과 닮았지만 이벤트 연결이 없으니 비유로만 쓴다.

---

## 관련 노트

- [[React가 푸는 문제]]
- [[Virtual DOM과 Diff·Patch]]
- [[2026-11-06 리액트를 직접 만들며 state와 훅 구분하기]]

---

## 관련 자료

- `Desktop/23/week 10/phase2/index.html`, `phase2/main.js`, `phase2/app.js`
