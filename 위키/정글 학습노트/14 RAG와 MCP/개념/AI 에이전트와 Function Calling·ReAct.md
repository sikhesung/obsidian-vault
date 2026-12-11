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

---

## 관련 노트

- [[MCP (Model Context Protocol)]]
- [[RAG와 크롤링]]
- [[14 RAG와 MCP 학습 지도]]

---

## 관련 자료

- Yao et al. (2022), ReAct: Synergizing Reasoning and Acting in Language Models — https://arxiv.org/abs/2210.03629
- Schick et al. (2023), Toolformer: Language Models Can Teach Themselves to Use Tools — https://arxiv.org/abs/2302.04761
- Shinn et al. (2023), Reflexion: Language Agents with Verbal Reinforcement Learning — https://arxiv.org/abs/2303.11366
