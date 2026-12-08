# 13 GPT 직접 만들기 학습 지도

[[00 학습 지도|전체 목차]]

## 다음 token 하나 맞히기만 배운 모델이, 어떻게 문장을 만들고 리뷰의 감성까지 가려낼까?

텍스트는 BPE로 token ID가 되고, 모델은 앞의 token들만 보고 다음 token을 맞히도록 학습한다. 정답이 텍스트 안에 이미 있어서 레이블이 필요 없다. 이렇게 사전 학습한 Transformer decoder(GPT)는 예측한 token을 입력에 붙여 다시 넣는 일을 반복해 문장을 만든다. 마지막 출력층만 2칸짜리로 바꾸면 같은 몸통으로 영화 리뷰를 긍정·부정으로 분류할 수 있다.

## 당시 기록

12월 1일에 gpt-lab 과제(NSMC 영화 리뷰로 작은 GPT 만들기, Day 1~8)를 시작했다. 저장소를 받고, Day 1에 할 일, Transformer가 무엇인지, 관련 논문을 물었다. 논문 11편과 배경 논문 3편을 개념별로 묶은 학습 페이지를 만들고 Day별 로드맵을 붙였다.

**자료를 덮고 확인하기** · GPT와 BERT가 각각 무엇을 맞히도록 사전 학습하는지, 그래서 문장 분류에 어느 위치의 출력을 쓰는지 말해 보기.

## 개념과 코드

- [[트랜스포머 구조]]
- [[사전 학습과 미세 튜닝]]
- [[token과 임베딩 공간]]
- [[중첩(superposition)]]
- [[byte-level BPE]]
- [[RAG와 크롤링]]
- [[MCP (Model Context Protocol)]]
- [[다음 token 예측 Dataset과 stride]]
- [[scaled dot-product attention과 causal mask]]
- [[next-token loss와 greedy 생성]]

## 날짜별 대화와 성장

- [[2026-12-01 gpt-lab 시작과 Transformer 논문 지도]]
- [[2026-12-02 Day 2 BPE 토크나이저 직접 구현]]
- [[2026-12-05 Day 3·4 Dataset 점검과 attention 직접 구현]]
- [[2026-12-07 Day 7 책 흐름과 GPTModel 조립 시작]]
- [[2026-12-08 Day 8 감성 분류 미세 튜닝 구현과 전체 84개 테스트 통과]]

[[내가 헷갈렸던 부분]] · [[마지막 기록에서 남은 질문]] · [[어제와 비교한 성장]]
