import { Static, Type } from "@sinclair/typebox";
import { rdb } from "src/db/tx";
import { asc } from "drizzle-orm";
import { companies } from "src/db/schema";
import { CompanyDto } from "src/schemas/admin";
import { serializeCompany } from "src/serializers/company";

export const ParamsSchema = Type.Object({});
export const ResultSchema = Type.Array(CompanyDto);

export default async function(_params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const companyRows = await rdb.select().from(companies).orderBy(asc(companies.name))
  return Promise.all(companyRows.map(it => serializeCompany(it, false)))
}
