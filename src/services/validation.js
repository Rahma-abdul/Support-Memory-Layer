async function validateEvent(event) {
    if (!event?.event_id) {
    return { status: "error", reason: "missing_event_id" };
    }

    if (!event?.idempotency_key) {
    return { status: "error", reason: "missing_idempotency_key" };
    }

    if (!event?.entity_id) {
    return { status: "error", reason: "missing_entity_id" };
    }

    return { status: "ok" };
    }

module.exports = validateEvent;