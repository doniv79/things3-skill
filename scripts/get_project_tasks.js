// Get tasks within a specific project
// Usage: osascript -l JavaScript get_project_tasks.js "Project Name"
function run(argv) {
    const projectName = argv[0];
    if (!projectName) return JSON.stringify({error: "Project name required"});

    const things = Application('Things3');
    const toDos = things.projects.byName(projectName).toDos();
    let tasks = [];

    for (let i = 0; i < toDos.length; i++) {
        tasks.push({
            id: toDos[i].id(),
            name: toDos[i].name(),
            status: toDos[i].status(),
            notes: toDos[i].notes(),
            dueDate: toDos[i].dueDate() ? toDos[i].dueDate().toISOString() : null,
            tagNames: toDos[i].tagNames()
        });
    }

    return JSON.stringify(tasks, null, 2);
}
