---
tags:
  - Git
  - 협업
  - GitHub
studied: 2026-11-21
reviewed: []
---
```dataviewjs
await dv.view("템플릿/경과일")
```

---

## 요약

팀 저장소에 처음 내 코드를 올리면서 만난 Git 문제와 팀 규칙을 정리했다. 커밋 작성자 메일, 자격 증명, 브랜치를 다른 브랜치 위에 쌓는 방법, 한 저장소에서 두 브랜치를 동시에 고치는 워크트리가 핵심이다.

---

## 내용

### 팀 규칙 (jungle-webserver)

- `develop`에서 `feat/*` 브랜치를 만든다. 커밋 메시지는 영어로, `feat:`·`fix:` 같은 접두사 + 무엇을 왜 했는지 목록 + `ref #이슈`.
- 이슈를 일부만 끝내는 PR은 `ref #6`, 마지막 PR만 `close #6`.
- 계약(헤더 `.h`)을 바꾸면 `docs/interfaces.md`도 같은 PR에서 고치고 담당자 동의를 받는다.
- CI(우분투·macOS·Alpine × gcc·clang, `-Werror`)는 PR을 열어야 돈다. 내 컴퓨터에서 확인 못 한 OS는 CI가 최종 판정한다.

### 커밋 작성자 메일 (GH007)

- 개인 메일 비공개 설정이 켜져 있으면, 작성자가 그 메일인 커밋은 GitHub가 푸시를 거절한다(GH007).
- 해결: `아이디번호+아이디@users.noreply.github.com` 형식의 noreply 메일을 작성자로 쓴다.

```bash
git config --global user.name  "아이디"
git config --global user.email "번호+아이디@users.noreply.github.com"
git commit --amend --reset-author --no-edit   # 이미 만든 커밋의 작성자 바꾸기
```

### WSL에서 푸시가 멈출 때

- WSL의 git이 터미널에서 비밀번호를 물으며 기다린 것이었다.
- Windows에 로그인된 `gh`를 git 자격 증명 도우미로 쓰면 다시 묻지 않는다 (`~/.gitconfig`의 `[credential "https://github.com"]`).

### 브랜치 쌓기 (stacked)

```text
develop ── feat/mime ── feat/static-file
```

- `static_file`이 `mime_type`을 쓰니까 `feat/mime` 위에서 `feat/static-file`을 만들었다.
- PR은 **아래 것부터** 머지한다. 위 브랜치를 먼저 `develop`으로 PR하면 아래 브랜치의 커밋까지 diff에 섞여 보인다.

### 워크트리 (두 브랜치를 동시에 고치기)

```bash
git worktree add ~/repo-http feat/http-response   # 다른 폴더에 다른 브랜치를 꺼냄
git worktree remove ~/repo-http                    # 끝나면 정리
```

- 한 폴더에서는 고친 내용이 있으면 브랜치를 바꾸기 어렵다. 워크트리는 같은 저장소의 다른 브랜치를 옆 폴더에 꺼내 줘서, 둘 다 고친 채 테스트할 수 있다.

---

## 관련 노트

- [[코드 리뷰 코멘트 쓰는 법]]
- [[팀 브랜치 통합]]
- [[11 웹 서버 만들기 학습 지도]]

---

## 관련 자료

- 팀 저장소 `CLAUDE.md`, `.github/` (PR 템플릿, CODEOWNERS, CI)
- GitHub 문서: 커밋 메일 주소 설정 (noreply)
