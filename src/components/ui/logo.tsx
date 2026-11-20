import { splitProps, type Component, type JSX } from "solid-js";
import { cn } from "@/lib/cn";

export interface LogoProps extends JSX.SvgSVGAttributes<SVGSVGElement> {
  class?: string;
}

/**
 * Official Nikala UI Logo Component with dynamic contrast stroke and accent fill.
 */
export const Logo: Component<LogoProps> = (props) => {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <svg
      width="754" height="665" viewBox="0 0 754 665" fill="none" xmlns="http://www.w3.org/2000/svg"
      class={cn("h-7 w-7 shrink-0 select-none", local.class)}
      {...rest}
    >
      <path d="M753.127 661.455L376.964 1.04297L301.113 146.468L396.572 316.919L301.113 486.469H499.085L598.334 661.455H753.127Z" fill="#21F1A8" />
      <path d="M348.76 316.919L274.914 192.209L0.867188 664.043L547.618 661.455L478.582 530.066L234.64 526.308L348.76 316.919Z" fill="#21F1A8" />
      <path d="M753.127 661.455L376.964 1.04297L301.113 146.468L396.572 316.919L301.113 486.469H499.085L598.334 661.455H753.127Z" stroke="black" />
      <path d="M348.76 316.919L274.914 192.209L0.867188 664.043L547.618 661.455L478.582 530.066L234.64 526.308L348.76 316.919Z" stroke="black" />
    </svg>
  );
};