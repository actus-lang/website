import { createMemo, Show, type Component } from "solid-js";
import { MASCOT_STICKERS, pickMascotForPage } from "./registry";
import { useCornerAnchor } from "./use-corner-anchor";
import "./mascot-sticker.css";

export interface MascotStickerProps {
  pageUrl?: string;
}

export const MascotSticker: Component<MascotStickerProps> = (props) => {
  let markerRef: HTMLSpanElement | undefined;

  const isMascotPage = () => /^\/mascot\/?$/.test(props.pageUrl ?? "");
  const config = createMemo(() => pickMascotForPage(props.pageUrl));
  const corner = useCornerAnchor(() => markerRef, () => props.pageUrl);

  const sticker = createMemo(() => {
    const c = config();
    if (!c || MASCOT_STICKERS.length === 0) return undefined;
    return MASCOT_STICKERS[c.stickerIndex];
  });

  return (
    <>
      <span ref={markerRef} class="hidden" aria-hidden="true" />
      <Show when={!isMascotPage() && corner.visible() && config() && sticker()}>
        {(current) => (
          <a
            href="/mascot"
            title="Meet the Actus mascot"
            aria-label={`Actus mascot sticker: ${current().label}. Open the mascot gallery.`}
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
          </a>
        )}
      </Show>
    </>
  );
};
