---
name: new-plugin
description: Create a new JNbot plugin, action, chain, trigger or schedule for Minecraft bots, from a rough idea to a tested result. Use when the user wants their JNbot bots or alts to do something new or automatically, even if the request is vague. To change an existing one, use update-plugin.
argument-hint: "[what the bots should do]"
---

Users describe the goal and leave out what matters. Finding those gaps is your job, not theirs.

## 1. Look first

Call `get_jnbot_context` and read `get_jnbot_reference` section "guide" once. Check installed plugins, actions and `get_marketplace`: a setting, chain or trigger beats new code. If a plugin nearly does it, follow `update-plugin`.

## 2. Fill the gaps

Work out each of these for the request:

- **Who**: which alts, how many at once, which gamemode
- **Start and stop**: once, repeating or on an event, and when it is done
- **Where**: how the bot gets there, which blocks, mobs or menus count, and which to leave alone
- **Items**: tools needed, what to do when the inventory is full or something runs out
- **Trouble**: death, kick, cooldown, not enough money, another player in the way
- **Limits**: what it must never spend, sell or drop

Settle each gap with the first of these that works:

1. Look it up: notes, similar plugins, or the server itself (the `investigator` agent, if you have it, can read menus and chat). Never guess a menu, command or chat format.
2. Pick a safe default and make it an option.
3. Ask, only if a wrong guess would give a different plugin or cost items or money. One question at a time, with 2-4 choices and your suggestion first.

## 3. Say the plan

In 3-5 short lines: what the bots will do, when they stop, and what you assumed. Then continue without waiting, unless it can spend, sell or lose items.

## 4. Build and test

1. For new code, read `get_jnbot_reference` "authoring" and only the API sections you need.
2. Save it. Say which alt you test on, then run it.
3. Check `diagnose_run` and the bot itself: no errors is not proof, the goal has to happen in the game. Fix until it does.
4. Save new server facts with `notes`.

Finish with one or two sentences: what it does, where to find it, and the settings they will most likely want to change. Name anything you could not test.
