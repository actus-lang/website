export type CallRole = "abs" | "ins" | "dat";

export interface RoleOutcome {
  status: "ok" | "error";
  code?: string;
  headline: string;
  reading: string;
  callerAfter: string;
  detail: string;
}

export interface SentenceScenario {
  id: string;
  label: string;
  verbName: string;
  signature: string;
  paramName: string;
  argName: string;
  extraArgs?: string;
  expectedRole: CallRole;
  followUpLine: string;
  outcomes: Record<CallRole, RoleOutcome>;
}
