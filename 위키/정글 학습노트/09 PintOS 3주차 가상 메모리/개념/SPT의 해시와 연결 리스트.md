# SPT의 해시와 연결 리스트

[[09 PintOS 3주차 가상 메모리 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

SPT 구현을 위해 hash_find·hash_insert와 내부 연결 리스트 함수의 역할을 읽었다. 임시 검색 객체와 저장된 객체를 구분하는 것이 중요했다.

## 2. 핵심 질문

> hash_find 결과를 어떻게 page로 바꾸어 반환할까?

## 3. 정리한 개념

hash_insert는 같은 키가 이미 있으면 기존 요소를 반환하고, 새로 삽입되면 NULL을 반환하는 계약을 확인해야 한다. list_end는 마지막 데이터 노드가 아니라 끝 센티널이며, list_remove는 연결을 바꾸는 것으로 객체 메모리를 free하지 않는다.

## 4. 예제로 이해하기

hash_find가 돌려준 hash_elem을 page로 바꾸어 반환한다. 검색용 임시 page 자체를 반환하면 안 된다.

**처리 흐름:** 검색 va를 담은 임시 객체 준비 → hash_find → NULL 검사 → hash_entry로 원래 page 찾기.

## 5. 코드·동작 예시

```txt
검색용 임시 page.va = 페이지 시작 주소
찾은 hash_elem = hash_find(spt, 임시 page의 hash_elem)
없으면 NULL / 있으면 hash_entry로 저장된 page 반환
```

## 6. 당시 확인한 내용

기존 ‘함수정리’의 함수 읽기와 다음 할 일에 있던 spt_find_page 마무리를 함께 정리했다. 삽입·조회·중복 거절의 실행 확인은 다음 작업으로 남아 있었다.

## 7. 기억할 것

- hash_elem
- hash_entry
- hash_find
- hash_insert
- list_begin·end·next
- list_remove

---
원래 노션 위치 · 크래프톤 정글 정리 / PintOS week 3/1. basic/03_spt_hash_list
