// checkContradictions()

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const facts_path = path.join(ROOT, "data/facts.json");

function loadFacts() {
    if (!fs.existsSync(facts_path)) return [];
    return JSON.parse(fs.readFileSync(facts_path, "utf-8"));
}


async function checkContradictions(newFacts) {
    // compare new facts vs old facts in memory

    if (!Array.isArray(newFacts)) {
    return { issues: [] };
  }

    const allFacts = loadFacts();
    
    const issues = [];

    for (const fact of newFacts) {
        // same entity + same key + different value
        const conflicts = allFacts.filter(
        (f) =>
            f.entity_id === fact.entity_id &&
            f.key === fact.key &&
            f.value !== fact.value
        );

        for (const conflict of conflicts) {
        issues.push({
            type: "value_conflict",
            entity_id: fact.entity_id,
            key: fact.key,
            new_fact: fact,
            existing_fact: conflict,
            resolution_hint: resolve(fact, conflict),
        });
        }
    }

    return {issues};
}


function resolve(a, b) {
    // HIGH reliability wins
    if ((a.reliability || "medium") === "high") return "keep_new";
    if ((b.reliability || "medium") === "high") return "keep_old";

    // newer wins
    return new Date(a.occurred_at) > new Date(b.occurred_at)
        ? "keep_new"
        : "keep_old";
}

module.exports = checkContradictions;