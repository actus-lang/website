import { For, type Component } from "solid-js";
import { SyntaxLine, type SyntaxLang } from "../shared/syntax-line";
import type { AnnotatedLine } from "./types";

export interface ComparePaneProps {
  title: string;
  lang: SyntaxLang;
  lines: readonly AnnotatedLine[];
  activeConcept: string | null;
  onSelectConcept: (concept: string | null) => void;
}

export const ComparePane: Component<ComparePaneProps> = (props) => (
  <div class="flex flex-col min-w-0">
    <div class="flex items-center justify-between border-b border-border bg-muted/30 px-3.5 py-2">
      <span class="font-mono text-xs font-semibold text-foreground">{props.title}</span>
      <span class="text-[11px] text-muted-foreground">hover highlighted lines</span>
    </div>

    <div class="py-2.5 font-mono text-xs leading-6 overflow-x-auto bg-background/60">
      <For each={props.lines}>
        {(line, index) => {
          const interactive = () => Boolean(line.concept);
          const active = () => Boolean(line.concept && props.activeConcept === line.concept);

          return (
            <div
              class="il-code-line"
              data-interactive={interactive() ? "true" : "false"}
              data-active={active() ? "true" : "false"}
              onMouseEnter={() => {
                if (line.concept) props.onSelectConcept(line.concept);
              }}
              onClick={() => {
                if (line.concept) props.onSelectConcept(line.concept);
              }}
            >
              <span class="select-none text-right text-muted-foreground/60">
                {index() + 1}
              </span>
              <span class="il-code-text text-foreground">
                {line.text ? <SyntaxLine lang={props.lang} text={line.text} /> : "\u200b"}
              </span>
            </div>
          );
        }}
      </For>
    </div>
  </div>
);
