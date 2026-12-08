import { For, type Component } from "solid-js";

interface LogoVariant {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  filename: string;
  stageClass: string;
}

const LOGO_VARIANTS: LogoVariant[] = [
  {
    id: "green",
    label: "Actus Green",
    subtitle: "#21F1A8 · SVG",
    href: "/brand/actus-logo.svg",
    filename: "actus-logo.svg",
    stageClass: "bg-zinc-950 border-zinc-800",
  },
  {
    id: "black",
    label: "Black",
    subtitle: "#09090B · SVG",
    href: "/brand/actus-logo-black.svg",
    filename: "actus-logo-black.svg",
    stageClass: "bg-zinc-50 border-zinc-200",
  },
  {
    id: "white",
    label: "White",
    subtitle: "#FFFFFF · SVG",
    href: "/brand/actus-logo-white.svg",
    filename: "actus-logo-white.svg",
    stageClass: "bg-zinc-950 border-zinc-800",
  },
];

export const BrandLogoGallery: Component = () => {
  return (
    <div class="not-prose mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
      <For each={LOGO_VARIANTS}>
        {(item) => (
          <div class="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
            <div
              class={`flex h-44 items-center justify-center border-b p-8 ${item.stageClass}`}
            >
              <img
                src={item.href}
                alt={`Actus logo — ${item.label}`}
                loading="lazy"
                decoding="async"
                draggable={false}
                class="h-24 w-auto object-contain select-none"
              />
            </div>

            <div class="flex items-center justify-between gap-3 px-4 py-3">
              <div class="min-w-0">
                <div class="truncate text-sm font-medium text-foreground">
                  {item.label}
                </div>
                <div class="font-mono text-[11px] text-muted-foreground">
                  {item.subtitle}
                </div>
              </div>

              <a
                href={item.href}
                download={item.filename}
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
                <span>SVG</span>
              </a>
            </div>
          </div>
        )}
      </For>
    </div>
  );
};
