// Schedule a task for a future date (moves to Upcoming)
// Usage: osascript -l JavaScript schedule_task.js "Task Name or ID" "2025-04-15"

// "YYYY-MM-DD" must be parsed as a LOCAL date. new Date("2027-08-15") parses as
// UTC midnight, which in Pacific time is 17:00 the previous day -- Things then
// stores the previous calendar date. Fixed 2026-09-13 after two reminders landed
// a day early.
function localDate(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s).trim());
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
}

function run(argv) {
    const identifier = argv[0];
    const dateStr = argv[1];
    if (!identifier || !dateStr) return "Error: Task identifier and date (YYYY-MM-DD) required";

    const things = Application('Things3');
    let toDo;

    try {
        toDo = things.toDos.byId(identifier);
        toDo.name(); // force resolution
    } catch (e) {
        toDo = things.toDos.byName(identifier);
    }

    things.schedule(toDo, {for: localDate(dateStr)});
    return `Success: Scheduled "${toDo.name()}" for ${dateStr}`;
}
