import { createMemo, createSignal, For, Show } from "solid-js";
import { HERO_OWNERSHIP, type OwnershipRow } from "../../data/hero-ownership";
import {
  buildWires,
  graphWidth,
  groupByVerb,
  isFiltered,
  ROW_HEIGHT,
  rowMatches,
  type PanelFilter,
  type RoleFilter,
} from "./ownership-model";
import { OwnershipToolbar } from "./ownership-toolbar";
import { OwnershipWires } from "./ownership-wires";

export interface OwnershipPanelDemoProps {
  /** Source lines of main.act, used to quote the highlighted line. */
  sourceLines: readonly string[];
  /** Called with the 0-based line to highlight in main.act, or null. */
  onHighlightLine?: (line: number | null) => void;
}

const GROUPS = groupByVerb(HERO_OWNERSHIP.rows);
const WIDTH = graphWidth(HERO_OWNERSHIP.laneCount);

function rowLabel(row: OwnershipRow): string {
  const detail = row.detail ? `, ${row.detail}` : "";
  return `${row.role} ${row.summary}${detail}, ${row.state}, line ${row.line}`;
}

function onActivateKey(event: KeyboardEvent, action: () => void) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    action();
  }
}

/**
 * A read-only replica of the Actus Ownership panel of the VS Code extension
 * for the program on the landing page. The rows are the compiler's answer
 * (src/data/hero-ownership.ts); the behaviour follows the webview of the
 * extension (ownershipGraphView.ts).
 */
export function OwnershipPanelDemo(props: OwnershipPanelDemoProps) {
  const [role, setRole] = createSignal<RoleFilter>("all");
  const [query, setQuery] = createSignal("");
  const [onlyFocused, setOnlyFocused] = createSignal(false);
  const [focusedBindingId, setFocusedBindingId] = createSignal<string | null>(null);
  const [selectedRowId, setSelectedRowId] = createSignal<string | null>(null);
  const [hoveredBindingId, setHoveredBindingId] = createSignal<string | null>(null);
  const [collapsed, setCollapsed] = createSignal<ReadonlySet<string>>(new Set());

  // Getters keep the dependencies lazy: the focused participant is read only
  // while "Focus Cursor" is on, so a click does not rebuild the rows.
  const filter: PanelFilter = {
    get role() {
      return role();
    },
    get query() {
      return query();
    },
    get onlyFocused() {
      return onlyFocused();
    },
    get focusedBindingId() {
      return focusedBindingId();
    },
  };
  const filtered = () => isFiltered(filter);
  const activeBindingId = () => hoveredBindingId() ?? focusedBindingId();
  const verbIds = GROUPS.flatMap((group) => (group.verbRow ? [group.verbRow.id] : []));
  const allCollapsed = () => verbIds.length > 0 && collapsed().size >= verbIds.length;

  const visibleGroups = createMemo(() => {
    const hideEmpty = isFiltered(filter);
    return GROUPS.map((group) => ({
      group,
      visible: group.rows.filter((row) => rowMatches(row, filter)),
    })).filter((entry) => !hideEmpty || entry.visible.length > 0);
  });
  const shownCount = () => visibleGroups().reduce((sum, entry) => sum + entry.visible.length, 0);

  const selectedRow = () => HERO_OWNERSHIP.rows.find((row) => row.id === selectedRowId());

  const clearFocus = () => {
    setFocusedBindingId(null);
    setSelectedRowId(null);
    props.onHighlightLine?.(null);
  };
  const toggleRow = (row: OwnershipRow) => {
    if (selectedRowId() === row.id) {
      clearFocus();
      return;
    }
    setFocusedBindingId(row.bindingId);
    setSelectedRowId(row.id);
    props.onHighlightLine?.(row.sourceLine);
  };
  const toggleVerb = (id: string) => {
    const next = new Set(collapsed());
    if (!next.delete(id)) next.add(id);
    setCollapsed(next);
  };
  const toggleCollapseAll = () => setCollapsed(allCollapsed() ? new Set() : new Set(verbIds));
  const reset = () => {
    setRole("all");
    setQuery("");
    setOnlyFocused(false);
    setCollapsed(new Set());
    setHoveredBindingId(null);
    clearFocus();
  };

  const caption = () => {
    const row = selectedRow();
    if (!row) return "Click a row to focus its participant and mark its line in main.act above. Esc clears.";
    const text = (props.sourceLines[row.sourceLine] ?? "").trim();
    return `Line ${row.sourceLine + 1} of main.act: ${text}`;
  };

  return (
    <div
      class="ops-panel"
      role="region"
      aria-label="Actus Ownership panel for main.act"
      onKeyDown={(event) => {
        if (event.key === "Escape") clearFocus();
      }}
    >
      <OwnershipToolbar
        fileLabel={`${HERO_OWNERSHIP.fileName} · ${HERO_OWNERSHIP.bindingCount} bindings`}
        query={query()}
        role={role()}
        onlyFocused={onlyFocused()}
        allCollapsed={allCollapsed()}
        onQuery={setQuery}
        onRole={setRole}
        onToggleCollapseAll={toggleCollapseAll}
        onToggleFocusOnly={() => setOnlyFocused(!onlyFocused())}
        onRefresh={reset}
      />
      <div class="ops-list">
        <Show
          when={visibleGroups().length > 0}
          fallback={<div class="ops-empty">No ownership transitions match the current filter.</div>}
        >
          <For each={visibleGroups()}>
            {(entry) => {
              const verbRow = entry.group.verbRow;
              const isCollapsed = () => !filtered() && verbRow !== null && collapsed().has(verbRow.id);
              const wires = createMemo(() => buildWires(entry.visible, WIDTH));
              return (
                <div class="ops-group">
                  <Show when={verbRow !== null && !filtered() ? verbRow : null}>
                    {(header) => (
                      <div
                        class="ops-row ops-verbrow"
                        role="button"
                        tabindex="0"
                        aria-expanded={isCollapsed() ? "false" : "true"}
                        aria-label={`verb ${header().bindingName}, ${entry.group.rows.length} events, ${header().state}, line ${header().line}`}
                        onClick={() => toggleVerb(header().id)}
                        onKeyDown={(event) => onActivateKey(event, () => toggleVerb(header().id))}
                      >
                        <span class="ops-verbname">
                          <span class="ops-chevron" aria-hidden="true">{isCollapsed() ? "▸" : "▾"}</span>
                          <span class="ops-verbkw">verb</span>
                          <span>{header().bindingName}</span>
                        </span>
                        <span class="ops-detail">{entry.group.rows.length} events</span>
                        <span class="ops-state">{header().state}</span>
                        <span class="ops-loc">Ln {header().line}:{header().character}</span>
                      </div>
                    )}
                  </Show>
                  <Show when={!isCollapsed() && entry.visible.length > 0}>
                    <div class="ops-body">
                      <OwnershipWires
                        wires={wires()}
                        width={WIDTH}
                        height={entry.visible.length * ROW_HEIGHT}
                        activeBindingId={activeBindingId()}
                      />
                      <div class="ops-rows">
                        <For each={entry.visible}>
                          {(row) => {
                            const focused = () => focusedBindingId() === row.bindingId;
                            const dimmed = () =>
                              focusedBindingId() !== null && !onlyFocused() && !focused();
                            return (
                              <div
                                class="ops-row"
                                role="button"
                                tabindex="0"
                                aria-pressed={selectedRowId() === row.id ? "true" : "false"}
                                aria-label={rowLabel(row)}
                                data-focused={focused() ? "true" : "false"}
                                data-dimmed={dimmed() ? "true" : "false"}
                                onClick={() => toggleRow(row)}
                                onKeyDown={(event) => onActivateKey(event, () => toggleRow(row))}
                                onMouseEnter={() => setHoveredBindingId(row.bindingId)}
                                onMouseLeave={() => setHoveredBindingId(null)}
                                onFocus={() => setHoveredBindingId(row.bindingId)}
                                onBlur={() => setHoveredBindingId(null)}
                              >
                                <span class={`ops-badge ops-role-${row.role}`}>{row.role}</span>
                                <span class="ops-summary" title={row.summary}>{row.summary}</span>
                                <span class="ops-detail" title={row.detail}>{row.detail}</span>
                                <span class="ops-state">{row.state}</span>
                                <span class="ops-loc">Ln {row.line}:{row.character}</span>
                              </div>
                            );
                          }}
                        </For>
                      </div>
                    </div>
                  </Show>
                </div>
              );
            }}
          </For>
        </Show>
      </div>
      <p class="sr-only" aria-live="polite">{shownCount()} rows shown</p>
      <p class="ops-caption" aria-live="polite">{caption()}</p>
    </div>
  );
}
