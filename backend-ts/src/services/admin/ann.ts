import * as cheerio from 'cheerio';
import got from 'got';
import { LATEST_WORK_METADATA_VERSION, Schedule, WorkMetadata } from "src/schemas/work_metadata";
import { Temporal } from '@js-temporal/polyfill'
import { applyWorkMetadata } from "src/services/work";
import { rdb } from "src/db/tx";
import { eq } from "drizzle-orm";
import { workCast, workStaff } from "src/db/schema";
import type { WorkRow } from "src/db/schema";
import { getOrCreateCompany } from "./company";
import { getOrCreatePerson } from "./person";

const $ = cheerio.load('')

export type GetAnnMetadataResult = cheerio.Cheerio<any>

export async function getAnnMetadata(annId: string): Promise<GetAnnMetadataResult> {
  const response = await got.get(`https://cdn.animenewsnetwork.com/encyclopedia/api.xml?anime=${annId}`).text()
  const doc = cheerio.load(response)
  return doc('anime').first()
}

export async function importAnnMetadata(work: WorkRow, anime: GetAnnMetadataResult): Promise<void> {
  const metadata: WorkMetadata = work.metadata ?? {version: LATEST_WORK_METADATA_VERSION}
  const durationMinutes = metadata.durationMinutes ?? getDurationMinutes(anime)
  const schedules = { ...getSchedules(anime), ...metadata.schedules }
  const website = metadata.website ??
    anime.find('info[type="Official website"][lang="JA"]')
      .toArray()
      .map(el => $(el).attr('href') ?? '')
      .find(it => !it.includes('twitter.com')) ?? null
  const studios = metadata.studios ?? await getStudios(anime)
  await applyWorkMetadata(work, {
    ...metadata,
    durationMinutes,
    schedules,
    website,
    studios,
  })

  const existingStaffs = await rdb.select().from(workStaff).where(eq(workStaff.work_id, work.id))
  const staffsByGid = new Map(existingStaffs
    .map(it => [(it.metadata as any)?.annGid, it]))
  const existingCasts = await rdb.select().from(workCast).where(eq(workCast.work_id, work.id))
  const castsByGid = new Map(existingCasts
    .map(it => [(it.metadata as any)?.annGid, it]))
  const staffRows = await Promise.all(anime.find('staff').toArray().map(async (staffEl, index) => {
    const $staffEl = $(staffEl)
    const personEl = $staffEl.find('person').first()
    const name = personEl.text().trim()
    const person = await getOrCreatePerson(
      name,
      name,
      Number(personEl.attr('id'))
    )
    const gid = $staffEl.attr('gid')
    if (staffsByGid.has(gid)) return null
    return {
      work_id: work.id,
      task: $staffEl.find('task').first().text(),
      position: index,
      person_id: person.id,
      metadata: {annGid: gid},
    }
  }))
  const staffs = staffRows.filter((it): it is NonNullable<typeof it> => it != null)
  if (staffs.length > 0) {
    await rdb.insert(workStaff).values(staffs)
  }

  if (!anime.find('cast').toArray().every(it => it.attribs['lang'])) throw new Error()
  const castRows = await Promise.all(anime.find('cast[lang="JA"]').toArray().map(async (castEl, index) => {
    const $castEl = $(castEl)
    const personEl = $castEl.find('person').first()
    const name = personEl.text().trim()
    const person = await getOrCreatePerson(
      name,
      name,
      Number(personEl.attr('id'))
    )
    const gid = $castEl.attr('gid')
    if (castsByGid.has(gid)) return null
    return {
      work_id: work.id,
      role: $castEl.find('role').first().text(),
      position: index,
      actor_id: person.id,
      metadata: {annGid: gid},
    }
  }))
  const casts = castRows.filter((it): it is NonNullable<typeof it> => it != null)
  if (casts.length > 0) {
    await rdb.insert(workCast).values(casts)
  }
}

async function getStudios(anime: cheerio.Cheerio<any>): Promise<string[] | null> {
  const companyEls = anime.find('credit')
    .filter((_, el) => $(el).find('task').text() == 'Animation Production')
    .map((_, el) => $(el).find('company'))
    .filter((_, el) => el.length > 0)
    .toArray()
  if (!companyEls.length) return null
  return await Promise.all(companyEls.map(async it => {
    const annId = Number(it.attr('id'))
    const annName = it.text()
    return (await getOrCreateCompany(annName, annId)).name
  }))
}

function getDurationMinutes(anime: cheerio.Cheerio<any>): number | null {
  const els = anime.find('info[type="Running time"]')
  if (!els.length) return null
  const text = els.first().text()
  if (!/^[0-9]+$/.test(text)) return null
  const result = Number(text)
  return result < 20 ? result : null
}

function getSchedules(anime: cheerio.Cheerio<any>): {[country: string]: Schedule} {
  const els = anime.find('info[type="Vintage"]')
  if (!els.length) return {}
  const s = els.first().text()
  let schedule: Schedule | null = null
  let m = /^\d{4}-\d{2}-\d{2}/.exec(s)
  if (m) {
    schedule = {
      date: Temporal.PlainDate.from(m[0]).toPlainDateTime().toString(),
      datePrecision: 'DATE',
      broadcasts: null,
    }
  } else if (m = /^\d{4}-\d{2}/.exec(s)) {
    schedule = {
      date: Temporal.PlainYearMonth.from(m[0]).toPlainDate({ day: 1 }).toPlainDateTime().toString(),
      datePrecision: 'YEAR_MONTH',
      broadcasts: null,
    }
  }
  if (!schedule) return {}
  return {'jp': schedule}
}
