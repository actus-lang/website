const stickerModules = import.meta.glob<string>(
  "../../assets/stickers/*.{png,webp,svg}",
  { eager: true, import: "default" },
);

export interface MascotStickerAsset {
  id: string;
  src: string;
  label: string;
}

export const MASCOT_STICKERS: MascotStickerAsset[] = Object.entries(stickerModules)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([filePath, src]) => {
    const fileName = filePath.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "mascot";
    const label = fileName.replace(/[-_]+/g, " ");
    return { id: fileName, src, label };
  });

const ANGLES = [-16, -10, -5, 0, 5, 10, 16];

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export interface PageMascotConfig {
  stickerIndex: number;
  angle: number;
}

export function pickMascotForPage(pageUrl: string | undefined): PageMascotConfig | undefined {
  if (!pageUrl || MASCOT_STICKERS.length === 0) return undefined;
  const h1 = hashString(pageUrl);
  const h2 = hashString(`${pageUrl}:angle`);
  return {
    stickerIndex: h1 % MASCOT_STICKERS.length,
    angle: ANGLES[h2 % ANGLES.length],
  };
}
