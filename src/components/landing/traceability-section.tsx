import { For } from "solid-js";
import { LandingSection, LINK_CLASS } from "./landing-section";

/**
 * The three places that name one rule. The lines are copied from the Actus
 * repository at 0.3.0: ADR-0126, tests/semantic/scalar_values.rs and
 * src/semantic/ownership/resources.rs.
 */
const TRACE = [
  {
    place: "The rule, in its design record",
    file: "docs/decisions/ADR-0126-scalars-are-values.md",
    line: "[REQ-COPY-0018] Every read of a scalar binding is a copy of its machine word and leaves the binding usable: …",
  },
  {
    place: "A test that verifies it",
    file: "tests/semantic/scalar_values.rs",
    line: "/// REQ-COPY-0017, REQ-COPY-0018",
  },
  {
    place: "The code that enforces it",
    file: "src/semantic/ownership/resources.rs",
    line: "/// REQ-COPY-0017, REQ-COPY-0018: a scalar has no ownership state, so no read of it moves it.",
  },
];

/**
 * Section "Every rule has an identifier and a test". It states what the
 * project does and does not claim: Actus is built with tool qualification in
 * mind and is not qualified.
 */
export function TraceabilitySection() {
  return (
    <LandingSection
      id="traceability"
      title="Every rule has an identifier and a test"
      intro={
        <>
          The rules of the language live in design records, and each rule has a stable identifier such
          as <code class="font-mono text-[14px] text-foreground">REQ-OWN-0042</code>. A test that
          verifies a rule names it, and so does the code that enforces it.
        </>
      }
    >
      <ol class="grid list-none grid-cols-1 gap-4 p-0 lg:grid-cols-3" aria-label="One rule, traced">
        <For each={TRACE}>
          {(step, index) => (
            <li class="flex min-w-0 flex-col gap-2 rounded-[8px] border border-border bg-card p-5">
              <span class="text-[15px] font-semibold leading-[1.4] text-foreground">
                {index() + 1}. {step.place}
              </span>
              <code class="break-words font-mono text-[12px] text-muted-foreground">{step.file}</code>
              <code class="break-words font-mono text-[13px] leading-[1.6] text-foreground">{step.line}</code>
            </li>
          )}
        </For>
      </ol>
      <p class="max-w-[72ch] text-[17px] leading-[1.6] text-muted-foreground">
        A traceability check runs with the test suite. It reports rules without a test, tests and code
        that cite an unknown identifier, and retired identifiers that are still cited. Actus is built
        with tool qualification for safety-critical software (DO-330) in mind. It is not qualified or
        certified.{" "}
        <a
          href="https://github.com/actus-lang/actus/blob/main/docs/decisions/ADR-0131-requirement-traceability.md"
          target="_blank"
          rel="noopener noreferrer"
          class={LINK_CLASS}
        >
          Read ADR-0131
          <span class="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </LandingSection>
  );
}
