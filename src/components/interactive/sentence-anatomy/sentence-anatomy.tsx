import { createMemo, createSignal, For, type Component } from "solid-js";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SENTENCE_SCENARIOS } from "./scenarios";
import { CallPreview } from "./call-preview";
import { CompilerVerdict } from "./compiler-verdict";
import { RoleBadge } from "./role-badge";
import type { CallRole } from "./types";
import "../shared/interactive.css";

export const SentenceAnatomy: Component = () => {
  const [scenarioId, setScenarioId] = createSignal(SENTENCE_SCENARIOS[0].id);
  const [role, setRole] = createSignal<CallRole>(SENTENCE_SCENARIOS[0].expectedRole);

  const scenario = createMemo(
    () => SENTENCE_SCENARIOS.find((s) => s.id === scenarioId()) ?? SENTENCE_SCENARIOS[0],
  );

  const handleScenarioChange = (id: string) => {
    const next = SENTENCE_SCENARIOS.find((s) => s.id === id);
    setScenarioId(id);
    if (next) setRole(next.expectedRole);
  };

  const outcome = createMemo(() => scenario().outcomes[role()]);

  return (
    <div class="not-prose il-lab mt-6 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={scenarioId()} onChange={handleScenarioChange} class="w-auto">
          <TabsList class="flex-wrap h-auto">
            <For each={SENTENCE_SCENARIOS}>
              {(s) => (
                <TabsTrigger value={s.id} class="gap-1.5 text-xs">
                  <span>{s.label}</span>
                  <span class="font-mono text-[10px] opacity-70">{s.expectedRole}</span>
                </TabsTrigger>
              )}
            </For>
          </TabsList>
        </Tabs>

        <div class="flex flex-wrap items-center gap-1.5">
          <RoleBadge role="erg" showGloss />
          <RoleBadge role="abs" showGloss />
          <RoleBadge role="ins" showGloss />
          <RoleBadge role="dat" showGloss />
        </div>
      </div>

      <Card class="overflow-hidden">
        <CallPreview
          scenario={scenario()}
          selectedRole={role()}
          onSelectRole={setRole}
        />
        <Separator />
        <CompilerVerdict outcome={outcome()} />
      </Card>
    </div>
  );
};
