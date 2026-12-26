import { Static, Type } from "@sinclair/typebox";

export const StatusType = Type.Union([
  Type.Literal('WATCHING'),
  Type.Literal('FINISHED'),
  Type.Literal('INTERESTED'),
  Type.Literal('SUSPENDED'),
], { $id: "StatusType" });
export type StatusType = Static<typeof StatusType>;
