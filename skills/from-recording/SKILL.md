---
name: from-recording
description: Turn a JNbot recording of the user playing Minecraft into a plugin that works in other places too. Use when the user recorded a task in JNbot and wants bots to repeat it.
argument-hint: "[which recording, and what it does]"
---

1. Read `get_jnbot_reference` section "recordings".
2. Find the recording with `get_plugin` mode "list" (language "recording"). If none was named, take the most recently edited one and say which.
3. Read it with `read_recording`, starting with the summary. Open the timeline only for gaps.
4. Tell the user the goal and rule you see in it, plus what you assumed. Ask only if two readings would give clearly different plugins.
5. Write the plugin for that goal, not the exact moves, following the "Build and test" part of `new-plugin`.
