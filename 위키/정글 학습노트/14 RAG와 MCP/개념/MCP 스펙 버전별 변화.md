---
tags:
  - mcp
  - 프로토콜
studied: 2026-12-15
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

MCP 스펙은 날짜를 버전 이름으로 쓴다(예: `2025-06-18`). 최신 버전 `2026-07-28`에서 가장 크게 바뀐 점은 **세션 없는(stateless) 구조**다. 서버가 연결을 붙잡아 두지 않고, 요청 하나하나가 필요한 정보를 다 담고 온다.

---

## 내용

### 버전별 핵심 변화

| 스펙 버전 | 핵심 변화 |
| --- | --- |
| 2025-03-26 | OAuth 2.1 인증, Streamable HTTP(HTTP+SSE를 대체), tool annotations |
| 2025-06-18 | 구조화된 출력(`structuredContent`·`outputSchema`), elicitation, resource link, `title` 필드 |
| 2025-11-25 | 아이콘, URL 방식 elicitation, sampling 안의 도구 호출, 실험 기능 tasks |
| 2026-07-28 (최신) | stateless 구조, MRTR, 목록 캐시, 확장(extension) 틀, 폐기 정책 |

### 2026-07-28에서 바뀐 것

- **인사와 세션이 사라짐:** `initialize`와 `Mcp-Session-Id`가 없어졌다. 대신 요청마다 프로토콜 버전과 클라이언트 능력을 `_meta`에 담아 보낸다. 서버가 무엇을 할 수 있는지는 `server/discover`로 묻는다.
- **MRTR (여러 번 주고받는 요청):** 서버가 먼저 `elicitation/create`, `sampling/createMessage`를 보내지 않는다. 대신 `input_required` 결과를 돌려주고, 클라이언트가 답을 채워 원래 요청을 다시 보낸다.
- **목록 캐시:** `tools/list`, `prompts/list`, `resources/list` 결과에 `ttlMs`와 `cacheScope`를 꼭 넣는다.
- **폐기 예정:** Roots, Sampling, Logging이 폐기 예정(Deprecated)이 됐다. 폐기 예정 기능도 최소 12개월은 동작한다.
- **전송:** Streamable HTTP의 GET 알림 스트림이 `subscriptions/listen`으로 바뀌었고, `Last-Event-ID` 이어 받기는 없어졌다. POST 요청에는 `Mcp-Method`·`Mcp-Name` 헤더가 필수다.
- **인증:** Dynamic Client Registration이 폐기 예정이 되고, Client ID Metadata Documents가 권장 방식이 됐다.
- **확장:** capabilities에 `extensions` 필드가 생겼다. MCP Apps(도구가 대화 안에 UI를 띄움, 2026-01)가 첫 공식 확장이고, tasks도 핵심 스펙에서 빠져 확장으로 옮겨졌다.

**비유:** 전에는 상담원과 전화를 계속 연결해 두고 이야기했다. 지금은 매번 보내는 사람 정보를 적은 편지를 보내는 방식이라, 어느 상담원(서버)이 받아도 바로 처리할 수 있다. 그래서 서버를 여러 대로 늘리기 쉽다.

```text
전:   initialize → (세션 유지) → tools/call → tools/call ...
지금: tools/call (+ 버전·클라이언트 정보) → 결과 또는 input_required
```

### 우리 게시판 서버에 미치는 영향

- tool과 prompt를 정의하는 코드는 거의 그대로다. 연결과 세션은 SDK가 처리하므로 2026-07-28을 지원하는 SDK로 올리면 대부분 해결된다.
- prompts는 크게 바뀌지 않았다. 2025-11-25부터 아이콘을 붙일 수 있고, 2026-07-28부터 `prompts/list` 결과에 캐시 정보가 들어간다.

### 생태계

- 2025-12-09: Anthropic이 MCP를 Linux Foundation 아래 Agentic AI Foundation에 기부했다.
- 공식 SDK 중 TypeScript, Python, Go, C#(Tier 1)이 2026-07-28을 지원한다.
- 공식 Registry는 2025-09에 preview로 나왔고, 정식 출시(GA) 글은 찾지 못했다.

---

## 관련 노트

- [[MCP (Model Context Protocol)]]
- [[14 RAG와 MCP 학습 지도]]

---

## 관련 자료

- https://modelcontextprotocol.io/specification/2026-07-28/changelog
- https://modelcontextprotocol.io/specification/2025-11-25/changelog
- https://modelcontextprotocol.io/specification/2025-06-18/changelog
- https://modelcontextprotocol.io/specification/2025-03-26/changelog
- https://blog.modelcontextprotocol.io/posts/2026-07-28/
- https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/
- https://blog.modelcontextprotocol.io/posts/2025-12-09-mcp-joins-agentic-ai-foundation/
