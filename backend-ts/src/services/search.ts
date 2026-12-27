import { rdb } from "src/db/tx";
import { and, desc, eq, gte, like, or } from "drizzle-orm";
import { workIndex, workTitleIndex } from "src/db/schema";

export type SearchResultItem = {
  id: number;
  title: string;
  recordCount: number;
}

export async function searchWorks(query: string, limit: number, minRecordCount: number = 2): Promise<SearchResultItem[]> {
  return doSearch(`%${makeKey(query).join('%')}%`, limit, minRecordCount)
}

export async function suggestWorks(query: string, limit: number): Promise<SearchResultItem[]> {
  return doSearch(`${makeKey(query).join('')}%`, limit)
}

async function doSearch(pattern: string, limit: number, minRecordCount: number = 2): Promise<SearchResultItem[]> {
  const result = await rdb.selectDistinct({
    work_id: workIndex.work_id,
    title: workIndex.title,
    record_count: workIndex.record_count,
    verified: workIndex.verified,
  }).from(workIndex)
    .innerJoin(workTitleIndex, eq(workTitleIndex.work_id, workIndex.work_id))
    .where(and(
      like(workTitleIndex.key, pattern),
      or(eq(workIndex.verified, true), gte(workIndex.record_count, minRecordCount)),
      eq(workIndex.blacklisted, false),
    ))
    .orderBy(desc(workIndex.verified), desc(workIndex.record_count))
    .limit(limit)
  return result.map(it => ({
    id: it.work_id,
    title: it.title,
    recordCount: it.record_count,
  }))
}

const codePointOfGa = '가'.codePointAt(0)!
const codePointOfHih = '힣'.codePointAt(0)!

const firsts = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"
const middles = [
  "ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅗㅏ",
  "ㅗㅐ", "ㅗㅣ", "ㅛ", "ㅜ", "ㅜㅓ", "ㅜㅔ", "ㅜㅣ", "ㅠ", "ㅡ",
  "ㅡㅣ", "ㅣ"
]
const lasts = [
  "", "ㄱ", "ㄲ", "ㄱㅅ", "ㄴ", "ㄴㅈ", "ㄴㅎ", "ㄷ", "ㄹ",
  "ㄹㄱ", "ㄹㅁ", "ㄹㅂ", "ㄹㅅ", "ㄹㅌ", "ㄹㅍ", "ㄹㅎ", "ㅁ",
  "ㅂ", "ㅂㅅ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"
]

export function makeKey(query: string): string[] {
  const buf: string[] = []
  for (let c of query) {
    const codePoint = c.codePointAt(0)!
    if (codePointOfGa <= codePoint && codePoint <= codePointOfHih) {
      const offset = codePoint - codePointOfGa
      const first = firsts[Math.floor(offset / (middles.length * lasts.length))]
      const middle = middles[Math.floor(offset / lasts.length) % middles.length]
      const last = lasts[offset % lasts.length]
      buf.push(first + middle + last)
    } else if (/\p{L}|\p{N}/u.exec(c)) {
      buf.push(c.toLowerCase())
    }
  }
  return buf
}
