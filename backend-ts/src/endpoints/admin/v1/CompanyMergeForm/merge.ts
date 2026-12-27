import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { CompanyDto } from "src/schemas/admin";
import { serializeCompany } from "src/serializers/company";
import { getCompany, mergeCompany } from "src/services/admin/company";
import { transaction } from "src/db/transaction";

export const ParamsSchema = Type.Object({
  id: Type.String(),
  otherCompanyId: Type.String(),
});
export const ResultSchema = CompanyDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return transaction(async () => {
    const company = await getCompany(Number(params.id))
    if (!company) throw ApiException.notFound()
    const other = await getCompany(Number(params.otherCompanyId))
    if (!other) throw ApiException.notFound()
    await mergeCompany(company, other)
    return serializeCompany(company)
  })
}
