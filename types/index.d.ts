export type Bot = {
  account: string
  status?: string
  health?: number | null
  food?: number | null
  position?: { x: number; y: number; z: number } | null
  gamemode?: string | null
  window?: string | null
  /** Newest last. Only loaded while the bot's chat is open in the panel. */
  chat?: string[]
}

export type Run = { runId: number; name: string }

export type Problem = {
  pluginId: string
  name: string
  lastMessage: string
}

export type Profile = {
  key: string
  name: string
  bots: Bot[]
  runs: Run[]
  problems: Problem[]
}

export type Snapshot = { error: string | null; profiles: Profile[] }

declare module 'claude-code' {
  interface PluginState {
    jnbot: {
      snapshot: Shaped<Snapshot | null>
      /** Bots whose chat is open, as `profileKey/account`. */
      openChats: string[]
      /** Messages sent per bot. Part of each reply box's key, so sending gives an empty box. */
      sent: Record<string, number>
    }
  }
}
