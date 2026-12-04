import { Show } from "solid-js";

export interface ScreenshotProps {
  src: string;
  alt: string;
  caption?: string;
}

export function Screenshot(props: ScreenshotProps) {
  return (
    <figure class="my-4">
      <img
        src={props.src}
        alt={props.alt}
        loading="lazy"
        class="max-w-full rounded-lg border border-border"
      />
      <Show when={props.caption}>
        <figcaption class="mt-2 text-sm text-muted-foreground">{props.caption}</figcaption>
      </Show>
    </figure>
  );
}
