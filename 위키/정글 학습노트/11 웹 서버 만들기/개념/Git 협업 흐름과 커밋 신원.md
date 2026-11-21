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

### 2026-11-21 보강

**PR 올린 뒤의 흐름**

- PR을 열면 CODEOWNERS에 적힌 사람이 리뷰어로 **자동 지정**된다. 따로 요청할 필요가 없다.
- CI가 실패하거나 리뷰에서 수정 요청이 오면 **같은 브랜치에 커밋을 더 푸시**한다. PR은 브랜치를 따라가므로 닫았다 다시 열 필요가 없다.
- 계약 문서(`docs/interfaces.md`)를 바꾸면 `docs/decisions.md` 맨 위에 결정 / 이유 / 영향 항목도 같은 PR에 넣는다. 다른 팀원(과 그 세션)이 변경을 알아채는 통로다.
- 리뷰를 반영하면 PR에 "무엇을 어느 커밋에서 고쳤는지" 답글을 남긴다.

**쌓은 PR 머지 순서**

```text
1. 아래 PR(#20 feat/mime) 머지      → 위 PR(#22)의 대상이 develop 으로 자동 변경
2. 머지가 끝난 것을 확인한 뒤 아래 브랜치 삭제
3. 위 PR 에 develop 을 합쳐 충돌 정리 → CI 통과 → 머지
```

- 머지가 실패한 상태에서 아래 브랜치를 먼저 지우면, 그 브랜치를 쓰는 PR(#20, 대상이 그 브랜치인 #22)이 **닫혀 버린다.** 같은 커밋으로 브랜치를 다시 만들고 PR을 다시 열면 승인까지 그대로 돌아온다.
- GitHub에서 쌓인 PR은 일반 머지 API가 막혀 있고 비동기 머지로만 됐다.

**파일 권한이 따라오는 문제**

- WSL에서 `/mnt/c`(Windows 폴더)의 파일은 모두 `rwxrwxrwx`로 보인다. 거기서 복사한 소스는 실행 권한(`100755`)으로 커밋된다.
- 확인: `git diff --summary` 에 `mode 100755`가 보이면 `chmod 644 파일` 후 커밋.

**충돌 정리**

- 두 PR이 같은 자리(목록 끝, 파일 맨 위)에 한 줄씩 넣으면 나중 PR에서 충돌이 난다. 대부분은 **두 줄 다 남기면** 된다.
- 위 브랜치에서 `git merge origin/develop` → 충돌 파일에서 `<<<<<<<`, `=======`, `>>>>>>>` 표시를 지우고 양쪽 내용을 남김 → 테스트 → 커밋·푸시.

---

## 관련 노트

- [[코드 리뷰 코멘트 쓰는 법]]
- [[팀 브랜치 통합]]
- [[11 웹 서버 만들기 학습 지도]]

---

## 관련 자료

- 팀 저장소 `CLAUDE.md`, `.github/` (PR 템플릿, CODEOWNERS, CI)
- GitHub 문서: 커밋 메일 주소 설정 (noreply)
