import type { Component } from "solid-js";
import { Badge } from "@/components/ui/badge";

export type RoleName = "erg" | "abs" | "ins" | "dat";

const ROLE_GLOSS: Record<RoleName, string> = {
  erg: "owner",
  abs: "view",
  ins: "loan",
  dat: "transfer",
};

export interface RoleBadgeProps {
  role: RoleName;
  showGloss?: boolean;
}

export const RoleBadge: Component<RoleBadgeProps> = (props) => (
  <Badge variant="outline" class={`gap-1 font-mono il-role-${props.role} il-role-badge`}>
    <span>{props.role}</span>
    {props.showGloss && <span class="font-sans font-normal opacity-80">{ROLE_GLOSS[props.role]}</span>}
  </Badge>
);
