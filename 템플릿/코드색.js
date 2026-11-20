// 읽기 화면의 C 코드 블록을 '수정 화면'과 같은 규칙으로 다시 칠합니다.
//
// 수정 화면(CodeMirror의 C 모드)과 읽기 화면(Prism)은 코드를 나누는 방식이 달라서
// 함수 이름, struct 이름, 변수 이름의 색이 서로 다르게 나옵니다.
// 이 파일은 읽기 화면의 ```c 코드 블록을 수정 화면과 같은 규칙으로 다시 나누고,
// Blue Topaz가 수정 화면에 쓰는 색 변수(--code-*)로 칠합니다.
//   - struct 뒤의 이름, 맨 바깥에서 정의·선언하는 함수 이름 → --code-function
//   - 함수 호출 이름, 변수 이름                              → --code-variable
//   - 같은 줄에서 앞의 변수와 한 칸(공백·점·연산자 등)을 두고 이어지는 변수
//                                                            → --code-variable-2, -3 (Blue Topaz 규칙)
//   - 자료형(int, double …)과 자료형 뒤의 *                 → --code-keyword
//
// 경과일.js에서 불러오며, Obsidian을 켠 뒤 처음 한 번만 등록됩니다.
const CODE_SYNC_VERSION = 1;
const prev = window.__studyWikiCodeSync;
if (!prev || prev.version !== CODE_SYNC_VERSION) {
  prev?.observer?.disconnect();

  const KEYWORDS = new Set(("auto if break case register continue return default do sizeof static else " +
    "struct switch extern typedef union for goto while enum const volatile inline restrict asm fortran").split(" "));
  const DEF_KEYWORDS = new Set(["struct", "enum", "union"]);
  const TYPES = new Set("int long char short double float unsigned signed void bool".split(" "));
  const ATOMS = new Set(["NULL", "true", "false"]);
  const isType = w => TYPES.has(w) || /.+_t$/.test(w);

  const COLOR = {
    keyword: "--code-keyword", type: "--code-keyword", def: "--code-function",
    variable: "--code-variable", variable2: "--code-variable-2", variable3: "--code-variable-3",
    operator: "--code-operator", atom: "--code-atom", number: "--code-value",
    string: "--code-string", comment: "--code-comment", meta: "--code-meta",
  };

  // 한 줄을 수정 화면(CodeMirror C 모드)과 같은 기준으로 나눕니다.
  const tokenizeLine = (line, st) => {
    const items = [];
    const push = (text, style) => {
      const last = items[items.length - 1];
      if (!style && last && !last.style) last.text += text; // 색 없는 조각은 하나로 합침
      else items.push({ text, style });
    };
    if (st.inMeta) { // 줄 끝이 \ 로 이어지는 전처리 줄
      st.inMeta = /\\\s*$/.test(line);
      push(line, "meta");
      return items;
    }
    st.startOfLine = true;
    let pos = 0;
    while (pos < line.length) {
      const ch = line[pos];
      if (/\s/.test(ch)) {
        const m = /^\s+/.exec(line.slice(pos));
        push(m[0], null);
        pos += m[0].length;
        continue;
      }
      if (st.inComment) {
        const end = line.indexOf("*/", pos);
        const stop = end < 0 ? line.length : end + 2;
        if (end >= 0) st.inComment = false;
        push(line.slice(pos, stop), "comment");
        pos = stop;
        continue;
      }
      const start = pos;
      let style = null, curPunc = null, isDef = false;
      if (ch === "#" && st.startOfLine) {
        st.inMeta = /\\\s*$/.test(line);
        push(line.slice(pos), "meta");
        break;
      } else if (ch === "*" && st.prevToken === "type") {
        pos++; style = "type"; // 자료형 뒤의 * 는 자료형으로 봄
      } else if (ch === '"' || ch === "'") {
        pos++;
        while (pos < line.length) {
          if (line[pos] === "\\") { pos += 2; continue; }
          if (line[pos++] === ch) break;
        }
        style = "string";
      } else if (/[\d.]/.test(ch) && /^(?:0x[a-f\d]+|0b[01]+|(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)(u|ll?|l|f)?/i.test(line.slice(pos))) {
        pos += /^(?:0x[a-f\d]+|0b[01]+|(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)(u|ll?|l|f)?/i.exec(line.slice(pos))[0].length;
        style = "number";
      } else if (/[\[\]{}(),;:.]/.test(ch)) {
        pos++; curPunc = ch;
      } else if (ch === "/" && line[pos + 1] === "*") {
        const end = line.indexOf("*/", pos + 2);
        const stop = end < 0 ? line.length : end + 2;
        if (end < 0) st.inComment = true;
        push(line.slice(pos, stop), "comment");
        pos = stop;
        continue; // 주석은 앞 토큰 정보를 바꾸지 않음
      } else if (ch === "/" && line[pos + 1] === "/") {
        push(line.slice(pos), "comment");
        break;
      } else if (/[+\-*&%=<>!?|\/]/.test(ch)) {
        pos++;
        while (pos < line.length && !/^\/[\/*]/.test(line.slice(pos)) && /[+\-*&%=<>!?|\/]/.test(line[pos])) pos++;
        style = "operator";
      } else if (/[\w$¡-￿]/.test(ch)) {
        while (pos < line.length && /[\w$¡-￿]/.test(line[pos])) pos++;
        const w = line.slice(start, pos);
        if (KEYWORDS.has(w)) { style = "keyword"; isDef = DEF_KEYWORDS.has(w); }
        else if (isType(w)) style = "type";
        else if (ATOMS.has(w)) style = "atom";
        else style = "variable";
      } else {
        pos++;
      }

      if (curPunc === "{") st.depth++;
      if (curPunc === "}") st.depth = Math.max(0, st.depth - 1);

      // struct 뒤의 이름, 맨 바깥에서 "자료형 이름(" 형태로 정의·선언하는 함수 이름 → 정의(def)
      if (style === "variable") {
        const before = line.slice(0, start);
        const typeBefore = st.prevToken === "variable" || st.prevToken === "type" ||
          /\S(?:[^- ]>|[*\]])\s*$|\*$/.test(before);
        if (st.prevToken === "def" || (typeBefore && st.depth === 0 && /^\s*\(/.test(line.slice(pos)))) style = "def";
      }
      st.startOfLine = false;
      st.prevToken = isDef ? "def" : (style || curPunc);
      push(line.slice(start, pos), style);
    }
    return items;
  };

  const paintBlock = code => {
    const text = code.textContent.replace(/\n$/, "");
    const st = { depth: 0, prevToken: null, inComment: false, inMeta: false, startOfLine: true };
    const frag = document.createDocumentFragment();
    text.split("\n").forEach((line, i) => {
      if (i > 0) frag.appendChild(document.createTextNode("\n"));
      const items = tokenizeLine(line, st);
      items.forEach((it, k) => {
        let key = it.style;
        // Blue Topaz 규칙: 변수 + (조각 하나) + 변수 → variable-2, 한 번 더 이어지면 variable-3
        if (key === "variable" && k >= 2 && items[k - 2].style === "variable") {
          key = k >= 4 && items[k - 4].style === "variable" ? "variable3" : "variable2";
        }
        const span = document.createElement("span");
        span.textContent = it.text;
        span.style.color = key ? `var(${COLOR[key]})` : "var(--code-normal)";
        frag.appendChild(span);
      });
    });
    code.replaceChildren(frag);
    code.dataset.studyCodeSync = "1";
  };

  const run = () => {
    document.querySelectorAll(
      ':is(.markdown-reading-view, .markdown-preview-view, .markdown-rendered) pre:is(.language-c, .language-h) > code:not([data-study-code-sync])'
    ).forEach(code => {
      try { paintBlock(code); } catch (err) { console.warn("[학습 위키] 코드 색 맞추기 실패", err); }
    });
  };

  let pending = false;
  const observer = new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; run(); });
  });
  observer.observe(app.workspace.containerEl, { childList: true, subtree: true });
  window.__studyWikiCodeSync = { version: CODE_SYNC_VERSION, observer };
  run();
}
