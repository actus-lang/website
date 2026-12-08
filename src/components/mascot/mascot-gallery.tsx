import { createSignal, For, type Component } from "solid-js";
import { MASCOT_STICKERS } from "./registry";

type PreviewSurface = "auto" | "light" | "dark";

const DISPLAY_NAMES: Record<string, string> = {
  pcb: "PCB",
};

function formatStickerName(id: string, label: string): string {
  if (DISPLAY_NAMES[id]) return DISPLAY_NAMES[id];
  return label.replace(/\b\w/g, (char) => char.toUpperCase());
}

export const MascotGallery: Component = () => {
  const [surface, setSurface] = createSignal<PreviewSurface>("auto");

  const stageClass = () => {
    const mode = surface();
    if (mode === "light") return "bg-zinc-50 border-zinc-200";
    if (mode === "dark") return "bg-zinc-950 border-zinc-800";
    return "bg-muted/40 border-border";
  };

  return (
    <div class="not-prose mt-6 space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <span class="text-xs font-mono text-muted-foreground">
          {MASCOT_STICKERS.length} {MASCOT_STICKERS.length === 1 ? "sticker" : "stickers"} · transparent PNG
        </span>

        <div class="inline-flex items-center rounded-lg border border-border bg-background p-0.5 text-xs">
          {(["auto", "light", "dark"] as PreviewSurface[]).map((mode) => (
            <button
              type="button"
              onClick={() => setSurface(mode)}
              class={`rounded-md px-2.5 py-1 font-medium capitalize transition-colors cursor-pointer ${
                surface() === mode
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <For each={MASCOT_STICKERS}>
          {(item) => (
            <div class="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
              <div
                class={`flex h-52 items-center justify-center border-b p-6 transition-colors ${stageClass()}`}
              >
                <img
                  src={item.src}
                  alt={`Actus mascot — ${item.label}`}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  class="max-h-40 w-auto max-w-full object-contain select-none"
                />
              </div>

              <div class="flex items-center justify-between gap-3 px-4 py-3">
                <div class="min-w-0">
                  <div class="truncate text-sm font-medium text-foreground">
                    {formatStickerName(item.id, item.label)}
                  </div>
                  <div class="font-mono text-[11px] text-muted-foreground">
                    {item.hdWidth && item.hdHeight
                      ? `${item.hdWidth}×${item.hdHeight} PNG`
                      : `actus-mascot-${item.id}.png`}
                  </div>
                </div>

                <a
                  href={item.downloadSrc}
                  download={`actus-mascot-${item.id}.png`}
                  class="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted no-underline"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <span>PNG</span>
                </a>
              </div>
            </div>
          )}
        </For>
      </div>
    </div>
  );
};
