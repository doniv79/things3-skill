// Delete a task (moves to Trash)
// Usage: osascript -l JavaScript delete_task.js "Task Name or ID"
function run(argv) {
    const identifier = argv[0];
    if (!identifier) return "Error: Task name or ID required";

    const things = Application('Things3');
    let toDo;

    try {
        toDo = things.toDos.byId(identifier);
        toDo.name(); // force resolution
    } catch (e) {
        toDo = things.toDos.byName(identifier);
    }

    const name = toDo.name();
    things.delete(toDo);
    return `Success: Deleted "${name}"`;
}
