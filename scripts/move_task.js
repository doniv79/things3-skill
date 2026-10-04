// Move a task to a built-in list or project
// Usage: osascript -l JavaScript move_task.js "Task Name or ID" "Today|Inbox|Someday|Anytime|ProjectName"
function run(argv) {
    const identifier = argv[0];
    const target = argv[1];
    if (!identifier || !target) return "Error: Task identifier and target required";

    const things = Application('Things3');
    let toDo;

    try {
        toDo = things.toDos.byId(identifier);
        toDo.name(); // force resolution
    } catch (e) {
        toDo = things.toDos.byName(identifier);
    }

    const builtInLists = ["Inbox", "Today", "Anytime", "Someday", "Logbook", "Trash"];

    if (builtInLists.includes(target)) {
        // JXA's things.move(toDo, {to: list}) fails with "Can't convert types"
        // (-1700). The AppleScript form of the same command works, so route
        // built-in list moves through it. Fixed 2026-10-04. The id is
        // alphanumeric and target comes from the fixed list above, so the
        // string is safe to embed.
        const id = toDo.id();
        const app = Application.currentApplication();
        app.includeStandardAdditions = true;
        const as = `tell application "Things3" to move to do id "${id}" to list "${target}"`;
        app.doShellScript("osascript -e '" + as.replace(/'/g, "'\\''") + "'");
    } else {
        toDo.project = things.projects.byName(target);
    }

    return `Success: Moved "${toDo.name()}" to ${target}`;
}
