import { expect, test } from 'claude-code/testing'

const S = '̶'

const DONE = {
  status: 'done',
  original: 'I want a claude plugin that corect my prompt.',
  rewrite: 'I want a Claude plugin that corrects my prompt.',
  changes: [
    { from: 'claude', to: 'Claude', why: 'Names start with a capital.' },
    { from: 'corect', to: 'corrects', why: 'One thing, so add -s.' },
  ],
  tip: 'Add -s after he, she, it.',
  error: '',
  isHidden: false,
}

const BAND = {
  plugin: 'english-coach',
  component: 'AbovePrompt',
  props: { hasSurvey: false },
} as const

function seed(on: any, review: unknown, expanded = false, dismissed = false) {
  on('state.get', (_: unknown, e: { key: string }) => ({
    value:
      e.key === 'isOn'
        ? { value: { shape: 'on-1', value: true }, version: 1 }
        : e.key === 'isExpanded'
          ? { value: { shape: 'expanded-1', value: expanded }, version: 1 }
          : e.key === 'isDismissed'
            ? { value: { shape: 'dismissed-1', value: dismissed }, version: 1 }
            : { value: { shape: 'review-2', value: review }, version: 1 },
  }))
}

test('the band strikes the wrong word and offers Dismiss, on every surface', async ($, on) => {
  seed(on, DONE)
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface } as any)
    const struck = await ui.find({ type: 'Text', text: new RegExp(`c${S}l${S}a${S}u${S}d${S}e${S}`) })
    expect(struck).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: /^Claude$/ })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: /Why:/ })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: /Tip: Add -s/ })).toBeTruthy()
    expect(await ui.find({ type: 'Button', label: 'Dismiss' } as any)).toBeTruthy()
    await ui.unmount()
  }
})

test('a hidden review leaves the band to the engine', async ($, on) => {
  seed(on, { ...DONE, isHidden: true })
  on('ui.render', ($: any, e: any) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' } as any)
  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  await ui.unmount()
})

const MANY = {
  ...DONE,
  original: 'a wrng. b wrng. c wrng. d wrng. e wrng.',
  rewrite: 'a wrong. b wrong. c wrong. d wrong. e wrong.',
  changes: ['a', 'b', 'c', 'd', 'e'].map(x => ({ from: 'wrng', to: `${x} wrong`, why: `fix ${x}` })),
}

test('a short review has no Show all button', async ($, on) => {
  seed(on, DONE)
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' } as any)
  expect(await ui.find({ type: 'Button', text: /Show/ } as any)).toBeFalsy()
  await ui.unmount()
})

test('a long review offers Show all instead of a /coach hint', async ($, on) => {
  seed(on, MANY)
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' } as any)
  expect(await ui.find({ type: 'Button', label: 'Show all (+3)' } as any)).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /fix e/ })).toBeFalsy()
  expect(await ui.find({ type: 'Text', text: /Type \/coach/ })).toBeFalsy()
  await ui.unmount()
})

test('the open band shows every fix and offers Show less', async ($, on) => {
  seed(on, MANY, true)
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' } as any)
  expect(await ui.find({ type: 'Button', label: 'Show less' } as any)).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /fix e/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /e w̶r̶n̶g̶/ })).toBeTruthy()
  await ui.unmount()
})

test('the terminal draws digit hotkeys; other surfaces draw plain buttons', async ($, on) => {
  seed(on, MANY)
  const term = await $.ui.mount({ ...BAND, surface: 'terminal' } as any)
  const t = (await term.find({ type: 'Button', key: 'toggle' } as any)) as any
  expect(t.props.hotkey).toBe('8')
  await term.unmount()
  const desk = await $.ui.mount({ ...BAND, surface: 'desktop' } as any)
  const d = (await desk.find({ type: 'Button', key: 'toggle' } as any)) as any
  expect(d.props.hotkey).toBeUndefined()
  await desk.unmount()
})

test('pressing Show all opens the band', async ($, on) => {
  // Only the review is seeded; the open state lives in the test's own store.
  on('state.get', (_: unknown, e: { key: string }, next: any) =>
    e.key === 'review' ? { value: { value: { shape: 'review-2', value: MANY }, version: 1 } } : next(e),
  )
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' } as any)
  expect(await ui.find({ type: 'Button', label: 'Show all (+3)' } as any)).toBeTruthy()
  await ui.press({ key: 'toggle' })
  expect(await ui.find({ type: 'Button', label: 'Show less' } as any)).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /fix e/ })).toBeTruthy()
  await ui.unmount()
})

test('after Dismiss the band offers Turn off coach', async ($, on) => {
  seed(on, { ...DONE, isHidden: true }, false, true)
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' } as any)
  const b = (await ui.find({ type: 'Button', key: 'turnOff' } as any)) as any
  expect(b?.props.hotkey).toBe('7')
  expect(await ui.find({ type: 'Text', text: /dismissed/ })).toBeTruthy()
  await ui.unmount()
})
