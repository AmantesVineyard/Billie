# N8N Paired Item Error Fix

## Error Description

**Error Message:**
```
Paired item data for item from node 'Aggregate All Images' is unavailable.
Ensure 'Aggregate All Images' is providing the required output.
```

**Error Details:**
- **Node:** Aggregate All Images
- **Affected Parameter:** filters.conditions
- **Expression:** `={{ $('Supabase Webhook').item.json.body.record.id }}`
- **N8N Version:** 1.116.2 (Self Hosted)

## Root Cause

The error occurs when a node tries to reference data from a previous node (via `$('NodeName')`) after an aggregation operation. Aggregation nodes in n8n combine multiple items into one or fewer items, which breaks the `pairedItem` metadata chain that n8n uses to track data lineage between nodes.

In this specific case:
1. **Supabase Webhook** receives data with `body.record.id`
2. **Aggregate All Images** combines/aggregates items (losing pairedItem tracking)
3. A subsequent node tries to use `$('Supabase Webhook').item.json.body.record.id` in a filter condition
4. N8N can't trace back to the original Supabase Webhook data because the pairedItem link was broken by the aggregation

## Solutions

### Solution 1: Use $input Instead of $('NodeName') (RECOMMENDED)

Instead of referencing the original node, use `$input` which refers to the data coming into the current node.

**Before (Causes Error):**
```json
{
  "keyName": "id",
  "condition": "eq",
  "keyValue": "={{ $('Supabase Webhook').item.json.body.record.id }}"
}
```

**After (Fixed):**
```json
{
  "keyName": "id",
  "condition": "eq",
  "keyValue": "={{ $input.item.json.id }}"
}
```

**Note:** This assumes the aggregation node passes through the `id` field. You may need to adjust the path based on your aggregation output structure.

### Solution 2: Restructure Workflow - Reference Before Aggregation

Move the filter/condition node **before** the aggregation to avoid the pairedItem issue.

**Workflow Order:**
```
Supabase Webhook → Filter/Condition → Aggregate All Images → Continue...
```

### Solution 3: Use Merge Node to Preserve Data

If you need data from the webhook after aggregation, use a Merge node to combine the aggregated data with the original webhook data.

**Workflow:**
```
Supabase Webhook ────┬──→ Aggregate All Images ──→ Merge ──→ Filter/Condition
                     └────────────────────────────────┘
```

**Merge Configuration:**
- Mode: Combine
- Combine: Merge By Position
- This preserves both the aggregated data and original webhook data

### Solution 4: Use Code Node to Manually Set Data

If you need complex logic, use a Code node after aggregation to manually structure the data:

```javascript
// Code Node after Aggregate All Images
const webhookId = $('Supabase Webhook').first().json.body.record.id;
const aggregatedData = $input.all();

return aggregatedData.map(item => ({
  json: {
    ...item.json,
    webhookId: webhookId
  }
}));
```

Then in your filter use: `={{ $json.webhookId }}`

## Recommended Fix for This Specific Error

Based on the error details, here's the recommended approach:

### Option A: Modify the Filter Expression

If the aggregated data contains the `id` field:

**Change the filter condition from:**
```
{{ $('Supabase Webhook').item.json.body.record.id }}
```

**To:**
```
{{ $json.id }}
```
or
```
{{ $input.item.json.id }}
```

### Option B: Store Webhook ID Before Aggregation

Add a **Set** node before "Aggregate All Images" to extract and store the webhook ID:

1. Add **Set** node after Supabase Webhook
2. Set value: `webhookId` = `{{ $json.body.record.id }}`
3. Continue to Aggregate All Images
4. In your filter, use: `{{ $json.webhookId }}`

## Implementation Checklist

- [ ] Identify which solution fits your workflow logic best
- [ ] Update the filter expression or restructure the workflow
- [ ] Test the workflow with sample data
- [ ] Verify that data flows correctly through all nodes
- [ ] Check that the filter condition evaluates as expected
- [ ] Deploy and monitor for errors

## Additional Resources

- [N8N Paired Item Documentation](https://docs.n8n.io/data/data-structure/#paireditem-data)
- [N8N Expression Resolution](https://docs.n8n.io/code/expressions/)
- [N8N Aggregation Nodes](https://docs.n8n.io/integrations/builtin/core-nodes/)

## Testing

To test your fix:

1. **Enable workflow**
2. **Trigger a test webhook** with sample data:
   ```json
   {
     "body": {
       "record": {
         "id": "test-123"
       }
     }
   }
   ```
3. **Check each node's output** to ensure data flows correctly
4. **Verify the filter node** evaluates the condition properly
5. **Check for any error messages** in the execution log

## Prevention

To avoid this error in future workflows:

1. **Avoid referencing nodes before aggregation** - use `$input` or `$json` instead
2. **Plan data flow** - consider where you need specific data and structure your workflow accordingly
3. **Use Set nodes** - explicitly set the data you need before aggregations
4. **Test incrementally** - test each node as you build to catch pairedItem issues early
