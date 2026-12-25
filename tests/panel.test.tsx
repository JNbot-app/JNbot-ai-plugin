import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'jnbot',
  component: 'Pane',
  requestId: 'jnbot',
  props: {
    title: 'JNbot',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

const CONTEXT = {
  result: [
    {
      profileKey: 'demo',
      name: 'Demo server',
      bots: [{ account: 'Alt1', status: 'online' }],
      activeRuns: [{ runId: 1, pluginId: 'abc', name: 'Farmer' }],
      recentProblems: [
        { pluginId: 'xyz', name: 'Seller', crashes: 1, errors: 0, lastMessage: 'No menu' },
      ],
    },
    { profileKey: 'idle', name: 'Idle server', bots: [], activeRuns: [] },
  ],
}
const STATE = {
  chat: {
    entries: [
      { message: '\u001b[0m\u001b[0m' },
      { message: '\u001b[0m\n   \u001b[93mWelcome, \u001b[1mAlt1\u001b[0m\n' },
    ],
  },
  state: { health: 5, food: 18, position: { x: 1.5, y: 64, z: -3.2 }, gamemode: 'survival', window: null },
}

const text = (value: unknown, isError = false) => ({
  value: {
    content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }],
    isError,
  },
})

for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
  test(`shows bots, runs and problems on ${surface}`, async ($, on) => {
    const prompts: string[] = []
    on('tool.list', () => ({ value: [{ name: 'mcp__plugin_jnbot_jnbot__get_jnbot_context' }] as never }))
    const messages: unknown[] = []
    const toasts: unknown[] = []
    let status = 'failed'
    on('clock.sleep', () => ({ value: undefined }) as never)
    on('ui.focus', () => ({ value: undefined }) as never)
    on('ui.toast', (_, e) => {
      toasts.push(e)
      return { value: undefined } as never
    })
    on('mcp.call', (_, e) => {
      if (e.tool !== 'control_bot') return text(e.tool === 'get_bot_state' ? STATE : CONTEXT)
      messages.push(e.args)
      return text({ status, error: { message: 'Bot left' } })
    })
    on('prompt.submit', (_, e) => {
      prompts.push(e.text)
      return { text: e.text } as never
    })

    const ui = await $.ui.mount({ ...PANE, surface })
    await ui.press({ key: 'refresh' })

    expect(await ui.find({ type: 'Text', text: /Demo server/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /5\/20/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /survival · 1, 64, -4/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Farmer/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Idle server/ })).toBeUndefined()

    expect(await ui.find({ type: 'Text', text: /Welcome/ })).toBeUndefined()
    await ui.press({ key: 'chat-demo/Alt1' })
    expect((await ui.find({ type: 'Text', text: /Welcome/ }))?.text).toBe('Welcome, Alt1')

    // A failed message keeps its box; a sent one gets a new, empty box.
    await ui.input({ key: 'reply-0-demo/Alt1', text: ' /spawn ' })
    expect(toasts.length).toBe(1)
    expect(messages[0]).toEqual({ profileKey: 'demo', account: 'Alt1', action: 'chat', input: { message: '/spawn' } })
    status = 'succeeded'
    await ui.input({ key: 'reply-0-demo/Alt1', text: '/spawn' })
    expect(await ui.find({ key: 'reply-1-demo/Alt1' })).toBeDefined()
    await ui.input({ key: 'reply-1-demo/Alt1', text: '   ' })
    expect(messages.length).toBe(2)

    await ui.press({ key: 'chat-demo/Alt1' })
    expect(await ui.find({ type: 'Text', text: /Welcome/ })).toBeUndefined()

    await ui.press({ key: 'fix-demo-xyz' })
    expect(prompts[0]).toContain('Seller')
    await ui.unmount()
  })
}

test('explains when JNbot is closed', async ($, on) => {
  on('tool.list', () => ({ value: [{ name: 'mcp__abc__get_jnbot_context' }] as never }))
  on('mcp.call', () => text('JNbot is not open on the computer.', true))

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'refresh' })
  expect(await ui.find({ type: 'Text', text: /not open/ })).toBeDefined()
  await ui.unmount()
})

test('announces a waiting approval once', async ($, on) => {
  const toasts: unknown[] = []
  let waiting = { status: 'awaiting_approval', operationId: 'op-1', summary: 'Join' }
  on('tool.call', () => ({ result: JSON.stringify(waiting) }) as never)
  on('ui.toast', (_, e) => {
    toasts.push(e)
    return { value: undefined } as never
  })

  await $.tool.call({ tool: 'mcp__abc__control_bot', action: 'join' } as never)
  await $.tool.call({ tool: 'mcp__abc__control_bot', action: 'join' } as never)
  expect(toasts.length).toBe(1)

  // Whatever the tool or the order of the fields.
  waiting = { operationId: 'op-2', summary: 'Open', status: 'awaiting_approval' }
  await $.tool.call({ tool: 'mcp__abc__navigate' } as never)
  expect(toasts.length).toBe(2)
})
