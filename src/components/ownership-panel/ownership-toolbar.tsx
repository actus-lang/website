import { For } from "solid-js";
import type { RoleFilter } from "./ownership-model";

const ROLE_CHIPS: RoleFilter[] = ["all", "erg", "abs", "ins", "dat", "drop"];

export interface OwnershipToolbarProps {
  fileLabel: string;
  query: string;
  role: RoleFilter;
  onlyFocused: boolean;
  allCollapsed: boolean;
  onQuery: (query: string) => void;
  onRole: (role: RoleFilter) => void;
  onToggleCollapseAll: () => void;
  onToggleFocusOnly: () => void;
  onRefresh: () => void;
}

/**
 * Toolbar of the Actus Ownership panel: file chip, search box, role chips and
 * the three buttons, in the order of the VS Code panel.
 */
export function OwnershipToolbar(props: OwnershipToolbarProps) {
  return (
    <div class="ops-toolbar" role="toolbar" aria-label="Ownership panel filters">
      <span class="ops-file">{props.fileLabel}</span>
      <input
        type="search"
        class="ops-search"
        placeholder="Filter variable, verb, state..."
        aria-label="Filter variable, verb, state"
        value={props.query}
        onInput={(event) => props.onQuery(event.currentTarget.value)}
      />
      <div class="ops-chips" role="group" aria-label="Filter by role">
        <For each={ROLE_CHIPS}>
          {(chip) => (
            <button
              type="button"
              class="ops-chip"
              data-active={props.role === chip ? "true" : "false"}
              aria-pressed={props.role === chip ? "true" : "false"}
              onClick={() => props.onRole(chip)}
            >
              {chip === "all" ? null : (
                <span class={`ops-dot ops-role-${chip}`} aria-hidden="true" />
              )}
              {chip === "all" ? "All" : chip}
            </button>
          )}
        </For>
      </div>
      <span class="ops-spacer" />
      <button
        type="button"
        class="ops-btn"
        title="Collapse or expand all verbs"
        onClick={() => props.onToggleCollapseAll()}
      >
        {props.allCollapsed ? "Expand All" : "Collapse All"}
      </button>
      <button
        type="button"
        class="ops-btn"
        data-active={props.onlyFocused ? "true" : "false"}
        aria-pressed={props.onlyFocused ? "true" : "false"}
        title="Keep only the rows of the focused participant (click a row to focus one)"
        onClick={() => props.onToggleFocusOnly()}
      >
        Focus Cursor
      </button>
      <button
        type="button"
        class="ops-btn"
        title="In VS Code this asks the compiler again. Here it resets the demo."
        onClick={() => props.onRefresh()}
      >
        Refresh
      </button>
    </div>
  );
}
