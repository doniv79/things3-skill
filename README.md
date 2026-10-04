# things3-skill

An agent skill for [Things 3](https://culturedcode.com/things/) on macOS. It lets an AI agent (Kiro CLI, Claude Code, or anything that reads `SKILL.md` skills) read and manage your tasks through local JXA scripts. No cloud account, API key, or MCP server needed.

## What it can do

- Read Today, Inbox, Anytime, Upcoming, Someday, or Logbook
- Create, complete, move, schedule, update, and delete tasks
- List projects (with task counts), project tasks, and tags

Example prompts: "What's on my plate today?", "Add a task to call the bank", "Move that to Someday", "Schedule it for next Monday".

## Install

Requires macOS with Things 3 installed.

```bash
git clone https://github.com/doniv79/things3-skill.git ~/Documents/things3-skill
ln -s ~/Documents/things3-skill ~/.kiro/skills/things3
```

The scripts are referenced at `~/.kiro/skills/things3/scripts/`. If you install somewhere else (for example `~/.claude/skills/things3`), update the paths in `SKILL.md`.

The first script run triggers a macOS Automation permission prompt. Allow it.

## Layout

```
SKILL.md                       # agent instructions + trigger phrases
references/script-reference.md # per-script args and output
scripts/*.js                   # JXA scripts, run via `osascript -l JavaScript`
```

## Notes

- Dates in `YYYY-MM-DD` are parsed as local dates, so schedules don't land a day early in US time zones.
- Moving to a built-in list goes through AppleScript, because the JXA `move` call fails with error -1700.
- Deleting moves the task to Things' Trash, so it can be recovered.

## License

MIT
