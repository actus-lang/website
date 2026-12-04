import examples from "./landing-examples.json";

/**
 * The programs of the landing page and what the compiler prints for each.
 * landing-examples.json is read by scripts/check_examples.py, which runs every
 * entry with the real compiler. `kind` is `run`, `compiles` or `fails=E####`.
 * `expected` is everything `actus run` prints (`run`) or the diagnostic with
 * the project folder written as `<root>/` (`fails=E####`).
 */
export interface LandingExample {
  id: string;
  kind: string;
  source: string;
  expected: string;
}

export const LANDING_EXAMPLES: readonly LandingExample[] = examples;

export function landingExample(id: string): LandingExample {
  const found = LANDING_EXAMPLES.find((example) => example.id === id);
  if (!found) throw new Error(`landing example not found: ${id}`);
  return found;
}

/** Shows a diagnostic the way the rest of the site does: with a sample project folder. */
export function displayOutput(expected: string): string {
  return expected.replaceAll("<root>/", "/home/you/hello/");
}
