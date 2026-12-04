import type { ActusToken } from "./actus-grammar";

/**
 * Splits a token stream into one token list per source line, so a whole line
 * can be wrapped and highlighted. Only plain and doc tokens can span lines.
 */
export function splitTokensByLine(tokens: readonly ActusToken[]): ActusToken[][] {
  const lines: ActusToken[][] = [[]];
  for (const token of tokens) {
    if (!token.text.includes("\n")) {
      lines[lines.length - 1].push(token);
      continue;
    }
    token.text.split("\n").forEach((piece, index) => {
      if (index > 0) lines.push([]);
      if (piece !== "") {
        lines[lines.length - 1].push({ ...token, value: piece, text: piece });
      }
    });
  }
  return lines;
}
