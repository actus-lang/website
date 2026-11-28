/**
 * Actus syntax highlighting grammar and deterministic tokenizer.
 *
 * The word lists below follow the Actus 0.2.1 lexer: the keyword table
 * `keyword_or_identifier` in `src/lexer/scanner/identifiers.rs`, the literal
 * rules in `src/lexer/scanner/literals.rs` and the operator rules in
 * `src/lexer/scanner/tokens.rs`. The TextMate grammar and the tokenizer are
 * built from the same pieces, so they cannot drift apart.
 *
 * Token classes:
 * - role-erg    : erg
 * - role-abs    : abs
 * - role-ins    : ins
 * - role-dat    : dat
 * - keyword     : verb extern unsafe ref drop return loop break continue
 *                 struct pack serialize enum role perform const dynamic meta
 *                 open import for repeat in case as if else, a lone `_`, and
 *                 `unit` right after `open` (a contextual word)
 * - type        : Int Bool String Buffer Array Map Arena Option Result Region
 *                 Usize Void VolatileAddress VolatileWriteAddress f32 f64,
 *                 u1..u128 and i1..i128, and any identifier starting with an
 *                 uppercase letter
 * - function    : identifier directly followed by "("
 * - literal     : true false, integers (decimal, or hexadecimal with 0x or
 *                 0X; both take a suffix u1..u128 or i1..i128, as in 255u8
 *                 and 0xFFu8), floats (1.5, 1.5f32, 1.5f64) and "strings"
 * - doc         : """ ... """ blocks and # comments
 * - operator    : -> => .. = += -= *= /= %= &= |= ^= <<= >>= + - * / % +% -% *%
 *                 +| -| *| (and their = forms) == != < > <= >= && || & | ^ ~
 *                 << >> ! ?
 * - punctuation : ( ) { } [ ] , ; : :: . plain text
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

const ROLE_WORDS = ["erg", "abs", "ins", "dat"] as const;

/** Every keyword of the lexer except the roles, `true`, `false` and `_`. */
const KEYWORD_WORDS = [
  "verb",
  "extern",
  "unsafe",
  "ref",
  "drop",
  "return",
  "loop",
  "break",
  "continue",
  "struct",
  "pack",
  "serialize",
  "enum",
  "role",
  "perform",
  "const",
  "dynamic",
  "meta",
  "open",
  "import",
  "for",
  "repeat",
  "in",
  "case",
  "as",
  "if",
  "else",
] as const;

const BOOLEAN_WORDS = ["true", "false"] as const;

/** Named types. `u1..u128` and `i1..i128` are matched by INTEGER_TYPE. */
const TYPE_WORDS = [
  "Int",
  "Bool",
  "String",
  "Buffer",
  "Array",
  "Map",
  "Arena",
  "Option",
  "Result",
  "Region",
  "Usize",
  "Void",
  "VolatileAddress",
  "VolatileWriteAddress",
  "f32",
  "f64",
] as const;

// Regular expression sources shared by the TextMate grammar and the tokenizer.
const INTEGER_TYPE = "[ui](?:[1-9]|[1-9][0-9]|1[01][0-9]|12[0-8])";
const DOC_PATTERN = '"""[\\s\\S]*?"""|#[^\\n]*';
const STRING_PATTERN = '"(?:[^"\\\\\\n]|\\\\.)*"';
const NUMBER_PATTERN = `0[xX][0-9A-Fa-f]+(?:${INTEGER_TYPE})?|[0-9]+\\.[0-9]+(?:f32|f64)?|[0-9]+(?:${INTEGER_TYPE})?`;
const OPERATOR_PATTERN = [
  "<<=",
  ">>=",
  "\\+%=",
  "-%=",
  "\\*%=",
  "\\+\\|=",
  "-\\|=",
  "\\*\\|=",
  "\\+%",
  "-%",
  "\\*%",
  "\\+\\|",
  "-\\|",
  "\\*\\|",
  "->",
  "=>",
  "\\.\\.",
  "<<",
  ">>",
  "==",
  "!=",
  "<=",
  ">=",
  "&&",
  "\\|\\|",
  "\\+=",
  "-=",
  "\\*=",
  "/=",
  "%=",
  "&=",
  "\\|=",
  "\\^=",
  "[=+\\-*/%<>?!&|^~]",
].join("|");

const words = (list: readonly string[]) => `\\b(?:${list.join("|")})\\b`;

export const actusTextMateGrammar = {
  id: "actus",
  name: "actus",
  scopeName: "source.actus",
  patterns: [
    {
      name: "comment.block.documentation.actus",
      match: DOC_PATTERN,
    },
    {
      name: "string.quoted.double.actus",
      match: STRING_PATTERN,
    },
    ...ROLE_WORDS.map((role) => ({
      name: `keyword.other.role.${role}.actus`,
      match: `\\b${role}\\b`,
    })),
    {
      name: "keyword.control.actus",
      match: words(KEYWORD_WORDS),
    },
    {
      // `unit` is a keyword only between `open` and a name: `open unit name;`.
      name: "keyword.control.actus",
      match: "(?<=\\bopen )unit(?= +[A-Za-z_])",
    },
    {
      // A lone `_` is the wildcard pattern.
      name: "keyword.control.actus",
      match: "(?<![A-Za-z0-9_])_(?![A-Za-z0-9_])",
    },
    {
      name: "constant.language.boolean.actus",
      match: words(BOOLEAN_WORDS),
    },
    {
      name: "entity.name.type.actus",
      match: `\\b(?:${TYPE_WORDS.join("|")}|${INTEGER_TYPE}|[A-Z][A-Za-z0-9_]*)\\b`,
    },
    {
      name: "entity.name.function.actus",
      match: "\\b[a-z_][A-Za-z0-9_]*(?=\\()",
    },
    {
      name: "constant.numeric.actus",
      match: `\\b(?:${NUMBER_PATTERN})\\b`,
    },
    {
      name: "keyword.operator.actus",
      match: OPERATOR_PATTERN,
    },
  ],
};

const ROLES = new Set<string>(ROLE_WORDS);
const KEYWORDS = new Set<string>(KEYWORD_WORDS);
const BOOLEANS = new Set<string>(BOOLEAN_WORDS);
const TYPES = new Set<string>(TYPE_WORDS);
const INTEGER_TYPE_RE = new RegExp(`^${INTEGER_TYPE}$`);
const OPEN_BEFORE_RE = /(?:^|[^A-Za-z0-9_])open $/;
const NAME_AFTER_RE = /^ +[A-Za-z_]/;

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

const TOKEN_REGEX = new RegExp(
  `(${DOC_PATTERN})|(${STRING_PATTERN})|(\\b(?:${NUMBER_PATTERN})\\b)|(${OPERATOR_PATTERN})|(\\b[A-Za-z_][A-Za-z0-9_]*\\b)`,
  "g",
);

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
    const [doc, str, num, op, ident] = [match[1], match[2], match[3], match[4], match[5]];

    if (doc !== undefined) {
      tokens.push({ kind: "doc", value: full, text: full });
    } else if (str !== undefined || num !== undefined) {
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
      } else if (
        KEYWORDS.has(ident) ||
        ident === "_" ||
        (ident === "unit" &&
          OPEN_BEFORE_RE.test(source.slice(Math.max(0, index - 6), index)) &&
          NAME_AFTER_RE.test(source.slice(index + full.length)))
      ) {
        tokens.push({ kind: "keyword", value: full, text: full });
      } else if (BOOLEANS.has(ident)) {
        tokens.push({ kind: "literal", value: full, text: full });
      } else if (TYPES.has(ident) || INTEGER_TYPE_RE.test(ident) || /^[A-Z]/.test(ident)) {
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

