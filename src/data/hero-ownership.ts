// Generated from the `actus/memoryGraph` and `actus/semanticModel` answers of
// the Actus language server (actus 0.3.0) for HERO_CODE (the `hero` entry of src/data/landing-examples.json),
// turned into rows by the model of the VS Code extension
// (vscode-actus/src/ownership/ownershipGraphModel.ts). Do not edit by hand.
// Regenerate this file whenever HERO_CODE changes.

export type OwnershipRoleName = "verb" | "erg" | "abs" | "ins" | "dat" | "drop";

export type OwnershipRowKind =
  | "verb"
  | "bind"
  | "value"
  | "view"
  | "loan"
  | "transfer"
  | "transition"
  | "cleanup";

export interface OwnershipRow {
  id: string;
  /** Participant the row belongs to; rows with the same value share a connector. */
  bindingId: string;
  bindingName: string;
  role: OwnershipRoleName;
  kind: OwnershipRowKind;
  /** Scalars are values and carry no role connector. */
  isScalar: boolean;
  state: string;
  summary: string;
  detail: string;
  lane: number;
  /** 1-based line shown as "Ln line:character". */
  line: number;
  character: number;
  /** 0-based line of HERO_CODE that the row points at. */
  sourceLine: number;
}

export interface OwnershipSnapshot {
  fileName: string;
  bindingCount: number;
  laneCount: number;
  rows: OwnershipRow[];
}

export const HERO_OWNERSHIP: OwnershipSnapshot = {
  "fileName": "main.act",
  "bindingCount": 6,
  "laneCount": 1,
  "rows": [
    {
      "id": "verb:record:1",
      "bindingId": "verb:record",
      "bindingName": "record",
      "role": "verb",
      "kind": "verb",
      "isScalar": false,
      "state": "Scope",
      "summary": "verb record",
      "detail": "Action scope trunk",
      "lane": 0,
      "line": 2,
      "character": 1,
      "sourceLine": 1
    },
    {
      "id": "binding:0:bind",
      "bindingId": "binding:0",
      "bindingName": "log",
      "role": "ins",
      "kind": "bind",
      "isScalar": false,
      "state": "Active",
      "summary": "log: Buffer",
      "detail": "Declared as ins",
      "lane": 0,
      "line": 2,
      "character": 13,
      "sourceLine": 1
    },
    {
      "id": "binding:1:bind",
      "bindingId": "binding:1",
      "bindingName": "reading",
      "role": "abs",
      "kind": "value",
      "isScalar": true,
      "state": "Value",
      "summary": "reading: u8",
      "detail": "Scalar value (abs)",
      "lane": 0,
      "line": 2,
      "character": 30,
      "sourceLine": 1
    },
    {
      "id": "verb:archive:7",
      "bindingId": "verb:archive",
      "bindingName": "archive",
      "role": "verb",
      "kind": "verb",
      "isScalar": false,
      "state": "Scope",
      "summary": "verb archive",
      "detail": "Action scope trunk",
      "lane": 0,
      "line": 8,
      "character": 1,
      "sourceLine": 7
    },
    {
      "id": "binding:2:bind",
      "bindingId": "binding:2",
      "bindingName": "log",
      "role": "dat",
      "kind": "bind",
      "isScalar": false,
      "state": "Active",
      "summary": "log: Buffer",
      "detail": "Declared as dat",
      "lane": 0,
      "line": 8,
      "character": 14,
      "sourceLine": 7
    },
    {
      "id": "cleanup:1:drop:0",
      "bindingId": "binding:2",
      "bindingName": "log",
      "role": "drop",
      "kind": "cleanup",
      "isScalar": false,
      "state": "Dropped",
      "summary": "drop log",
      "detail": "Compiler cleanup plan (LIFO)",
      "lane": 0,
      "line": 10,
      "character": 2,
      "sourceLine": 9
    },
    {
      "id": "verb:main:11",
      "bindingId": "verb:main",
      "bindingName": "main",
      "role": "verb",
      "kind": "verb",
      "isScalar": false,
      "state": "Scope",
      "summary": "verb main",
      "detail": "Action scope trunk",
      "lane": 0,
      "line": 12,
      "character": 1,
      "sourceLine": 11
    },
    {
      "id": "binding:3:bind",
      "bindingId": "binding:3",
      "bindingName": "log",
      "role": "erg",
      "kind": "bind",
      "isScalar": false,
      "state": "Moved",
      "summary": "log: Buffer",
      "detail": "Declared as erg",
      "lane": 0,
      "line": 13,
      "character": 5,
      "sourceLine": 12
    },
    {
      "id": "transition:4:loaned",
      "bindingId": "binding:3",
      "bindingName": "log",
      "role": "ins",
      "kind": "loan",
      "isScalar": false,
      "state": "Suspended",
      "summary": "ins log -> record(log:)",
      "detail": "Exclusive ins loan to record(log:) (Active -> Suspended)",
      "lane": 0,
      "line": 14,
      "character": 21,
      "sourceLine": 13
    },
    {
      "id": "transition:5:returned",
      "bindingId": "binding:3",
      "bindingName": "log",
      "role": "ins",
      "kind": "transition",
      "isScalar": false,
      "state": "Active",
      "summary": "returned log",
      "detail": "Exclusive ins loan returned (Suspended -> Active)",
      "lane": 0,
      "line": 14,
      "character": 45,
      "sourceLine": 13
    },
    {
      "id": "transition:6:loaned",
      "bindingId": "binding:3",
      "bindingName": "log",
      "role": "ins",
      "kind": "loan",
      "isScalar": false,
      "state": "Suspended",
      "summary": "ins log -> record(log:)",
      "detail": "Exclusive ins loan to record(log:) (Active -> Suspended)",
      "lane": 0,
      "line": 15,
      "character": 21,
      "sourceLine": 14
    },
    {
      "id": "transition:7:returned",
      "bindingId": "binding:3",
      "bindingName": "log",
      "role": "ins",
      "kind": "transition",
      "isScalar": false,
      "state": "Active",
      "summary": "returned log",
      "detail": "Exclusive ins loan returned (Suspended -> Active)",
      "lane": 0,
      "line": 15,
      "character": 45,
      "sourceLine": 14
    },
    {
      "id": "binding:6:bind",
      "bindingId": "binding:6",
      "bindingName": "peak",
      "role": "erg",
      "kind": "value",
      "isScalar": true,
      "state": "Value",
      "summary": "peak: u8",
      "detail": "Scalar value (erg)",
      "lane": 0,
      "line": 16,
      "character": 5,
      "sourceLine": 15
    },
    {
      "id": "binding:7:bind",
      "bindingId": "binding:7",
      "bindingName": "hash",
      "role": "erg",
      "kind": "value",
      "isScalar": true,
      "state": "Value",
      "summary": "hash: u32",
      "detail": "Scalar value (erg)",
      "lane": 0,
      "line": 17,
      "character": 5,
      "sourceLine": 16
    },
    {
      "id": "transition:8:moved",
      "bindingId": "binding:3",
      "bindingName": "log",
      "role": "dat",
      "kind": "transfer",
      "isScalar": false,
      "state": "Moved",
      "summary": "dat log -> archive(log:)",
      "detail": "dat argument to archive(log:) (Active -> Moved)",
      "lane": 0,
      "line": 18,
      "character": 22,
      "sourceLine": 17
    }
  ]
};
