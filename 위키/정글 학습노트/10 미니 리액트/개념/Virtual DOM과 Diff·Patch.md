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

Virtual DOM은 화면을 `{ type, props, key, children }` 객체의 트리로 적은 설계도다. Diff는 이전 트리와 새 트리를 같은 위치끼리 비교해 바꿀 목록(patches)을 만들고, Patch는 그 목록대로 실제 DOM에서 바뀐 노드만 고친다. 실제 DOM을 고칠 때마다 브라우저가 Reflow와 Repaint를 하므로 고치는 양을 줄이는 것이 목적이다.

---

## 내용

### 객체 트리

```html
<ul>
  <li>사과</li>
  <li>바나나</li>
</ul>
```

```js
{
  type: 'ul', props: {}, key: null,
  children: [
    { type: 'li', children: [{ type: '#text', text: '사과' }] },
    { type: 'li', children: [{ type: '#text', text: '바나나' }] },
  ]
}
```

| 용어 | 뜻 | 위 예에서 |
| --- | --- | --- |
| 루트 | 맨 위 시작점 | `ul` |
| 자식 | 바로 아래 노드들 | `li` 두 개 |
| 형제 | 부모가 같은 노드 | 두 `li` |
| 잎 | 자식이 없는 끝 | `"사과"`, `"바나나"` |

실제 DOM 노드는 속성이 수백 개인 무거운 객체이고, Virtual DOM 노드는 네 가지 정보만 가진 가벼운 객체다.

### 실제 DOM이 느린 이유

**DOM + CSSOM → Render Tree → Layout(Reflow) → Paint(Repaint) → Composite**

- **Reflow**: 크기나 위치가 바뀌면 영향받는 요소의 위치를 다시 계산한다. 부모와 형제로 번질 수 있다.
- **Repaint**: 색처럼 위치와 무관한 속성이 바뀌면 다시 칠한다.
- `innerHTML`로 전부 다시 그리면 안 바뀐 노드까지 새로 만들고, 입력 포커스와 스크롤 위치도 잃는다.

### Diff의 다섯 가지 케이스

| 케이스 | 조건 | 패치 |
| --- | --- | --- |
| ① 추가 | 이전에 없고 새로 생김 | `INSERT` |
| ② 삭제 | 이전에 있고 새로 없음 | `REMOVE` |
| ③ 교체 | 태그나 key가 다름, 텍스트 ↔ 엘리먼트 | `REPLACE` (하위 트리 통째로) |
| ④ 텍스트 | 둘 다 텍스트, 내용이 다름 | `TEXT` (`nodeValue`만) |
| ⑤ 속성 | 같은 태그, props가 다름 | `PROPS` (바뀐 속성만) |
| + 이동 | 같은 key의 위치만 바뀜 | `MOVE` (노드를 새로 만들지 않고 옮김) |

전체 트리 비교는 O(n³)이라서 두 가지를 가정하고 O(n)에 가깝게 비교한다.

1. 타입이 다르면 하위 트리 전체가 다르다고 보고 교체한다.
2. 같은 부모 아래 형제끼리만 비교하고, 형제는 `key`로 구별한다.

### key가 필요한 이유

key가 없으면 형제를 순서대로 짝짓는다. 맨 앞에 항목 하나를 넣으면 뒤의 모든 항목이 한 칸씩 밀려 내용이 다 바뀐 것으로 보인다. key가 있으면 같은 항목을 찾아 맨 앞에 하나만 추가한다. 정렬을 바꿔도 기존 노드를 옮기기만 한다.

miniReact는 옮길 노드를 고를 때 LIS(최장 증가 부분 수열)를 쓴다. LIS에 속한 노드는 순서가 이미 맞으니 그대로 두고 나머지만 옮긴다. `[a,b,c,d] → [b,c,d,a]`는 `MOVE` 1번이다.

### Patch가 쓰는 DOM API

| 패치 | DOM API |
| --- | --- |
| INSERT | `parent.insertBefore(새 노드, 기준 노드)` |
| REMOVE | `parent.removeChild(child)` |
| REPLACE | `parent.replaceChild(새 노드, 옛 노드)` |
| TEXT | `textNode.nodeValue = 새 텍스트` |
| PROPS | `setAttribute`, `removeAttribute`, `el.value`, `el.checked`, `style` |
| MOVE | `insertBefore(기존 노드, 기준 노드)` |

패치는 루트부터의 `childNodes` 인덱스 배열(`path`)로 대상을 가리킨다. 한 부모 아래에서는 삭제를 뒤에서부터 하고, 이동과 추가로 순서를 확정한 뒤, 자식으로 내려간다. 그래서 앞에서부터 순서대로 적용하면 모든 path가 맞는다.

### 실제로 몇 번 바뀌었는지 확인하는 방법

브라우저의 `MutationObserver`가 실제 DOM에 일어난 변경을 기록한다. Phase 1과 Phase 2는 이 숫자를 "전체를 다시 그렸다면 만들 노드 수"와 함께 보여 준다. 스터디 플래너에서 할 일 하나를 체크했을 때 기록은 10건이었다. 진행률 텍스트, 진행률 바의 style, 해당 `li`의 class 같은 곳만 바뀌었다.

### 페이지에서 본 것

| 페이지 | 알 수 있는 것 |
| --- | --- |
| Phase 1 Diff Playground | "화면을 **어떻게** 고치나". 사람이 HTML을 고치고 Patch를 누르면 patch 종류, 하이라이트, 변경 수, 트리가 보인다 |
| Phase 2 스터디 플래너 | "**언제, 왜** 고치나". 상태가 바뀌면 같은 diff/patch 엔진이 자동으로 돈다 |
| 예제 1,000행 리스트 | 노드 약 9,000개 중 2건만 바뀐다 |
| 예제 스톱워치 | 초당 30번 넘게 렌더링해도 시간 텍스트 하나만 바뀐다 → 렌더링 ≠ DOM 다시 그리기 |

---

## 관련 노트

- [[React가 푸는 문제]]
- [[함수 컴포넌트·훅·state]]
- [[2026-11-06 리액트를 직접 만들며 state와 훅 구분하기]]

---

## 관련 자료

- `Desktop/23/week 10/src/lib/vdom.js` — `h`, `domToVNode`, `createElement`, `setProp`
- `Desktop/23/week 10/src/lib/diff.js` — `diff`, `diffChildren`, `longestIncreasingSubsequence`
- `Desktop/23/week 10/src/lib/patch.js` — `applyPatches`
- `Desktop/23/week 10/phase1/` — Diff Playground
