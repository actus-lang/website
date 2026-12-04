import { For, Show } from "solid-js";
import { tokenizeActus } from "@/lib/actus-grammar";
import { splitTokensByLine } from "@/lib/actus-token-lines";

export interface ActusCodeProps {
  /** Program text; highlighted with the same tokenizer as the hero. */
  source: string;
  /** File name shown in the header bar. */
  fileName?: string;
  /** 1-based line to mark as the line the compiler rejects. */
  errorLine?: number | null;
  /** Show line numbers in a left column. */
  lineNumbers?: boolean;
}

/**
 * A highlighted, read-only Actus program for the landing sections. The text is
 * one `<pre>`, so it is selectable and read in order by a screen reader.
 */
export function ActusCode(props: ActusCodeProps) {
  const lines = () => splitTokensByLine(tokenizeActus(props.source));
  return (
    <div class="w-full min-w-0 overflow-hidden rounded-[8px] border border-border bg-card">
      <Show when={props.fileName}>
        <div class="flex items-center justify-between border-b border-border px-4 py-2">
          <span class="font-mono text-[13px] font-medium text-foreground">{props.fileName}</span>
          <span class="font-mono text-[12px] text-muted-foreground">Actus</span>
        </div>
      </Show>
      <div class="overflow-x-auto p-4">
        <pre class="m-0 font-mono text-[13px] leading-[1.6] text-foreground">
          <code>
            <For each={lines()}>
              {(line, index) => (
                <span
                  class="actus-code-line"
                  data-error={props.errorLine === index() + 1 ? "true" : "false"}
                  data-numbered={props.lineNumbers ? "true" : "false"}
                  data-line={index() + 1}
                >
                  <For each={line}>{(token) => <ActusTokenSpan token={token} />}</For>
                </span>
              )}
            </For>
          </code>
        </pre>
      </div>
    </div>
  );
}

function ActusTokenSpan(props: { token: { kind: string; value: string; role?: string } }) {
  const token = props.token;
  if (token.kind === "role" && token.role) {
    return <span class="actus-tok-role" data-role={token.role}>{token.value}</span>;
  }
  if (token.kind === "keyword") return <span class="actus-tok-kw">{token.value}</span>;
  if (token.kind === "type") return <span class="actus-tok-type">{token.value}</span>;
  if (token.kind === "literal") return <span class="actus-tok-lit">{token.value}</span>;
  if (token.kind === "doc") return <span class="actus-tok-doc">{token.value}</span>;
  return <>{token.value}</>;
}
