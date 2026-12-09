export type TargetLang = "rust" | "c" | "zig" | "go";

export interface AnnotatedLine {
  text: string;
  concept?: string;
}

export interface CompareTask {
  id: string;
  label: string;
  summary: string;
  concepts: Record<string, string>;
  actus: readonly AnnotatedLine[];
  targets: Record<TargetLang, readonly AnnotatedLine[]>;
}
