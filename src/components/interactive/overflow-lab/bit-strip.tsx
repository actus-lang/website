import { For, type Component } from "solid-js";
import { toBits8 } from "./math";

export interface BitStripProps {
  label: string;
  value: number | null;
  highlightOverflow?: boolean;
}

export const BitStrip: Component<BitStripProps> = (props) => {
  const bits = () => (props.value === null ? null : toBits8(props.value));

  return (
    <div class="flex flex-wrap items-center justify-between gap-2">
      <span class="font-mono text-xs text-muted-foreground w-20 shrink-0">
        {props.label}
      </span>

      <div class="flex items-center gap-1">
        {bits() ? (
          <For each={bits()!}>
            {(bit) => (
              <span
                class="il-bit"
                data-on={bit === 1 ? "true" : "false"}
                data-carry={props.highlightOverflow && bit === 1 ? "true" : "false"}
              >
                {bit}
              </span>
            )}
          </For>
        ) : (
          <span class="font-mono text-xs font-semibold text-destructive px-2 py-1.5 rounded border border-destructive/40 bg-destructive/10">
            program traps — no value produced
          </span>
        )}
      </div>
    </div>
  );
};
