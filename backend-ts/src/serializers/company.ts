import { rdb } from "src/db/tx";
import { eq } from "drizzle-orm";
import { workCompany, works } from "src/db/schema";
import type { CompanyRow } from "src/db/schema";
import { CompanyDto } from "src/schemas/admin";

export async function serializeCompany(company: CompanyRow, includeWorks: boolean = true): Promise<CompanyDto> {
  const workRows = includeWorks ? await rdb.select({
    id: works.id,
    title: works.title,
  }).from(workCompany)
    .innerJoin(works, eq(works.id, workCompany.work_id))
    .where(eq(workCompany.company_id, company.id)) : []
  return {
    id: company.id.toString(),
    name: company.name,
    works: includeWorks ? workRows.map(it => ({
      id: it.id.toString(),
      title: it.title,
    })) : undefined,
    metadata: company.metadata,
  }
}
