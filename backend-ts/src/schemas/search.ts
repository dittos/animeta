import { Static, Type } from "@sinclair/typebox";

export const SearchResultItem = Type.Object({
  id: Type.Number(),
  title: Type.String(),
  recordCount: Type.Number(),
}, { $id: "SearchResultItem" });
export type SearchResultItem = Static<typeof SearchResultItem>;
