import { Show, type Component } from "solid-js";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { InlineText } from "../shared/inline-text";
import type { RoleOutcome } from "./types";

export interface CompilerVerdictProps {
  outcome: RoleOutcome;
}

export const CompilerVerdict: Component<CompilerVerdictProps> = (props) => {
  const ok = () => props.outcome.status === "ok";

  return (
    <div class="p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-center gap-2">
        <Badge variant={ok() ? "success" : "destructive"} class="font-mono">
          {ok() ? "PASS" : props.outcome.code ?? "ERROR"}
        </Badge>
        <span class="text-sm font-semibold text-foreground">
          <InlineText text={props.outcome.headline} />
        </span>
        <Show when={props.outcome.code}>
          {(code) => (
            <a
              href={`/errors/${code()}`}
              class="ml-auto text-xs font-mono text-muted-foreground hover:text-foreground underline"
            >
              Read {code()} →
            </a>
          )}
        </Show>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
        <Card class="p-3 bg-background/70 shadow-none">
          <div class="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Plain-language reading
          </div>
          <p class="text-foreground m-0"><InlineText text={props.outcome.reading} /></p>
        </Card>
        <Card class="p-3 bg-background/70 shadow-none">
          <div class="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            State after the call
          </div>
          <p class="text-foreground m-0"><InlineText text={props.outcome.callerAfter} /></p>
        </Card>
      </div>

      <p class="text-xs text-muted-foreground leading-relaxed m-0">
        <InlineText text={props.outcome.detail} />
      </p>
    </div>
  );
};
