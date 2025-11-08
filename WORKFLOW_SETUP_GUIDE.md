# AI News to YouTube Workflow - Setup Guide

## Overview

This N8N workflow automatically:
- 🔍 Pulls latest AI news from 5+ premium sources every 3 days
- 📝 Generates a professional 10-minute video script using GPT-4
- 🎬 Creates a high-quality video with HeyGen AI avatar
- 📺 Automatically uploads to YouTube with SEO-optimized metadata
- 🔔 Sends success notifications

## Prerequisites

### Required Services & API Keys

1. **N8N Instance**
   - Self-hosted or N8N Cloud
   - Version 1.0+ recommended

2. **OpenAI API Key**
   - Sign up at: https://platform.openai.com/
   - Need GPT-4 API access
   - Estimated cost: ~$0.50 per video

3. **HeyGen API Key**
   - Sign up at: https://app.heygen.com/
   - Get API key from Settings > API
   - Need credits for video generation (~1 credit per minute)

4. **YouTube Data API**
   - Google Cloud Console: https://console.cloud.google.com/
   - Enable YouTube Data API v3
   - Create OAuth 2.0 credentials

5. **Notion (Optional)**
   - For success notifications
   - Can be replaced with email/Slack/Discord

## Installation Steps

### 1. Import Workflow to N8N

1. Open your N8N instance
2. Click "+" to create new workflow
3. Click the three dots menu (⋮) → "Import from File"
4. Select `n8n-ai-news-youtube-workflow.json`
5. Click "Import"

### 2. Configure Credentials

#### OpenAI API
1. Click on "Generate Video Script (OpenAI)" node
2. Click "Create New Credential"
3. Select "Header Auth"
4. Add header:
   - **Name**: `Authorization`
   - **Value**: `Bearer YOUR_OPENAI_API_KEY`

#### HeyGen API
1. Click on "Create Video with HeyGen" node
2. Click "Create New Credential"
3. Select "Header Auth"
4. Add header:
   - **Name**: `X-Api-Key`
   - **Value**: `YOUR_HEYGEN_API_KEY`

#### YouTube OAuth2
1. Click on "Upload to YouTube" node
2. Click "Create New Credential"
3. Select "YouTube OAuth2 API"
4. Enter your Google OAuth credentials:
   - **Client ID**: From Google Cloud Console
   - **Client Secret**: From Google Cloud Console
5. Click "Connect my account" and authorize

### 3. Customize HeyGen Avatar

In the "Create Video with HeyGen" node, customize:

```json
{
  "avatar_id": "Angela-inblackskirt-20220820", // Change to your preferred avatar
  "voice_id": "1bd001e7e50f421d891986aad5158bc8" // Change to your preferred voice
}
```

**Available Avatars**: Check HeyGen dashboard or API docs
**Available Voices**: https://docs.heygen.com/reference/list-voices-v2

### 4. Customize News Sources

The workflow includes these RSS feeds:
- AI News (artificialintelligence-news.com)
- TechCrunch AI
- MarkTechPost
- Reddit r/artificial
- AI Weekly

**To add more sources:**
1. Add a new "RSS Feed Read" node
2. Connect it to "Merge All News Sources"
3. Popular additional sources:
   - `https://venturebeat.com/category/ai/feed/`
   - `https://www.technologyreview.com/topic/artificial-intelligence/feed/`
   - `https://blog.google/technology/ai/rss/`

### 5. Adjust Schedule

Default: Every 3 days

To change:
1. Click "Every 3 Days Trigger" node
2. Modify interval:
   - Daily: Set to 1 day
   - Weekly: Set to 7 days
   - Specific times: Use Cron expression

## Workflow Architecture

```
┌─────────────────────┐
│ Schedule Trigger    │
│ (Every 3 Days)      │
└──────────┬──────────┘
           │
           ├──────────────────────────────────┐
           │                                  │
           ▼                                  ▼
┌─────────────────────┐          ┌─────────────────────┐
│ RSS Feed Sources    │          │  More RSS Sources   │
│ (5 sources)         │          │                     │
└──────────┬──────────┘          └──────────┬──────────┘
           │                                 │
           └────────────┬────────────────────┘
                        ▼
           ┌─────────────────────┐
           │ Merge & Normalize   │
           │ Sort by Date        │
           │ Limit to Top 15     │
           └──────────┬──────────┘
                      ▼
           ┌─────────────────────┐
           │ Aggregate Items     │
           └──────────┬──────────┘
                      ▼
           ┌─────────────────────┐
           │ GPT-4 Script Gen    │
           │ (10-min script)     │
           └──────────┬──────────┘
                      ▼
           ┌─────────────────────┐
           │ HeyGen Video Gen    │
           │ (AI Avatar)         │
           └──────────┬──────────┘
                      ▼
           ┌─────────────────────┐
           │ Wait & Check Status │
           │ (5-15 min wait)     │
           └──────────┬──────────┘
                      ▼
           ┌─────────────────────┐
           │ Download Video      │
           └──────────┬──────────┘
                      ▼
           ┌─────────────────────┐
           │ Upload to YouTube   │
           │ (Auto-publish)      │
           └──────────┬──────────┘
                      ▼
           ┌─────────────────────┐
           │ Success Notification│
           └─────────────────────┘
```

## Cost Breakdown (Per Video)

- **OpenAI GPT-4**: ~$0.30-0.50 per script
- **HeyGen**: ~10 credits (≈ $12-15 for 10 min video)
- **YouTube**: Free
- **N8N**: Free (self-hosted) or from $20/month (cloud)

**Total per video**: ~$12-16
**Monthly cost** (2 videos/week): ~$100-130

## Customization Options

### Video Length
Edit in "Generate Video Script (OpenAI)" node:
```json
"content": "Create a [5/10/15]-minute YouTube video script..."
```

### Video Quality
Edit in "Create Video with HeyGen" node:
```json
"dimension": {
  "width": 1920,  // 4K: 3840
  "height": 1080  // 4K: 2160
}
```

### YouTube Privacy
Edit in "Upload to YouTube" node:
```json
"privacyStatus": "public"  // Options: public, unlisted, private
```

### Script Style
Modify the system prompt in "Generate Video Script (OpenAI)":
- Casual/Fun: "Create an entertaining and casual script..."
- Professional: "Create a formal, business-oriented script..."
- Educational: "Create a detailed, educational script..."

## Troubleshooting

### Video Processing Timeout
- HeyGen can take 10-20 minutes for 10-min videos
- Adjust "Wait for Video Processing" duration
- Check retry logic in "Wait Longer (Retry)" node

### RSS Feed Errors
- Some feeds may be rate-limited
- Add error handling nodes
- Consider caching feed data

### YouTube Upload Fails
- Check OAuth token hasn't expired
- Verify channel permissions
- Ensure video file size < 256GB

### Script Quality Issues
- Adjust OpenAI temperature (0.7 = balanced)
- Modify system prompt for better results
- Increase max_tokens for longer scripts

## Best Practices

1. **Test First**: Run workflow manually before enabling schedule
2. **Monitor Costs**: Track OpenAI and HeyGen usage
3. **Backup Workflows**: Export JSON regularly
4. **Content Review**: Add manual approval node before YouTube upload
5. **Error Alerts**: Set up email/Slack notifications for failures

## Advanced Features

### Add Manual Review Step
Add "Wait for Webhook" node before YouTube upload:
```json
{
  "node": "Manual Approval",
  "type": "n8n-nodes-base.wait",
  "webhookSuffix": "approve-video"
}
```

### A/B Test Thumbnails
Use DALL-E to generate custom thumbnails:
- Add OpenAI DALL-E node
- Generate thumbnail based on script
- Upload with video

### Multi-Language Support
- Add translation nodes
- Generate videos in multiple languages
- Upload to different channels

## Support & Resources

- **N8N Docs**: https://docs.n8n.io/
- **HeyGen API**: https://docs.heygen.com/
- **OpenAI API**: https://platform.openai.com/docs
- **YouTube API**: https://developers.google.com/youtube/v3

## License

This workflow is provided as-is. Modify and use according to your needs.

---

**Created for**: Billie Project
**Last Updated**: 2024-11-08
**Version**: 1.0
