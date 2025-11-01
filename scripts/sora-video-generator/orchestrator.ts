/**
 * Video Generation Orchestrator
 * Coordinates the entire video generation workflow
 */

import { SceneParser } from './scene-parser';
import { KieAIClient } from './kie-client';
import { VideoDownloader } from './video-downloader';
import { FFmpegStitcher } from './ffmpeg-stitcher';
import { Scene, GeneratedVideo, SoraVideoRequest } from './types';
import * as path from 'path';

export interface OrchestratorConfig {
  kieApiKey: string;
  kieBaseUrl?: string;
  outputDir?: string;
  aspectRatio?: string;
  model?: string;
}

export class VideoGenerationOrchestrator {
  private kieClient: KieAIClient;
  private videoDownloader: VideoDownloader;
  private ffmpegStitcher: FFmpegStitcher;
  private config: OrchestratorConfig;

  constructor(config: OrchestratorConfig) {
    this.config = {
      kieBaseUrl: 'https://api.kie.ai',
      outputDir: './output',
      aspectRatio: '16:9',
      model: 'sora-2-pro-storyboard',
      ...config
    };

    this.kieClient = new KieAIClient({
      apiKey: this.config.kieApiKey,
      baseUrl: this.config.kieBaseUrl!
    });

    this.videoDownloader = new VideoDownloader(
      path.join(this.config.outputDir!, 'videos')
    );

    this.ffmpegStitcher = new FFmpegStitcher(
      path.join(this.config.outputDir!, 'final')
    );
  }

  /**
   * Generate complete video from scene file
   */
  async generateVideoFromFile(scenesFilePath: string): Promise<string> {
    console.log(`\n=== Starting Video Generation ===`);
    console.log(`Reading scenes from: ${scenesFilePath}\n`);

    // Parse scenes
    const parsedScenes = await SceneParser.parseScenesFromFile(scenesFilePath);
    console.log(`Parsed ${parsedScenes.scenes.length} scenes\n`);

    return await this.generateVideo(parsedScenes.scenes);
  }

  /**
   * Generate complete video from scenes
   */
  async generateVideo(scenes: Scene[]): Promise<string> {
    // Verify FFmpeg is installed
    const ffmpegAvailable = await this.ffmpegStitcher.verifyFFmpeg();
    if (!ffmpegAvailable) {
      throw new Error('FFmpeg is required but not installed. Please install FFmpeg and try again.');
    }

    const narratorVideos: GeneratedVideo[] = [];
    const brollVideos: GeneratedVideo[] = [];

    // Process each scene
    for (const scene of scenes) {
      console.log(`\n--- Processing Scene ${scene.sceneNumber} ---`);

      // Generate narrator video
      const narratorVideo = await this.generateSceneVideo(
        scene,
        'narrator',
        scene.narratorDescription,
        scene.narratorScript
      );
      narratorVideos.push(narratorVideo);

      // Generate B-roll video
      const brollVideo = await this.generateSceneVideo(
        scene,
        'broll',
        scene.brollPrompt
      );
      brollVideos.push(brollVideo);
    }

    // Stitch videos together
    console.log(`\n=== Stitching Videos ===`);
    const finalVideoPath = await this.ffmpegStitcher.createComposition(
      narratorVideos,
      brollVideos,
      {
        outputFilename: `final_video_${Date.now()}.mp4`,
        resolution: '1920x1080'
      }
    );

    console.log(`\n=== Video Generation Complete ===`);
    console.log(`Final video saved to: ${finalVideoPath}`);

    return finalVideoPath;
  }

  /**
   * Generate video for a single scene
   */
  private async generateSceneVideo(
    scene: Scene,
    type: 'narrator' | 'broll',
    prompt: string,
    additionalContext?: string
  ): Promise<GeneratedVideo> {
    console.log(`\nGenerating ${type} video for scene ${scene.sceneNumber}...`);

    // Construct full prompt
    let fullPrompt = prompt;
    if (additionalContext) {
      fullPrompt = `${prompt}\n\nContext: ${additionalContext}`;
    }

    // Prepare request
    const request: SoraVideoRequest = {
      model: this.config.model!,
      prompt: fullPrompt,
      duration: scene.duration,
      aspectRatio: this.config.aspectRatio
    };

    // Generate video
    const response = await this.kieClient.generateAndWait(request);

    if (!response.videoUrl) {
      throw new Error(`No video URL returned for scene ${scene.sceneNumber} ${type}`);
    }

    // Download video
    const filename = `scene_${scene.sceneNumber}_${type}.mp4`;
    const videoPath = await this.videoDownloader.downloadWithRetry(
      response.videoUrl,
      filename
    );

    return {
      sceneNumber: scene.sceneNumber,
      type,
      videoPath,
      duration: scene.duration
    };
  }

  /**
   * Generate video from text input
   */
  async generateVideoFromText(scenesText: string): Promise<string> {
    console.log(`\n=== Starting Video Generation ===\n`);

    // Parse scenes
    const parsedScenes = SceneParser.parseScenes(scenesText);
    console.log(`Parsed ${parsedScenes.scenes.length} scenes\n`);

    return await this.generateVideo(parsedScenes.scenes);
  }
}
