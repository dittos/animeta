import { Static, Type } from "@sinclair/typebox";
import { SearchResultItem } from "src/schemas/search";
import { searchWorks } from "src/services/search";

export const ParamsSchema = Type.Object({ query: Type.String() });
export const ResultSchema = Type.Array(SearchResultItem);

export default async function (params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return await searchWorks(params.query, 30, /* minRecordCount */ 0)
}
