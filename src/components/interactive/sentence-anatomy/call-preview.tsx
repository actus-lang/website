import { For, type Component } from "solid-js";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SyntaxLine } from "../shared/syntax-line";
import type { CallRole, SentenceScenario } from "./types";

const CALL_ROLES: readonly CallRole[] = ["abs", "ins", "dat"];

export interface CallPreviewProps {
  scenario: SentenceScenario;
  selectedRole: CallRole;
  onSelectRole: (role: CallRole) => void;
}

export const CallPreview: Component<CallPreviewProps> = (props) => {
  const isMoveError = () =>
    props.selectedRole === "dat" && props.scenario.outcomes.dat.code === "E1005";

  return (
    <div class="space-y-3 p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
          Declaration
        </span>
        <code class="text-xs font-mono text-foreground">
          <SyntaxLine lang="actus" text={props.scenario.signature} />
        </code>
      </div>

      <div class="rounded-lg border border-border bg-muted/30 p-4 font-mono text-sm leading-7 overflow-x-auto">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-foreground font-semibold">{props.scenario.verbName}</span>
          <span class="text-muted-foreground">(</span>
          <span class="text-muted-foreground">{props.scenario.paramName}:</span>

          <Tabs
            value={props.selectedRole}
            onChange={(val) => props.onSelectRole(val as CallRole)}
            class="w-auto inline-flex"
          >
            <TabsList class="h-7 p-0.5">
              <For each={CALL_ROLES}>
                {(role) => (
                  <TabsTrigger value={role} class="h-6 px-2 py-0 text-xs font-mono">
                    {role}
                  </TabsTrigger>
                )}
              </For>
            </TabsList>
          </Tabs>

          <span class="text-foreground">{props.scenario.argName}</span>
          <span class="text-muted-foreground">);</span>
        </div>

        <div
          class={`mt-1 text-xs sm:text-sm ${
            isMoveError()
              ? "text-destructive underline decoration-wavy decoration-destructive/80 underline-offset-4"
              : "text-muted-foreground"
          }`}
        >
          <SyntaxLine lang="actus" text={props.scenario.followUpLine} />
        </div>
      </div>
    </div>
  );
};
