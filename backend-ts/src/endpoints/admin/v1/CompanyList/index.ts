import { Static, Type } from "@sinclair/typebox";
import { Company } from "src/entities/company.entity";
import { db } from "src/database";
import { CompanyDto } from "src/schemas/admin";
import { serializeCompany } from "src/serializers/company";

export const ParamsSchema = Type.Object({});
export const ResultSchema = Type.Array(CompanyDto);

export default async function(_params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const companies = await db.find(Company, {order: {name: 'ASC'}})
  return Promise.all(companies.map(it => serializeCompany(it, false)))
}
