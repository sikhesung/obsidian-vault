# 버튼 ID와 이벤트 등록

[[01 웹 미니 프로젝트 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

로그인 페이지의 버튼 ID, 이벤트 처리, 요청 주소, 결과 표시 요소가 서로 맞아야 합니다. 회원가입 스크립트를 로그인 페이지에서 함께 실행해 오류가 발생했던 내용을 정리합니다.

## 2. 핵심 질문

> 로그인 버튼과 JavaScript 연결에서 구분해야 하는 역할과 실행 순서는 무엇일까?

## 3. 정리한 개념

이 코드는 API 성공 응답을 받은 뒤 실행하는 부분입니다. 로그인과 회원가입 요청을 동시에 보내지 않고, 결과 표시 변수도 사용 전에 선언해야 합니다.

## 4. 예제로 이해하기

signIn 버튼인데 signUp 요소를 조회하면 null이 되어 이벤트 등록이 실패할 수 있습니다.

**처리 흐름:** 요소 존재 확인 → submit 기본 동작 제어 → 로그인 요청 한 번 전송 → 응답에 따라 처리.

## 5. 코드·동작 예시

```javascript
if (data.success) {
  window.location.href = '/dashboard';
}
```

## 6. 당시 확인한 내용

기록에서 버튼 ID 불일치, 선언되지 않은 loginResult, 잘못된 window.location 표기를 점검했습니다. 전체 인증 성공 여부는 이 조각만으로 확정할 수 없습니다.

## 7. 기억할 것

- addEventListener
- preventDefault
- [axios.post](http://axios.post) 또는 fetch
- window.location.href

---
원래 노션 위치 · 크래프톤 정글 정리 / week 1/1. basic/02_login_button_js
