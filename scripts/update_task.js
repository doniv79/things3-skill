// Update task properties
// Usage: osascript -l JavaScript update_task.js "Task Name or ID" '{"name":"New name","notes":"New notes","dueDate":"2025-04-15","tagNames":"Home, Work"}'

// "YYYY-MM-DD" must be parsed as a LOCAL date. new Date("2027-09-13") parses as
// UTC midnight, which in Pacific time is 17:00 the previous day -- Things then
// stores the previous calendar date. Fixed 2026-09-13 after two due dates landed
// a day early.
function localDate(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s).trim());
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
}

function run(argv) {
    const identifier = argv[0];
    const propsJson = argv[1];
    if (!identifier || !propsJson) return "Error: Task identifier and properties JSON required";

    const things = Application('Things3');
    let toDo;

    try {
        toDo = things.toDos.byId(identifier);
        toDo.name(); // force resolution
    } catch (e) {
        toDo = things.toDos.byName(identifier);
    }

    const props = JSON.parse(propsJson);

    if (props.name) toDo.name = props.name;
    if (props.notes !== undefined) toDo.notes = props.notes;
    if (props.tagNames !== undefined) toDo.tagNames = props.tagNames;
    if (props.dueDate) toDo.dueDate = localDate(props.dueDate);
    if (props.dueDate === null) toDo.dueDate = "";

    return `Success: Updated "${toDo.name()}"`;
}
