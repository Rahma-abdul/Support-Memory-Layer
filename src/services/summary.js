async function summarize(memory) {
    const keys = Object.keys(memory || {});

    return {
    total_fields: keys.length,
    keys,
    note: "auto-generated summary",
    };
}

module.exports = summarize;