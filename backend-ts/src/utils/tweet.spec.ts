import { StatusType } from "src/entities/status_type"
import { formatStatusText, formatTweet, TweetHistory } from "./tweet"

function makeHistory(overrides: Partial<TweetHistory> = {}): TweetHistory {
  return {
    id: 1,
    comment: '',
    status: '1',
    status_type: StatusType.WATCHING,
    contains_spoiler: false,
    record: { title: '제목' },
    ...overrides,
  }
}

describe('formatTweet', () => {
  test('simple', () => {
    const history = makeHistory({ comment: '내용' })
    expect(formatTweet(history)).toBe('제목 1화: 내용 https://animeta.net/-1')
  })

  test('spoiler', () => {
    const history = makeHistory({ comment: '내용', contains_spoiler: true })
    expect(formatTweet(history)).toBe('제목 1화: [🔇 내용 누설 가림] https://animeta.net/-1')
  })

  test('empty comment', () => {
    const history = makeHistory()
    expect(formatTweet(history)).toBe('제목 1화 https://animeta.net/-1')
  })

  test('long comment', () => {
    const history = makeHistory({ comment: 'ㅋ'.repeat(140) })
    expect(formatTweet(history)).toBe(`제목 1화: ${'ㅋ'.repeat(109)}… https://animeta.net/-1`)
  })
})

describe('formatStatusText', () => {
  test('watching + numeric status', () => {
    expect(formatStatusText(makeHistory({ status: '1' }))).toBe('1화')
  })
  test('watching + non-numeric status', () => {
    expect(formatStatusText(makeHistory({ status: '1권' }))).toBe('1권')
  })
  test('watching + empty status', () => {
    expect(formatStatusText(makeHistory({ status: '' }))).toBe('보는 중')
  })
  test('finished + numeric status', () => {
    expect(formatStatusText(makeHistory({ status: '1', status_type: StatusType.FINISHED }))).toBe('1화 (완료)')
  })
  test('finished + non-numeric status', () => {
    expect(formatStatusText(makeHistory({ status: '1권', status_type: StatusType.FINISHED }))).toBe('1권 (완료)')
  })
  test('finished + empty status', () => {
    expect(formatStatusText(makeHistory({ status: '', status_type: StatusType.FINISHED }))).toBe('완료')
  })
})
