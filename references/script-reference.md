# Things 3 Script Reference

All scripts live in this skill's `scripts/` folder (installed path: `~/.kiro/skills/things3/scripts/`) and are executed via `osascript -l JavaScript`.

## Scripts

### get_today.js
**Purpose:** Get all tasks from the Today list.
**Args:** None
**Output:** JSON array of `{id, name, status, project}`

### get_list.js
**Purpose:** Get tasks from any built-in list.
**Args:** `"Inbox|Today|Anytime|Upcoming|Someday|Logbook"` (default: Today)
**Output:** JSON array of `{id, name, status, notes, dueDate, tagNames, project}`

### get_projects.js
**Purpose:** List all projects with task counts.
**Args:** None
**Output:** JSON array of `{id, name, status, area, taskCount}`

### get_project_tasks.js
**Purpose:** Get tasks within a specific project.
**Args:** `"Project Name"`
**Output:** JSON array of `{id, name, status, notes, dueDate, tagNames}`

### get_tags.js
**Purpose:** List all tags.
**Args:** None
**Output:** JSON array of `{id, name, parentTag}`

### create_task.js
**Purpose:** Create a new task in the Inbox.
**Args:** `"Task Name" "Optional Notes"`
**Output:** `Success: Created "Task Name" in Inbox.`

### complete_task.js
**Purpose:** Mark a task as completed.
**Args:** `"Task Name or ID"`
**Output:** `Success: Completed "Task Name"`
**Note:** Accepts either the task name or its Things 3 ID. ID is more reliable for duplicate names.

### move_task.js
**Purpose:** Move a task to a built-in list or project.
**Args:** `"Task Name or ID" "Target"`
**Target:** One of `Inbox`, `Today`, `Anytime`, `Someday`, `Logbook`, `Trash`, or a project name.
**Output:** `Success: Moved "Task Name" to Target`

### update_task.js
**Purpose:** Update task properties (name, notes, due date, tags).
**Args:** `"Task Name or ID" '{"name":"...","notes":"...","dueDate":"YYYY-MM-DD","tagNames":"Tag1, Tag2"}'`
**Output:** `Success: Updated "Task Name"`
**Note:** Only include properties you want to change. Set `dueDate` to `null` to clear it.

### schedule_task.js
**Purpose:** Schedule a task for a future date (moves to Upcoming).
**Args:** `"Task Name or ID" "YYYY-MM-DD"`
**Output:** `Success: Scheduled "Task Name" for YYYY-MM-DD`

### delete_task.js
**Purpose:** Move a task to Trash.
**Args:** `"Task Name or ID"`
**Output:** `Success: Deleted "Task Name"`

## Task Identification

Scripts that operate on existing tasks accept either:
- **Task name** — matched by Things 3's `byName()`. Fails if duplicates exist.
- **Task ID** — the internal Things 3 ID (e.g., `Mv4fHmvnKiAZmQL4ebw5zM`). Always unique.

When the agent has the ID from a previous `get_*` call, prefer using the ID.

## Built-in Lists

| List | Description |
|------|-------------|
| Inbox | Default landing spot for new tasks |
| Today | Tasks scheduled for today |
| Anytime | Tasks with no specific schedule |
| Upcoming | Tasks scheduled for a future date |
| Someday | Tasks deferred for later |
| Logbook | Completed/canceled tasks |
| Trash | Deleted tasks |
