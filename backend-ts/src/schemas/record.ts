import { Static, Type } from "@sinclair/typebox";

export const UnratedRecord = Type.Object({
  id: Type.String(),
  title: Type.String(),
}, { $id: "UnratedRecord" });
export type UnratedRecord = Static<typeof UnratedRecord>;

export const RatingSummary = Type.Object({
  rating: Type.Number(),
  recordCount: Type.Number(),
}, { $id: "RatingSummary" });
export type RatingSummary = Static<typeof RatingSummary>;
