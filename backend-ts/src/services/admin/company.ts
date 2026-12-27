import { LATEST_WORK_METADATA_VERSION } from "src/schemas/work_metadata";
import { ValidationError } from "src/services/exceptions";
import { rdb } from "src/db/tx";
import { eq } from "drizzle-orm";
import { companies, companyAnnIds, workCompany, works } from "src/db/schema";
import type { CompanyRow } from "src/db/schema";
import { applyWorkMetadata } from "../work";

export async function getCompany(id: number): Promise<CompanyRow | undefined> {
  const [company] = await rdb.select().from(companies)
    .where(eq(companies.id, id))
    .limit(1)
  return company
}

export async function getOrCreateCompany(name: string, annId?: number): Promise<CompanyRow> {
  if (annId) {
    const [existingByAnnId] = await rdb.select({
      id: companies.id,
      name: companies.name,
      metadata: companies.metadata,
      ann_id: companies.ann_id,
    }).from(companies)
      .innerJoin(companyAnnIds, eq(companyAnnIds.company_id, companies.id))
      .where(eq(companyAnnIds.ann_ids, annId))
      .limit(1)
    if (existingByAnnId) return existingByAnnId
  }
  const [existingByName] = await rdb.select().from(companies)
    .where(eq(companies.name, name))
    .limit(1)
  if (existingByName) return existingByName
  const [company] = await rdb.insert(companies).values({
    name,
    metadata: null,
    ann_id: annId ?? null,
  }).returning()
  if (annId) {
    await rdb.insert(companyAnnIds).values({
      company_id: company.id,
      ann_ids: annId,
    })
  }
  return company
}

export async function mergeCompany(company: CompanyRow, other: CompanyRow) {
  if (company.id === other.id)
    throw new ValidationError('Cannot merge itself')

  const otherWorks = await rdb.select({
    work: works,
    companyId: workCompany.company_id,
  }).from(workCompany)
    .innerJoin(works, eq(works.id, workCompany.work_id))
    .where(eq(workCompany.company_id, other.id))
  if (otherWorks.some(it => it.companyId === company.id))
    throw new ValidationError('Works with conflict exists')

  for (const workCompanyRow of otherWorks) {
    const work = workCompanyRow.work
    const metadata = work.metadata ?? {version: LATEST_WORK_METADATA_VERSION}
    await applyWorkMetadata(work, {
      ...metadata,
      studios: metadata.studios?.map(it => it === other.name ? company.name : it),
    })
  }

  await rdb.update(companyAnnIds).set({ company_id: company.id }).where(eq(companyAnnIds.company_id, other.id))

  await rdb.delete(companies).where(eq(companies.id, other.id))
}

export async function renameCompany(company: CompanyRow, name: string) {
  name = name.trim()
  if (name === '')
    throw new ValidationError('Empty name is not allowed')

  if (company.name === name)
    return;

  const [existing] = await rdb.select({ id: companies.id }).from(companies)
    .where(eq(companies.name, name))
    .limit(1)
  if (existing)
    throw new ValidationError('Name collsion')

  const prevName = company.name
  company.name = name
  await rdb.update(companies).set({ name }).where(eq(companies.id, company.id))

  const worksByCompany = await rdb.select({ work: works }).from(workCompany)
    .innerJoin(works, eq(works.id, workCompany.work_id))
    .where(eq(workCompany.company_id, company.id))
  for (const { work } of worksByCompany) {
    const metadata = work.metadata ?? {version: LATEST_WORK_METADATA_VERSION}
    await applyWorkMetadata(work, {
      ...metadata,
      studios: metadata.studios?.map(it => it === prevName ? company.name : it),
    })
  }
}
