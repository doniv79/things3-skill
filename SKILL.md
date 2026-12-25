---
name: things3
description: "Interact with Things 3 task manager via the official Things MCP server — read today's tasks, create new tasks, complete, move, schedule, update, delete tasks, list projects and tags. Use when user says \"things\", \"tasks\", \"today's tasks\", \"add task\", \"create task\", \"complete task\", \"done with\", \"move to someday\", \"schedule task\", \"my to-dos\", \"what's on my plate\", \"my projects\", or references Things 3."
requires:
  mcp: [things]
---

# Things 3

## Overview

Read and manage tasks in Things 3 through Cultured Code's official local MCP server (server name `things`), which ships inside Things for Mac 3.26+. Supports full CRUD on to-dos plus project and tag queries. Call shapes, examples and gotchas are in `references/mcp-reference.md`.

## Prerequisites

**Constraints:**
- Things for Mac 3.26 or later must be installed and running
- The agent MUST have the `things` MCP server (`/Applications/Things3.app/Contents/MacOS/thingscli mcp`). Check that its tools (`GetListContents`, `FindItems`, `CreateOrUpdateItems`) are available before the first call
- If the `things` tools are not available, you MUST stop and tell the user: "The Things MCP server isn't available in this agent. If it's already set up, make sure Things is running and start a new chat. Otherwise add it with `kiro-cli mcp add --name things --scope global --command /Applications/Things3.app/Contents/MacOS/thingscli --args mcp` (or `--agent <name>` for one agent), then start a new chat." You MUST NOT fall back to `osascript`, Things' database or `things:///` URL links, because Cultured Code supports only its official servers and direct database access has corrupted users' data
- Read tools are usually auto-approved; write tools (`CreateOrUpdateItems`, `DeleteItems`) ask for approval. That approval prompt is not the user's confirmation for a delete (see Delete)

## Parameters

- **action** (required): One of the workflows below
- **identifier** (varies): To-do title or Things ID; prefer an ID from an earlier read
- Additional parameters vary by action

## Finding an Item by Name

Every write needs an item id. Use this procedure whenever the user names an item instead of giving an id from an earlier read.

**Constraints:**
- You MUST call `FindItems {types:["to-do"], title:"<text>"}` (for projects, `types:["project"]`). It matches substrings ignoring case and leaves out completed items by default, but it does return items in the Trash
- You MUST drop results that carry `trashed:true` before applying the rules below, unless the user asked about the Trash, because acting on a trashed item surprises the user
- When exactly one result's title equals the text (ignoring case), you MUST use it
- When 2+ results have exactly that title, you MUST list them with their project and `when` and ask which one, because duplicate titles are common
- When there is no exact match and 2+ substring matches, you MUST list them and ask
- When there is no exact match and one substring match, you MAY use it, but you MUST name its full title before a complete or delete and in every report (e.g. "Completed 'Pay taxes'"), because the user may have meant another item
- When nothing matches, you MUST say so and MUST NOT create a new item instead

---

## Workflow: Read Tasks

### 1. Fetch Tasks

**Constraints:**
- For today's tasks, you MUST call `GetListContents {list:"today"}` (includes This Evening)
- For other lists, you MUST call `GetListContents {list:"<name>"}` with one of `inbox`, `today`, `tomorrow`, `anytime`, `upcoming`, `someday`, `deadlines`, `repeating`, `logbook`, `trash`
- You MUST follow `nextCursor` until it is absent, except for `logbook` and `trash`: read their first page, say more exist, and page further only when asked, because those lists can hold thousands of items
- You MUST NOT assume task data without calling the tool because Things state changes constantly

### 2. Resolve Projects

**Constraints:**
- To-dos carry a `list-id` (a project or area id) and, under a heading, also a `heading-id`. You MUST resolve the distinct `list-id` values to titles with one `FindItems {ids:[...]}` call, or reuse an `all-projects` read from the same turn
- You MUST NOT show raw ids to the user

### 3. Present Tasks

**Constraints:**
- You MUST format tasks as a markdown checklist: `- [ ] Task Name (Project: X)`, `(Area: X)` for an area, nothing for loose to-dos
- You SHOULD show a deadline when set: `- [ ] Task Name (Project: X) – due 2027-01-15`
- You SHOULD group tasks by project if there are more than 5 tasks
- You SHOULD note the total count

---

## Workflow: Create Task

### 1. Confirm Task Details

**Constraints:**
- You MUST have a task title before proceeding
- You SHOULD ask for notes if the user's request implies additional context
- If the user names tags, you MUST check them against `GetListContents {list:"tags"}` first, because an unknown tag fails the whole call. Tell the user which tags don't exist and offer to create the to-do without them

### 2. Create the Task

**Constraints:**
- You MUST call `CreateOrUpdateItems {items:[{type:"to-do", attributes:{title:"...", notes:"..."}}]}`
- You MAY add `when` (date, `evening`, `anytime`, `someday`), `deadline`, `list-id` (project id via Finding an Item by Name) and `tags` in the same call
- With no `when` and no `list-id`, the to-do lands in the Inbox
- You MUST report success only from the returned item (its title and where it landed), and report any `effects`

---

## Workflow: Complete Task

**Constraints:**
- You MUST have an id (via Finding an Item by Name if needed)
- If the user just completed something in conversation, you SHOULD offer to mark it done
- You MUST call `CreateOrUpdateItems {items:[{type:"to-do", operation:"update", id:"<id>", attributes:{completed:true}}]}`
- You MUST tell the user about any `effects` the call returns (e.g. a project reopened or completed)

---

## Workflow: Move Task

**Constraints:**
- You MUST have an id and a target
- You MUST map the target to an update:
  - Today → `when:"<today's date>"`, with the date from `date +%F` run in the same turn
  - Anytime → `when:"anytime"`; Someday → `when:"someday"`; This Evening → `when:"evening"`
  - Upcoming → use Schedule Task with a date
  - A project → `list-id:"<project id>"` (project via Finding an Item by Name, `types:["project"]`); an Inbox to-do given a project goes to Anytime unless `when` is also set
  - Logbook → Complete Task
  - Trash → Delete Task, including its confirmation
- Inbox: the MCP can't move an item back to the Inbox (`when` can't be cleared). You MUST tell the user to drag it to the Inbox in Things, or offer Anytime or Someday. You MUST NOT use AppleScript or `things:///` URLs instead, because this skill uses only the official MCP server

---

## Workflow: Schedule Task

**Constraints:**
- You MUST have an id and a date
- You MUST convert natural-language dates ("next Monday", "in 3 days") to YYYY-MM-DD by running `date` or python in the same turn
- You MUST call update with `when:"YYYY-MM-DD"`; add `@hh:mm` (local time) for a reminder, e.g. `"2027-06-30@09:00"`

---

## Workflow: Update Task

**Constraints:**
- You MUST have an id
- You MUST pass only the attributes being changed:
  - title → `title`
  - notes → `notes` (replaces) or `append-notes` / `prepend-notes`
  - deadline → `deadline:"YYYY-MM-DD"`; `deadline:""` clears it
  - tags → `tags:[...]` replaces all, `add-tags:[...]` adds, `tags:[]` clears; check tag titles exist first (see Create)
- You MUST report any `effects`

---

## Workflow: Delete Task

### 1. Confirm Deletion

**Constraints:**
- You MUST confirm the exact title(s) with the user before deleting, because the tool approval prompt doesn't show which item is affected and stops appearing once the tool is trusted
- You MUST NOT delete several items without explicit user approval of the list

### 2. Move It to Trash

**Constraints:**
- You MUST call update with `trashed:true`, because that keeps the item recoverable from Things' Trash, as users expect from "delete"
- You MUST NOT call `DeleteItems` for a normal delete, because it deletes permanently with no undo. Use it only when the user explicitly asks to delete permanently (or to remove an item already in the Trash): run it with `dryRun:true` first, show what it would delete, and delete only after the user confirms

---

## Workflow: List Projects

**Constraints:**
- You MUST call `GetListContents {list:"all-projects"}` and resolve `area-id` values to titles with `FindItems {types:["area"]}`
- You MUST format as a list showing name and area. Show a task count only when the user asks for it (one GetListContents call per project)
- To drill into a project's tasks, find it (Finding an Item by Name, `types:["project"]`) and call `GetListContents {list:{type:"project", id:"<id>"}}`

---

## Workflow: List Tags

**Constraints:**
- You MUST call `GetListContents {list:"tags"}`; nested tags follow their parent and carry `parent-id`

---

## Workflow: Maintain This Skill

Use when the skill misbehaves or needs a change. This skill is a public git repo: https://github.com/doniv79/things3-skill

**Constraints:**
- You MUST edit the skill in the repo clone at `~/Documents/things3-skill` — `~/.kiro/skills/things3` is a symlink to it, so the fix applies to every vault at once
- You MUST NOT copy the skill into a vault or hardcode vault paths, because that recreates the drift this repo exists to prevent
- You MUST keep the skill and docs free of personal data (task names, account details, emails) because the repo is public
- After a change, you MUST run the read calls to confirm nothing broke: `GetListContents` for `today`, `inbox`, `tags` and `all-projects`
- You MUST test writes only on a throwaway to-do you create for the test and move to the Trash afterward — never on the user's real tasks. Tell the user it is in the Trash; remove it permanently with DeleteItems (dryRun first) only after the user's go-ahead. Use `dryRun:true` to check a call's shape without changing anything
- To test a branch copy of this skill headlessly, run `kiro-cli chat --no-interactive --agent <agent-with-things-server> --trust-tools=fs_read,execute_bash,@things/GetListContents,@things/FindItems,@things/CreateOrUpdateItems` and tell the agent to ignore the installed skill; use `kiro_default` (no `things` server) to test the stop rule
- You SHOULD add a short note in references/mcp-reference.md for any non-obvious workaround, explaining why
- You MUST commit after a verified change, and MUST push only after the user's go-ahead, because the repo is public: `git -C ~/Documents/things3-skill status --short` (you MUST stage only the files you changed or added for the skill, and MUST NOT commit scratch output or anything holding task data), then `git -C ~/Documents/things3-skill add <those files> && git -C ~/Documents/things3-skill commit -m "<what and why>"`, then `git -C ~/Documents/things3-skill push`
- You MUST NOT change the repo's git author (set repo-locally to a GitHub noreply address); the user's global git email is a work address
- The remote is SSH (`git@github.com:doniv79/things3-skill.git`) and the default `github.com` SSH key authenticates as `doniv79`. If the push fails on auth, check `ssh -T git@github.com` and tell the user — do not switch remotes or keys
- New machine setup: `git clone https://github.com/doniv79/things3-skill.git ~/Documents/things3-skill && ln -s ~/Documents/things3-skill ~/.kiro/skills/things3`, then add the `things` MCP server (see Prerequisites)
