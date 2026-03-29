> Purpose: Exact backend API contract to improve summary quality, chat model selection quality, and import/training visibility.
> Used by: Backend implementation and frontend integration validation.
> Created for: “Do it until the end” handoff with concrete request/response shapes.

# Backend Summary Upgrade Spec

## 1) Goals

1. Remove ambiguous frontend fallbacks (`Accuracy N/A`, unclear import deltas).
2. Make chat/runtime behavior deterministic after Dataform edits.
3. Support long-running and parallel training jobs with clear status history.
4. Keep payloads lightweight and consistent across endpoints.

## 2) Standard Response Envelope

Use one envelope everywhere:

```json
{
  "success": true,
  "message": "optional",
  "data": {}
}
```

Error envelope:

```json
{
  "success": false,
  "message": "Human-readable error",
  "error_code": "OPTIONAL_MACHINE_CODE",
  "details": {}
}
```

## 3) Chat Bootstrap (single call for selectors)

### `GET /chatbot/bootstrap`

Returns datasets + model families + versions pre-grouped.

```json
{
  "success": true,
  "data": {
    "generated_at": "2026-03-28T09:30:00Z",
    "datasets": [
      {
        "dataset_name": "fsa_chatbot_state",
        "dataset_revision": 42,
        "models": [
          {
            "model_id": "e3692dc5e723...",
            "model_name": "sgd model 20260326 150714",
            "model_type": "sgdclassifier",
            "version": "1.3",
            "status": "ready",
            "trained_at": "2026-03-26T15:07:14Z",
            "metrics": {
              "accuracy": 0.9436,
              "macro_f1": 0.9010,
              "weighted_f1": 0.9464
            }
          }
        ]
      }
    ]
  }
}
```

Notes:
- `metrics.accuracy` must be numeric `0..1` or `null`.
- `status` values: `ready | training | failed | archived`.

## 4) Chat Response Metadata (for reliable summary)

### `POST /chatbot/handle-chat-request/`

Request:

```json
{
  "message": "where is irc",
  "selected_model_id": "e3692dc5e723...",
  "conversation_id": "optional"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "conversation_id": "fbdd8368-4328-4057-8163-30966b902e45",
    "reply_text": "The Insurance Regulator of Cambodia ...",
    "intent": {
      "tag": "location_irc",
      "confidence": 0.9732,
      "top_k": [
        { "tag": "location_irc", "confidence": 0.9732 },
        { "tag": "location_ftc", "confidence": 0.0198 },
        { "tag": "ask_organization_location", "confidence": 0.0062 }
      ]
    },
    "model": {
      "model_id": "e3692dc5e723...",
      "model_name": "sgd model 20260326 150714",
      "dataset_name": "fsa_chatbot_state",
      "dataset_revision": 42
    },
    "runtime": {
      "latency_ms": 124,
      "cache_hit": true,
      "response_source": "static"
    }
  }
}
```

## 5) Import Preview Summary (complete delta counts)

### `POST /datasets/import/preview`

Must return structured summary for all key entities:
- intents
- patterns
- static responses
- dynamic keys
- dynamic answers
- context set
- context filter

```json
{
  "success": true,
  "data": {
    "dataset_exists": true,
    "target_dataset_name": "fsa_chatbot_1",
    "diff": {
      "has_changes": true,
      "show_removed": false,
      "removed_counts_are_real": false,
      "summary": {
        "intents": { "added": 2, "updated": 0, "removed": 0, "unchanged": 40 },
        "patterns": { "added": 7, "updated": 3, "removed": 0, "unchanged": 964 },
        "static_responses": { "added": 3, "updated": 1, "removed": 0, "unchanged": 34 },
        "dynamic_keys": { "added": 5, "updated": 0, "removed": 0, "unchanged": 405 },
        "dynamic_answers": { "added": 3, "updated": 0, "removed": 0, "unchanged": 130 },
        "context_set": { "added": 0, "updated": 2, "removed": 0, "unchanged": 40 },
        "context_filter": { "added": 1, "updated": 1, "removed": 0, "unchanged": 40 }
      },
      "summary_text": "optional"
    }
  }
}
```

Rules:
- If import mode is merge-only, keep `show_removed=false`.
- Only set `removed_counts_are_real=true` when backend will physically delete those records.

## 6) Import Execute Modes

### `POST /datasets/import`

Accepted `import_mode`:
- `update_existing`: merge into target dataset.
- `create_copy`: create new dataset.
- `strict_sync` (optional): exact sync, can remove missing records.

Response:

```json
{
  "success": true,
  "message": "Dataset imported successfully.",
  "data": {
    "dataset_name": "fsa_chatbot_1",
    "dataset_revision": 43,
    "import_mode": "update_existing",
    "applied_changes": {
      "intents": { "added": 2, "updated": 0, "removed": 0 },
      "patterns": { "added": 7, "updated": 3, "removed": 0 },
      "static_responses": { "added": 3, "updated": 1, "removed": 0 },
      "dynamic_keys": { "added": 5, "updated": 0, "removed": 0 },
      "dynamic_answers": { "added": 3, "updated": 0, "removed": 0 },
      "context_set": { "added": 0, "updated": 2, "removed": 0 },
      "context_filter": { "added": 1, "updated": 1, "removed": 0 }
    }
  }
}
```

## 7) Training Jobs (parallel-safe)

### `GET /train-intent/jobs`

```json
{
  "success": true,
  "data": [
    {
      "task_id": "3dbb66cb-7482-4bd5-abcd-377c5321795c",
      "dataset_name": "fsa_chatbot_state",
      "model_type": "sgdclassifier",
      "model_id": "optional-until-ready",
      "status": "running",
      "stage": "train",
      "progress_percent": 68,
      "started_at": "2026-03-28T09:20:00Z",
      "finished_at": null,
      "duration_sec": 301,
      "error_message": null
    }
  ]
}
```

Status values:
- `queued | running | completed | failed | canceled`

### `GET /train-intent/status/{task_id}`

Must use same field names as jobs list for consistency.

## 8) Dataset Runtime Cache Consistency (Redis)

Recommended keys:
- `chat:resp:{dataset_name}:{intent_tag}:{dataset_revision}`
- `chat:meta:{dataset_name}:{dataset_revision}`

TTL:
- 3 to 7 days.

Required behavior:
- Any Dataform update (patterns/responses/keys/answers/context) increments `dataset_revision`.
- Chat runtime always resolves with latest `dataset_revision`.
- Old cache entries expire naturally by TTL.

## 9) Frontend Compatibility Notes (already prepared)

Frontend now supports:
- Nested and flat import summary counts.
- Context set/filter delta counts.
- Removed counts shown only when backend explicitly confirms real deletions.

## 10) Backend Rollout Order

1. Implement `/chatbot/bootstrap`.
2. Ensure `/models` returns stable metrics fields.
3. Upgrade `/datasets/import/preview` summary schema.
4. Upgrade `/datasets/import` applied change payload.
5. Add dataset revision + Redis revisioned keys.
6. Align `/train-intent/jobs` and `/train-intent/status/{id}` field names.

