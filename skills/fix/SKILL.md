---
name: fix
description: Find and fix why a JNbot plugin or Minecraft bot is stuck, crashing, kicked, disconnected or doing the wrong thing. Use when the user says a JNbot bot, alt, plugin or chain is broken, "doesn't work" or acts strangely, even without details.
argument-hint: "[what is going wrong]"
---

"It doesn't work" is enough to start. Never ask for logs, code or errors.

1. **See what happened.** Give the `investigator` agent the problem and any profile, plugin or alt already known. Without that agent, do it yourself and change nothing yet: `diagnose_run` first, then the source, live bot state and world as needed. If nothing was named, start from the most recent failure. If there is none, run the plugin and watch, asking first if that can spend, sell or lose items.
2. **Name the kind of problem**, with evidence:
   - *Error in the code*: fix that line.
   - *The server differs from what the code expects* (menu, message, item name): read the real format, never guess it.
   - *Settings or situation* (wrong gamemode, no tool, full inventory, missing rank): fix that, not the code.
   - *Works as written, but not as the user meant*: say what it does now and what you think they want, then follow `update-plugin`.
   - *Kicked or timed out for no clear reason*: see packet recordings in `get_jnbot_reference` section "guide".
3. **Explain the cause** in one or two plain sentences.
4. **Fix the cause, one change at a time.** Don't hide it behind retries, longer waits or ignored errors. If the plugin is read-only, change its settings or offer an editable copy. Ask before stopping a plugin or disconnecting bots.
5. **Prove it.** Run it past the point where it failed and check that the job really happens. If not, go back to step 1 with what you learned. After two failed fixes, undo what didn't help and tell the user what you know.
6. Save useful server facts with `notes`.
