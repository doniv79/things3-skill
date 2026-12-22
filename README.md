# things3-skill

An agent skill for [Things 3](https://culturedcode.com/things/) on macOS. It lets an AI agent (Kiro CLI, Claude Code, or anything that reads `SKILL.md` skills) read and manage your tasks through the official local MCP server that ships inside Things. No cloud account or API key needed, and nothing touches Things' database directly.

## What it can do

- Read Today, Inbox, Anytime, Upcoming, Someday, or Logbook, with deadlines and project names
- Create, complete, move, schedule, update, and delete tasks
- List projects (with their areas), project tasks, and tags

Example prompts: "What's on my plate today?", "Add a task to call the bank", "Move that to Someday", "Schedule it for next Monday".

## Install

Requires macOS with Things for Mac 3.26 or later.

1. Clone the skill and link it into your agent's skills folder:

   ```bash
   git clone https://github.com/doniv79/things3-skill.git ~/Documents/things3-skill
   ln -s ~/Documents/things3-skill ~/.kiro/skills/things3
   ```

   For Claude Code, link it to `~/.claude/skills/things3` instead.

2. Add Things' local MCP server to your agent as a server named `things`. See Cultured Code's [setup page](https://culturedcode.com/things/support/articles/8842121/) for other apps.

   Kiro CLI:

   ```bash
   kiro-cli mcp add --name things --scope global --command /Applications/Things3.app/Contents/MacOS/thingscli --args mcp
   ```

   Claude Code:

   ```bash
   claude mcp add --scope user things -- /Applications/Things3.app/Contents/MacOS/thingscli mcp
   ```

3. Start a new chat. The agent asks before its first change to Things.

## Layout

```
SKILL.md                    # agent instructions + trigger phrases
references/mcp-reference.md # MCP calls the skill uses, and gotchas
```

## Notes

- "Delete" moves the task to Things' Trash, so it can be recovered.
- The MCP server can't move a task back to the Inbox; drag it there in Things.
- Tags must already exist in Things before the agent can apply them.

## License

MIT
