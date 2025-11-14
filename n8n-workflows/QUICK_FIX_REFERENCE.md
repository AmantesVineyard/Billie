# Quick Fix Reference - N8N Paired Item Error

## The Error
```
Paired item data for item from node 'Aggregate All Images' is unavailable
```

## Why It Happens
After an aggregation node, you can't use `$('NodeName')` to reference previous nodes because the pairedItem tracking is broken.

## The Quick Fix

### ❌ WRONG - Causes Error
```javascript
{{ $('Supabase Webhook').item.json.body.record.id }}
```

### ✅ CORRECT - Works After Aggregation
```javascript
{{ $json.id }}
```
or
```javascript
{{ $input.item.json.id }}
```

## Pre-Aggregation Solution

Add a **Set** node BEFORE the aggregation:

1. **Set Node** (after Supabase Webhook, before Aggregate)
   - Name: `Extract Webhook Data`
   - Set field: `webhookId` = `{{ $json.body.record.id }}`

2. **In your Filter** (after Aggregate)
   - Use: `{{ $json.webhookId }}`

## Workflow Pattern

```
Supabase Webhook
    ↓
Set (Extract needed data)
    ↓
Aggregate All Images
    ↓
Filter (Use $json.fieldName)
    ↓
Continue...
```

## Testing Steps

1. Add Set node before aggregation
2. Extract `body.record.id` to a new field (e.g., `webhookId`)
3. In filter condition, change from `$('Supabase Webhook').item.json.body.record.id`
4. To `$json.webhookId`
5. Test workflow
6. ✅ Error should be resolved

## Additional Help

See [PAIRED_ITEM_ERROR_FIX.md](./PAIRED_ITEM_ERROR_FIX.md) for detailed explanations and alternative solutions.
