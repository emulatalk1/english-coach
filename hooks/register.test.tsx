import { expect, test } from 'claude-code/testing'

import { changedSentences, diffWords, parseReply, proseOf, strike, verdictOf } from './register'

const S = '̶'

test('which prompts are checked', async () => {
  expect(verdictOf('I want to create a claude plugin that corect my prompt')).toBe('check')
  expect(verdictOf('Tôi muốn tạo một plugin')).toBe('ignore')
  expect(verdictOf('Dùng the toast for this')).toBe('ignore')
  expect(verdictOf('/coach on')).toBe('ignore')
  expect(verdictOf('ok go')).toBe('ignore')
  expect(verdictOf('word '.repeat(170))).toBe('too-long')
  // Code does not count toward the 800 characters.
  expect(verdictOf('Please fix this bug:\n```\n' + 'x = 1;\n'.repeat(300) + '```')).toBe('check')
})

test('code becomes an ellipsis', async () => {
  expect(proseOf('Run `npm test` now')).toBe('Run … now')
})

test('strike keeps spaces plain', async () => {
  expect(strike('a b')).toBe(`a${S} b${S}`)
})

test('the diff marks the smallest change and joins neighbours', async () => {
  const parts = diffWords(
    'I want a claude plugin that corect my english prompt.',
    'I want a Claude plugin that corrects my English prompts.',
  )
  const changes = parts.filter(p => !('keep' in p))
  expect(changes).toEqual([
    { old: 'claude', new: 'Claude' },
    { old: 'corect', new: 'corrects' },
    { old: 'english prompt', new: 'English prompts' },
  ])
})

test('only sentences with a fix are shown, at most three', async () => {
  const a = 'One is fine. Two are wrong. Three is fine. Four are wrong. Five are wrong. Six are wrong.'
  const b = 'One is fine. Two is wrong. Three is fine. Four is wrong. Five is wrong. Six is wrong.'
  const { shown, more } = changedSentences(diffWords(a, b))
  expect(shown.length).toBe(3)
  expect(more).toBe(1)
  expect(shown[0].map(p => ('keep' in p ? p.keep : `[${p.old}>${p.new}]`)).join('')).toBe(
    'Two [are>is] wrong.',
  )
})

test('a reply is read even with text around the JSON', async () => {
  const r = parseReply('Here: {"rewrite":"Hi.","changes":[{"from":"hi","to":"Hi","why":"Capital."}],"tip":""}')
  expect(r?.changes.length).toBe(1)
  expect(parseReply('not json')).toBe(null)
})
