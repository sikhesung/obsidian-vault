---
tags:
  - 딥러닝
  - llm
  - transformer
  - gpt
  - 논문
studied: 2026-12-01
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

NSMC 영화 리뷰로 작은 GPT를 만드는 gpt-lab 과제(Day 1~8)를 시작했다. 저장소를 week14 폴더에 받고, Day 1에 할 일과 Transformer 구조가 무엇인지 물었다. 관련 논문 11편과 배경 논문 3편을 개념별로 묶은 학습 페이지를 만들어 Day별 로드맵과 Day 1 준비 목록을 붙였다.

---

## 오늘 직접 질문하고 정리한 흐름

1. **과제 저장소 받기:** 과제 안내문을 붙여 넣고 `jungle-llm-lab/gpt-lab`을 week14에 만들어 달라고 요청 → `main` 브랜치, 커밋 1개(`Initial commit`). 안내문의 구조(src, tests, data, tools)와 같다. 개인 브랜치 생성, 환경 설치, 데이터 다운로드는 아직 하지 않았다.
2. **오늘 해야 할 것:** 물음 → Day 1은 구현이 없고, 교재 1장 정독, 참고 영상(3Blue1Brown, Karpathy, Transformer Explainer), 환경 설정과 `download_data.py`, `selfcheck --day 1`의 질문 4개에 답하기다.
3. **트랜스포머 구조가 뭘 말하는지:** 물음 → token들이 attention으로 서로를 참고하고, FFN으로 각자 가공하는 블록을 여러 층 쌓은 구조. RNN처럼 순서대로 읽지 않아 병렬 학습이 되고 먼 단어도 바로 연결된다. 인코더(앞뒤 모두, BERT)와 디코더(앞쪽만, GPT)로 나뉘고 GPT는 디코더만 쓴다. → [[트랜스포머 구조]]
4. **관련 논문:** 물음 → Attention Is All You Need, GPT-1·2·3, BPE(Sennrich), Bahdanau attention, LayerNorm, ResNet, GELU, pre-LN(Xiong), BERT를 Day 순서에 맞춰 받음.
5. **논문 학습 페이지:** "겹치는 내용은 빼되 가능한 한 많이" 넣어 달라고 요청 → 논문별이 아니라 개념별로 묶고, 같은 내용은 처음 나온 곳에만 적는 방식으로 정리. 절마다 "과제 연결" 상자로 Day와 이었다. → [[사전 학습과 미세 튜닝]]
6. **Day별로 볼 것 + Day 1 준비:** 요청 → Day마다 교재 범위, 논문 절, 구현 함수, 확인 명령, selfcheck 점검 질문을 정리하고 페이지에 추가. Day 1 준비는 저장소 파악, PyTorch 기본기(`view`·`transpose`·`masked_fill`·`F.cross_entropy` shape), 개념 기초(UTF-8, ln(V)), 협업 규칙.
7. **논문의 중요한 내용을 다 넣었나:** 물음 → 핵심 흐름만 넣었고, ablation·작업별 수치·학습 설정·이론 세부는 빠졌다는 답과 빠진 목록을 받음 → "전부 추가" 요청. 논문별 "세부" 항목과 배경 논문 3편(ELMo, Sparse Transformer, Scaling Laws)을 추가했다.

---

## 막혔던 점

- 막힌 곳은 없었다. 오늘은 구현 없이 큰 그림을 잡는 날이었다.
- **남은 질문:** 환경 설치와 데이터 다운로드, 개인 브랜치 만들기, `selfcheck --day 1` 실행은 아직 하지 않았다. 질문 4개(사전 학습과 미세 튜닝의 데이터, 레이블 없이 학습되는 이유, BERT와 GPT의 차이, 다음 token 예측만으로 긴 문장을 만드는 방법)에 자료를 덮고 답해 보기. 학습 페이지의 세부 수치는 원문과 대조하지 않았다.

---

## 구현 및 검증 기록 (도우미 작성·실행)

| 항목 | 결과 | 비고 |
| --- | --- | --- |
| gpt-lab 저장소 받기 | `week14/gpt-lab`, main, `5d5b7b1 Initial commit` | origin은 jungle-llm-lab 원본. 팀 저장소면 remote 변경 필요 |
| 논문 학습 페이지 | 버전 3까지 공개(비공개 상태) | 논문 11편 + 배경 3편, Day별 로드맵, Day 1 준비, 자기 점검 질문 13개 |
| 페이지 내용 검증 | 하지 않음 | 수치는 기억 기반. REPORT에 인용할 때 원문 표로 확인 |

---

## 관련 노트

- [[트랜스포머 구조]]
- [[사전 학습과 미세 튜닝]]
- [[13 GPT 직접 만들기 학습 지도]]

---

## 관련 자료

- 수업 폴더: `Desktop/23/week14/gpt-lab` (README.md, REPORT.md, HINTS.md, tools/selfcheck.py)
- 『밑바닥부터 만들면서 배우는 LLM』(길벗, 2025) 1장, 교재 소스 https://github.com/rickiepark/llm-from-scratch
- 논문 학습 페이지: https://claude.ai/artifact/4gaoQY7xov3dRz7kKv44sy
- Vaswani et al. (2017) https://arxiv.org/abs/1706.03762
