import { For } from "solid-js";
import type { Wire } from "./ownership-model";

export interface OwnershipWiresProps {
  wires: readonly Wire[];
  width: number;
  height: number;
  /** Participant whose connectors are drawn bright, or null for none. */
  activeBindingId: string | null;
}

/**
 * The connector brackets on the left of one verb. A participant under the
 * pointer (or focused) gets thicker connectors in its role colour; the other
 * connectors fade.
 */
export function OwnershipWires(props: OwnershipWiresProps) {
  return (
    <svg
      class="ops-wires"
      width={props.width}
      height={props.height}
      viewBox={`0 0 ${props.width} ${props.height}`}
      aria-hidden="true"
    >
      <For each={props.wires}>
        {(wire) => (
          <path
            d={wire.path}
            class={`ops-wire ops-role-${wire.role}`}
            data-state={
              props.activeBindingId === null
                ? "rest"
                : props.activeBindingId === wire.bindingId
                  ? "active"
                  : "faded"
            }
            fill="none"
            stroke-linecap="round"
          />
        )}
      </For>
    </svg>
  );
}
