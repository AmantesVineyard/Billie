# Sora2 Video Generator - Quick Start Guide

## Setup (One-time)

1. **Get your KIE.AI API key**
   - Sign up at https://kie.ai
   - Navigate to your API settings
   - Copy your API key

2. **Create .env file**
   ```bash
   cp .env.example .env
   ```

3. **Add your API key to .env**
   ```
   KIE_API_KEY=your_actual_api_key_here
   ```

## Generate Video

### Option 1: Use the example
```bash
npm run generate:example
```

### Option 2: Use your own scenes
1. Create a scene file (see examples/temple-mount.txt for format)
2. Run:
   ```bash
   npm run generate -- -f path/to/your-scenes.txt
   ```

## Scene File Format

```
***Scene one***
[Narrator description]
Detailed description of the narrator's appearance, setting, and delivery style...

[Narrator script]
NARRATOR: "What the narrator says..."

[B-roll setup]
B-ROLL PROMPT: Description of the B-roll video to generate...

[5 seconds]

--------------------

***Scene two***
[continue with more scenes...]
```

## Output

Your final video will be saved in:
```
output/final/final_video_[timestamp].mp4
```

Individual scene videos are saved in:
```
output/videos/
```

## Tips

- Each scene generates 2 videos: narrator + B-roll
- Videos are automatically stitched together in order
- Default duration is 5 seconds per scene
- Default aspect ratio is 16:9 (landscape)
- For vertical video (TikTok/Shorts), use: `npm run generate -- -f scenes.txt -a 9:16`

## Troubleshooting

**"FFmpeg not found"**
- Install FFmpeg: https://ffmpeg.org/download.html
- Verify: `ffmpeg -version`

**"API key required"**
- Make sure .env file exists with KIE_API_KEY set

**Video generation timeout**
- Sora 2 can take a few minutes per video
- Default timeout is 10 minutes per video
- Check KIE.AI dashboard for generation status

## Cost

Approximate cost per video (check kie.ai for current pricing):
- ~$0.15 per 10-second video
- 5 scenes with narrator + B-roll = 10 videos = ~$0.75-$1.50 total

## Next Steps

1. Try the example: `npm run generate:example`
2. Customize the example file: `scripts/sora-video-generator/examples/temple-mount.txt`
3. Create your own scene file
4. Generate your video!

For detailed documentation, see [README.md](./README.md)
