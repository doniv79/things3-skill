---
name: things3
description: "Interact with Things 3 task manager via JXA scripts — read today's tasks, create new tasks, complete, move, schedule, update, delete tasks, list projects and tags. Use when user says \"things\", \"tasks\", \"today's tasks\", \"add task\", \"create task\", \"complete task\", \"done with\", \"move to someday\", \"schedule task\", \"my to-dos\", \"what's on my plate\", \"my projects\", or references Things 3."
---

# Things 3

## Overview

Read and manage tasks in Things 3 using JXA scripts bundled with this skill. Supports full CRUD on tasks plus project/tag queries and list management.

## Prerequisites

- Things 3 must be installed and running on macOS
- Scripts located at: `~/.kiro/skills/things3/scripts/` (the `scripts/` folder next to this SKILL.md — if the skill is installed elsewhere, substitute that path in every command below)
- First run triggers a macOS Automation prompt ("osascript wants to control Things3") — the user must allow it
- See `references/script-reference.md` for full script documentation

## Parameters

- **action** (required): One of the actions below
- **identifier** (varies): Task name or Things 3 ID — prefer ID when available from a prior get call
- Additional parameters vary by action (see workflows)

## Workflow: Read Tasks

### 1. Fetch Tasks

Run the appropriate get script.

**Constraints:**
- For today's tasks, you MUST run: `osascript -l JavaScript ~/.kiro/skills/things3/scripts/get_today.js`
- For other lists, you MUST run: `osascript -l JavaScript ~/.kiro/skills/things3/scripts/get_list.js "ListName"`
- Valid list names: Inbox, Today, Anytime, Upcoming, Someday, Logbook
- You MUST parse the JSON output
- You MUST NOT assume task data without running the script because Things 3 state changes constantly

### 2. Present Tasks

Format the output for the user.

**Constraints:**
- You MUST format tasks as a markdown checklist: `- [ ] Task Name (Project: X)`
- You SHOULD group tasks by project if there are more than 5 tasks
- You SHOULD note the total count

---

## Workflow: Create Task

### 1. Confirm Task Details

**Constraints:**
- You MUST have a task name before proceeding
- You SHOULD ask for notes if the user's request implies additional context

### 2. Create the Task

**Constraints:**
- You MUST run: `osascript -l JavaScript ~/.kiro/skills/things3/scripts/create_task.js "Task Name" "Optional Notes"`
- You MUST quote arguments to handle spaces
- You MUST confirm success by checking the script output starts with "Success:"
- New tasks land in Inbox. If the user wants it elsewhere, follow up with a move_task call.

---

## Workflow: Complete Task

### 1. Identify the Task

**Constraints:**
- You MUST have a task name or ID
- If the user just completed something in conversation, you SHOULD offer to mark it done
- If the name is ambiguous, you MUST run a get script first to find the exact ID

### 2. Complete It

**Constraints:**
- You MUST run: `osascript -l JavaScript ~/.kiro/skills/things3/scripts/complete_task.js "Name or ID"`
- You SHOULD prefer task ID over name when available because duplicate names cause errors

---

## Workflow: Move Task

### 1. Identify Task and Target

**Constraints:**
- You MUST have a task identifier and a target (list name or project name)
- Valid built-in list targets: Inbox, Today, Anytime, Someday, Logbook, Trash
- You MAY also move to a project by name

### 2. Move It

**Constraints:**
- You MUST run: `osascript -l JavaScript ~/.kiro/skills/things3/scripts/move_task.js "Name or ID" "Target"`
- You MUST NOT move to Upcoming directly because Things requires the `schedule` command instead — use schedule_task.js

---

## Workflow: Schedule Task

### 1. Identify Task and Date

**Constraints:**
- You MUST have a task identifier and a date
- You MUST convert natural language dates (e.g., "next Monday", "in 3 days") to YYYY-MM-DD format

### 2. Schedule It

**Constraints:**
- You MUST run: `osascript -l JavaScript ~/.kiro/skills/things3/scripts/schedule_task.js "Name or ID" "YYYY-MM-DD"`

---

## Workflow: Update Task

### 1. Identify Task and Changes

**Constraints:**
- You MUST have a task identifier
- Updatable properties: name, notes, dueDate (deadline), tagNames
- You MUST build a JSON object with only the properties being changed

### 2. Update It

**Constraints:**
- You MUST run: `osascript -l JavaScript ~/.kiro/skills/things3/scripts/update_task.js "Name or ID" '{"prop":"value"}'`
- Set `"dueDate": null` to clear a deadline
- Set `"tagNames": ""` to clear tags

---

## Workflow: Delete Task

### 1. Confirm Deletion

**Constraints:**
- You MUST confirm with the user before deleting because deletion moves the task to Trash
- You MUST NOT batch-delete without explicit user approval

### 2. Delete It

**Constraints:**
- You MUST run: `osascript -l JavaScript ~/.kiro/skills/things3/scripts/delete_task.js "Name or ID"`

---

## Workflow: List Projects

### 1. Fetch Projects

**Constraints:**
- You MUST run: `osascript -l JavaScript ~/.kiro/skills/things3/scripts/get_projects.js`

### 2. Present Projects

**Constraints:**
- You MUST format as a list showing name, area, and task count
- To drill into a project's tasks, run: `osascript -l JavaScript ~/.kiro/skills/things3/scripts/get_project_tasks.js "Project Name"`

---

## Workflow: List Tags

### 1. Fetch Tags

**Constraints:**
- You MUST run: `osascript -l JavaScript ~/.kiro/skills/things3/scripts/get_tags.js`

---

## Workflow: Maintain This Skill

Use when a script fails or needs a change. This skill is a public git repo: https://github.com/doniv79/things3-skill

**Constraints:**
- You MUST edit scripts in the repo clone at `~/Documents/things3-skill` — `~/.kiro/skills/things3` is a symlink to it, so the fix applies to every vault at once
- You MUST NOT copy scripts into a vault or hardcode vault paths, because that recreates the drift this repo exists to prevent
- You MUST keep scripts and docs free of personal data (task names, account details, emails) because the repo is public
- After a change, you MUST run the read-only scripts to confirm nothing broke: `get_today.js`, `get_tags.js`, `get_projects.js`, `get_list.js "Inbox"`
- You MUST test write scripts (create, complete, move, schedule, update, delete) only on a throwaway task you create for the test and delete afterward — never on the user's real tasks
- You SHOULD add a short comment above any non-obvious fix explaining why (see `localDate()` in `schedule_task.js`)
- You MUST commit and push after a verified change: `git -C ~/Documents/things3-skill commit -am "<what and why>" && git -C ~/Documents/things3-skill push`
- You MUST NOT change the repo's git author (set repo-locally to a GitHub noreply address); the user's global git email is a work address
- The remote is SSH (`git@github.com:doniv79/things3-skill.git`) and the default `github.com` SSH key authenticates as `doniv79`. If the push fails on auth, check `ssh -T git@github.com` and tell the user — do not switch remotes or keys
- New machine setup: `git clone https://github.com/doniv79/things3-skill.git ~/Documents/things3-skill && ln -s ~/Documents/things3-skill ~/.kiro/skills/things3`
