export type IntType = "u8" | "i8";
export type MathOp = "add" | "sub";
export type OverflowMode = "trap" | "wrap" | "saturate";

export interface IntBounds {
  min: number;
  max: number;
}

export const INT_BOUNDS: Record<IntType, IntBounds> = {
  u8: { min: 0, max: 255 },
  i8: { min: -128, max: 127 },
};

export interface OverflowResult {
  exact: number;
  overflowed: boolean;
  trapped: boolean;
  value: number | null;
  operatorSymbol: string;
  explanation: string;
}

export function operatorFor(op: MathOp, mode: OverflowMode): string {
  const base = op === "add" ? "+" : "-";
  if (mode === "wrap") return `${base}%`;
  if (mode === "saturate") return `${base}|`;
  return base;
}

export function toBits8(n: number): number[] {
  const byte = ((n % 256) + 256) % 256;
  const bits: number[] = [];
  for (let i = 7; i >= 0; i--) {
    bits.push((byte >> i) & 1);
  }
  return bits;
}

export function computeOverflow(
  type: IntType,
  op: MathOp,
  mode: OverflowMode,
  a: number,
  b: number,
): OverflowResult {
  const { min, max } = INT_BOUNDS[type];
  const exact = op === "add" ? a + b : a - b;
  const overflowed = exact < min || exact > max;
  const operatorSymbol = operatorFor(op, mode);

  if (!overflowed) {
    return {
      exact,
      overflowed: false,
      trapped: false,
      value: exact,
      operatorSymbol,
      explanation: `Result ${exact} fits inside ${type} (${min}..${max}). All three operators return the same value.`,
    };
  }

  if (mode === "trap") {
    return {
      exact,
      overflowed: true,
      trapped: true,
      value: null,
      operatorSymbol,
      explanation: `Exact result ${exact} is outside ${type} (${min}..${max}). Default \`${operatorSymbol}\` stops the program instead of silently producing a wrong number.`,
    };
  }

  if (mode === "wrap") {
    const raw = ((exact % 256) + 256) % 256;
    const wrapped = type === "i8" && raw >= 128 ? raw - 256 : raw;
    return {
      exact,
      overflowed: true,
      trapped: false,
      value: wrapped,
      operatorSymbol,
      explanation: `Exact result ${exact} wraps modulo 256 into ${wrapped}. You opted into modular arithmetic explicitly with \`${operatorSymbol}\`.`,
    };
  }

  const saturated = exact > max ? max : min;
  return {
    exact,
    overflowed: true,
    trapped: false,
    value: saturated,
    operatorSymbol,
    explanation: `Exact result ${exact} clamps at the ${type} boundary (${saturated}) because you chose saturating \`${operatorSymbol}\`.`,
  };
}
