# OAuth와 DB 연결

[[01 웹 미니 프로젝트 학습 지도|주차 학습 지도]]

## 1. 학습한 내용

GitHub OAuth의 인증·토큰 교환·사용자 조회 단계를 구분하고, 환경변수 형식 오류와 DB 주소 조회 오류를 분리해서 추적했습니다.

## 2. 핵심 질문

> GitHub OAuth·환경변수·DB 연결에서 구분해야 하는 역할과 실행 순서는 무엇일까?

## 3. 정리한 개념

이는 당시 학습한 흐름을 정리한 것입니다. OAuth에서는 state 검증 등 요청 위조 방지 처리가 필요하며, 이 요약은 완성된 인증 구현이 아닙니다. 실제 비밀값은 기록하지 않습니다.

## 4. 예제로 이해하기

GitHub 홈페이지 URL을 각 API 주소 대신 사용했던 문제와 .env 구문 오류, getaddrinfo failed 기록이 있었습니다.

**처리 흐름:** 환경변수 로드 순서·값 존재 확인 → 인증 이동 → callback code 확인 → 토큰 교환 → 사용자 조회 → 세션 저장. DB 연결 실패는 별도 로그로 분리합니다.

## 5. 코드·동작 예시

```txt
인증: github.com/login/oauth/authorize
토큰 교환: github.com/login/oauth/access_token
사용자 조회: api.github.com/user
환경변수: KEY=value 형식으로 항목별 줄 분리
```

## 6. 당시 확인한 내용

설정값과 연결 단계를 확인한 학습 기록입니다. 현재 GitHub·MongoDB 연결 상태를 새로 검사한 결과는 아닙니다.

## 7. 기억할 것

- load_dotenv
- os.getenv
- callback
- code
- access_token
- DNS

---
원래 노션 위치 · 크래프톤 정글 정리 / week 1/2. advanced/03_github_oauth_env_db
