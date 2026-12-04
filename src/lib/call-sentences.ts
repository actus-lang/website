/**
 * Turns a call line of an Actus program into one sentence about the
 * participants and their roles, in the vocabulary of the manual: an `ins`
 * argument is lent for the call and comes back, a `dat` argument is handed
 * over for good, an `abs` argument is only looked at, and a scalar is a value
 * that carries no role (ADR-0126). The sentence is built from the source
 * line, so it cannot drift from the code.
 */
export type SentencePart =
  | { kind: "text"; text: string }
  | { kind: "code"; text: string }
  | { kind: "role"; text: string; role: "erg" | "abs" | "ins" | "dat" };

interface CallArgument {
  parameter: string;
  role: "erg" | "abs" | "ins" | "dat";
  expression: string;
}

const CALL_LINE = /^\s*([A-Za-z_]\w*)\((.*)\);\s*$/;
const ARGUMENT = /^([A-Za-z_]\w*):\s*(erg|abs|ins|dat)\s+(.+)$/;
const VERB_LINE = /^\s*verb\s+([A-Za-z_]\w*)\s*\(/;
const BINDING_LINE = /^\s*erg\s+([A-Za-z_]\w*)\s*:\s*([A-Za-z_]\w*)/;
const SCALAR_TYPE = /^(Int|Bool|Usize|[ui]\d+|f32|f64)$/;
const LITERAL = /^(-?\d[\w.]*|true|false)$/;

const text = (value: string): SentencePart => ({ kind: "text", text: value });
const code = (value: string): SentencePart => ({ kind: "code", text: value });
const role = (value: CallArgument["role"]): SentencePart => ({ kind: "role", text: value, role: value });

function parseArguments(list: string): CallArgument[] | null {
  const parsed: CallArgument[] = [];
  for (const piece of list.split(/,\s*(?=[A-Za-z_]\w*:)/)) {
    const match = ARGUMENT.exec(piece.trim());
    if (!match) return null;
    parsed.push({ parameter: match[1], role: match[2] as CallArgument["role"], expression: match[3] });
  }
  return parsed;
}

function enclosingVerb(lines: readonly string[], index: number): string {
  for (let i = index; i >= 0; i--) {
    const match = VERB_LINE.exec(lines[i]);
    if (match) return match[1];
  }
  return "the verb";
}

function scalarBindings(lines: readonly string[], index: number): Set<string> {
  const names = new Set<string>();
  for (let i = 0; i < index; i++) {
    const match = BINDING_LINE.exec(lines[i]);
    if (match && SCALAR_TYPE.test(match[2])) names.add(match[1]);
  }
  return names;
}

function participantSentence(caller: string, callee: string, argument: CallArgument): SentencePart[] {
  const name = argument.expression;
  const asParameter = argument.parameter === name ? [] : [text(" as "), code(argument.parameter)];
  const chip = [role(argument.role), text(" ")];
  if (argument.role === "ins") {
    return [...chip, code(caller), text(" lends "), code(name), text(" to "), code(callee), ...asParameter,
      text(" for the call; it comes back to "), code(caller), text(". ")];
  }
  if (argument.role === "dat") {
    return [...chip, code(caller), text(" hands "), code(name), text(" over to "), code(callee), ...asParameter,
      text(" for good; after this line "), code(caller), text(" can no longer use it. ")];
  }
  return [...chip, code(callee), text(" only looks at "), code(name), ...asParameter, text(": "), code(caller),
    text(" keeps it and nothing changes. ")];
}

function valueSentence(caller: string, callee: string, values: CallArgument[], others: number): SentencePart[] {
  const plural = values.length > 1 ? "s" : "";
  const parts: SentencePart[] =
    others > 0
      ? [code(callee), text(` also gets the value${plural} `)]
      : [code(caller), text(" gives "), code(callee), text(` the value${plural} `)];
  values.forEach((value, i) => {
    if (i > 0) parts.push(text(i === values.length - 1 ? " and " : ", "));
    parts.push(code(value.expression), text(" as "), code(value.parameter));
  });
  parts.push(text(". A number is a value, so nothing is lent or handed over."));
  return parts;
}

/** The sentence for the call on `lines[index]`, or null when the line is not a call with written roles. */
export function callSentence(lines: readonly string[], index: number): SentencePart[] | null {
  const call = CALL_LINE.exec(lines[index]);
  if (!call) return null;
  const args = parseArguments(call[2]);
  if (!args) return null;
  const caller = enclosingVerb(lines, index);
  const scalars = scalarBindings(lines, index);
  const isValue = (argument: CallArgument) => LITERAL.test(argument.expression) || scalars.has(argument.expression);
  const participants = args.filter((argument) => !isValue(argument));
  const values = args.filter(isValue);
  if (participants.some((argument) => argument.role === "erg")) return null;
  const parts = participants.flatMap((argument) => participantSentence(caller, call[1], argument));
  if (values.length > 0) parts.push(...valueSentence(caller, call[1], values, participants.length));
  if (parts.length > 0 && parts[parts.length - 1].kind === "text") {
    const last = parts[parts.length - 1] as { kind: "text"; text: string };
    parts[parts.length - 1] = text(last.text.trimEnd());
  }
  return parts;
}

/** Every call line of the program that has a sentence, as `line index -> sentence`. */
export function callSentences(lines: readonly string[]): Map<number, SentencePart[]> {
  const sentences = new Map<number, SentencePart[]>();
  lines.forEach((_, index) => {
    const sentence = callSentence(lines, index);
    if (sentence) sentences.set(index, sentence);
  });
  return sentences;
}
