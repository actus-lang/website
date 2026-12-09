import type { Component } from "solid-js";
import { Badge } from "@/components/ui/badge";
import { SyntaxLine } from "../shared/syntax-line";
import { InlineText } from "../shared/inline-text";
import type { IntType, OverflowResult } from "./math";

export interface ResultCardProps {
  type: IntType;
  a: number;
  b: number;
  result: OverflowResult;
}

export const ResultCard: Component<ResultCardProps> = (props) => {
  const expr = () =>
    `erg out: ${props.type} = a ${props.result.operatorSymbol} b;   # a = ${props.a}${props.type}, b = ${props.b}${props.type}`;

  const badgeVariant = () => {
    if (props.result.trapped) return "destructive" as const;
    if (props.result.overflowed) return "warning" as const;
    return "success" as const;
  };

  const badgeLabel = () => {
    if (props.result.trapped) return "TRAP";
    if (props.result.overflowed) return "OVERFLOW HANDLED";
    return "IN RANGE";
  };

  return (
    <div class="space-y-3 p-4 sm:p-5 bg-background/60">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <code class="font-mono text-xs sm:text-sm text-foreground">
          <SyntaxLine lang="actus" text={expr()} />
        </code>
        <Badge variant={badgeVariant()} class="font-mono text-[11px]">
          {badgeLabel()}
        </Badge>
      </div>

      <div class="flex flex-wrap items-baseline gap-4">
        <div class="text-2xl font-mono font-bold tracking-tight text-foreground">
          {props.result.trapped ? "trap (exit status 101)" : `${props.result.value}${props.type}`}
        </div>
        <span class="font-mono text-xs text-muted-foreground">
          math exact: {props.result.exact}
        </span>
      </div>

      <p class="text-xs text-muted-foreground leading-relaxed m-0">
        <InlineText text={props.result.explanation} />
      </p>
    </div>
  );
};
