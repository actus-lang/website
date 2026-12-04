import { For } from "solid-js";
import { displayOutput, landingExample } from "../../data/landing-examples";
import { ActusCode } from "./actus-code";
import { LandingSection, LINK_CLASS } from "./landing-section";
import { OutputBlock } from "./output-block";

interface OverflowCase {
  id: string;
  operator: string;
  summary: string;
}

const CASES: OverflowCase[] = [
  {
    id: "overflow-saturate",
    operator: "+|  saturate",
    summary: "Stops at the largest value of the type: here 255, the largest u8.",
  },
  {
    id: "overflow-wrap",
    operator: "*%  wrap",
    summary: "Wraps around like a clock, and only because you wrote it: the product is cut to 32 bits.",
  },
  {
    id: "overflow-plain",
    operator: "+  stop",
    summary: "A plain + that does not fit stops the program with status 101 and names the place.",
  },
];

const CONSTANT = landingExample("overflow-constant");

/**
 * Section "Overflow never passes silently": the three ways an integer
 * operation can go past its type, as real `actus run` output
 * (src/data/landing-examples.json).
 */
export function OverflowSection() {
  return (
    <LandingSection
      id="overflow"
      title="Overflow never passes silently"
      intro={
        <>
          A number that does not fit is never cut off by accident. You choose: wrap, saturate, or
          let the program stop.{" "}
          <a href="/language/numbers/#wrap-or-saturate-on-purpose" class={LINK_CLASS}>
            Read about integer operators
          </a>
        </>
      }
    >
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <For each={CASES}>
          {(item) => {
            const example = landingExample(item.id);
            return (
              <div class="flex min-w-0 flex-col gap-3">
                <h3 class="font-mono text-[15px] font-semibold text-[var(--actus-accent-ink)]">
                  {item.operator}
                </h3>
                <ActusCode source={example.source} />
                <OutputBlock
                  label={`Output of ${item.id}`}
                  command="actus run"
                  output={displayOutput(example.expected)}
                />
                <p class="text-[15px] leading-[1.6] text-muted-foreground">{item.summary}</p>
              </div>
            );
          }}
        </For>
      </div>
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div class="flex min-w-0 flex-col gap-3 lg:col-span-1">
          <h3 class="font-mono text-[15px] font-semibold text-[var(--actus-accent-ink)]">
            + on constants
          </h3>
          <ActusCode source={CONSTANT.source} />
        </div>
        <div class="flex min-w-0 flex-col justify-end gap-3 lg:col-span-2">
          <OutputBlock
            label="Output of actus check"
            command="actus check"
            output={displayOutput(CONSTANT.expected)}
          />
          <p class="text-[15px] leading-[1.6] text-muted-foreground">
            When the compiler can already see that a constant does not fit, it refuses the program
            before it runs, and the message names the way out.{" "}
            <a href="/language/numbers/#overflow-stops-the-program" class={LINK_CLASS}>
              Read how overflow stops a program
            </a>
          </p>
        </div>
      </div>
    </LandingSection>
  );
}
