const extractFacts = require("./fact-extraction");
const resolveIdentity = require("./identity");
const checkContradictions = require("./contradiction");
const memoryStore = require("./memory");
const summarize = require("./summary");
const validateEvent = require("./validation");



// Steps: 
// 1) Validate event integrity 
// 2) Extract facts
// 3) Resolve identity 
// 4) Contradiction detection
// 5) Store in Memory
// 6) Update Summary 

async function ingestEvent(event) {
  
    try{
    // 1) Validate Event Integrity 
    const validation = await validateEvent(event);

    if (validation.status !== "ok"){
        return{
            event_id : event.event_id,
            status: validation.status,
            reason: validation.reason
        };
    }

    const idem = await memoryStore.checkIdempotency(
        event.idempotency_key ,
        event
    );

    if (idem.status === "duplicate"){
        return {
            event_id: event.event_id, 
            status: "skipped",
            reason: "duplicated_event"
        };
    }

    if (idem.status === "conflict"){
        await memoryStore.storeConflict({
            type: "idempotency_conflict" ,
            event
        });
        return {
            event_id: event.event_id, 
            status: "conflict",
            reason: "key_collision"
        };
    }


    // 2) Extract facts
    const facts = await extractFacts(event);

    // console.log("facts:", facts);
    // console.log("type:", typeof facts, Array.isArray(facts));
    // if (!Array.isArray(facts)) {
    // throw new Error("extractFacts did not return array");
    // }

    // 3) Resolve identity 
    const identities = await resolveIdentity(facts);
    
    // 4) Contradiction detection
    const checked = await checkContradictions(identities);

    // console.log("identities:", identities);
    // console.log("checked:", checked);
    const factsToStore = Array.isArray(checked)
        ? checked
        : checked.issues; 

    // 5) Store in Memory
    const stored = await memoryStore.storeFacts(factsToStore);

    const rebuild_memory = await memoryStore.rebuild(event.entity_id);

    // 6) Update Summary
    const summary = await summarize(rebuild_memory);

    await memoryStore.saveSummary(event.entity_id , summary);

    return {
        event_id: event.event_id, 
        status: "ingested",
        stored_facts: stored?.length || 0
    };
    }
    catch(err){
       return {
        event_id: event?.event_id, 
        status: "error",
        reason: err.message
       } ;
    }
}

module.exports = ingestEvent;