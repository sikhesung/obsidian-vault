---
tags:
  - 딥러닝
  - llm
  - rag
  - mcp
studied: 2026-12-10
reviewed:
  - 2026-12-16
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

RAG의 기본 개념부터 원조 논문·최신 발전 기법·MCP 연계 논문까지 21편을 정리하고, 그 과정에서 나온 핵심 용어(End-to-End, FAISS, MIPS)를 질문해 이해했다. 이전 주차에서 배운 2층 신경망, mini GPT, 웹서버 지식이 RAG와 MCP로 어떻게 이어지는지 모션 시각화 페이지와 통합 논문 아카이브 페이지로 만들었다.

---

## 오늘 직접 질문하고 정리한 흐름

1. **"RAG가 뭐야":**
   - LLM이 답변을 만들기 전에 외부 자료에서 관련 문서를 먼저 검색(Retrieval)해 참고 자료로 붙인 뒤 생성(Generation)하는 오픈북 시험 같은 구조임을 다시 짚었다. → [[RAG와 크롤링]]
2. **"관련된 논문에 정보를 수집해서 페이지에 모든걸 다 정리해줘" (HTML 페이지로 전체 범위 요청):**
   - 원조 RAG 논문(Lewis et al., 2020)의 `RAG-Sequence`/`RAG-Token`과 NQ·TriviaQA 성과, Naive → Advanced → Modular 3대 패러다임(Gao et al., 2023), 발전 기법(HyDE, FLARE, Self-RAG, CRAG), 트리·그래프(RAPTOR, GraphRAG, LightRAG), 가속(Speculative RAG), 평가(RAGAS), Agentic RAG까지 16편을 한 페이지에 정리했다.
3. **"엔드 투 엔드는 뭐야?":**
   - 입력부터 최종 출력까지 중간 단계를 분리하지 않고 하나의 시스템으로 묶어 최종 오차로 동시에 학습하는 방식임을 확인했다. 원조 RAG·REALM의 검색기+생성기 동시 학습과 요즘 많이 쓰는 모듈형 RAG의 차이를 구분했다. → [[End-to-End 학습]]
4. **"FAISS가 뭔데" → "MIPS 는?":**
   - **MIPS**는 질문 벡터와 문서 벡터 간 내적($q \cdot d$)이 최대인 문서를 찾는 문제이고, **FAISS**는 그 MIPS를 수천만 개 문서에서 밀리초 단위로 실행해 주는 Meta의 오픈소스 검색 엔진임을 연결해 이해했다. → [[FAISS와 MIPS (최대 내적 탐색)]]
5. **"전에 배운 AI와 연결해서 모션으로 볼 수 있는 페이지를 추가하고 RAG와 MCP를 동시에 볼 수 있게 논문을 확인하고 정확한 정보만 정리해서 페이지를 수정해줘":**
   - 2025년 arXiv MCP·RAG-MCP 논문 5편(`2503.23278`, `2504.08623`, `2505.02279`, `2505.03275`, `2511.23281`)을 반영해 RAG(외부 기억)와 MCP(외부 도구 표준)의 차이, 보안 위협(Tool Poisoning, Indirect Prompt Injection), 그리고 RAG로 MCP 도구를 필터링해 토큰을 50% 이상 줄이고 도구 선택 정확도를 3배 이상 높이는 **RAG-MCP** 구조를 정리했다. → [[MCP (Model Context Protocol)]]

---

## 구현 및 검증 기록 (도우미 작성·실행)

| 항목 | 결과 | 비고 |
| --- | --- | --- |
| RAG + MCP 논문 아카이브 (`week 15/index.html`) | 생성 및 수정 완료 (106,442 bytes) | 총 21편(RAG 16편 + MCP·RAG-MCP 5편), 검색·필터·비교표·RAGAS·실무 가이드 포함 |
| AI → RAG → MCP 모션 시뮬레이터 (`week 15/motion.html`) | 신규 생성 완료 (44,298 bytes) | RAG, MCP, RAG-MCP, Week 12–15 End-to-End 4종 애니메이션 및 개념 연결 카드 |
| 파일 생성 검증 | PowerShell `Get-ChildItem` 확인 통과 | 두 페이지 상단 메뉴로 상호 이동 링크 연결 |

---

## 관련 노트

- [[RAG와 크롤링]]
- [[MCP (Model Context Protocol)]]
- [[FAISS와 MIPS (최대 내적 탐색)]]
- [[End-to-End 학습]]
- [[scaled dot-product attention과 causal mask]]
- [[14 RAG와 MCP 학습 지도]]

---

## 관련 자료

- Lewis et al. (2020), Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks — https://arxiv.org/abs/2005.11401
- Gao et al. (2023), Retrieval-Augmented Generation for Large Language Models: A Survey — https://arxiv.org/abs/2312.10997
- Gan, Sun et al. (2025), RAG-MCP: Mitigating Prompt Bloat in LLM Tool Selection via RAG — https://arxiv.org/abs/2505.03275
- Hou et al. (2025), Model Context Protocol (MCP): Landscape, Security Threats, and Future Research Directions — https://arxiv.org/abs/2503.23278
- 수업 폴더 파일: `c:\Users\강혜성\Desktop\23\week 15\index.html`, `c:\Users\강혜성\Desktop\23\week 15\motion.html`
