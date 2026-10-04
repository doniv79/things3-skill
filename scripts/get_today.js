// This tells macOS we want to control Things 3
const things = Application('Things3');

// Get the 'Today' list
const todayList = things.lists.byName('Today').toDos();
let tasks =[];

// Loop through the tasks and build a clean JavaScript Object
for (let i = 0; i < todayList.length; i++) {
    tasks.push({
        id: todayList[i].id(),
        name: todayList[i].name(),
        status: todayList[i].status(),
        project: todayList[i].project() ? todayList[i].project().name() : "None"
    });
}

// Return perfect JSON to Kiro
JSON.stringify(tasks, null, 2);