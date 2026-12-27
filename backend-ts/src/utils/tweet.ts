import { StatusType } from "src/entities/status_type";

export type TweetHistory = {
  id: number;
  comment: string;
  status: string | null;
  status_type: StatusType;
  contains_spoiler: boolean;
  record: {
    title: string;
  };
};

export function formatTweet(history: TweetHistory): string {
  const title = history.record.title
  const status = formatStatusText(history)
  const url = `https://animeta.net/-${history.id}`
  const comment = history.contains_spoiler ?
    `[🔇 내용 누설 가림]`
    : history.comment
  let s = `${title} ${status}`
  if (comment !== '')
    s += `: ${comment}`
  const limit = 140 - (url.length + 1)
  if (s.length > limit) {
    s = s.substring(0, limit - 1)
    s += '\u2026'
  }
  s += ` ${url}`
  return s
}

const STATUS_TYPE_TEXT = new Map<StatusType, string>()
  .set(StatusType.WATCHING, '보는 중')
  .set(StatusType.FINISHED, '완료')
  .set(StatusType.INTERESTED, '볼 예정')
  .set(StatusType.SUSPENDED, '중단')

export function formatStatusText(history: TweetHistory): string {
  let status = (history.status ?? '').trim()
  if (status !== '' && /[0-9]$/.test(status)) {
    status += '화'
  }
  if (history.status_type !== StatusType.WATCHING || status === '') {
    const statusTypeText = STATUS_TYPE_TEXT.get(history.status_type)!
    if (status !== '') {
      status += ` (${statusTypeText})`
    } else {
      status = statusTypeText
    }
  }
  return status
}
