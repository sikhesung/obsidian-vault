# 브라우저 요청과 Flask 응답

[[01 웹 미니 프로젝트 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

웹 미니 프로젝트에서 브라우저, Flask 경로, 화면 템플릿이 연결되는 흐름을 학습했습니다. URL 경로와 HTML 파일 경로는 역할이 다릅니다.

## 2. 핵심 질문

> 요청·응답과 화면 이동에서 구분해야 하는 역할과 실행 순서는 무엇일까?

## 3. 정리한 개념

render_template은 서버가 HTML을 만드는 처리입니다. jsonify는 JSON을 돌려주며 그 자체로 브라우저 화면을 이동시키지는 않습니다.

## 4. 예제로 이해하기

일반 로그인: /api/login의 JSON 성공 응답을 받은 뒤 브라우저가 /dashboard로 이동합니다.

**처리 흐름:** 요청 방식과 URL 확인 → Flask 함수 실행 → 응답 종류 확인 → 화면 이동 주체 확인.

## 5. 코드·동작 예시

```py
@app.get('/dashboard')
def dashboard():
    return render_template('dashboard.html')
```

## 6. 당시 확인한 내용

복습 예시의 예상 결과: /dashboard 요청에서 dashboard.html을 렌더링합니다. 실제 전체 서비스 재실행은 하지 않았습니다.

## 7. 기억할 것

- GET: 조회
- POST: 요청 데이터 전달
- redirect: 다른 URL로 이동
- jsonify: JSON 응답

---
원래 노션 위치 · 크래프톤 정글 정리 / week 1/1. basic/01_request_response
