import type { Component } from "solid-js";
import { InlineText } from "../shared/inline-text";

export interface ConceptNotesProps {
  summary: string;
  note: string | null;
}

export const ConceptNotes: Component<ConceptNotesProps> = (props) => (
  <div class="border-t border-border bg-muted/20 px-4 py-3 text-xs leading-relaxed">
    <span class="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mr-2">
      {props.note ? "Highlighted match" : "Summary"}
    </span>
    <span class="text-foreground">
      <InlineText text={props.note ?? props.summary} />
    </span>
  </div>
);
