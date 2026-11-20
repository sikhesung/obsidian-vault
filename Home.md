# 학습 위키

> 공부한 내용은 `위키/<분류>/` 아래에 한 주제당 노트 하나로 기록합니다.
> 아래 버튼을 누르면 분류와 제목을 물어본 뒤, 오늘 날짜가 들어간 새 노트를 만들어 줍니다.

```dataviewjs
const templater = app.plugins.plugins["templater-obsidian"];
const template = app.vault.getAbstractFileByPath("템플릿/학습 노트.md");
if (!templater) {
  dv.paragraph("새 노트 버튼을 쓰려면 Templater 플러그인을 설치하고 켜 주세요.");
} else {
  const btn = dv.el("button", "＋ 새 학습 노트");
  btn.onclick = () => templater.templater.create_new_note_from_template(template, "위키");
}
```

## 복습이 필요한 노트

학습한 지 **7일 이상** 지난 노트를 기간별로 나눠 보여줍니다.

```dataviewjs
// 기간 구간: [이름, 최소 일수, 최대 일수(미포함)]
const BUCKETS = [
  ["1년 이상", 365, Infinity],
  ["30일 이상", 30, 365],
  ["14일 이상", 14, 30],
  ["7일 이상", 7, 14],
];
const today = dv.date("today");
const days = d => Math.round((today - d) / 86400000);
const toList = v => v == null ? [] : Array.isArray(v) ? v : typeof v.array === "function" ? v.array() : [v];
const reviewsOf = p => toList(p.reviewed).map(d => dv.date(d)).filter(d => d && d.isValid).sort((a, b) => b - a);
const categoryOf = p => p.file.folder.replace(/^위키\/?/, "") || "(미분류)";

const rows = dv.pages('"위키"')
  .where(p => p.studied)
  .map(p => {
    const reviews = reviewsOf(p);
    const last = reviews[0] ?? dv.date(p.studied); // 가장 최근 복습일, 없으면 처음 공부한 날
    return { p, last, count: reviews.length, gap: days(last) };
  })
  .where(r => r.gap >= BUCKETS[BUCKETS.length - 1][1])
  .sort(r => r.gap, "desc")
  .array();

if (rows.length === 0) {
  dv.paragraph("복습할 노트가 없습니다.");
} else {
  dv.paragraph(`복습이 필요한 노트 **${rows.length}개**`);

  // 구간별 펼침 상태를 기억합니다. (Dataview가 화면을 새로 그려도 유지)
  const STATE_KEY = "study-wiki:home:open-review-buckets";
  const loadOpen = () => { try { return new Set(JSON.parse(localStorage.getItem(STATE_KEY) ?? "[]")); } catch { return new Set(); } };
  const saveOpen = set => { try { localStorage.setItem(STATE_KEY, JSON.stringify([...set])); } catch {} };
  const openSet = loadOpen();

  const root = dv.container;
  const toolbar = root.createEl("div");
  toolbar.style.cssText = "display:flex;gap:8px;margin-bottom:8px;";
  const allDetails = [];
  const setAll = open => {
    for (const d of allDetails) d.open = open;
    if (open) BUCKETS.forEach(b => openSet.add(b[0])); else openSet.clear();
    saveOpen(openSet);
  };
  toolbar.createEl("button", { text: "모두 펼치기" }).onclick = () => setAll(true);
  toolbar.createEl("button", { text: "모두 접기" }).onclick = () => setAll(false);

  for (const [name, min, max] of BUCKETS) {
    const inBucket = rows.filter(r => r.gap >= min && r.gap < max);

    const details = root.createEl("details");
    details.style.cssText = "margin:6px 0;border:1px solid var(--background-modifier-border);border-radius:8px;padding:4px 12px;";
    details.open = openSet.has(name);
    details.addEventListener("toggle", () => {
      if (details.open) openSet.add(name); else openSet.delete(name);
      saveOpen(openSet);
    });
    allDetails.push(details);

    const summary = details.createEl("summary");
    summary.style.cssText = "cursor:pointer;padding:4px 0;font-weight:600;";
    summary.setText(`${name}  ·  ${inBucket.length}개`);
    if (inBucket.length === 0) summary.style.opacity = "0.5";

    if (inBucket.length === 0) {
      details.createEl("p", { text: "해당하는 노트가 없습니다." });
      continue;
    }
    const table = details.createEl("table", { cls: "table-view-table" });
    table.style.width = "100%";
    const head = table.createEl("thead").createEl("tr");
    for (const h of ["노트", "분류", "마지막 학습", "복습 횟수", "지난 일수"]) head.createEl("th", { text: h });
    const body = table.createEl("tbody");
    for (const r of inBucket) {
      const tr = body.createEl("tr");
      const link = tr.createEl("td").createEl("a", { text: r.p.file.name, cls: "internal-link", href: r.p.file.path });
      link.onclick = e => {
        e.preventDefault();
        app.workspace.openLinkText(r.p.file.path, dv.currentFilePath, e.ctrlKey || e.metaKey);
      };
      tr.createEl("td", { text: categoryOf(r.p) });
      tr.createEl("td", { text: r.last.toFormat("yyyy-MM-dd") });
      tr.createEl("td", { text: `${r.count}회` });
      tr.createEl("td", { text: `${r.gap}일` });
    }
  }
}
```

## 전체 학습 기록

```dataviewjs
const today = dv.date("today");
const days = d => Math.round((today - d) / 86400000);
const toList = v => v == null ? [] : Array.isArray(v) ? v : typeof v.array === "function" ? v.array() : [v];
const reviewsOf = p => toList(p.reviewed).map(d => dv.date(d)).filter(d => d && d.isValid).sort((a, b) => b - a);
const REVIEW_AFTER = 7; // 이 일수 이상 지나면 "복습 필요"로 셉니다

// 분류별 펼침 상태를 기억합니다. (Dataview가 화면을 새로 그려도 유지)
const STATE_KEY = "study-wiki:home:open-categories";
const loadOpen = () => { try { return new Set(JSON.parse(localStorage.getItem(STATE_KEY) ?? "[]")); } catch { return new Set(); } };
const saveOpen = set => { try { localStorage.setItem(STATE_KEY, JSON.stringify([...set])); } catch {} };
const openSet = loadOpen();

const groups = dv.pages('"위키"')
  .where(p => p.studied)
  .groupBy(p => p.file.folder.replace(/^위키\/?/, "") || "(미분류)")
  .sort(g => g.key);

const root = dv.container;
const toolbar = root.createEl("div");
toolbar.style.cssText = "display:flex;gap:8px;margin-bottom:8px;";
const allDetails = [];
const setAll = open => {
  for (const d of allDetails) d.open = open;
  if (open) groups.forEach(g => openSet.add(g.key)); else openSet.clear();
  saveOpen(openSet);
};
toolbar.createEl("button", { text: "모두 펼치기" }).onclick = () => setAll(true);
toolbar.createEl("button", { text: "모두 접기" }).onclick = () => setAll(false);

for (const g of groups) {
  const rows = g.rows
    .map(p => {
      const studied = dv.date(p.studied);
      const reviews = reviewsOf(p);
      const base = reviews[0] ?? studied;
      return { p, studied, last: reviews[0], count: reviews.length, gap: days(base) };
    })
    .sort((a, b) => b.studied - a.studied)
    .array();
  const due = rows.filter(r => r.gap >= REVIEW_AFTER).length;

  const details = root.createEl("details");
  details.style.cssText = "margin:6px 0;border:1px solid var(--background-modifier-border);border-radius:8px;padding:4px 12px;";
  details.open = openSet.has(g.key);
  details.addEventListener("toggle", () => {
    if (details.open) openSet.add(g.key); else openSet.delete(g.key);
    saveOpen(openSet);
  });
  allDetails.push(details);

  const summary = details.createEl("summary");
  summary.style.cssText = "cursor:pointer;padding:4px 0;font-weight:600;";
  summary.setText(`${g.key}  ·  ${rows.length}개` + (due ? `  ·  복습 필요 ${due}개` : ""));

  const table = details.createEl("table", { cls: "table-view-table" });
  table.style.width = "100%";
  const head = table.createEl("thead").createEl("tr");
  for (const h of ["노트", "공부한 날", "마지막 복습", "경과", "복습 횟수"]) head.createEl("th", { text: h });
  const body = table.createEl("tbody");
  for (const r of rows) {
    const tr = body.createEl("tr");
    const link = tr.createEl("td").createEl("a", { text: r.p.file.name, cls: "internal-link", href: r.p.file.path });
    link.onclick = e => {
      e.preventDefault();
      app.workspace.openLinkText(r.p.file.path, dv.currentFilePath, e.ctrlKey || e.metaKey);
    };
    tr.createEl("td", { text: r.studied.toFormat("yyyy-MM-dd") });
    tr.createEl("td", { text: r.last ? r.last.toFormat("yyyy-MM-dd") : "-" });
    tr.createEl("td", { text: `${r.gap}일 지남` + (r.gap >= REVIEW_AFTER ? " ⚠" : "") });
    tr.createEl("td", { text: `${r.count}회` });
  }
}

if (groups.length === 0) dv.paragraph("아직 학습 노트가 없습니다.");
```

## 복습 로그

노트의 **복습 기록** 버튼을 누를 때마다 한 줄씩 쌓입니다.

```dataviewjs
const today = dv.date("today");
const days = d => Math.round((today - d) / 86400000);
const toList = v => v == null ? [] : Array.isArray(v) ? v : typeof v.array === "function" ? v.array() : [v];

const categoryOf = p => p.file.folder.replace(/^위키\/?/, "") || "(미분류)";

// 노트별 복습 기록을 한 줄씩 펼치고, 몇 번째 복습인지(회차)를 붙입니다.
const log = [];
for (const p of dv.pages('"위키"').where(p => p.studied)) {
  const reviews = toList(p.reviewed).map(d => dv.date(d)).filter(d => d && d.isValid).sort((a, b) => a - b);
  reviews.forEach((d, i) => {
    log.push({ d, p, cat: categoryOf(p), n: i + 1 });
  });
}
log.sort((a, b) => b.d - a.d || b.n - a.n);

const within = (rows, n) => rows.filter(r => days(r.d) < n).length;
dv.paragraph(`총 **${log.length}회** · 오늘 ${within(log, 1)}회 · 최근 7일 ${within(log, 7)}회 · 최근 30일 ${within(log, 30)}회`);

if (log.length === 0) {
  dv.paragraph("아직 복습 기록이 없습니다.");
} else {
  // 분류별 펼침 상태를 기억합니다. (Dataview가 화면을 새로 그려도 유지)
  const STATE_KEY = "study-wiki:home:open-review-categories";
  const loadOpen = () => { try { return new Set(JSON.parse(localStorage.getItem(STATE_KEY) ?? "[]")); } catch { return new Set(); } };
  const saveOpen = set => { try { localStorage.setItem(STATE_KEY, JSON.stringify([...set])); } catch {} };
  const openSet = loadOpen();

  const cats = [...new Set(log.map(r => r.cat))].sort();
  const root = dv.container;

  const toolbar = root.createEl("div");
  toolbar.style.cssText = "display:flex;gap:8px;margin-bottom:8px;";
  const allDetails = [];
  const setAll = open => {
    for (const d of allDetails) d.open = open;
    if (open) cats.forEach(c => openSet.add(c)); else openSet.clear();
    saveOpen(openSet);
  };
  toolbar.createEl("button", { text: "모두 펼치기" }).onclick = () => setAll(true);
  toolbar.createEl("button", { text: "모두 접기" }).onclick = () => setAll(false);

  for (const cat of cats) {
    const rows = log.filter(r => r.cat === cat);

    const details = root.createEl("details");
    details.style.cssText = "margin:6px 0;border:1px solid var(--background-modifier-border);border-radius:8px;padding:4px 12px;";
    details.open = openSet.has(cat);
    details.addEventListener("toggle", () => {
      if (details.open) openSet.add(cat); else openSet.delete(cat);
      saveOpen(openSet);
    });
    allDetails.push(details);

    const summary = details.createEl("summary");
    summary.style.cssText = "cursor:pointer;padding:4px 0;font-weight:600;";
    summary.setText(cat);

    const table = details.createEl("table", { cls: "table-view-table" });
    table.style.width = "100%";
    const head = table.createEl("thead").createEl("tr");
    for (const h of ["복습한 날", "노트", "회차"]) head.createEl("th", { text: h });
    const body = table.createEl("tbody");
    for (const r of rows.slice(0, 50)) {
      const tr = body.createEl("tr");
      tr.createEl("td", { text: `${r.d.toFormat("yyyy-MM-dd")} (${days(r.d)}일 전)` });
      const link = tr.createEl("td").createEl("a", { text: r.p.file.name, cls: "internal-link", href: r.p.file.path });
      link.onclick = e => {
        e.preventDefault();
        app.workspace.openLinkText(r.p.file.path, dv.currentFilePath, e.ctrlKey || e.metaKey);
      };
      tr.createEl("td", { text: `${r.n}회차` });
    }
    if (rows.length > 50) details.createEl("small", { text: `최근 50개만 표시합니다. (전체 ${rows.length}회)` });
  }
}
```

## 최근 변경

최근 **30일** 동안 수정한 노트를 수정한 날짜별로 나눠 보여줍니다.

```dataviewjs
const RECENT_DAYS = 30; // 이 기간 안에 수정한 노트만 보여줍니다
const today = dv.date("today");
const days = d => Math.round((today - d.startOf("day")) / 86400000);
const categoryOf = p => p.file.folder.replace(/^위키\/?/, "") || "(미분류)";

const pages = dv.pages('"위키"')
  .where(p => days(p.file.mtime) < RECENT_DAYS)
  .sort(p => p.file.mtime, "desc")
  .array();

if (pages.length === 0) {
  dv.paragraph(`최근 ${RECENT_DAYS}일 동안 수정한 노트가 없습니다.`);
} else {
  // 날짜별 펼침 상태를 기억합니다. 저장된 상태가 없으면 가장 최근 날짜만 펼칩니다.
  const STATE_KEY = "study-wiki:home:open-recent-days";
  const loadOpen = () => { try { const v = localStorage.getItem(STATE_KEY); return v == null ? null : new Set(JSON.parse(v)); } catch { return null; } };
  const saveOpen = set => { try { localStorage.setItem(STATE_KEY, JSON.stringify([...set])); } catch {} };

  const dates = [...new Set(pages.map(p => p.file.mtime.toFormat("yyyy-MM-dd")))];
  const openSet = loadOpen() ?? new Set([dates[0]]);

  const root = dv.container;
  const toolbar = root.createEl("div");
  toolbar.style.cssText = "display:flex;gap:8px;margin-bottom:8px;";
  const allDetails = [];
  const setAll = open => {
    for (const d of allDetails) d.open = open;
    if (open) dates.forEach(d => openSet.add(d)); else openSet.clear();
    saveOpen(openSet);
  };
  toolbar.createEl("button", { text: "모두 펼치기" }).onclick = () => setAll(true);
  toolbar.createEl("button", { text: "모두 접기" }).onclick = () => setAll(false);

  for (const date of dates) {
    const rows = pages.filter(p => p.file.mtime.toFormat("yyyy-MM-dd") === date);

    const details = root.createEl("details");
    details.style.cssText = "margin:6px 0;border:1px solid var(--background-modifier-border);border-radius:8px;padding:4px 12px;";
    details.open = openSet.has(date);
    details.addEventListener("toggle", () => {
      if (details.open) openSet.add(date); else openSet.delete(date);
      saveOpen(openSet);
    });
    allDetails.push(details);

    const summary = details.createEl("summary");
    summary.style.cssText = "cursor:pointer;padding:4px 0;font-weight:600;";
    summary.setText(`${date}  ·  ${rows.length}개`);

    const table = details.createEl("table", { cls: "table-view-table" });
    table.style.width = "100%";
    const head = table.createEl("thead").createEl("tr");
    for (const h of ["노트", "분류", "수정 시각"]) head.createEl("th", { text: h });
    const body = table.createEl("tbody");
    for (const p of rows) {
      const tr = body.createEl("tr");
      const link = tr.createEl("td").createEl("a", { text: p.file.name, cls: "internal-link", href: p.file.path });
      link.onclick = e => {
        e.preventDefault();
        app.workspace.openLinkText(p.file.path, dv.currentFilePath, e.ctrlKey || e.metaKey);
      };
      tr.createEl("td", { text: categoryOf(p) });
      tr.createEl("td", { text: p.file.mtime.toFormat("HH:mm") });
    }
  }
}
```

test