// Get tasks from any built-in list
// Usage: osascript -l JavaScript get_list.js "Inbox|Today|Anytime|Upcoming|Someday|Logbook"
function run(argv) {
    const listName = argv[0] || "Today";
    const things = Application('Things3');
    const toDos = things.lists.byName(listName).toDos();
    let tasks = [];

    for (let i = 0; i < toDos.length; i++) {
        tasks.push({
            id: toDos[i].id(),
            name: toDos[i].name(),
            status: toDos[i].status(),
            notes: toDos[i].notes(),
            dueDate: toDos[i].dueDate() ? toDos[i].dueDate().toISOString() : null,
            tagNames: toDos[i].tagNames(),
            project: toDos[i].project() ? toDos[i].project().name() : null
        });
    }

    return JSON.stringify(tasks, null, 2);
}
