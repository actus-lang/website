/**
 * Where the name comes from. The claim follows the project's language model
 * (AGENTS.md and the manuscript, section 2): the roles are taken from the
 * ergative alignment of Georgian grammar.
 */
export function NameOrigin() {
  return (
    <p class="max-w-[72ch] text-[17px] leading-[1.6] text-muted-foreground">
      <strong class="font-semibold text-foreground">Why ergative?</strong> The model comes from
      Georgian grammar, where an ending on each noun marks the part it plays in the action. In Actus
      the call site marks the part each participant plays in the call, for example{" "}
      <code class="font-mono text-[14px] text-foreground">archive(log: dat log)</code>. A role belongs
      to the participant at the call, not to its type.
    </p>
  );
}
