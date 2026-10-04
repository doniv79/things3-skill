// List all projects with their task counts
function run(argv) {
    const things = Application('Things3');
    const projects = things.projects();
    let result = [];

    for (let i = 0; i < projects.length; i++) {
        result.push({
            id: projects[i].id(),
            name: projects[i].name(),
            status: projects[i].status(),
            area: projects[i].area() ? projects[i].area().name() : null,
            taskCount: projects[i].toDos().length
        });
    }

    return JSON.stringify(result, null, 2);
}
