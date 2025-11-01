# Sora2 Video Generator

Automated video generation system using OpenAI's Sora 2 Pro Storyboard via KIE.AI API. This tool parses scene descriptions, generates videos for narrator and B-roll footage, and stitches them together into a final video using FFmpeg.

## Features

- **Scene Parser**: Parses structured scene format with narrator descriptions, scripts, and B-roll prompts
- **KIE.AI Integration**: Generates videos using Sora 2 Pro Storyboard model
- **Video Download**: Automatically downloads generated videos with retry logic
- **FFmpeg Stitching**: Combines narrator and B-roll videos into a final composition
- **TypeScript**: Fully typed for better development experience

## Prerequisites

1. **Node.js** (v18 or higher)
2. **FFmpeg** installed and available in PATH
   - macOS: `brew install ffmpeg`
   - Ubuntu/Debian: `sudo apt-get install ffmpeg`
   - Windows: Download from [ffmpeg.org](https://ffmpeg.org/download.html)
3. **KIE.AI API Key** from [kie.ai](https://kie.ai)

## Installation

1. Clone the repository and navigate to the project directory

2. Install dependencies:
```bash
npm install
```

3. Set up your environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` and add your KIE.AI API key:
```
KIE_API_KEY=your_api_key_here
```

## Scene File Format

Create a text file with your scenes in the following format:

```
***Scene one***
[Narrator description]
Description of how the narrator should look and behave...

[Narrator script]
NARRATOR: "The script the narrator will speak..."

[B-roll setup]
B-ROLL PROMPT: Description of the B-roll video to generate...

[5 seconds]

--------------------

***Scene two***
[Narrator description]
...
```

See `examples/temple-mount.txt` for a complete example.

## Usage

### Quick Start with Example

Run the included example:
```bash
npm run generate:example
```

### Generate from Your Own Scene File

```bash
npm run generate -- -f path/to/your/scenes.txt
```

### Command Line Options

```bash
npm run generate -- [options]

Options:
  -f, --scenes-file <path>     Path to scenes file (required)
  -k, --api-key <key>          KIE.AI API key (or set KIE_API_KEY env var)
  -o, --output-dir <path>      Output directory (default: ./output)
  -a, --aspect-ratio <ratio>   Video aspect ratio (default: 16:9)
  -h, --help                   Show help message
```

### Examples

Generate with custom output directory:
```bash
npm run generate -- -f scenes.txt -o ./my-videos
```

Generate with different aspect ratio:
```bash
npm run generate -- -f scenes.txt -a 9:16
```

Use API key from command line:
```bash
npm run generate -- -f scenes.txt -k your-api-key
```

## Output Structure

The generator creates the following directory structure:

```
output/
├── videos/           # Downloaded individual scene videos
│   ├── scene_1_narrator.mp4
│   ├── scene_1_broll.mp4
│   ├── scene_2_narrator.mp4
│   ├── scene_2_broll.mp4
│   └── ...
└── final/            # Final stitched video
    └── final_video_[timestamp].mp4
```

## How It Works

1. **Parse Scenes**: Reads and parses your scene file into structured data
2. **Generate Videos**: For each scene:
   - Sends narrator description + script to Sora 2 Pro Storyboard
   - Sends B-roll prompt to Sora 2 Pro Storyboard
   - Polls until videos are ready
3. **Download Videos**: Downloads all generated videos with retry logic
4. **Stitch Together**: Uses FFmpeg to create final composition:
   - Interleaves narrator and B-roll videos
   - Normalizes resolution and format
   - Combines audio tracks

## API Reference

### Scene Format Specifications

#### Scene Number
Scene markers: `***Scene one***`, `***Scene two***`, etc.
Supported: "one" through "ten", or numeric "1", "2", etc.

#### Narrator Description
Visual description of the narrator for video generation.
Should include:
- Physical appearance
- Clothing
- Background/setting
- Camera angle and lighting
- Delivery style

#### Narrator Script
The actual words spoken by the narrator.
Format: `NARRATOR: "Your script here"`

#### B-roll Prompt
Description of supplementary footage to overlay or intercut.
Format: `B-ROLL PROMPT: Description of scene...`

#### Duration
Specifies video length in seconds.
Format: `[5 seconds]` or `[10 seconds]`

## Troubleshooting

### FFmpeg not found
Make sure FFmpeg is installed and available in your system PATH:
```bash
ffmpeg -version
```

### API rate limits
KIE.AI may have rate limits. The tool includes automatic retry logic with exponential backoff.

### Video download failures
The downloader includes retry logic (3 attempts by default). Check your internet connection and ensure the video URLs are accessible.

### Generation timeout
Default timeout is 10 minutes per video. Adjust in `kie-client.ts` if needed for longer videos.

## Architecture

### Core Components

- **`types.ts`**: TypeScript type definitions
- **`scene-parser.ts`**: Parses scene format into structured data
- **`kie-client.ts`**: KIE.AI API client for Sora 2 Pro Storyboard
- **`video-downloader.ts`**: Downloads videos with retry logic
- **`ffmpeg-stitcher.ts`**: FFmpeg video composition and stitching
- **`orchestrator.ts`**: Coordinates the entire workflow
- **`main.ts`**: CLI entry point

## Configuration

### Environment Variables

- `KIE_API_KEY`: Your KIE.AI API key (required)
- `KIE_BASE_URL`: API base URL (default: https://api.kie.ai)
- `OUTPUT_DIR`: Output directory (default: ./output)

### Stitch Options

Customize FFmpeg settings in `ffmpeg-stitcher.ts`:

```typescript
{
  codec: 'libx264',        // Video codec
  crf: 23,                 // Quality (lower = better, 18-28 recommended)
  preset: 'medium',        // Encoding speed vs compression
  audioCodec: 'aac',       // Audio codec
  resolution: '1920x1080'  // Output resolution
}
```

## Cost Estimation

KIE.AI pricing (as of 2025):
- Sora 2 Pro Storyboard: ~$0.15 per 10-second video

For a 5-scene video with 5 seconds each (10 videos total: 5 narrator + 5 B-roll):
- Estimated cost: ~$0.75 - $1.50

Check [kie.ai](https://kie.ai) for current pricing.

## License

MIT

## Contributing

Contributions welcome! Please open an issue or submit a PR.

## Support

For issues related to:
- **This tool**: Open a GitHub issue
- **KIE.AI API**: Contact [kie.ai support](https://kie.ai)
- **Sora 2**: See [OpenAI documentation](https://openai.com/sora)
