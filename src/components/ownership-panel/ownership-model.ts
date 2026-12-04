import type { OwnershipRoleName, OwnershipRow } from "../../data/hero-ownership";

/**
 * Pure rules of the Ownership panel replica. They are ported from the VS Code
 * extension (vscode-actus/src/ownership/ownershipGraphView.ts, the script of
 * the webview): grouping by verb, the filters, and the geometry of the
 * connector brackets.
 */

export type RoleFilter = "all" | Exclude<OwnershipRoleName, "verb">;

export interface PanelFilter {
  role: RoleFilter;
  query: string;
  onlyFocused: boolean;
  focusedBindingId: string | null;
}

export interface VerbGroup {
  verbRow: OwnershipRow | null;
  rows: OwnershipRow[];
}

export interface Wire {
  id: string;
  bindingId: string;
  /** Role colour name of the event the wire leaves from. */
  role: OwnershipRoleName;
  path: string;
}

export const ROW_HEIGHT = 28;
const WIRE_SPACING = 10;
const WIRE_RADIUS = 9;

export function groupByVerb(rows: readonly OwnershipRow[]): VerbGroup[] {
  const groups: VerbGroup[] = [];
  let active: VerbGroup = { verbRow: null, rows: [] };
  for (const row of rows) {
    if (row.kind === "verb") {
      if (active.verbRow || active.rows.length > 0) groups.push(active);
      active = { verbRow: row, rows: [] };
    } else {
      active.rows.push(row);
    }
  }
  if (active.verbRow || active.rows.length > 0) groups.push(active);
  return groups;
}

export function isFiltered(filter: PanelFilter): boolean {
  return filter.onlyFocused || filter.role !== "all" || filter.query.trim() !== "";
}

/** Same predicate as the webview: focus-only, role chip, then the search text. */
export function rowMatches(row: OwnershipRow, filter: PanelFilter): boolean {
  if (filter.onlyFocused && filter.focusedBindingId && row.bindingId !== filter.focusedBindingId) {
    return false;
  }
  if (filter.role !== "all" && row.role !== filter.role) return false;
  const query = filter.query.trim().toLowerCase();
  if (query) {
    const text = `${row.bindingName} ${row.summary} ${row.detail} ${row.state} ${row.role}`.toLowerCase();
    if (!text.includes(query)) return false;
  }
  return true;
}

export function graphWidth(laneCount: number): number {
  return Math.max(28, Math.max(1, laneCount) * 10 + 12);
}

/**
 * One bracket joins each pair of consecutive events of a participant. Scalars
 * are values and have no connector. Rows are `ROW_HEIGHT` pixels tall.
 */
export function buildWires(groupRows: readonly OwnershipRow[], width: number): Wire[] {
  const byBinding = new Map<string, Array<{ row: OwnershipRow; index: number }>>();
  groupRows.forEach((row, index) => {
    if (row.kind === "value" || row.isScalar) return;
    const list = byBinding.get(row.bindingId) ?? [];
    list.push({ row, index });
    byBinding.set(row.bindingId, list);
  });

  const wires: Wire[] = [];
  for (const [bindingId, events] of byBinding) {
    if (events.length < 2) continue;
    const railX = Math.max(4, width - 10 - events[0].row.lane * WIRE_SPACING);
    for (let e = 0; e < events.length - 1; e += 1) {
      const from = events[e];
      const to = events[e + 1];
      const y1 = from.index * ROW_HEIGHT + (e > 0 ? 16 : 14);
      const y2 = to.index * ROW_HEIGHT + (e + 1 < events.length - 1 ? 12 : 14);
      const r = Math.min(WIRE_RADIUS, (y2 - y1) / 2, width - railX);
      const path = [
        "M", width, y1,
        "L", railX + r, y1,
        "A", r, r, 0, 0, 0, railX, y1 + r,
        "L", railX, y2 - r,
        "A", r, r, 0, 0, 0, railX + r, y2,
        "L", width, y2,
      ].join(" ");
      wires.push({ id: `${bindingId}:${e}`, bindingId, role: from.row.role, path });
    }
  }
  return wires;
}
