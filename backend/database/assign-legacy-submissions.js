// ONE-TIME HELPER
// Projects submitted before login protection was added have no owner.
//
//   node database/assign-legacy-submissions.js            -> list developers + unowned projects
//   node database/assign-legacy-submissions.js 3          -> give ALL unowned projects to developer id 3
//   node database/assign-legacy-submissions.js 3 7 8      -> give only projects 7 and 8 to developer id 3

const db = require("./db");

const [developerId, ...projectIds] = process.argv.slice(2).map(Number);

const developers = db.prepare(
    "SELECT id, full_name, email FROM users WHERE role = 'developer'"
).all();

const unowned = db.prepare(
    "SELECT id, project_title FROM submissions WHERE developer_id IS NULL"
).all();

if (!developerId) {
    console.log("\nDevelopers:");
    console.table(developers);
    console.log("Projects without an owner:");
    console.table(unowned);
    console.log("Run: node database/assign-legacy-submissions.js <developerId> [projectId ...]\n");
    process.exit(0);
}

if (!developers.some((d) => d.id === developerId)) {
    console.error(`No developer with id ${developerId}.`);
    process.exit(1);
}

const targets = projectIds.length ? projectIds : unowned.map((p) => p.id);
const update = db.prepare(
    "UPDATE submissions SET developer_id = ? WHERE id = ? AND developer_id IS NULL"
);

let changed = 0;
for (const id of targets) changed += update.run(developerId, id).changes;

console.log(`Assigned ${changed} project(s) to developer ${developerId}.`);
