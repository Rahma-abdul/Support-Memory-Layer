async function extractFacts(event) {
    const facts = [];

  // pull from payload first 
    if (event.payload) {
        for (const [key, value] of Object.entries(event.payload)) {
            facts.push({
            event_id: event.event_id,
            entity_id: event.entity_id,
            key,
            value,
            confidence: 0.8,
            reliability: event.reliability || "medium",
            occurred_at: event.occurred_at,
            source: event.source,
            idempotency_key: event.idempotency_key,
            });
        }
  }

  return facts;
}

module.exports = extractFacts;