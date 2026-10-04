// List all tags
function run(argv) {
    const things = Application('Things3');
    const tags = things.tags();
    let result = [];

    for (let i = 0; i < tags.length; i++) {
        result.push({
            id: tags[i].id(),
            name: tags[i].name(),
            parentTag: tags[i].parentTag() ? tags[i].parentTag().name() : null
        });
    }

    return JSON.stringify(result, null, 2);
}
