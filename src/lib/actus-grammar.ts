/**
 * Actus syntax highlighting grammar and deterministic tokenizer.
 *
 * Token classes:
 * - role-erg    : erg
 * - role-abs    : abs
 * - role-ins    : ins
 * - role-dat    : dat
 * - keyword     : verb enum struct pack return if else case for while break
 *                 continue as import open let match
 * - type        : Int Bool Char String Buffer Array Arena Option Result Map Usize
 *                 u8 u16 u32 u64 i8 i16 i32 i64 f32 f64 Void, and any identifier
 *                 starting with an uppercase letter
 * - function    : identifier directly followed by "("
 * - number      : integer and float literals including suffixes
 * - doc         : """ ... """ blocks and # comments
 * - operator    : -> => = + - * / % +% -% *% +| -| *| == != < > <= >= && || ?
 * - punctuation : ( ) { } [ ] , ; : . -> plain text
 */

export type ActusRole = "erg" | "abs" | "ins" | "dat";

export type ActusTokenKind =
  | "role"
  | "keyword"
  | "type"
  | "function"
  | "literal"
  | "doc"
  | "operator"
  | "plain";

export interface ActusToken {
  kind: ActusTokenKind;
  value: any;
  text: string;
  role?: ActusRole;
}

export const actusTextMateGrammar = {
  id: "actus",
  name: "actus",
  scopeName: "source.actus",
  patterns: [
    {
      name: "comment.block.documentation.actus",
      match: '"""[\\s\\S]*?"""|#[^\\n]*',
    },
    {
      name: "keyword.other.role.erg.actus",
      match: "\\berg\\b",
    },
    {
      name: "keyword.other.role.abs.actus",
      match: "\\babs\\b",
    },
    {
      name: "keyword.other.role.ins.actus",
      match: "\\bins\\b",
    },
    {
      name: "keyword.other.role.dat.actus",
      match: "\\bdat\\b",
    },
    {
      name: "keyword.control.actus",
      match:
        "\\b(?:verb|enum|struct|pack|return|if|else|case|for|while|break|continue|as|import|open|let|match)\\b",
    },
    {
      name: "entity.name.type.actus",
      match:
        "\\b(?:Int|Bool|Char|String|Buffer|Array|Arena|Option|Result|Map|Usize|u8|u16|u32|u64|i8|i16|i32|i64|f32|f64|Void|[A-Z][A-Za-z0-9_]*)\\b",
    },
    {
      name: "entity.name.function.actus",
      match: "\\b[a-z_][A-Za-z0-9_]*(?=\\()",
    },
    {
      name: "constant.numeric.actus",
      match:
        "\\b\\d+(?:_\\d+)*(?:\\.\\d+(?:_\\d+)*)?(?:u8|u16|u32|u64|usize|i8|i16|i32|i64|isize|f32|f64)?\\b",
    },
    {
      name: "keyword.operator.actus",
      match:
        "->|=>|\\+%|-%|\\*%|\\+\\||-\\||\\*\\||==|!=|<=|>=|&&|\\|\\||[=+\\-*/%<>?]",
    },
  ],
} as const;

const ROLES = new Set<string>(["erg", "abs", "ins", "dat"]);

const KEYWORDS = new Set<string>([
  "verb",
  "enum",
  "struct",
  "pack",
  "return",
  "if",
  "else",
  "case",
  "for",
  "while",
  "break",
  "continue",
  "as",
  "import",
  "open",
  "let",
  "match",
]);

const TYPES = new Set<string>([
  "Int",
  "Bool",
  "Char",
  "String",
  "Buffer",
  "Array",
  "Arena",
  "Option",
  "Result",
  "Map",
  "Usize",
  "u8",
  "u16",
  "u32",
  "u64",
  "i8",
  "i16",
  "i32",
  "i64",
  "f32",
  "f64",
  "Void",
]);

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createStyledNode(className: string, text: string): any {
  const render = () => {
    if (typeof document !== "undefined") {
      const span = document.createElement("span");
      span.className = className;
      span.textContent = text;
      return span;
    }
    return { t: `<span class="${className}">${escapeHtml(text)}</span>` };
  };
  render.toString = () => text;
  return render;
}

const TOKEN_REGEX =
  /("""[\s\S]*?"""|#[^\n]*)|(\b\d+(?:_\d+)*(?:\.\d+(?:_\d+)*)?(?:u8|u16|u32|u64|usize|i8|i16|i32|i64|isize|f32|f64)?\b)|(->|=>|\+%|-%|\*%|\+\||-\||\*\||==|!=|<=|>=|&&|\|\||[=+\-*/%<>?])|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

let observerInstalled = false;

function ensureActusObserver(): void {
  if (observerInstalled || typeof window === "undefined" || typeof document === "undefined") {
    return;
  }
  observerInstalled = true;
  const run = () => upgradeActusCodeBlocks(document);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    queueMicrotask(run);
  }
  const observer = new MutationObserver(() => upgradeActusCodeBlocks(document));
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

export function tokenizeActus(source: string): ActusToken[] {
  ensureActusObserver();
  const tokens: ActusToken[] = [];
  let lastIndex = 0;

  for (const match of source.matchAll(TOKEN_REGEX)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      const plain = source.slice(lastIndex, index);
      tokens.push({ kind: "plain", value: plain, text: plain });
    }

    const full = match[0];
    const [doc, num, op, ident] = [match[1], match[2], match[3], match[4]];

    if (doc !== undefined) {
      tokens.push({ kind: "doc", value: full, text: full });
    } else if (num !== undefined) {
      tokens.push({ kind: "literal", value: full, text: full });
    } else if (op !== undefined) {
      tokens.push({
        kind: "operator",
        value: createStyledNode("actus-tok-op", full),
        text: full,
      });
    } else if (ident !== undefined) {
      const nextChar = source[index + full.length];
      if (ROLES.has(ident)) {
        tokens.push({
          kind: "role",
          value: full,
          text: full,
          role: ident as ActusRole,
        });
      } else if (KEYWORDS.has(ident)) {
        tokens.push({ kind: "keyword", value: full, text: full });
      } else if (TYPES.has(ident) || /^[A-Z]/.test(ident)) {
        tokens.push({ kind: "type", value: full, text: full });
      } else if (nextChar === "(") {
        tokens.push({
          kind: "function",
          value: createStyledNode("actus-tok-fn", full),
          text: full,
        });
      } else {
        tokens.push({ kind: "plain", value: full, text: full });
      }
    } else {
      tokens.push({ kind: "plain", value: full, text: full });
    }

    lastIndex = index + full.length;
  }

  if (lastIndex < source.length) {
    const tail = source.slice(lastIndex);
    tokens.push({ kind: "plain", value: tail, text: tail });
  }

  return tokens;
}

export function highlightActusHtml(source: string): string {
  return tokenizeActus(source)
    .map((tok) => {
      const escaped = escapeHtml(tok.text);
      switch (tok.kind) {
        case "role":
          return `<span class="actus-tok-role" data-role="${tok.role}">${escaped}</span>`;
        case "keyword":
          return `<span class="actus-tok-kw">${escaped}</span>`;
        case "type":
          return `<span class="actus-tok-type">${escaped}</span>`;
        case "function":
          return `<span class="actus-tok-fn">${escaped}</span>`;
        case "literal":
          return `<span class="actus-tok-lit">${escaped}</span>`;
        case "doc":
          return `<span class="actus-tok-doc">${escaped}</span>`;
        case "operator":
          return `<span class="actus-tok-op">${escaped}</span>`;
        default:
          return escaped;
      }
    })
    .join("");
}

const ACTUS_SIGNATURE_RE = /\b(?:verb|erg|abs|ins|dat)\b/;

export function upgradeActusCodeBlocks(root: ParentNode = document): void {
  const codeNodes = root.querySelectorAll<HTMLElement>(
    "pre code.language-actus, pre[data-lang='actus'] code, pre code.language-text"
  );
  codeNodes.forEach((codeEl) => {
    if (codeEl.dataset.actusHighlighted === "true") return;
    const raw =
      codeEl.closest("pre")?.getAttribute("data-code") ||
      codeEl.textContent ||
      "";
    const isExplicitActus =
      codeEl.classList.contains("language-actus") ||
      codeEl.closest("pre")?.getAttribute("data-lang") === "actus";
    if (!isExplicitActus && !ACTUS_SIGNATURE_RE.test(raw)) return;

    codeEl.innerHTML = highlightActusHtml(raw);
    codeEl.dataset.actusHighlighted = "true";
  });
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  const run = () => upgradeActusCodeBlocks(document);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    queueMicrotask(run);
  }
  const observer = new MutationObserver(() => upgradeActusCodeBlocks(document));
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

