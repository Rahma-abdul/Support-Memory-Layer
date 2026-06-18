// checkIdempotency()
// storeFacts()
// storeConflict()
// rebuild()
// saveSummary()

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");

const facts_path = path.join(ROOT, "../data/facts.json");
const memory_path = path.join(ROOT, "../data/memory-data.json");
const conflicts_path = path.join(ROOT, "../data/conflicts.json");


function loadJSON(filePath) {
    if (!fs.existsSync(filePath)) return [];
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}


function saveJSON(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

async function checkIdempotency(key, event) {
    const facts = loadJSON(facts_path);

    const existing = facts.filter(
        (f) => f.idempotency_key === key
    );

    // Didn't use the key before 
    if (existing.length === 0) {
        return { status: "ok" };
    }

    const same = existing.find((f) => f.event_id === event.event_id);

     // same key + same event = duplicate
    if (same) {
        return { status: "duplicate" };
    }

    // same key + different event = conflict
    return { status: "conflict" };
}



async function storeFacts(facts) {
    const all = loadJSON(facts_path);

    // add timestamp --> traceability 
    const enriched = facts.map((f) => ({
        ...f,
        stored_at: new Date().toISOString(),
    }));

    all.push(...enriched);

    saveJSON(facts_path, all);

    return enriched;
}


async function storeConflict(conflict) {
    const all = loadJSON(conflicts_path);

    all.push({
        ...conflict,
        created_at: new Date().toISOString(),
    });

    saveJSON(conflicts_path, all);
}


async function rebuild(entity_id) {
    const facts = loadJSON(facts_path);

    const entityFacts = facts.filter(
        (f) => f.entity_id === entity_id
    );

    const memory = {};

    for (const fact of entityFacts) {
        const key = fact.key;

        // latest wins 
        memory[key] = {
        value: fact.value,
        confidence: fact.confidence || 0.5,
        updated_at: fact.occurred_at,
        source: fact.source,
        };
    }

    // replace old 
    const memories = loadJSON(memory_path);

    const filtered = memories.filter(
        (m) => m.entity_id !== entity_id
    );

    filtered.push({
        entity_id,
        memory,
        updated_at: new Date().toISOString(),
    });

    saveJSON(memory_path, filtered);

    return memory;
}

async function saveSummary(entity_id, summary) {
    const memories = loadJSON(memory_path);

    const updated = memories.map((m) => {
        if (m.entity_id === entity_id) {
        return {
            ...m,
            summary,
        };
        }
        return m;
    });

    saveJSON(memory_path, updated);
}

module.exports = {
    checkIdempotency,
    storeFacts,
    storeConflict,
    rebuild,
    saveSummary,
};