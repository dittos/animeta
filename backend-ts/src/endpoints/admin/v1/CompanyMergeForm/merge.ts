import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { Company } from "src/entities/company.entity";
import { db } from "src/database";
import { CompanyDto } from "src/schemas/admin";
import { serializeCompany } from "src/serializers/company";
import { mergeCompany } from "src/services/admin/company";

export const ParamsSchema = Type.Object({
  id: Type.String(),
  otherCompanyId: Type.String(),
});
export const ResultSchema = CompanyDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return db.transaction(async () => {
    const company = await db.findOne(Company, params.id)
    if (!company) throw ApiException.notFound()
    const other = await db.findOne(Company, params.otherCompanyId)
    if (!other) throw ApiException.notFound()
    await mergeCompany(company, other)
    return serializeCompany(company)
  })
}
