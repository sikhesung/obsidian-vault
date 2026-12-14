---
tags:
  - 딥러닝
  - llm
  - agent
  - mcp
studied: 2026-12-11
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

**AI 에이전트(줄여서 에이전트)**는 LLM(두뇌)에 도구(함수·MCP)와 반복 판단 루프(ReAct 등)를 붙여, 목표를 받으면 스스로 도구를 선택·실행하고 결과를 보며 끝까지 일을 처리하는 시스템이다. GPT·Claude·Gemini 모델 자체는 두뇌일 뿐이며, 하위 AI로 쪼개 분업하는 구조는 그중 **멀티 에이전트**라는 확장 패턴이다.

---

## 내용

### LLM vs RAG vs Workflow vs AI Agent

| 구분 | 동작 방식 | 예시 |
| --- | --- | --- |
| **그냥 LLM 호출** | API 1번 호출 → 답변 1번 (도구 없음) | 요약, 번역, 단순 질의 |
| **RAG** | DB 검색 → 프롬프트에 근거 주입 → API 1번 | `/api/rag/ask` |
| **Workflow 자동화** | 정해진 순서(A → B → C)를 코드로 고정해 자동 실행 | 고정 파이프라인 |
| **AI Agent** | `while` 루프 안에서 **도구 선택(Function Calling) → 실행 → 결과 확인**을 자율 반복 | `/api/agent/run`, 코딩 에이전트 |
| **멀티 에이전트** | 일이 클 때 상위 오케스트레이터가 하위 에이전트에게 분업 | Planner–Worker–Reviewer |

- **MCP가 필수인가?** 아니다. 일반 파이썬 함수를 Function Calling에 연결해 루프를 돌려도 AI 에이전트다. MCP는 그 도구를 표준 규격으로 포장해 재사용하기 쉽게 만드는 방법 중 하나다.

### 핵심 동작 원리: Function Calling + ReAct 루프

```text
1. 내 서버가 LLM에게 질문 + 사용 가능한 도구 목록(JSON Schema) 전달
2. LLM이 일반 글 대신 "search_posts(keyword='스레드') 실행해 줘" JSON 반환 (Function Calling)
3. 내 서버(또는 MCP 서버)가 실제로 함수를 실행해 결과를 JSON으로 돌려줌 (Observation)
4. 결과를 보고 충분하면 최종 답변, 부족하면 2번 반복 (ReAct: Thought → Action → Observation)
```

### 실무 통제 장치 4가지

- **최대 반복 횟수 (`max_steps`):** 무한 실행 방지 (예: 최대 5회).
- **중복 호출 차단:** 같은 `(tool_name, args)`를 또 부르지 못하게 기록(`called_history`).
- **실패를 Observation으로 반환:** 도구 에러 시 서버를 죽이지 않고 `{"ok": false, "error": "..."}`를 LLM에 돌려줘 대안을 찾거나 실패 사유를 답하게 함.
- **효율적 활용 원칙:** 가장 단순한 단계(단순 LLM → RAG → Workflow+도구 → 자율 Agent)부터 올린다.

### 2026-12-11 보강

- **과제 구현에서의 실제 값:** 최대 반복 6회, 같은 tool 최대 3회, 같은 `(tool, 입력)`은 실행하지 않고 `DUPLICATE_CALL` 반환. 한도에 닿으면 함수 호출 모드를 `NONE`으로 바꿔 지금까지 결과만으로 마무리하게 한다.
- **tool 없이 끝내려 할 때:** 한 번만 "먼저 tool로 확인하라"는 메시지를 넣어 되돌린다(RAG·tool 최소 1회 호출 요구사항).
- **분류는 코드, 선택은 LLM:** 요청 유형은 키워드 규칙으로 정하고(결정적·테스트 가능·비용 없음), 어떤 tool을 쓸지는 LLM이 고른다. 어디까지 LLM에게 맡겼는지가 Workflow와 Agent의 경계다.
- **LLM이 실패할 때(fallback):** 키 없음·하루 한도 초과 등으로 LLM이 실패하면 유형별로 정해 둔 순서대로 같은 tool을 직접 불러 답하고, 답변 첫 줄에 그 사실을 표시한다. 이때 LLM 단계에서 이미 부른 tool도 다시 부를 수 있게 중복 기록을 비워야 한다(안 비우면 중복 차단에 막혀 결과가 빈다).
- **앱의 LLM 비용:** 앱 안의 에이전트가 쓰는 토큰은 앱에 넣은 API 키의 계정에 과금된다. 무료 등급은 모델별 하루 요청 한도(예: 20회)가 있어, 질문 하나에 LLM을 여러 번 부르는 에이전트는 금방 한도에 닿는다.

### 2026-12-14 보강

- **LLM은 글만 쓴다:** 방에 갇혀 카톡만 보낼 수 있는 친구와 같다. 글만 쓰면 되는 일은 LLM이, 실제로 무언가를 건드리는 일은 코드가 한다.

| 일 | 누가 | 이유 |
| --- | --- | --- |
| 다음 도구 고르기 | LLM | "이거 해 줘"라고 글을 쓰는 것 |
| 도구 실행 | 코드 | DB를 실제로 건드려야 함 |
| 중복·횟수 제한으로 막기 | 코드 | 부탁을 들어줄지는 실행하는 쪽이 정함 |
| 최종 답변 쓰기 | LLM | 글을 쓰는 것 |

- **호출 횟수 세기:** 도구를 한 번에 하나씩 부르면 `LLM 호출 = 도구 실행 + 1`이다. 마지막에 답을 쓰는 데도 한 번 필요하기 때문이다.
- **리턴은 두 종류다:** 도구 결과와 "중복이야" 같은 안내는 **LLM에게** 돌아가고 반복이 계속된다. 최종 답변은 **사용자에게** 가고 반복이 끝난다.
- **횟수 제한 세는 법:** 도구마다 따로 세고, 실제로 실행됐을 때만 1 늘어난다. 막힌 요청은 세지 않는다. 중복 검사를 먼저 하고 횟수를 나중에 본다.
- **`agent.py`는 우리 웹 전용이다:** Claude Desktop은 도구를 고르고 반복하는 역할을 스스로 하므로 `agent.py`를 거치지 않고, `mcp_server.py`를 통해 도구만 빌려 간다.
- **같은 질문으로 비교 ("CORS 에러가 나요", 한 번 실행):**

| | RAG 질문 | Agent 실행 |
| --- | --- | --- |
| 검색한 말 | 질문 그대로 | LLM이 "CORS"로 줄임 |
| 읽은 글 | 기준을 넘은 5개 | LLM이 고른 2개 |
| LLM 호출 | 1번 | 4번 (도구 3번 + 1) |
| 아쉬운 점 | 관련 없는 글이 섞임 | 출처 없는 일반 지식이 섞임 |

- **LLM을 쓴다고 모두 Agent는 아니다:** 할 일이 정해진 "AI 요약"은 LLM을 쓰지만 Agent가 필요 없다. **무엇을 할지 골라야 할 때** Agent를 쓴다.

---

## 관련 노트

- [[MCP (Model Context Protocol)]]
- [[RAG와 크롤링]]
- [[프롬프트 인젝션]]
- [[14 RAG와 MCP 학습 지도]]

---

## 관련 자료

- Yao et al. (2022), ReAct: Synergizing Reasoning and Acting in Language Models — https://arxiv.org/abs/2210.03629
- Schick et al. (2023), Toolformer: Language Models Can Teach Themselves to Use Tools — https://arxiv.org/abs/2302.04761
- Shinn et al. (2023), Reflexion: Language Agents with Verbal Reinforcement Learning — https://arxiv.org/abs/2303.11366
