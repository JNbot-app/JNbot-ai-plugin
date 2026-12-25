import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Bot, Problem, Profile } from '../types'
import { chatKey, loadSnapshot, sendChat } from './jnbot'

const PANE = 'jnbot'
/** One refresh takes up to 9 of the 120 calls a minute that all connected assistants share. */
const REFRESH_MS = 30_000

const snapshot = atom({ plugin: 'jnbot', key: 'snapshot' } as const, null, {
  shape: 'snapshot-2',
})
const openChats = atom({ plugin: 'jnbot', key: 'openChats' } as const, [])
const sent = atom({ plugin: 'jnbot', key: 'sent' } as const, {})
const APPROVE = 'Approve this change in JNbot: AI Assistants → Approvals'

/** The reply box of one bot; a new key after each message leaves the next box empty. */
const replyKey = (key: string, count = 0) => `reply-${count}-${key}`

async function refresh($: EngineInterface) {
  const next = await loadSnapshot($, await read($, openChats))
  await update($, snapshot, () => next)
}

async function refreshIfShown($: EngineInterface) {
  const panes = await $.ui.panes()
  if (panes.some(pane => pane.id === PANE && pane.isShown)) await refresh($)
}

async function reply($: EngineInterface, profile: Profile, bot: Bot, text: string) {
  const message = text.trim()
  if (!message) return
  try {
    const result = await sendChat($, profile.key, bot.account, message)
    if (result === 'waiting') $.ui.toast(APPROVE)
  } catch (error) {
    // The box keeps its text, so the user can try again.
    $.ui.toast(error instanceof Error ? error.message : String(error))
    return
  }
  const key = chatKey(profile.key, bot.account)
  await update($, sent, counts => ({ ...counts, [key]: (counts[key] ?? 0) + 1 }))
  // Give the server a moment to echo the message.
  await $.clock.sleep(700)
  await refresh($)
  // Keeps the keyboard in the chat; the user may have moved on, which is fine.
  await $.ui
    .focus({ requestId: PANE, key: replyKey(key, (await read($, sent))[key]) })
    .catch(() => undefined)
}

function describe(bot: Bot, profile: Profile): string {
  const { position, gamemode, window, health, status } = bot
  return [
    typeof health !== 'number' && (status ?? 'online'),
    // In a lobby the gamemode is just the server's name again.
    gamemode !== profile.name && gamemode,
    position && [position.x, position.y, position.z].map(Math.floor).join(', '),
    window && `Menu: ${window}`,
  ]
    .filter(Boolean)
    .join(' · ')
}

function levelColor(amount: number) {
  if (amount > 12) return 'success'
  return amount > 6 ? 'warning' : 'error'
}

const isIdle = (profile: Profile) =>
  profile.bots.length + profile.runs.length + profile.problems.length === 0

export const register: Register = on => {
  const announced = new Set<string>()

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'jnbot',
      description: 'Show your JNbot bots, running plugins and problems',
    })
    $.clock.every(REFRESH_MS, () => refreshIfShown($))
    return next(e)
  })

  on('command.run', { command: 'jnbot' }, async $ => {
    await $.ui.open({ id: PANE, title: 'JNbot' })
    await refresh($)
    return { text: 'Opened the JNbot panel.' }
  })

  // JNbot can hold a change until the user approves it in the app, which is easy to miss.
  on('tool.call', { tool: /^mcp__.*__(control_bot|run_|save_|install_|build_structure|changes|minecraft_|app_services|navigate|notes|packet_recording)/ }, async ($, e, next) => {
    const ran = await next(e)
    const text = JSON.stringify(ran).replaceAll('\\', '')
    const operation = text.includes('"status":"awaiting_approval"')
      ? /"operationId":"([^"]+)"/.exec(text)?.[1]
      : undefined
    if (operation && !announced.has(operation)) {
      announced.add(operation)
      $.ui.toast(APPROVE)
    }
    return ran
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Input, Text } = $.ui.resolve(e)
    const data = await read($, snapshot)
    const open = await read($, openChats)
    const counts = await read($, sent)
    const barHeight = e.surface === 'terminal' ? 1 : 0.3

    const stat = (label: string, value: number) => {
      const amount = Math.max(0, Math.min(20, Math.ceil(value)))
      return (
        <Box flexDirection="column" flexGrow={1} width="50%">
          <Box justifyContent="space-between">
            <Text dimColor>{label}</Text>
            <Text tabular>{`${amount}/20`}</Text>
          </Box>
          <Box backgroundColor="promptBorder" height={barHeight} width="100%">
            <Box backgroundColor={levelColor(amount)} height={barHeight} width={`${amount * 5}%`} />
          </Box>
        </Box>
      )
    }

    const chatLog = (profile: Profile, bot: Bot) => (
      <Box flexDirection="column" marginTop="sm">
        {bot.chat === undefined && <Text dimColor>Loading chat…</Text>}
        {bot.chat?.length === 0 && <Text dimColor>No chat yet.</Text>}
        {bot.chat?.map(line => <Text>{line}</Text>)}
        <Box marginTop="sm">
          <Input
            key={replyKey(chatKey(profile.key, bot.account), counts[chatKey(profile.key, bot.account)])}
            placeholder={`Message or /command as ${bot.account}`}
            submitLabel="send"
            onSubmit={text => {
              void reply($, profile, bot, text)
            }}
          />
        </Box>
      </Box>
    )

    const botCard = (profile: Profile, bot: Bot) => {
      const key = chatKey(profile.key, bot.account)
      const isOpen = open.includes(key)
      const details = describe(bot, profile)
      return (
        <Box flexDirection="column" borderStyle="round" borderColor="promptBorder" paddingX="md" paddingY="sm">
          <Box justifyContent="space-between" alignItems="center" gap="md">
            <Text bold>{bot.account}</Text>
            <Button
              key={`chat-${key}`}
              label={isOpen ? 'Hide chat' : 'Show chat'}
              onPress={async () => {
                await update($, openChats, list =>
                  isOpen ? list.filter(one => one !== key) : [...list, key],
                )
                await refresh($)
              }}
            />
          </Box>
          {details !== '' && <Text dimColor>{details}</Text>}
          {typeof bot.health === 'number' && (
            <Box gap="lg" marginTop="sm">
              {stat('Health', bot.health)}
              {stat('Food', bot.food ?? 0)}
            </Box>
          )}
          {isOpen && chatLog(profile, bot)}
        </Box>
      )
    }

    const problemRow = (profile: Profile, problem: Problem) => (
      <Box flexDirection="column">
        <Box justifyContent="space-between" alignItems="center" gap="md">
          <Text color="error">{problem.name}</Text>
          <Button
            key={`fix-${profile.key}-${problem.pluginId}`}
            label="Fix"
            onPress={() => {
              void $.prompt.submit({
                text: `Use the jnbot:fix skill: find out why the JNbot plugin "${problem.name}" (pluginId ${problem.pluginId}, profile ${profile.key}) is failing, and fix it.`,
              })
            }}
          />
        </Box>
        <Text dimColor maxLines={2}>{problem.lastMessage}</Text>
      </Box>
    )

    const active = data?.profiles.filter(profile => !isIdle(profile)) ?? []

    return (
      <Box flexDirection="column" gap="md">
        {data === null && <Text dimColor>Loading…</Text>}
        {data?.error && <Text color="warning">{data.error}</Text>}
        {data && !data.error && active.length === 0 && <Text dimColor>No bots online.</Text>}
        {active.map(profile => (
          <Box flexDirection="column" gap="sm">
            <Text bold size="heading">{profile.name}</Text>
            {profile.bots.map(bot => botCard(profile, bot))}
            {profile.runs.length > 0 && (
              <Text>
                <Text dimColor>Running plugins: </Text>
                {profile.runs.map(run => run.name).join(', ')}
              </Text>
            )}
            {profile.problems.map(problem => problemRow(profile, problem))}
          </Box>
        ))}
        <Box>
          <Button key="refresh" label="Refresh" onPress={() => refresh($)} />
        </Box>
      </Box>
    )
  })
}
