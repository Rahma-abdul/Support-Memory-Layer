const express = require("express");
const router = express.Router();

const fs = require("fs");
const path = require("path");


function loadJSON(path) {
    return JSON.parse(fs.readFileSync(path, "utf-8"));
}

router.get("/:entity_id", (req, res) => {
    const ROOT = path.join(__dirname, "..", "..");
    const memory = loadJSON(path.join(ROOT, "data/memory-data.json"));

    const entity = memory.find(
        (m) => m.entity_id === req.params.entity_id
    );

    if (!entity) {
        return res.status(404).json({
            status: "not_found"
        });
    }

    res.json(entity);
});

// router.get("/", (req, res) => {
//     res.json(loadJSON("data/memory-data.json"));
// });