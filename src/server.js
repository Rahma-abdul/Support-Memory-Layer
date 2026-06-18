const express = require("express");
const fs = require("fs");
const path = require("path");

const ingestEvent = require("./services/ingestion");
const ROOT = path.join(__dirname, "..");

const app = express();
app.use(express.json());

// health check
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Memory Layer APP running",
  });
});


app.post("/ingest", async (req, res) => {
    // Single event 
    const event = req.body;

    const result = await ingestEvent(event);

    res.json(result);

});


app.post("/ingest/batch", async (req, res) => {
    // Replay all events 
    const filePath = path.join(ROOT, "../data/events.json");

    const events = JSON.parse(fs.readFileSync(filePath, "utf-8"));

    const results = [];

    for (const event of events) {
    const result = await ingestEvent(event);
    results.push(result);
    }

    res.json({results});
});

app.get("/memory/:id", (req, res) => {
    // Current memory state
    const entityId = req.params.id;

    const memoryPath = path.join(ROOT, "../data/memory-data.json");

    const memory = JSON.parse(fs.readFileSync(memoryPath, "utf-8"));

    res.json(memory.find((m) => m.entity_id === entityId) || {});
});


app.get("/facts", (req,res) => {
    factsPath = path.join(ROOT, "../data/facts.json");

    const facts = JSON.parse(fs.readFileSync(factsPath , "utf-8"));

    res.json(facts);

});

app.get("/conflicts", (req,res) => {
    factsPath = path.join(ROOT, "../data/conflicts.json");

    const conflicts = JSON.parse(fs.readFileSync(conflictPath , "utf-8"));

    res.json(conflicts);

});



const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Memory APP running on http://localhost:${PORT}`);
});