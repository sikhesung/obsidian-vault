---
tags:
  - 딥러닝
  - llm
  - rag
  - 검색
studied: 2026-12-10
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

**MIPS(Maximum Inner Product Search, 최대 내적 탐색)**는 질문 벡터와 수많은 문서 벡터 중 내적($q \cdot d$)이 가장 큰 문서를 찾는 탐색 문제이고, **FAISS(Facebook AI Similarity Search)**는 이 MIPS를 수천만 개 벡터에서 밀리초 단위로 풀어 주는 초고속 검색 라이브러리다.

---

## 내용

### MIPS가 내적을 쓰는 이유

- 두 벡터의 내적($q \cdot d$)은 방향이 비슷할수록(의미가 유사할수록) 값이 커진다. 벡터 길이를 1로 정규화하면 내적은 코사인 유사도와 같다.
- **DPR(Dense Passage Retrieval)**과 원조 **RAG(Lewis et al., 2020)**는 질문 벡터와 정답 문서 벡터의 내적이 최대가 되도록 학습하므로, 검색 시 MIPS로 상위 Top-K 문서를 고른다.
- GPT의 [[scaled dot-product attention과 causal mask]]에서 $Q \cdot K^T$ 내적으로 관련 토큰을 찾는 원리를 외부 문서 데이터베이스로 확장한 것과 같다.

### FAISS의 역할과 벡터 DB와의 차이

- **FAISS:** Meta AI가 만든 오픈소스 벡터 유사도 검색 엔진이다. 근사 최근접 이웃 탐색(ANN), 벡터 압축, GPU 가속을 활용해 2,100만 개 위키피디아 문서에서도 밀리초 단위로 MIPS를 수행한다.
- **벡터 DB(Pinecone, Chroma, Milvus 등)와의 차이:** FAISS는 순수 검색 라이브러리라 가볍고 빠르지만, 실시간 CRUD·메타데이터 필터링·분산 서버 관리 기능은 직접 구현해야 한다. 실무 서비스에서는 이런 관리 기능이 포함된 벡터 DB를 함께 쓴다.

---

## 관련 노트

- [[RAG와 크롤링]]
- [[scaled dot-product attention과 causal mask]]
- [[End-to-End 학습]]
- [[14 RAG와 MCP 학습 지도]]

---

## 관련 자료

- Karpukhin et al. (2020), Dense Passage Retrieval for Open-Domain Question Answering — https://arxiv.org/abs/2004.04906
- Lewis et al. (2020), Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks — https://arxiv.org/abs/2005.11401
