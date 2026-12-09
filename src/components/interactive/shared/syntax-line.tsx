import { For, type Component } from "solid-js";
import { tokenizeActus } from "@/lib/actus-grammar";

export type SyntaxLang = "actus" | "rust" | "c" | "zig" | "go";

interface SimpleToken {
  kind: "plain" | "keyword" | "type" | "literal" | "comment" | "role";
  value: string;
  role?: string;
}

const KEYWORDS: Record<Exclude<SyntaxLang, "actus">, Set<string>> = {
  rust: new Set(["fn", "let", "mut", "if", "else", "return", "match", "pub", "struct"]),
  c: new Set(["void", "int", "if", "else", "return", "const", "struct"]),
  zig: new Set(["fn", "const", "var", "if", "else", "return", "try", "error", "void"]),
  go: new Set(["func", "var", "if", "else", "return", "nil", "error", "struct"]),
};

const TYPES = new Set([
  "u8", "i8", "u16", "i16", "u32", "i32", "u64", "i64", "usize", "byte", "str",
  "uint8_t", "int64_t", "Counter", "Vec", "Result", "Ok", "Err", "Allocator",
]);

function tokenizeGeneric(lang: Exclude<SyntaxLang, "actus">, line: string): SimpleToken[] {
  const kw = KEYWORDS[lang];
  const tokens: SimpleToken[] = [];
  const pattern = /(\/\/.*$|\/\*.*?\*\/|"(?:\\.|[^"\\])*"|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  let last = 0;
  for (const match of line.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > last) {
      tokens.push({ kind: "plain", value: line.slice(last, start) });
    }
    const text = match[0];
    if (text.startsWith("//") || text.startsWith("/*")) {
      tokens.push({ kind: "comment", value: text });
    } else if (text.startsWith('"') || /^\d/.test(text)) {
      tokens.push({ kind: "literal", value: text });
    } else if (kw.has(text)) {
      tokens.push({ kind: "keyword", value: text });
    } else if (TYPES.has(text)) {
      tokens.push({ kind: "type", value: text });
    } else {
      tokens.push({ kind: "plain", value: text });
    }
    last = start + text.length;
  }

  if (last < line.length) {
    tokens.push({ kind: "plain", value: line.slice(last) });
  }
  return tokens;
}

function tokenizeLine(lang: SyntaxLang, line: string): SimpleToken[] {
  if (lang === "actus") {
    return tokenizeActus(line).map((t) => ({
      kind: t.kind === "doc" ? "comment" : (t.kind as SimpleToken["kind"]),
      value: t.value,
      role: t.role,
    }));
  }
  return tokenizeGeneric(lang, line);
}

export interface SyntaxLineProps {
  lang: SyntaxLang;
  text: string;
}

export const SyntaxLine: Component<SyntaxLineProps> = (props) => {
  const tokens = () => tokenizeLine(props.lang, props.text);

  return (
    <For each={tokens()}>
      {(token) => {
        if (token.kind === "role" && token.role) {
          return <span class="actus-tok-role" data-role={token.role}>{token.value}</span>;
        }
        if (token.kind === "keyword") return <span class="actus-tok-kw">{token.value}</span>;
        if (token.kind === "type") return <span class="actus-tok-type">{token.value}</span>;
        if (token.kind === "literal") return <span class="actus-tok-lit">{token.value}</span>;
        if (token.kind === "comment") return <span class="actus-tok-doc">{token.value}</span>;
        return <>{token.value}</>;
      }}
    </For>
  );
};
