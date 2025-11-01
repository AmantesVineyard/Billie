#!/usr/bin/env node

/**
 * Sora2 Video Generator CLI
 * Main entry point for generating videos using Sora 2 Pro Storyboard
 */

import { VideoGenerationOrchestrator } from './orchestrator';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config();

interface CLIArgs {
  scenesFile?: string;
  scenesText?: string;
  apiKey?: string;
  outputDir?: string;
  aspectRatio?: string;
}

function parseArgs(): CLIArgs {
  const args: CLIArgs = {};

  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];

    switch (arg) {
      case '--scenes-file':
      case '-f':
        args.scenesFile = process.argv[++i];
        break;
      case '--api-key':
      case '-k':
        args.apiKey = process.argv[++i];
        break;
      case '--output-dir':
      case '-o':
        args.outputDir = process.argv[++i];
        break;
      case '--aspect-ratio':
      case '-a':
        args.aspectRatio = process.argv[++i];
        break;
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
        break;
    }
  }

  return args;
}

function printHelp() {
  console.log(`
Sora2 Video Generator CLI

Usage: npm run generate -- [options]

Options:
  -f, --scenes-file <path>     Path to scenes file (required)
  -k, --api-key <key>          KIE.AI API key (or set KIE_API_KEY env var)
  -o, --output-dir <path>      Output directory (default: ./output)
  -a, --aspect-ratio <ratio>   Video aspect ratio (default: 16:9)
  -h, --help                   Show this help message

Environment Variables:
  KIE_API_KEY                  KIE.AI API key
  KIE_BASE_URL                 KIE.AI API base URL (default: https://api.kie.ai)
  OUTPUT_DIR                   Output directory (default: ./output)

Example:
  npm run generate -- -f scenes.txt -k your-api-key
  npm run generate -- --scenes-file examples/temple-mount.txt
`);
}

async function main() {
  console.log('🎬 Sora2 Video Generator\n');

  const args = parseArgs();

  // Validate API key
  const apiKey = args.apiKey || process.env.KIE_API_KEY;
  if (!apiKey) {
    console.error('❌ Error: KIE.AI API key is required');
    console.error('   Set KIE_API_KEY environment variable or use --api-key option\n');
    printHelp();
    process.exit(1);
  }

  // Validate scenes file
  if (!args.scenesFile) {
    console.error('❌ Error: Scenes file is required');
    console.error('   Use --scenes-file option to specify the path\n');
    printHelp();
    process.exit(1);
  }

  try {
    // Create orchestrator
    const orchestrator = new VideoGenerationOrchestrator({
      kieApiKey: apiKey,
      kieBaseUrl: process.env.KIE_BASE_URL,
      outputDir: args.outputDir || process.env.OUTPUT_DIR || './output',
      aspectRatio: args.aspectRatio || '16:9'
    });

    // Generate video
    const finalVideoPath = await orchestrator.generateVideoFromFile(args.scenesFile);

    console.log('\n✅ Success!');
    console.log(`📹 Final video: ${finalVideoPath}\n`);
  } catch (error) {
    console.error('\n❌ Error generating video:', error);
    process.exit(1);
  }
}

// Run main
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
