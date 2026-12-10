---
tags:
  - 딥러닝
  - llm
  - rag
studied: 2026-12-10
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

**엔드 투 엔드(End-to-End, 종단간)**는 입력(처음)부터 최종 출력(끝)까지의 전 과정을 중간에 끊지 않고 하나의 시스템으로 묶어 한 번에 학습·최적화하는 방식이다.

---

## 내용

### 분리된 파이프라인 vs End-to-End

- **분리된(모듈형) 방식:** 각 단계(A, B, C)를 따로 만들고 따로 학습한 뒤 이어 붙인다. 요즘 상용 LLM과 벡터 DB를 연결하는 일반적인 RAG는 검색기(임베딩 모델)와 생성기(LLM)를 고정해 두고 연결하는 모듈형 방식이다.
- **End-to-End 방식:** 입력 → 중간 단계 → 최종 출력 전체를 하나로 연결해, 최종 결과의 오차(Loss)를 처음 단계까지 한꺼번에 역전파하며 동시에 최적화한다.

### 이전 학습 및 RAG 논문과의 연결

- **딥러닝 기초(2층 신경망):** `Forward → Loss → Backward(Chain Rule) → SGD Update` 전체를 하나로 묶어 가중치를 동시에 갱신한 것이 End-to-End 학습의 기본 형태다.
- **원조 RAG(Lewis et al., 2020)와 REALM(Guu et al., 2020):** 질문 → 검색기(Retriever) → 생성기(Generator) → 최종 답변을 하나로 묶어, 최종 답변의 정확도 피드백을 생성기뿐 아니라 검색기까지 함께 전달해 동시에 학습했다.

### 장단점

- **장점:** 단계 간 오차 누적이 줄고, 최종 목표에 맞게 전체가 최적화된다.
- **단점:** 학습 비용과 데이터가 많이 들고, 문제가 생겼을 때 중간의 특정 부품만 따로 디버깅하거나 교체하기 어렵다.

---

## 관련 노트

- [[RAG와 크롤링]]
- [[FAISS와 MIPS (최대 내적 탐색)]]
- [[12 딥러닝 기초 학습 지도]]
- [[14 RAG와 MCP 학습 지도]]

---

## 관련 자료

- Guu et al. (2020), REALM: Retrieval-Augmented Language Model Pre-Training — https://arxiv.org/abs/2002.08909
- Lewis et al. (2020), Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks — https://arxiv.org/abs/2005.11401
