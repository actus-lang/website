import { createMemo, createSignal, For, type Component } from "solid-js";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  computeOverflow,
  INT_BOUNDS,
  type IntType,
  type MathOp,
  type OverflowMode,
} from "./math";
import { OperandSlider } from "./operand-slider";
import { BitStrip } from "./bit-strip";
import { ResultCard } from "./result-card";
import "../shared/interactive.css";

const TYPE_OPTIONS = [
  { id: "u8" as const, label: "u8", badge: "0..255" },
  { id: "i8" as const, label: "i8", badge: "-128..127" },
];

const OP_OPTIONS = [
  { id: "add" as const, label: "Add" },
  { id: "sub" as const, label: "Subtract" },
];

const MODE_OPTIONS = [
  { id: "trap" as const, label: "Trap", badge: "+ / -" },
  { id: "wrap" as const, label: "Wrap", badge: "+% / -%" },
  { id: "saturate" as const, label: "Saturate", badge: "+| / -|" },
];

export const OverflowLab: Component = () => {
  const [intType, setIntType] = createSignal<IntType>("u8");
  const [op, setOp] = createSignal<MathOp>("add");
  const [mode, setMode] = createSignal<OverflowMode>("trap");
  const [a, setA] = createSignal(200);
  const [b, setB] = createSignal(100);

  const bounds = () => INT_BOUNDS[intType()];

  const handleTypeChange = (next: string) => {
    const typed = next as IntType;
    setIntType(typed);
    if (typed === "i8") {
      setA(100);
      setB(50);
    } else {
      setA(200);
      setB(100);
    }
  };

  const result = createMemo(() => computeOverflow(intType(), op(), mode(), a(), b()));

  return (
    <div class="not-prose il-lab mt-6 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <Tabs value={intType()} onChange={handleTypeChange} class="w-auto">
            <TabsList>
              <For each={TYPE_OPTIONS}>
                {(opt) => (
                  <TabsTrigger value={opt.id} class="gap-1.5 text-xs">
                    <span>{opt.label}</span>
                    <span class="font-mono text-[10px] opacity-70">{opt.badge}</span>
                  </TabsTrigger>
                )}
              </For>
            </TabsList>
          </Tabs>

          <Tabs value={op()} onChange={(v) => setOp(v as MathOp)} class="w-auto">
            <TabsList>
              <For each={OP_OPTIONS}>
                {(opt) => (
                  <TabsTrigger value={opt.id} class="text-xs">
                    {opt.label}
                  </TabsTrigger>
                )}
              </For>
            </TabsList>
          </Tabs>
        </div>

        <Tabs value={mode()} onChange={(v) => setMode(v as OverflowMode)} class="w-auto">
          <TabsList>
            <For each={MODE_OPTIONS}>
              {(opt) => (
                <TabsTrigger value={opt.id} class="gap-1.5 text-xs">
                  <span>{opt.label}</span>
                  <span class="font-mono text-[10px] opacity-70">{opt.badge}</span>
                </TabsTrigger>
              )}
            </For>
          </TabsList>
        </Tabs>
      </div>

      <Card class="overflow-hidden">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 sm:p-5">
          <OperandSlider label={`a (${intType()})`} value={a()} min={bounds().min} max={bounds().max} onChange={setA} />
          <OperandSlider label={`b (${intType()})`} value={b()} min={bounds().min} max={bounds().max} onChange={setB} />
        </div>

        <Separator />
        <ResultCard type={intType()} a={a()} b={b()} result={result()} />
        <Separator />

        <div class="space-y-2 p-4 sm:p-5">
          <BitStrip label={`a = ${a()}`} value={a()} />
          <BitStrip label={`b = ${b()}`} value={b()} />
          <BitStrip
            label="result"
            value={result().value}
            highlightOverflow={result().overflowed && !result().trapped}
          />
        </div>
      </Card>
    </div>
  );
};
