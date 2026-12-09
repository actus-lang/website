import { createMemo, createSignal, For, type Component } from "solid-js";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { COMPARE_TASKS } from "./tasks";
import { ComparePane } from "./compare-pane";
import { ConceptNotes } from "./concept-notes";
import type { TargetLang } from "./types";
import "../shared/interactive.css";

const LANG_OPTIONS = [
  { id: "rust" as const, label: "Rust" },
  { id: "c" as const, label: "C" },
  { id: "zig" as const, label: "Zig" },
  { id: "go" as const, label: "Go" },
];

const LANG_LABELS: Record<TargetLang, string> = {
  rust: "Rust",
  c: "C",
  zig: "Zig",
  go: "Go",
};

export const LanguageCompare: Component = () => {
  const [lang, setLang] = createSignal<TargetLang>("rust");
  const [taskId, setTaskId] = createSignal(COMPARE_TASKS[0].id);
  const [concept, setConcept] = createSignal<string | null>(null);

  const task = createMemo(
    () => COMPARE_TASKS.find((t) => t.id === taskId()) ?? COMPARE_TASKS[0],
  );

  const handleTaskChange = (nextId: string) => {
    setTaskId(nextId);
    setConcept(null);
  };

  const activeNote = () => {
    const key = concept();
    return key ? (task().concepts[key] ?? null) : null;
  };

  return (
    <div class="not-prose il-lab mt-6 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={taskId()} onChange={handleTaskChange} class="w-auto">
          <TabsList class="flex-wrap h-auto">
            <For each={COMPARE_TASKS}>
              {(t) => (
                <TabsTrigger value={t.id} class="text-xs">
                  {t.label}
                </TabsTrigger>
              )}
            </For>
          </TabsList>
        </Tabs>

        <Tabs value={lang()} onChange={(v) => setLang(v as TargetLang)} class="w-auto">
          <TabsList>
            <For each={LANG_OPTIONS}>
              {(opt) => (
                <TabsTrigger value={opt.id} class="text-xs">
                  {opt.label}
                </TabsTrigger>
              )}
            </For>
          </TabsList>
        </Tabs>
      </div>

      <Card class="overflow-hidden" onMouseLeave={() => setConcept(null)}>
        <div class="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-border">
          <ComparePane
            title="Actus"
            lang="actus"
            lines={task().actus}
            activeConcept={concept()}
            onSelectConcept={setConcept}
          />
          <ComparePane
            title={LANG_LABELS[lang()]}
            lang={lang()}
            lines={task().targets[lang()]}
            activeConcept={concept()}
            onSelectConcept={setConcept}
          />
        </div>
        <ConceptNotes summary={task().summary} note={activeNote()} />
      </Card>
    </div>
  );
};
