import { For } from "solid-js";
import { LandingSection, LINK_CLASS } from "./landing-section";

const TARGETS = [
  { system: "Linux", architecture: "x86-64", triple: "x86_64-unknown-linux-gnu", archive: "actus-0.6.1-x86_64-unknown-linux-gnu.tar.xz" },
  { system: "macOS", architecture: "arm64 (Apple silicon)", triple: "aarch64-apple-darwin", archive: "actus-0.6.1-aarch64-apple-darwin.tar.xz" },
  { system: "Windows", architecture: "x86-64", triple: "x86_64-pc-windows-msvc", archive: "actus-0.6.1-x86_64-pc-windows-msvc.zip" },
];

const TOOLS = [
  { command: "actus check", text: "Parse, resolve and validate a project without building it.", href: "/tools/everyday-commands/#check" },
  { command: "actus test", text: "Find and run the meta test verbs of a project.", href: "/tools/testing/" },
  { command: "actus fix", text: "Apply the safe fixes of diagnostics. A fix that changes behavior is listed, never applied.", href: "/tools/fixing-and-explaining-errors/#apply-the-safe-fixes" },
  { command: "actus explain", text: "Print the entry of a diagnostic code, offline and matching your compiler.", href: "/tools/fixing-and-explaining-errors/#explain-an-error" },
  { command: "actus fmt", text: "Format sources with the canonical rules, or only check the formatting.", href: "/tools/everyday-commands/#fmt" },
  { command: "actus watch", text: "Check the project again after every change to a source file.", href: "/tools/everyday-commands/#watch" },
  { command: "actus lsp", text: "The language server for editors, over standard input and output.", href: "/tools/editor-support/" },
  { command: "actus mcp", text: "A read-only server that lets an assistant ask the compiler about a project.", href: "/tools/using-actus-with-ai-assistants/" },
];

const CARD =
  "flex h-full flex-col rounded-[8px] border border-border bg-card p-5 text-left no-underline transition-colors duration-150 hover:border-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * Section "One program, many targets, and the tools": the release targets of
 * 0.6.1 (from the release assets and the install page), the commands of
 * `actus --help` worth knowing, and the VS Code extension.
 */
export function TargetsAndTools() {
  return (
    <LandingSection
      id="targets-and-tools"
      title="One program, many targets, and the tools"
      intro={
        <>
          Actus 0.6.1 is released for three targets, and the commands are the same on each. One download brings the
          compiler, the formatter, the test runner and the servers for your editor.{" "}
          <a href="/getting-started/install/" class={LINK_CLASS}>
            Install Actus
          </a>
        </>
      }
    >
      <ul class="grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-3" aria-label="Release targets of 0.6.1">
        <For each={TARGETS}>
          {(target) => (
            <li class="min-w-0 rounded-[8px] border border-border bg-card p-5">
              <span class="block text-[17px] font-semibold leading-[1.4] text-foreground">{target.system}</span>
              <span class="block text-[15px] leading-[1.6] text-muted-foreground">{target.architecture}</span>
              <code class="mt-2 block break-words font-mono text-[13px] text-[var(--actus-accent-ink)]">{target.triple}</code>
            </li>
          )}
        </For>
      </ul>

      <ul class="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4" aria-label="Tools">
        <For each={TOOLS}>
          {(tool) => (
            <li class="min-w-0">
              <a href={tool.href} class={CARD}>
                <code class="font-mono text-[15px] font-semibold text-[var(--actus-accent-ink)]">{tool.command}</code>
                <span class="mt-2 block text-[15px] leading-[1.6] text-muted-foreground">{tool.text}</span>
              </a>
            </li>
          )}
        </For>
      </ul>

      <div class="flex flex-col gap-3 rounded-[8px] border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div class="space-y-1">
          <span class="block text-[17px] font-semibold leading-[1.4] text-foreground">VS Code extension</span>
          <span class="block max-w-[72ch] text-[15px] leading-[1.6] text-muted-foreground">
            Errors while you type, the ownership panel, and tests in the editor, built on the
            language server of the compiler.
          </span>
        </div>
        <div class="flex flex-wrap items-center gap-3 text-[15px]">
          <a href="/vscode/" class={LINK_CLASS}>
            Read the extension guide
          </a>
          <a
            href="https://marketplace.visualstudio.com/items?itemName=actus-lang.vscode-actus"
            target="_blank"
            rel="noopener noreferrer"
            class={LINK_CLASS}
          >
            Open in the Marketplace
            <span class="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </LandingSection>
  );
}
