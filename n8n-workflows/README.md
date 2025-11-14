# N8N Workflows for Billie

This directory contains n8n workflow configurations and documentation for the Billie voice assistant backend.

## Overview

The Billie PWA communicates with n8n workflows via webhooks. The frontend sends voice transcripts to a configured webhook URL, and n8n processes these requests using custom workflows.

## Workflow Structure

The main workflow includes:
- **Supabase Webhook**: Receives data from Billie or Supabase database triggers
- **Aggregate All Images**: Aggregates image data for processing
- **Filter/Condition Nodes**: Process and route data based on conditions
- **Response Nodes**: Return responses to Billie for TTS playback

## Known Issues

### Paired Item Error (FIXED)

See [PAIRED_ITEM_ERROR_FIX.md](./PAIRED_ITEM_ERROR_FIX.md) for detailed information about the paired item tracking error and multiple solutions.

**Quick Fix:**
Replace expressions like `$('Supabase Webhook').item.json.body.record.id` with `$json.id` or `$input.item.json.id` when used after aggregation nodes.

## Workflow Files

You can export your n8n workflows as JSON and store them here for version control:

1. In n8n, open your workflow
2. Click the "..." menu
3. Select "Download"
4. Save the JSON file to this directory
5. Commit to git for version control

## Configuration

### Webhook URL Setup

The Billie frontend expects the webhook URL to be configured in the app settings:
- Open Billie
- Go to Settings
- Enter your n8n webhook URL
- Test the connection

### Required Workflow Response Format

Your n8n workflow should return responses in one of these formats:

```json
{
  "reply": "Your response text here"
}
```

or

```json
{
  "response": "Your response text here"
}
```

or

```json
{
  "message": "Your response text here"
}
```

or just a plain string response.

## Best Practices

1. **Use Set Nodes**: Extract and store important values before aggregation
2. **Test Incrementally**: Test each node as you build
3. **Version Control**: Export and commit workflow JSON files regularly
4. **Document Changes**: Update this README when adding new workflows
5. **Error Handling**: Add error handling nodes to catch and log issues

## Example Workflows

- `example-fixed-workflow.json` - Example showing corrected paired item handling

## Resources

- [N8N Documentation](https://docs.n8n.io/)
- [N8N Community Forum](https://community.n8n.io/)
- [Billie Frontend Code](../src/components/JarvisChat.tsx) - See how the frontend sends requests
