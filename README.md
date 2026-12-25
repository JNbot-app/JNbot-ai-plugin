# JNbot for AI assistants

Run and build Minecraft bots with [JNbot](https://jnbot.app) from Claude, ChatGPT, Codex or Google Antigravity. Describe what your bots should do, and your assistant writes, tests and fixes it in the JNbot app on your computer.

## What's inside

| | Claude | ChatGPT / Codex | Antigravity |
| --- | :---: | :---: | :---: |
| JNbot connection (`mcp.jnbot.app`) | ✓ | ✓ | ✓ |
| `bots`: check on your bots and control them | ✓ | ✓ | ✓ |
| `new-plugin`: build a plugin, chain, trigger or schedule from a rough idea | ✓ | ✓ | ✓ |
| `update-plugin`: change an existing one without breaking it | ✓ | ✓ | ✓ |
| `fix`: find out why something is stuck and fix it | ✓ | ✓ | ✓ |
| `from-recording`: turn a recording of you playing into a plugin | ✓ | ✓ | ✓ |
| `setup-server`: add a new server to JNbot | ✓ | ✓ | ✓ |
| `investigator`: agent that reads long logs in its own context | ✓ | | ✓ |
| `/jnbot`: live panel with your bots, plus a message when a change waits for approval | ✓ | | |

The Gemini app has no plugins. Where it offers custom apps, add `https://mcp.jnbot.app/mcp` under **Settings → Connected Apps → Add a custom app**.

## Setup

1. Install the plugin and sign in to JNbot when asked. In Claude Code, run `/mcp` and sign in to `jnbot`; in Codex, run `codex mcp login jnbot`; in Antigravity, run `/mcp` and choose **Authenticate**.
2. In the page that opens, click **Open JNbot**.
3. In JNbot, choose which profiles the assistant may use and click **Approve**.

Is JNbot on another device? Open **JNbot is on another device** on that page and type the code from **AI Assistants → Connect AI → Get a code**.

Already have JNbot as one of your Claude connectors? Then you can skip this; the plugin uses that connection.

JNbot has to be open for your assistant to reach your bots.

## Data

The plugin talks only to JNbot, through the JNbot relay (`mcp.jnbot.app`), and only after you approve the connection. What an assistant may do is set per connection in JNbot. See the [privacy policy](https://jnbot.app/privacy).

## Development

`skills/` and `agents/` are shared. The rest is per assistant; `scripts/check.mjs` checks that they agree.

| | Manifest | MCP server | Extra |
| --- | --- | --- | --- |
| Claude | `.claude-plugin/plugin.json` | `.mcp.json` | `claude/` (panel), `types/`, `tests/` |
| ChatGPT / Codex | `.codex-plugin/plugin.json` | `.mcp.json` | |
| Antigravity | `.antigravity-plugin/plugin.json` | `mcp_config.json` | |

Keep the panel in `claude/`: Codex reads a root `hooks/` folder as its own hooks. Codex installs through `.claude-plugin/marketplace.json` too.

Try it:

```bash
claude --plugin-dir .
```

```bash
codex plugin marketplace add . && codex plugin add jnbot@jnbot-plugins
```

```bash
agy plugin install .
```

Check it:

```bash
node scripts/check.mjs && claude plugin validate . --profile directory --strict && claude plugin test . && agy plugin validate .
```
