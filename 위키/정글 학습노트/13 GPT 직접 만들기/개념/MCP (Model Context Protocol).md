---
tags:
  - 딥러닝
  - llm
  - mcp
studied: 2026-12-02
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

**MCP(Model Context Protocol)**는 노션·깃허브·DB 등 제각각인 외부 API와 도구를 AI가 이해하고 호출할 수 있도록 감싸주는 **표준 규격(USB-C 같은 공통 포장지)**이다. MCP 서버를 한 번 만들어 두면 MCP를 지원하는 어떤 AI 앱이든 바로 연결해 쓸 수 있다.

---

## 내용

### MCP가 해주는 일 2가지

1. **사용 설명서 전달**: AI에게 어떤 도구(함수)가 있고 어떤 인자를 넘겨야 하는지 표준 형식으로 알려준다.
2. **실행 대행**: AI가 도구 호출을 요청하면 MCP 서버가 실제 API·로컬 파일·DB를 실행하고 결과만 정리해 AI에게 돌려준다.

### BPE · RAG · MCP 역할 비교

| 용어 | 한 줄 비유 | 역할 |
| --- | --- | --- |
| **BPE** | 글자 ↔ 숫자 번역기 | 텍스트를 토큰 ID로 쪼개서 LLM에 넣음 |
| **RAG** | 오픈북 참고서 붙이기 | 질문 전에 DB·웹에서 관련 문서를 찾아 프롬프트에 끼워 넣음 |
| **MCP** | API용 USB-C 표준 포장지 | AI가 외부 API·도구를 직접 호출할 수 있게 연결함 |

### 2026-12-10 보강

- **아키텍처와 전송 계층:** **Host(LLM 앱) – Client(세션 유지) – Server(기능 노출)** 구조로 $N \times M$ 커스텀 연동 문제를 해결한다. **JSON-RPC 2.0** 메시지를 로컬 `Stdio` 또는 원격 `HTTP+SSE`로 주고받는다.
- **3대 프리미티브:** `Tools`(상태 변경·실행 함수), `Resources`(읽기 전용 실시간 컨텍스트), `Prompts`(재사용 워크플로우 템플릿).
- **보안 위협과 방어 (arXiv:2503.23278, 2504.08623):** 도구 설명에 악성 지시를 숨기는 **Tool Poisoning**과 외부 응답에 삽입되는 **Indirect Prompt Injection**이 대표 위협이다. 상태 변경 도구에 **HITL(사용자 승인)**, **OAuth 2.1**, 서버 샌드박싱을 적용해 방어한다.
- **RAG-MCP 결합 (arXiv:2505.03275):** MCP 도구가 많아지면 모든 스키마를 프롬프트에 넣느라 토큰이 폭발(Prompt Bloat)하고 정확도가 떨어진다. 도구 메타데이터를 벡터 DB에 색인해 RAG로 필요한 도구만 골라 주입하면 프롬프트 토큰을 50% 이상 줄이고 도구 선택 정확도를 3배 이상(13.62% → 43.13%) 높일 수 있다.

### 2026-12-11 보강

- **과제에서 직접 만든 MCP 서버:** tool 본체(`search_posts`, `get_post`, `summarize_thread`, `suggest_tags`, `detect_duplicate`)를 `call_tool()` 한 곳에 두고, MCP 서버와 Agent가 같은 함수·같은 입력 검증·같은 로그를 공유하게 했다.
- **입력 검증과 오류 형식:** LLM이 만든 입력은 믿지 않는다(실제로 Gemini가 정수 `16`을 `16.0`으로 보냄). 실패는 항상 `{"ok": false, "error": {"code", "message"}}` 형식으로 돌려줘야 LLM이 이유를 읽고 대처한다.
- **stdio 서버 주의:** stdio 방식은 stdout이 JSON-RPC 통신 통로라서 `print`를 stdout에 하면 연결이 끊긴다. 로그는 stderr로 보낸다.
- **SDK 버전 차이:** Python `mcp` 2.x에서는 `FastMCP`가 `MCPServer`(`from mcp.server.mcpserver import MCPServer`)로 이름이 바뀌었다.
- **한 문장 정의(직접 다듬음):** MCP는 API·함수·데이터 같은 기능을 이름·설명·입력 형식과 함께 표준 규격으로 포장해, 어떤 AI 앱이든 도구로 연결해 쓰게 하는 프로토콜이다. AI는 요청만 하고 실행은 MCP 서버가 한다.
- **function calling과의 차이:** "설명서와 함께 포장"은 function calling으로도 할 수 있다. MCP의 차이는 그 포장이 **여러 앱이 공유하는 표준**이라는 점이다.
- **최신 전송·대화형 규격:** 원격 전송은 `HTTP+SSE`에서 단일 엔드포인트 기반 **Streamable HTTP**(`POST` + 선택적 `GET` SSE, `Origin` 헤더 검증)로 발전했다. 서버 측 `Tools · Resources · Prompts` 외에 클라이언트 측 **`Roots`(폴더 경계)**, **`Sampling`(역방향 LLM 요청)**, **`Elicitation`(실행 중 Form/URL 모드로 사용자 입력 요청)** 기능이 있다.
- **중간 가로채기(MITM) 방어와 REST API와의 관계:** 원격 MCP는 **HTTPS(TLS) + OAuth 2.1(PKCE) + `Origin` 검증**으로, 로컬 `stdio`는 네트워크 없는 OS 파이프 + 샌드박싱·HITL로 방어한다. MCP는 REST API를 대체하는 기술이 아니라, **기존 REST API 앞단에 AI 전용으로 얹는 어댑터**다.

### 2026-12-14 보강

- **MCP 서버가 필요한지 판단하는 법:** 내 코드가 `import`해서 쓰면 필요 없고, **다른 프로그램**이 요청해서 쓰면 필요하다. 같은 컴퓨터인지가 아니라 **같은 프로그램인지**를 본다.

```text
웹 Agent(agent.py) ───바로 호출───────→ mcp_tools.py → DB
Claude Desktop ──MCP──→ mcp_server.py ─→ mcp_tools.py → DB
```

- **Flask에 빗대면:** 브라우저가 게시판을 보려면 Flask 서버(`app.py`)가 켜져 있어야 하듯, Claude Desktop이 내 도구를 쓰려면 MCP 서버(`mcp_server.py`)가 있어야 한다. 다만 stdio 방식에서는 클라이언트가 서버를 자식 프로세스로 직접 켜 주므로 미리 켜 둘 필요가 없다.
- **필수 요소:** 서버, 클라이언트, 연결 통로(stdio 또는 HTTP), 정해진 메시지 형식(JSON-RPC).
- **선택 요소:** LLM(도구를 알아서 고르게 할 때), API 키와 DB(해당 기능을 쓸 때), HTTP 연결과 인증(다른 컴퓨터에서 접속할 때).
- **문제가 생기면 단계부터 나눈다:** 도구 목록도 안 나오면 서버 실행과 연결을, 목록은 나오는데 결과가 이상하면 입력값 → DB → 도구 코드 순서로 본다.
- **다음에 어느 파일로 가는지 헷갈리면 코드에서 찾는다:** `app.py`에는 `agent.run(...)`이, 외부 AI 앱의 연결 설정 `.mcp.json`에는 `app/mcp_server.py`가 적혀 있다.
- **우리가 LLM에 붙인 규칙은 외부 앱에 전달되지 않는다** → [[프롬프트 인젝션]]
- **안과 밖의 기준은 프로세스다:** 도구 코드를 `import`해 같은 프로세스에서 부르면 안쪽이라 서버가 필요 없다. 따로 켜진 프로세스는 같은 컴퓨터, 같은 폴더에 있어도 함수를 직접 부를 수 없어 요청을 보내야 한다.
- **연동 코드가 `M × N`에서 `M + N`으로 준다:** AI 앱 `M`개는 MCP 클라이언트를 한 번씩, 서비스 `N`개는 MCP 서버를 한 번씩 만들면 된다. 단, MCP를 지원하는 앱끼리만 그렇다.

### 2026-12-15 보강

- **tool·prompt·resource는 누가 고르느냐로 나뉜다:** tool은 LLM이 필요할 때 부르고, prompt는 사용자가 목록에서 골라 쓰고, resource는 앱이나 사용자가 자료로 붙인다. 같은 "중복 글 확인"도 LLM이 알아서 부르면 tool, 사용자가 메뉴에서 고르면 prompt다.
- **게시판 MCP 서버에 prompt 4개 추가:** `check_draft`(새 글 중복 확인), `weekly_report`, `thread_summary`, `moderation`. prompt를 고르면 서버가 Agent의 지시문과 요청 문장을 합친 메시지를 돌려주므로 Agent와 같은 기준으로 답하게 된다.
- **prompt 인자는 항상 글자로 온다:** 글 번호도 `"16"`처럼 들어오므로 서버가 양의 정수인지 직접 검사한다. 없는 prompt, 빠진 필수 인자, 숫자가 아닌 글 번호는 JSON-RPC 오류 `-32602`(잘못된 인자)로 거절한다.
- Claude Code에서는 서버의 prompt가 `/mcp__서버이름__prompt이름` 슬래시 명령으로 나타난다고 한다. 우리 서버로 직접 확인하지는 않았다.
- **최신 스펙(2026-07-28)에서 바뀐 점:** 세션이 없어져서 위의 "Client(세션 유지)" 설명은 옛 버전 기준이다. 12-11에 적은 Roots·Sampling은 Logging과 함께 폐기 예정이 됐다. → [[MCP 스펙 버전별 변화]]
- **위 설명 중 지금과 다른 것 (최신 스펙과 대조):**
  - 12-10의 "`Tools`(상태 변경·실행 함수)": tool이 꼭 무언가를 바꾸지는 않는다. 우리 tool 5개는 모두 읽기만 한다. 셋을 나누는 기준은 위의 **누가 고르느냐**다.
  - 12-10의 "원격 `HTTP+SSE`": 2025-03에 Streamable HTTP로 대체됐고, 2026-07-28에서 공식 폐기 예정(Deprecated)이 됐다.
  - 12-11의 "Streamable HTTP = `POST` + 선택적 `GET` SSE": GET 알림 스트림은 `subscriptions/listen`으로 바뀌었다. 끊긴 스트림 이어 받기(`Last-Event-ID`)는 없어졌고, 요청마다 `Mcp-Method`·`Mcp-Name` 헤더가 필수다.
  - 12-11의 "Sampling·Elicitation = 서버가 먼저 보내는 역방향 요청": 이제 서버는 `input_required` 결과를 돌려주고, 클라이언트가 답을 채워 원래 요청을 다시 보낸다(MRTR).
  - 12-11 날짜 노트의 "stdio 방어에 `Roots` 사용": Roots가 폐기 예정이라, 서버가 볼 폴더 범위는 tool 인자나 설정으로 정한다.
  - 12-11 날짜 노트의 "명세가 빠르게 바뀐다": 지금은 최소 12개월 폐기 유예 정책과 정해진 릴리스 주기가 생겨, 바뀔 일을 미리 알 수 있다.
- **OAuth 쪽 새 내용:** 12-11의 OAuth 2.1 + PKCE 설명은 지금도 맞다. 다만 클라이언트가 스스로 등록하는 Dynamic Client Registration은 폐기 예정이 됐고, 클라이언트가 자기 정보를 URL로 알려 주는 **Client ID Metadata Documents**가 권장 방식이다.
- **우리 서버로 확인한 것:** SDK 2.3.0 서버는 옛 방식(`initialize`, 2025-11-25)과 새 방식(`server/discover`, 2026-07-28)을 둘 다 받는다. 테스트가 옛 방식으로만 붙고 있어서 `discover()`로 바꿨다.
- **게시판 MCP 서버에 resource 추가:** 글 하나가 `board://posts/{id}` 주소 하나다. 서버가 내놓는 것은 세 가지다: 목록(`resources/list`, 50개씩 → [[페이지네이션 (목록을 나눠 보내기)]]), 주소 틀(`resources/templates/list`), 읽기(`resources/read`). 읽기는 tool과 같은 `call_tool("get_post")`를 거쳐서 숨긴 글은 없는 글로 보고, 읽은 기록도 `tool_logs`에 남는다.
- **resource 주소는 서버가 직접 검사한다:** 클라이언트는 아무 주소나 보낼 수 있다. 그래서 `board://posts/` 뒤가 양의 정수가 아니면 `-32602`로 거절한다. `file:///etc/passwd` 같은 다른 주소도 마찬가지다. `"²".isdigit()`은 `True`인데 `int("²")`는 실패하므로, 숫자 검사에 `isascii()`도 함께 쓴다.
- Claude Code에서는 `@서버이름:주소`로 resource를 대화에 붙인다고 한다. 우리 서버로는 아직 확인하지 않았다.

---

## 관련 노트

- [[RAG와 크롤링]]
- [[byte-level BPE]]
- [[13 GPT 직접 만들기 학습 지도]]
- [[14 RAG와 MCP 학습 지도]]

---

## 관련 자료

- 2026-12-02 대화 정리 (MCP 역할과 BPE·RAG·MCP 비교)
