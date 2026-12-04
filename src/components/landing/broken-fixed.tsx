import { createSignal, For } from "solid-js";
import { displayOutput, landingExample } from "../../data/landing-examples";
import { ActusCode } from "./actus-code";
import { LandingSection, LINK_CLASS } from "./landing-section";
import { OutputBlock } from "./output-block";

type State = "broken" | "fixed";

const BROKEN = landingExample("handover-broken");
const FIXED = landingExample("handover-fixed");
const ERROR_CODE = BROKEN.kind.slice("fails=".length);
const ERROR_LINE = Number(/ at (\d+):\d+/.exec(BROKEN.expected)?.[1] ?? 0);
const HANDOVER_LINE = BROKEN.source.split("\n").findIndex((line) => line.includes(": dat ")) + 1;
const TABS: { id: State; label: string }[] = [
  { id: "broken", label: "Broken" },
  { id: "fixed", label: "Fixed" },
];

/**
 * Section "Errors you can read": a program that uses a participant after it
 * was handed over with `dat`, and the fix. Both sides are real compiler runs
 * (src/data/landing-examples.json).
 */
export function BrokenFixed() {
  const [state, setState] = createSignal<State>("broken");
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next: State = state() === "broken" ? "fixed" : "broken";
    setState(next);
    document.getElementById(`handover-tab-${next}`)?.focus();
  };
  return (
    <LandingSection
      id="readable-errors"
      title="Errors you can read"
      intro={
        <>
          The compiler names the line, the participant and the rule. Here{" "}
          <code class="font-mono text-[14px] text-foreground">main</code> hands{" "}
          <code class="font-mono text-[14px] text-foreground">log</code> over with{" "}
          <code class="font-mono text-[14px] text-foreground">dat</code> and then uses it again.
        </>
      }
    >
      <div class="flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="Broken or fixed program" class="flex items-center gap-1">
          <For each={TABS}>
            {(tab) => (
              <button
                type="button"
                role="tab"
                id={`handover-tab-${tab.id}`}
                aria-selected={state() === tab.id ? "true" : "false"}
                aria-controls="handover-panel"
                tabIndex={state() === tab.id ? 0 : -1}
                onClick={() => setState(tab.id)}
                onKeyDown={onKeyDown}
                class={
                  "cursor-pointer rounded-[6px] border px-3 py-1 text-[14px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring " +
                  (state() === tab.id
                    ? "border-border bg-card text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground")
                }
              >
                {tab.label}
              </button>
            )}
          </For>
        </div>
        <span class="text-[14px] text-muted-foreground" aria-live="polite">
          {state() === "broken"
            ? `Line ${ERROR_LINE} is marked: the compiler stops there.`
            : "The same program with the lines in the right order."}
        </span>
      </div>

      <div
        role="tabpanel"
        id="handover-panel"
        aria-labelledby={`handover-tab-${state()}`}
        class="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        <ActusCode
          fileName="main.act"
          lineNumbers
          source={(state() === "broken" ? BROKEN : FIXED).source}
          errorLine={state() === "broken" ? ERROR_LINE : null}
        />
        <OutputBlock
          label={state() === "broken" ? "Output of actus check" : "Output of actus run"}
          command={state() === "broken" ? "actus check" : "actus run"}
          output={displayOutput((state() === "broken" ? BROKEN : FIXED).expected)}
        />
      </div>

      <p class="max-w-[72ch] text-[17px] leading-[1.6] text-muted-foreground">
        {state() === "broken"
          ? `The call on line ${HANDOVER_LINE} hands log over to archive for good. After it, main can no longer use log, so line ${ERROR_LINE} is refused. `
          : "Now main uses log first and hands it over last. Nothing touches log after the hand-over, so the program runs. "}
        <a href={`/errors/${ERROR_CODE}/`} class={LINK_CLASS}>
          Read {ERROR_CODE}
        </a>
        . <code class="font-mono text-[14px] text-foreground">actus explain {ERROR_CODE}</code> prints the
        same entry offline.
      </p>
    </LandingSection>
  );
}
