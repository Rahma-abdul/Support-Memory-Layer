# Support Memory Layer

A lightweight event-driven memory system that ingests raw events, extracts structured facts, resolves identity, detects contradictions, and builds a queryable memory state per entity.

---

## Overview

Each incoming event goes through a full processing pipeline:

1. Validate event integrity  
2. Extract structured facts  
3. Resolve identity (simplified layer)  
4. Detect contradictions with historical data  
5. Store facts persistently  
6. Rebuild entity memory  
7. Generate summary  

---

### Core Components

- **Express Server** → API layer
- **Ingestion Pipeline** → core processing logic
- **Fact Store (JSON)** → persistent fact storage
- **Memory Store (JSON)** → derived entity state
- **Conflict Store (JSON)** → detected inconsistencies

---

## Setup Instructions

### 1. Install dependencies

```bash
npm install
```
### 2. Run Server 
```bash
node src/server.js
```

## Design Summary
### 1. Event Ingestion Pipeline

Each event flows through a deterministic pipeline:

Validation ensures required fields exist
Fact extraction converts payload into structured key-value facts
Identity resolution layer is currently a passthrough (extensible)
Contradiction detection compares new facts with stored facts

### 2. Fact Storage Model

Facts are stored as atomic records:

{
  "entity_id": "acct_helios_995",
  "key": "status",
  "value": "active",
  "confidence": 0.8,
  "stored_at": "timestamp"
}

This allows replay, auditability, and recomputation.

### 3. Memory Rebuild Strategy

Memory is recomputed from facts, not mutated directly.

Latest fact wins per key
Memory is derived state (not source of truth)

### 4. Conflict Detection

Conflicts occur when:

Same entity_id
Same key
Different values exist

Resolution hint:

reliability-based or timestamp-based selection
### 5. Idempotency Handling

Prevents duplicate ingestion using:

idempotency_key
event_id matching
