# Things MCP Reference

The skill uses Things' official local MCP server, which ships inside Things for Mac 3.26+:

- Command: `/Applications/Things3.app/Contents/MacOS/thingscli`
- Argument: `mcp`
- Server name used by this skill: `things`
- Setup per app: https://culturedcode.com/things/support/articles/8842121/

The server has 23 tools. This skill uses four of them: `GetListContents`, `FindItems`, `CreateOrUpdateItems` and `DeleteItems`. The tool descriptions in the agent are the full reference; this file covers what the skill relies on.

## Operation map

| Operation | Call |
|---|---|
| Read Today | `GetListContents {list:"today"}` |
| Read a list | `GetListContents {list:"inbox"}` (also `tomorrow`, `anytime`, `upcoming`, `someday`, `deadlines`, `repeating`, `logbook`, `trash`) |
| Project titles for tasks | `FindItems {ids:["<list-id>", ...]}` |
| List projects | `GetListContents {list:"all-projects"}` + `FindItems {types:["area"]}` |
| Project tasks | `FindItems {types:["project"], title:"Garden"}` → `GetListContents {list:{type:"project", id:"<id>"}}` |
| List tags | `GetListContents {list:"tags"}` |
| Find a to-do by name | `FindItems {types:["to-do"], title:"Call the bank"}` |
| Create | `CreateOrUpdateItems {items:[{type:"to-do", attributes:{title:"Call the bank", notes:"Ask about fees"}}]}` |
| Complete | `CreateOrUpdateItems {items:[{type:"to-do", operation:"update", id:"<id>", attributes:{completed:true}}]}` |
| Move to Today | update `{when:"2027-01-15"}` (today's date) |
| Move to Anytime / Someday / This Evening | update `{when:"anytime"}` / `{when:"someday"}` / `{when:"evening"}` |
| Move to a project | update `{"list-id":"<project id>"}` |
| Move to Logbook | update `{completed:true}` |
| Move to Trash / Delete | update `{trashed:true}`, only after the user confirms the exact title (see SKILL.md Delete Task) |
| Schedule | update `{when:"2027-01-20"}` or `{when:"2027-01-20@09:00"}` for a reminder |
| Update | update `{title}`, `{notes}`, `{"append-notes"}`, `{deadline:"2027-02-01"}`, `{deadline:""}`, `{tags:[...]}`, `{"add-tags":[...]}` |
| Delete permanently | `DeleteItems {items:[{type:"to-do", id:"<id>"}], dryRun:true}`, then without `dryRun` after the user confirms |

"update" means `CreateOrUpdateItems {items:[{type:"to-do", operation:"update", id:"<id>", attributes:{...}}]}`.

## What the reads return

- Items are `{id, type, attributes}`. Attributes that are false, empty or not set are left out, so `tags`, `notes` or `deadline` appear only when set.
- A to-do's `list-id` is its project or area. A to-do under a project heading carries both `list-id` (the project) and `heading-id`.
- Projects come back without their to-dos; read a project with `GetListContents {list:{type:"project", id}}`.
- Results come in pages. While `nextCursor` is returned, call again with `{cursor:"<nextCursor>"}` to get the rest.
- `FindItems` leaves out completed and canceled items unless `status` is given (with `completion-date` it returns them). It **does** return items in the Trash (they carry `trashed:true`; probed 2026-12-22), so drop those when looking up an item by name.

## Gotchas

- **`DeleteItems` is permanent.** There is no undo and the item doesn't go to the Trash. Normal deletes use `trashed:true`.
- **No way back to the Inbox.** `when` has no empty value, so an item can't be moved back to the Inbox through the MCP. The user drags it in Things.
- **Tags must already exist.** An unknown tag title in `tags` or `add-tags` fails the whole call, so a create with a typo in a tag creates nothing.
- **`tags` replaces, `add-tags` adds.** The same goes for `checklist-items` versus `append-checklist-items`.
- **Report `effects`.** A write can change other items (completing the last to-do of a project, reopening a project). The result lists them in `effects`; tell the user.
- **Use `dryRun:true` when unsure.** It returns what a call would do without changing anything.
- **Dates are strings.** `when` and `deadline` take `YYYY-MM-DD` in local time, so there is no timezone shift.
- **Approvals.** Read tools are usually auto-approved; write tools ask. In a headless run, trust them with `--trust-tools=@things/CreateOrUpdateItems`.
