---
name: update-plugin
description: Change, extend or improve an existing JNbot plugin, action, chain, trigger or schedule without breaking what already works. Use when the user wants a JNbot plugin to also do something, stop doing something, or work faster or differently. For errors or a stuck bot, use fix.
argument-hint: "[which plugin, and what should change]"
---

1. **Find it.** Match the name or job in `get_plugin` mode "list". "It" usually means the one running, or the last one edited or discussed. Ask only if several fit.
2. **Read it now**, code and settings, even if you wrote it earlier: the user may have edited it. If it is read-only, change its settings or offer an editable copy.
3. **Pin down the change.** Compare the request with what the code does today. For "better", "faster" or "smarter", look at a recent run with `diagnose_run` to find what is actually slow or wrong. Ask one question, with choices, only if two readings would give clearly different results.
4. **Take the smallest step that does it**: an existing setting, then a new setting, then code.
   - Edit only the lines involved. No rewrites, clean-ups or extras; suggest those instead.
   - Keep option ids and defaults, so saved settings and presets keep working.
   - Check what else uses the part you change, including chains and triggers that run this plugin.
5. **Test** the change, and that the main job still works. Say which alt you use, and ask first if the test can spend, sell or lose items. A plugin that is already running keeps the old version until it restarts; ask before restarting it.
6. **Report** in one or two sentences what is different now and which settings changed. If they don't like it, undo it with `changes`.
