// Complete a task by name or ID
// Usage: osascript -l JavaScript complete_task.js "Task Name or ID"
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

    toDo.status = "completed";
    return `Success: Completed "${toDo.name()}"`;
}
