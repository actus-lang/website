import { createEffect, createMemo, createSignal, Show, type Component } from "solid-js";
import { MASCOT_STICKERS, pickMascotForPage } from "./registry";
import { useCornerAnchor } from "./use-corner-anchor";
import "./mascot-sticker.css";

export interface MascotStickerProps {
  pageUrl?: string;
}

export const MascotSticker: Component<MascotStickerProps> = (props) => {
  const [clickOffset, setClickOffset] = createSignal(0);
  let markerRef: HTMLSpanElement | undefined;

  const config = createMemo(() => pickMascotForPage(props.pageUrl));
  const corner = useCornerAnchor(() => markerRef, () => props.pageUrl);

  createEffect(() => {
    void props.pageUrl;
    setClickOffset(0);
  });

  const sticker = createMemo(() => {
    const c = config();
    if (!c || MASCOT_STICKERS.length === 0) return undefined;
    return MASCOT_STICKERS[(c.stickerIndex + clickOffset()) % MASCOT_STICKERS.length];
  });

  const handleCycle = () => {
    if (MASCOT_STICKERS.length <= 1) return;
    setClickOffset((n) => n + 1);
  };

  return (
    <>
      <span ref={markerRef} class="hidden" aria-hidden="true" />
      <Show when={corner.visible() && config() && sticker()}>
        {(current) => (
          <button
            type="button"
            onClick={handleCycle}
            title={
              MASCOT_STICKERS.length > 1
                ? `Actus mascot (${current().label}) — click to swap sticker`
                : `Actus mascot (${current().label})`
            }
            aria-label={`Actus mascot sticker: ${current().label}`}
            class="actus-mascot-sticker"
            style={{
              left: `${corner.x()}px`,
              top: `${corner.y()}px`,
              "--sticker-rotate": `${config()!.angle}deg`,
            }}
          >
            <img
              src={current().src}
              alt={`Actus mascot — ${current().label}`}
              loading="lazy"
              decoding="async"
              draggable={false}
              class="actus-mascot-sticker__img"
            />
          </button>
        )}
      </Show>
    </>
  );
};
