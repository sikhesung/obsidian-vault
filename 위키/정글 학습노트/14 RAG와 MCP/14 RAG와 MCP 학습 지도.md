# 14 RAG와 MCP 학습 지도

[[00 학습 지도|전체 목차]]

## 외부 기억(RAG)과 외부 도구(MCP)를 어떻게 연결해 LLM의 한계를 넘을까?

사전 학습된 LLM(GPT)은 파라미터(가중치)에 지식이 고정되어 있어 최신 정보나 비공개 문서를 모르고, 외부 DB나 API를 직접 실행할 수도 없다. **RAG**는 임베딩과 MIPS·FAISS 검색으로 필요한 외부 문서를 찾아 프롬프트에 넣어 주는 '외부 기억' 역할을 하고, **MCP**는 JSON-RPC 2.0 표준 프로토콜로 LLM이 외부 도구·리소스를 안전하게 호출하게 해 주는 '외부 손발' 역할을 한다. 대규모 도구가 쌓이면 RAG로 필요한 MCP 도구만 골라 주는 **RAG-MCP**로 두 기술을 결합한다.

## 당시 기록

12월 10일에 RAG의 기본 개념부터 원조 논문(Lewis et al., 2020)과 최신 발전 기법(Self-RAG, CRAG, GraphRAG, LightRAG, Agentic RAG), 그리고 MCP·RAG-MCP 논문까지 총 21편을 정리했다. End-to-End, FAISS, MIPS 개념을 확인하고, 이전 주차의 2층 신경망·mini GPT·웹서버 학습과 연결되는 모션 시뮬레이터 페이지(`motion.html`)와 논문 아카이브(`index.html`)를 만들었다.

**자료를 덮고 확인하기** · MIPS와 FAISS의 역할 차이를 한 문장으로 설명하고, RAG와 MCP가 각각 LLM의 어떤 한계를 해결하는지 말해 보기.

## 개념과 코드

- [[RAG와 크롤링]]
- [[MCP (Model Context Protocol)]]
- [[FAISS와 MIPS (최대 내적 탐색)]]
- [[End-to-End 학습]]
- [[AI 에이전트와 Function Calling·ReAct]]
- [[TF-IDF 로컬 임베딩과 코사인 유사도]]
- [[청크 개수(k)와 검색·답변 성능]]

## 날짜별 대화와 성장

- [[2026-12-10 RAG·MCP 논문 정리와 FAISS·MIPS·End-to-End 이해]]
- [[2026-12-11 AI 에이전트 개념 정리와 RAG 심화·과제 명세]]
- [[2026-12-12 RAG 청크 개수 실험과 파생형 정리]]

[[내가 헷갈렸던 부분]] · [[마지막 기록에서 남은 질문]] · [[어제와 비교한 성장]]
