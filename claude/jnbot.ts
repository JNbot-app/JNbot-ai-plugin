import type { EngineInterface } from 'claude-code'

import type { Bot, Problem, Profile, Snapshot } from '../types'

/** Bots shown with health and position; JNbot allows 120 calls a minute. */
const MAX_DETAILED_BOTS = 8
const MAX_CHAT_LINES = 40
const CONTEXT_TOOL = '__get_jnbot_context'

type RawContext = {
  profileKey: string
  name?: string
  bots?: { account: string; status?: string }[]
  activeRuns?: { runId: number; name: string }[]
  /** Problems in Profile UI plugins carry no crash or error counts. */
  recentProblems?: (Problem & { crashes?: number; errors?: number })[]
}

type RawState = {
  state?: Omit<Bot, 'account' | 'status' | 'window'> & {
    window?: { title?: string } | null
  }
  chat?: { entries?: { message: string }[] }
}

export const chatKey = (profileKey: string, account: string) => `${profileKey}/${account}`

/** Server text without color codes, centering spaces and blank lines. */
function cleanLines(text: string): string[] {
  return text
    .replace(/\u001b\[[0-9;]*m/g, '')
    .split('\n')
    .map(line => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

/** The connected JNbot server: this plugin's own, or a JNbot connector the user already had. */
async function findServer($: EngineInterface): Promise<string | undefined> {
  const servers = (await $.tool.list())
    .map(tool => tool.name)
    .filter(name => name.startsWith('mcp__') && name.endsWith(CONTEXT_TOOL))
    .map(name => name.slice('mcp__'.length, -CONTEXT_TOOL.length))
  return servers.find(name => name.startsWith('plugin_jnbot')) ?? servers[0]
}

async function call(
  $: EngineInterface,
  server: string,
  tool: string,
  args: Record<string, unknown> = {},
): Promise<unknown> {
  const result = await $.mcp.call(server, tool, args)
  const text = result.content.find(block => block.type === 'text')?.text ?? ''
  if (result.isError) throw new Error(text || 'JNbot did not answer.')
  return JSON.parse(text)
}

async function withDetails(
  $: EngineInterface,
  server: string,
  profileKey: string,
  bot: Bot,
  isChatOpen: boolean,
): Promise<Bot> {
  try {
    const { state, chat } = (await call($, server, 'get_bot_state', {
      profileKey,
      account: bot.account,
      ...(isChatOpen ? { include: ['chat'] } : {}),
    })) as RawState
    if (!state) return bot
    const { health, food, position, gamemode, window } = state
    return {
      ...bot,
      health,
      food,
      position,
      gamemode,
      window: cleanLines(window?.title ?? '').join(' ') || null,
      ...(isChatOpen
        ? { chat: (chat?.entries ?? []).flatMap(one => cleanLines(one.message)).slice(-MAX_CHAT_LINES) }
        : {}),
    }
  } catch {
    // The bot may have left between the two calls.
    return bot
  }
}

export async function loadSnapshot(
  $: EngineInterface,
  openChats: readonly string[],
): Promise<Snapshot> {
  const server = await findServer($)
  if (!server) return { error: 'JNbot is not connected. Check /mcp.', profiles: [] }

  try {
    const { result: contexts } = (await call($, server, 'get_jnbot_context')) as {
      result: RawContext[]
    }
    let detailed = 0
    const profiles = await Promise.all(
      contexts.map(async (raw): Promise<Profile> => ({
        key: raw.profileKey,
        name: raw.name ?? raw.profileKey,
        bots: await Promise.all(
          (raw.bots ?? []).map(({ account, status }) => {
            const isChatOpen = openChats.includes(chatKey(raw.profileKey, account))
            return isChatOpen || detailed++ < MAX_DETAILED_BOTS
              ? withDetails($, server, raw.profileKey, { account, status }, isChatOpen)
              : { account, status }
          }),
        ),
        runs: (raw.activeRuns ?? []).map(({ runId, name }) => ({ runId, name })),
        problems: (raw.recentProblems ?? []).filter(
          ({ crashes, errors }) => crashes === undefined || crashes + (errors ?? 0) > 0,
        ),
      })),
    )
    return { error: null, profiles }
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error), profiles: [] }
  }
}

/** Says something as a bot. JNbot may first ask the user to approve it. */
export async function sendChat(
  $: EngineInterface,
  profileKey: string,
  account: string,
  message: string,
): Promise<'sent' | 'waiting'> {
  const server = await findServer($)
  if (!server) throw new Error('JNbot is not connected.')
  const { status, error } = (await call($, server, 'control_bot', {
    profileKey,
    account,
    action: 'chat',
    input: { message },
  })) as { status: string; error?: { message?: string } }
  if (status === 'failed' || status === 'denied' || status === 'cancelled')
    throw new Error(error?.message ?? 'JNbot could not send the message.')
  return status === 'succeeded' ? 'sent' : 'waiting'
}
