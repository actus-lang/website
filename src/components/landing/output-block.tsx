export interface OutputBlockProps {
  /** The command that produced the text, such as `actus run`. */
  command: string;
  /** The compiler's output, exactly as printed. */
  output: string;
  /** Accessible name of the block. */
  label: string;
}

/** The command and the real output of one compiler run. */
export function OutputBlock(props: OutputBlockProps) {
  return (
    <div
      role="group"
      aria-label={props.label}
      class="w-full min-w-0 overflow-hidden rounded-[8px] border border-border bg-card"
    >
      <div class="border-b border-border px-4 py-2 font-mono text-[13px] text-muted-foreground">
        <span aria-hidden="true">$ </span>
        <span class="text-foreground">{props.command}</span>
      </div>
      <div class="p-4">
        <pre class="m-0 whitespace-pre-wrap break-words font-mono text-[13px] leading-[1.6] text-foreground">
          <code>{props.output}</code>
        </pre>
      </div>
    </div>
  );
}
