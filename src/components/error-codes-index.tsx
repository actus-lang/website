import { createMemo, createSignal, For, Show } from "solid-js";
import {
  ERROR_CATEGORIES,
  ERROR_CODES,
  type ErrorCategoryId,
} from "../data/error-codes";

type FilterValue = "all" | ErrorCategoryId;

export interface ErrorCodesIndexProps {
  category?: ErrorCategoryId;
}

export function ErrorCodesIndex(props: ErrorCodesIndexProps) {
  const [query, setQuery] = createSignal("");
  const [selectedCategory, setSelectedCategory] = createSignal<FilterValue>("all");

  const activeCategory = (): FilterValue => props.category ?? selectedCategory();

  const countsByCategory = createMemo(() => {
    const counts: Record<string, number> = { all: ERROR_CODES.length };
    for (const item of ERROR_CODES) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  });

  const filtered = createMemo(() => {
    const q = query().trim().toLowerCase();
    const cat = activeCategory();

    return ERROR_CODES.filter((item) => {
      if (cat !== "all" && item.category !== cat) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  });

  const grouped = createMemo(() => {
    const items = filtered();
    return ERROR_CATEGORIES.map((cat) => ({
      ...cat,
      items: items.filter((item) => item.category === cat.id),
    })).filter((group) => group.items.length > 0);
  });

  return (
    <div class="not-prose mt-6 space-y-6">
      <div class="flex flex-col gap-3">
        <div class="relative">
          <input
            type="search"
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
            placeholder={
              props.category
                ? "Filter codes in this category (e.g. E1005, moved, arena)..."
                : "Filter by code or keyword (e.g. E1005, moved, arena, strict)..."
            }
            aria-label="Filter error codes"
            class="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20"
          />
          <Show when={query().trim().length > 0}>
            <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
              {filtered().length} {filtered().length === 1 ? "match" : "matches"}
            </span>
          </Show>
        </div>

        <Show when={!props.category}>
          <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Error categories">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory() === "all"}
              onClick={() => setSelectedCategory("all")}
              class={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory() === "all"
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              }`}
            >
              <span>All</span>
              <span class="opacity-70">{countsByCategory().all}</span>
            </button>

            <For each={ERROR_CATEGORIES}>
              {(cat) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory() === cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  class={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    selectedCategory() === cat.id
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span class="opacity-70">{countsByCategory()[cat.id] ?? 0}</span>
                </button>
              )}
            </For>
          </div>
        </Show>
      </div>

      <Show
        when={grouped().length > 0}
        fallback={
          <div class="rounded-lg border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
            No error codes match <code class="font-mono text-foreground">{query()}</code>.
          </div>
        }
      >
        <div class="space-y-8">
          <For each={grouped()}>
            {(group) => (
              <section class="space-y-3">
                <div class="flex items-baseline justify-between border-b border-border pb-2">
                  <Show
                    when={!props.category}
                    fallback={
                      <span class="text-xs font-medium text-muted-foreground">
                        {group.items.length} {group.items.length === 1 ? "code" : "codes"}
                      </span>
                    }
                  >
                    <a
                      href={`/errors/${group.id}`}
                      class="text-base font-semibold tracking-tight text-foreground hover:underline no-underline"
                    >
                      {group.label}
                    </a>
                  </Show>
                  <span class="font-mono text-xs text-muted-foreground">
                    {group.range}{!props.category ? ` · ${group.items.length}` : ""}
                  </span>
                </div>

                <div class="divide-y divide-border/70 rounded-lg border border-border overflow-hidden">
                  <For each={group.items}>
                    {(item) => (
                      <a
                        href={`/errors/${item.code}`}
                        class="group flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 px-4 py-3 bg-background hover:bg-muted/50 transition-colors no-underline"
                      >
                        <span class="font-mono text-xs font-semibold text-foreground shrink-0 sm:w-16 group-hover:underline">
                          {item.code}
                        </span>
                        <span class="text-sm font-medium text-foreground">
                          {item.title}
                        </span>
                      </a>
                    )}
                  </For>
                </div>
              </section>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}
