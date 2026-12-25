---
name: bots
description: Check on and control JNbot Minecraft bots day to day. Use when the user asks how their JNbot bots or alts are doing, or wants to join, disconnect, move or chat with them, or start or stop a plugin.
argument-hint: "[what to check or do]"
---

- **"How are my bots?"**: call `show_bots`. If the app shows its card, add only what needs attention. If not, give one line per bot, problems first.
- **Do something now**: use `control_bot`, or `run_plugin` for an existing plugin or chain. Don't write a plugin for a one-time job.
- **Which alts?** Use the ones named, else the ones online. Ask if that is still unclear and it matters.
- **Check it worked** with `get_bot_state` before saying it did.
- Ask before stopping a plugin, disconnecting bots or anything that spends, sells or drops items.
- Something is broken: follow `fix`. They want it to happen by itself: follow `new-plugin`.
