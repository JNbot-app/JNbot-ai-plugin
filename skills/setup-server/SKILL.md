---
name: setup-server
description: Set up a Minecraft server in JNbot as a new profile, including gamemodes, join method and server notes. Use when the user wants to use JNbot on a server they have no profile for yet.
argument-hint: "[server address]"
---

1. Call `get_profile` and check that no profile for this server exists. Also search `get_marketplace` for a ready-made one, and ask before installing it.
2. Otherwise use `save_profile` with the host and `detect`. This joins the server with a bot, so say so first. If it returns `needsAccount`, ask which premium alt to use.
3. Tell the user what was detected and correct what they say is wrong.
4. Offer to learn the main menus (use the `investigator` agent if you have it), and save what you find with `notes`.

Remind the user to check that the server allows bots or alts if they have not said so.
