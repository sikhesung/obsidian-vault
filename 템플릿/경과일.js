// 노트 위쪽에 경과일, [오늘 복습 기록] 버튼, [코드 넣기] 버튼을 표시합니다.
// 노트 안에서 `await dv.view("템플릿/경과일")`로 불러옵니다.
//
// - studied: 처음 공부한 날짜 (날짜 하나)
// - reviewed: 복습한 날짜 목록 (타임스탬프처럼 계속 쌓임)
// - "N일 지남"은 가장 최근 복습일 기준, 복습 기록이 없으면 studied 기준으로 계산합니다.
// 읽기 화면의 C 코드 색을 수정 화면과 맞추는 기능을 한 번 등록합니다. (템플릿/코드색.js)
await dv.view("템플릿/코드색");

const p = dv.current();
const file = app.vault.getAbstractFileByPath(p.file.path);
const today = dv.date("today");
const todayStr = today.toFormat("yyyy-MM-dd");
const days = d => Math.round((today - d) / 86400000);
const toList = v => v == null ? [] : Array.isArray(v) ? v : typeof v.array === "function" ? v.array() : [v];

const studied = p.studied ? dv.date(p.studied) : null;
const reviews = toList(p.reviewed)
  .map(d => dv.date(d))
  .filter(d => d && d.isValid)
  .sort((a, b) => a - b);
const lastReview = reviews.length ? reviews[reviews.length - 1] : null;

if (!studied) {
  dv.paragraph("프론트매터에 `studied: YYYY-MM-DD`를 적어 주세요.");
} else {
  const base = lastReview ?? studied;
  const label = lastReview ? "마지막 복습" : "공부";
  let msg = `${base.toFormat("yyyy-MM-dd")}에 ${label} · **${days(base)}일 지남**`;
  msg += ` · 처음 공부 ${studied.toFormat("yyyy-MM-dd")}`;
  if (reviews.length) msg += ` · 복습 ${reviews.length}회`;
  dv.paragraph(msg);
}

const isStudyNote = p.file.path.startsWith("위키/") && studied;

// 학습 노트를 열면 화면을 맨 위로 올리고, 커서를 노트 제목(파일 이름) 끝으로 옮깁니다. (수정 모드일 때만)
// 노트를 열 때마다 동작하도록 한 번만 등록합니다. 이 코드가 바뀌면 이전 등록을 지우고 다시 등록합니다.
// 속성(tags 등)이나 다른 입력칸을 쓰고 있을 때는 커서를 빼앗지 않습니다.
const CURSOR_HOOK_VERSION = 4;
const hook = window.__studyWikiCursorHook;
if (!hook || hook.version !== CURSOR_HOOK_VERSION) {
  if (hook) app.workspace.offref(hook.ref ?? hook); // 이전 버전은 등록 정보를 그대로 저장했음
  let lastOpened = null; // 같은 노트에 대해 file-open이 반복해서 와도 한 번만 동작
  const isUserEditingElsewhere = view => {
    const el = document.activeElement;
    if (!el || el === document.body) return false;
    if (el === view.inlineTitleEl) return false;
    if (el.closest(".metadata-container, .modal-container, .suggestion-container, .prompt")) return true;
    if (el.closest(".cm-content")) return false; // 본문 편집기는 Obsidian이 자동으로 잡은 것
    return el.matches("input, textarea, [contenteditable='true']");
  };
  const placeCursor = () => {
    const view = app.workspace.activeEditor;
    const f = view?.file;
    if (!f || !f.path.startsWith("위키/")) return;
    if (isUserEditingElsewhere(view)) return;
    if (typeof view.getMode === "function" && view.getMode() !== "source") return;
    if (!app.metadataCache.getFileCache(f)?.frontmatter?.studied) return;
    // 이전에 보던 스크롤 위치 대신 맨 위(제목이 보이는 곳)에서 시작합니다.
    view.editor?.scrollTo(0, 0);
    view.contentEl?.querySelector(".cm-scroller")?.scrollTo({ top: 0 });

    const title = view.inlineTitleEl;
    if (!title || !title.isShown()) return; // 설정 → 모양 → "인라인 제목 표시"가 꺼져 있으면 건너뜀
    title.scrollIntoView({ block: "start" });
    title.focus();
    const range = document.createRange();
    range.selectNodeContents(title);
    range.collapse(false); // 제목 끝에 커서
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  };
  // Obsidian이 노트를 연 직후 본문으로 커서를 가져가는 경우가 있어서, 조금 뒤에 한 번 더 적용합니다.
  const run = () => { setTimeout(placeCursor, 150); setTimeout(placeCursor, 450); };
  const ref = app.workspace.on("file-open", file => {
    const leaf = app.workspace.getMostRecentLeaf();
    const key = `${leaf?.id ?? ""}:${file?.path ?? ""}`;
    if (key === lastOpened) return; // 같은 탭에서 같은 노트가 다시 알려진 경우는 무시
    lastOpened = key;
    run();
  });
  window.__studyWikiCursorHook = { ref, version: CURSOR_HOOK_VERSION };
  run(); // 지금 열려 있는 노트에도 한 번 적용
}

// 태그 색깔을 그래프 뷰의 색깔 그룹과 맞춥니다.
// 그래프 뷰 ⚙ → 그룹에 있는 `tag:#태그이름` 그룹의 색을 읽어서
// 속성 창의 tags, 본문의 #태그에 같은 색을 입힙니다. 노트를 열 때마다 그래프 설정을 다시 읽습니다.
const TAG_COLOR_VERSION = 1;
const tagHook = window.__studyWikiTagColors;
if (!tagHook || tagHook.version !== TAG_COLOR_VERSION) {
  if (tagHook) {
    tagHook.observer?.disconnect();
    if (tagHook.ref) app.workspace.offref(tagHook.ref);
    tagHook.style?.remove();
  }
  const style = document.head.createEl("style", { attr: { id: "study-wiki-tag-colors" } });
  let colors = new Map(); // 소문자 태그 이름 → "r, g, b"

  const toRgb = n => `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  const normalize = t => t.trim().replace(/^#/, "").toLowerCase();

  // 속성 창의 태그 칸(알약 모양)은 CSS만으로 이름을 구분할 수 없어서 직접 색을 입힙니다.
  const paintPills = () => {
    document.querySelectorAll('.metadata-property[data-property-key="tags"] .multi-select-pill').forEach(pill => {
      const text = (pill.querySelector(".multi-select-pill-content") ?? pill).textContent;
      const c = colors.get(normalize(text));
      pill.style.backgroundColor = c ? `rgba(${c}, 0.22)` : "";
      pill.style.border = c ? `1px solid rgba(${c}, 0.85)` : "";
    });
  };

  const load = async () => {
    try {
      const raw = await app.vault.adapter.read(`${app.vault.configDir}/graph.json`);
      const groups = JSON.parse(raw).colorGroups ?? [];
      colors = new Map();
      const rules = [];
      for (const g of groups) {
        const m = /^\s*tag:#?(\S+)\s*$/.exec(g.query ?? "");
        if (!m || !g.color) continue;
        const key = normalize(m[1]);
        if (colors.has(key)) continue; // 그래프 뷰처럼 위에 있는 그룹이 우선
        const c = toRgb(g.color.rgb);
        colors.set(key, c);
        const name = m[1].replace(/^#/, "");
        const sel = [
          `a.tag[href="#${name}" i]`,                          // 읽기 모드의 #태그
          `.cm-hashtag.cm-tag-${CSS.escape(name)}`,             // 수정 모드의 #태그
          `.cm-hashtag.cm-tag-${CSS.escape(name.toLowerCase())}`,
        ].join(",\n");
        rules.push(`${sel} {\n  background-color: rgba(${c}, 0.22);\n  color: var(--text-normal);\n  border: 1px solid rgba(${c}, 0.85);\n}`);
      }
      style.textContent = rules.join("\n\n");
      paintPills();
    } catch (err) {
      console.warn("[학습 위키] 그래프 색깔을 읽지 못했습니다.", err);
    }
  };

  // 속성 창이 다시 그려질 때마다 색을 다시 입힙니다. (한 프레임에 한 번만)
  let pending = false;
  const observer = new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; paintPills(); });
  });
  observer.observe(app.workspace.containerEl, { childList: true, subtree: true });

  const ref = app.workspace.on("file-open", load);
  window.__studyWikiTagColors = { version: TAG_COLOR_VERSION, style, observer, ref };
  load();
}

if (isStudyNote) {
  const bar = dv.el("div", "");
  bar.style.display = "flex";
  bar.style.gap = "8px";
  bar.style.flexWrap = "wrap";

  const readList = fm => toList(fm.reviewed).map(d => String(d).slice(0, 10)).filter(Boolean);

  // [복습 기록] 버튼: 누를 때마다 reviewed 목록에 오늘 날짜를 1회씩 추가합니다.
  const reviewBtn = bar.createEl("button", { text: `＋ 복습 기록 (${todayStr})` });
  reviewBtn.onclick = async e => {
    e.preventDefault();
    e.stopPropagation();
    await app.fileManager.processFrontMatter(file, fm => {
      // 노트를 연 채로 자정이 지나도 누른 순간의 날짜가 들어가도록, 클릭할 때 날짜를 다시 읽습니다.
      const now = dv.date("today").toFormat("yyyy-MM-dd");
      fm.reviewed = [...readList(fm), now].sort();
    });
  };

  // [마지막 기록 취소] 버튼: 가장 최근 복습 기록 1개를 지웁니다.
  if (reviews.length) {
    const last = lastReview.toFormat("yyyy-MM-dd");
    const undoBtn = bar.createEl("button", { text: `↶ 마지막 기록 취소 (${last})` });
    undoBtn.onclick = async e => {
      e.preventDefault();
      e.stopPropagation();
      await app.fileManager.processFrontMatter(file, fm => {
        const list = readList(fm).sort();
        list.pop();
        fm.reviewed = list;
      });
    };
  }

  // [코드 넣기], [수식 넣기] 버튼: Templater의 Template Hotkeys에 해당 템플릿이 등록되어 있어야 동작합니다.
  const TEMPLATE_BUTTONS = [
    ["</> 코드 넣기", "템플릿/코드 넣기.md"],
    ["∑ 수식 넣기", "템플릿/수식 넣기.md"],
  ];
  const missing = [];
  for (const [label, path] of TEMPLATE_BUTTONS) {
    const cmd = `templater-obsidian:${path}`;
    if (!app.commands.commands[cmd]) { missing.push(path); continue; }
    const btn = bar.createEl("button", { text: label });
    btn.onclick = e => {
      e.preventDefault();
      e.stopPropagation();
      app.commands.executeCommandById(cmd);
    };
  }
  if (missing.length) {
    dv.el("small", `버튼을 더 쓰려면 Templater 설정 → Template Hotkeys에 ${missing.map(m => `'${m}'`).join(", ")}를 추가하세요.`);
  }
}
