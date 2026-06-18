async function resolveIdentity(facts) {
    if (!Array.isArray(facts)) return [];
    return facts;
}

module.exports = resolveIdentity;