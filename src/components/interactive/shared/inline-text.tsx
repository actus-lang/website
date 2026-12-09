import { For, type Component } from "solid-js";

export interface InlineTextProps {
  text: string;
}

/**
 * Renders plain prose with inline backtick-delimited code spans styled as `<code>`.
 */
export const InlineText: Component<InlineTextProps> = (props) => {
  const parts = () => props.text.split(/(`[^`]+`)/g);

  return (
    <For each={parts()}>
      {(part) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code class="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">
            {part.slice(1, -1)}
          </code>
        ) : (
          <>{part}</>
        )
      }
    </For>
  );
};
