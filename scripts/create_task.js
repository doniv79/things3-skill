// Kiro can pass arguments to this script via the command line
function run(argv) {
    const taskName = argv[0];
    const notes = argv[1] || "";
    
    const things = Application('Things3');
    
    // Create the task object
    const newTask = things.ToDo({
        name: taskName,
        notes: notes
    });
    
    // Push it into the Inbox
    things.lists.byName("Inbox").toDos.push(newTask);
    
    return `Success: Created "${taskName}" in Inbox.`;
}