import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { Company } from "src/entities/company.entity";
import { db } from "src/database";
import { CompanyDto } from "src/schemas/admin";
import { serializeCompany } from "src/serializers/company";

export const ParamsSchema = Type.Object({ id: Type.String() });
export const ResultSchema = CompanyDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const company = await db.findOne(Company, params.id)
  if (!company) throw ApiException.notFound()
  return serializeCompany(company)
}
