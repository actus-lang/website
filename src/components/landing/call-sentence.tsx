import { createSignal, For, type JSX } from "solid-js";
import { callSentences, type SentencePart } from "@/lib/call-sentences";

/**
 * State and handlers that let the lines of the hero code read as sentences.
 * A call line shows its sentence when it is hovered, focused or tapped.
 * Escape clears it.
 */
export function createCallSentences(sourceLines: readonly string[]) {
  const sentences = callSentences(sourceLines);
  const [activeLine, setActiveLine] = createSignal<number | null>(null);
  const [pinnedLine, setPinnedLine] = createSignal<number | null>(null);
  const shown = () => activeLine() ?? pinnedLine();
  return {
    sentence: () => {
      const line = shown();
      return line === null ? null : (sentences.get(line) ?? null);
    },
    isCall: (line: number) => sentences.has(line),
    isActive: (line: number) => shown() === line,
    /** Attributes and handlers for the span of one source line; empty for a line that is not a call. */
    lineProps(line: number): JSX.HTMLAttributes<HTMLSpanElement> {
      if (!sentences.has(line)) return {};
      return {
        tabIndex: 0,
        "aria-describedby": "call-sentence",
        onMouseEnter: () => setActiveLine(line),
        onMouseLeave: () => setActiveLine(null),
        onFocus: () => setActiveLine(line),
        onBlur: () => setActiveLine(null),
        onClick: () => setPinnedLine(pinnedLine() === line ? null : line),
        onKeyDown: (event: KeyboardEvent) => {
          if (event.key === "Escape") {
            setPinnedLine(null);
            setActiveLine(null);
          }
        },
      };
    },
  };
}

const ROLE_COLOR: Record<string, string> = {
  erg: "var(--actus-role-erg)",
  abs: "var(--actus-role-abs)",
  ins: "var(--actus-role-ins)",
  dat: "var(--actus-role-dat)",
};

function Part(props: { part: SentencePart }) {
  const part = props.part;
  if (part.kind === "code") {
    return <code class="font-mono text-[13px] text-foreground">{part.text}</code>;
  }
  if (part.kind === "role") {
    return (
      <code class="font-mono text-[13px] font-semibold" style={{ color: ROLE_COLOR[part.role] }}>
        {part.text}
      </code>
    );
  }
  return <>{part.text}</>;
}

export interface CallSentenceBarProps {
  sentence: SentencePart[] | null;
}

/** The sentence under the hero code. It is a polite live region, so focus announces it. */
export function CallSentenceBar(props: CallSentenceBarProps) {
  return (
    <div
      id="call-sentence"
      aria-live="polite"
      class="min-h-[4.5rem] border-t border-border px-4 py-3 text-[15px] leading-[1.6] text-muted-foreground sm:px-5"
    >
      {props.sentence ? (
        <For each={props.sentence}>{(part) => <Part part={part} />}</For>
      ) : (
        "Hover, focus or tap a call in the code to read it as a sentence."
      )}
    </div>
  );
}
