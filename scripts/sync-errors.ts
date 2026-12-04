import { readdir, readFile, rm, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

type ErrorCategoryId = "lexer-parser" | "ownership-types" | "modules-rules" | "strict-toolchain";

interface ErrorEntry {
  code: string;
  title: string;
  category: ErrorCategoryId;
  summary: string;
  body: string;
}

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_ROOT = path.resolve(SCRIPT_DIR, "..");

function resolveActusRepo(): string {
  const args = process.argv.slice(2);
  const sourceIdx = args.indexOf("--source");
  if (sourceIdx !== -1 && args[sourceIdx + 1]) {
    return path.resolve(args[sourceIdx + 1]);
  }
  if (process.env.ACTUS_REPO) {
    return path.resolve(process.env.ACTUS_REPO);
  }
  return path.resolve(WEBSITE_ROOT, "../actus");
}

function classifyCode(code: string): ErrorCategoryId {
  const num = Number.parseInt(code.slice(1), 10);
  if (num < 1000) return "lexer-parser";
  if (num < 1100) return "ownership-types";
  if (num < 1800) return "modules-rules";
  return "strict-toolchain";
}

function yamlQuote(value: string): string {
  return JSON.stringify(value);
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function extractSummary(body: string, fallbackTitle: string): string {
  const lines = body.split(/\r?\n/);
  const paragraph: string[] = [];
  let inFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    if (trimmed.startsWith("#")) {
      if (paragraph.length > 0) break;
      continue;
    }
    if (trimmed === "") {
      if (paragraph.length > 0) break;
      continue;
    }
    paragraph.push(trimmed);
  }

  const raw = stripInlineMarkdown(paragraph.join(" "));
  if (!raw) return fallbackTitle;

  const sentenceMatch = raw.match(/^(.+?[.!?])(?:\s|$)/);
  const sentence = sentenceMatch ? sentenceMatch[1] : raw;
  if (sentence.length <= 180) return sentence;
  return `${sentence.slice(0, 177).trimEnd()}...`;
}

/**
 * Escapes raw JSX-sensitive characters (`<`, `{`, `}`) outside fenced code blocks
 * and inline code spans, and auto-links references to other catalog error codes.
 */
function transformMarkdownForMdx(
  markdown: string,
  currentCode: string,
  knownCodes: Set<string>,
): string {
  const lines = markdown.split(/\r?\n/);
  const output: string[] = [];
  let inFence = false;
  let fenceMarker = "";

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceMarker = marker;
      } else if (marker === fenceMarker) {
        inFence = false;
        fenceMarker = "";
      }
      output.push(line);
      continue;
    }

    if (inFence) {
      output.push(line);
      continue;
    }

    output.push(transformInlineLine(line, currentCode, knownCodes));
  }

  return output.join("\n").trim();
}

function transformInlineLine(
  line: string,
  currentCode: string,
  knownCodes: Set<string>,
): string {
  // Split into alternating prose and inline code spans (preserving backtick delimiters)
  const parts = line.split(/(`+[^`]*`+)/g);

  return parts
    .map((part, index) => {
      // Odd indices are inline code spans
      if (index % 2 === 1) {
        const codeMatch = part.match(/^`(E\d{4})`$/);
        if (codeMatch) {
          const refCode = codeMatch[1];
          if (refCode !== currentCode && knownCodes.has(refCode)) {
            return `[\`${refCode}\`](/errors/${refCode})`;
          }
        }
        return part;
      }

      // Skip transforming inside markdown link targets/labels by splitting on links
      const linkParts = part.split(/(\[[^\]]*\]\([^)]*\))/g);
      return linkParts
        .map((segment, segIdx) => {
          if (segIdx % 2 === 1) {
            return segment;
          }

          let safe = segment
            // Convert autolinks like <https://...> to standard markdown links
            .replace(/<(https?:\/\/[^>\s]+)>/g, "[$1]($1)")
            // Escape braces and angle brackets that MDX would parse as JSX
            .replace(/\{/g, "\\{")
            .replace(/\}/g, "\\}")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");

          // Auto-link bare error codes like E1007 when they exist in the catalog
          safe = safe.replace(/\b(E\d{4})\b/g, (match, refCode: string) => {
            if (refCode !== currentCode && knownCodes.has(refCode)) {
              return `[\`${refCode}\`](/errors/${refCode})`;
            }
            return match;
          });

          return safe;
        })
        .join("");
    })
    .join("");
}

function parseEntry(code: string, raw: string): Omit<ErrorEntry, "category"> {
  const normalized = raw.replace(/\r\n/g, "\n").trim();
  const lines = normalized.split("\n");
  const firstLine = lines[0] ?? "";
  let title = code;
  let bodyLines = lines;

  if (firstLine.startsWith("# ")) {
    const heading = firstLine.slice(2).trim();
    const prefix = `${code}: `;
    title = heading.startsWith(prefix) ? heading.slice(prefix.length).trim() : heading;
    bodyLines = lines.slice(1);
  }

  const body = bodyLines.join("\n").trim();
  const summary = extractSummary(body, title);

  return { code, title, summary, body };
}

interface CategoryMeta {
  id: ErrorCategoryId;
  label: string;
  range: string;
  description: string;
}

const CATEGORY_META: CategoryMeta[] = [
  {
    id: "lexer-parser",
    label: "Lexer & parser",
    range: "E0001–E0028",
    description:
      "Diagnostics reported while scanning tokens and parsing Actus source syntax, literals, metadata, and declarations.",
  },
  {
    id: "ownership-types",
    label: "Ownership & types",
    range: "E1001–E1099",
    description:
      "Diagnostics for bindings, ownership roles, moves, borrows, types, structs, enums, generics, packs, arenas, and arrays.",
  },
  {
    id: "modules-rules",
    label: "Modules & rules",
    range: "E1100–E1199",
    description:
      "Diagnostics for module paths, facades, visibility, test layouts, constants, and language call conventions.",
  },
  {
    id: "strict-toolchain",
    label: "Strict & toolchain",
    range: "E1800–E1899",
    description:
      "Diagnostics for strict conformance checks, package configuration, documentation contracts, source limits, and bundled toolchains.",
  },
];

const CATEGORY_BY_ID = new Map(CATEGORY_META.map((cat) => [cat.id, cat]));

function renderEntryMdx(entry: ErrorEntry, knownCodes: Set<string>): string {
  const transformedBody = transformMarkdownForMdx(entry.body, entry.code, knownCodes);
  const fullTitle = `${entry.code}: ${entry.title}`;
  const categoryMeta = CATEGORY_BY_ID.get(entry.category)!;

  return [
    "---",
    `title: ${yamlQuote(fullTitle)}`,
    `description: ${yamlQuote(entry.summary)}`,
    "---",
    "",
    transformedBody,
    "",
    "---",
    "",
    `Run \`actus explain ${entry.code}\` in your terminal to read this entry offline. Browse [${categoryMeta.label}](/errors/${categoryMeta.id}) or [all error codes](/errors/).`,
    "",
  ].join("\n");
}

function renderCategoryMdx(cat: CategoryMeta, count: number): string {
  return [
    "---",
    `title: ${yamlQuote(cat.label)}`,
    `description: ${yamlQuote(`${cat.description} (${cat.range}, ${count} codes).`)}`,
    "---",
    "",
    'import { ErrorCodesIndex } from "@/components/error-codes-index";',
    "",
    `${cat.description} Use \`actus explain E####\` in your terminal to read any entry offline.`,
    "",
    `<ErrorCodesIndex category="${cat.id}" />`,
    "",
  ].join("\n");
}

function renderIndexMdx(count: number): string {
  return [
    "---",
    'title: "Error codes"',
    `description: "Reference for all ${count} Actus compiler diagnostic codes, with explanations, examples, and fixes."`,
    "icon: triangle-exclamation-point",
    "---",
    "",
    'import { ErrorCodesIndex } from "@/components/error-codes-index";',
    "",
    "Every Actus compiler diagnostic has a stable `E####` code. You can read any entry here or offline in your terminal with `actus explain E####` (see [Fixing and explaining errors](/tools/fixing-and-explaining-errors/)).",
    "",
    "<ErrorCodesIndex />",
    "",
  ].join("\n");
}

function renderDataModule(entries: ErrorEntry[]): string {
  const rows = entries.map((entry) => ({
    code: entry.code,
    title: entry.title,
    category: entry.category,
    summary: entry.summary,
  }));

  return [
    "// Generated by scripts/sync-errors.ts — do not edit by hand.",
    "",
    'export type ErrorCategoryId = "lexer-parser" | "ownership-types" | "modules-rules" | "strict-toolchain";',
    "",
    "export interface ErrorCodeEntry {",
    "  code: string;",
    "  title: string;",
    "  category: ErrorCategoryId;",
    "  summary: string;",
    "}",
    "",
    "export const ERROR_CATEGORIES: Array<{ id: ErrorCategoryId; label: string; range: string }> = [",
    '  { id: "lexer-parser", label: "Lexer & parser", range: "E0001–E0028" },',
    '  { id: "ownership-types", label: "Ownership & types", range: "E1001–E1099" },',
    '  { id: "modules-rules", label: "Modules & rules", range: "E1100–E1199" },',
    '  { id: "strict-toolchain", label: "Strict & toolchain", range: "E1800–E1899" },',
    "];",
    "",
    `export const ERROR_CODES: ErrorCodeEntry[] = ${JSON.stringify(rows, null, 2)};`,
    "",
  ].join("\n");
}

async function main() {
  const actusRepo = resolveActusRepo();
  const diagnosticsDir = path.join(actusRepo, "docs", "language", "diagnostics");
  const outDocsDir = path.join(WEBSITE_ROOT, "docs", "errors");
  const outDataFile = path.join(WEBSITE_ROOT, "src", "data", "error-codes.ts");

  const dirEntries = await readdir(diagnosticsDir);
  const mdFiles = dirEntries
    .filter((name) => /^E\d{4}\.md$/.test(name))
    .sort((a, b) => a.localeCompare(b));

  if (mdFiles.length === 0) {
    throw new Error(`No E####.md files found in ${diagnosticsDir}`);
  }

  const parsed: ErrorEntry[] = [];
  for (const file of mdFiles) {
    const code = file.replace(/\.md$/, "");
    const raw = await readFile(path.join(diagnosticsDir, file), "utf8");
    const entry = parseEntry(code, raw);
    parsed.push({
      ...entry,
      category: classifyCode(code),
    });
  }

  const knownCodes = new Set(parsed.map((entry) => entry.code));

  // Clean and recreate docs/errors so retired/removed codes don't linger
  await rm(outDocsDir, { recursive: true, force: true });
  await mkdir(outDocsDir, { recursive: true });
  await mkdir(path.dirname(outDataFile), { recursive: true });

  await writeFile(path.join(outDocsDir, "index.mdx"), renderIndexMdx(parsed.length), "utf8");

  for (const cat of CATEGORY_META) {
    const count = parsed.filter((entry) => entry.category === cat.id).length;
    await writeFile(path.join(outDocsDir, `${cat.id}.mdx`), renderCategoryMdx(cat, count), "utf8");
  }

  for (const entry of parsed) {
    const mdx = renderEntryMdx(entry, knownCodes);
    await writeFile(path.join(outDocsDir, `${entry.code}.mdx`), mdx, "utf8");
  }

  await writeFile(outDataFile, renderDataModule(parsed), "utf8");

  console.log(`Synced ${parsed.length} error code pages from ${diagnosticsDir}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
