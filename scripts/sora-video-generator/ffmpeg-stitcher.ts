/**
 * FFmpeg Video Stitcher - Combines multiple videos into one
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';
import { GeneratedVideo } from './types';

const execAsync = promisify(exec);

export interface StitchOptions {
  outputFilename?: string;
  format?: 'mp4' | 'mov';
  codec?: string;
  crf?: number;
  preset?: string;
  audioCodec?: string;
  resolution?: string;
}

export class FFmpegStitcher {
  private outputDir: string;

  constructor(outputDir: string = './output/final') {
    this.outputDir = outputDir;
  }

  /**
   * Ensure output directory exists
   */
  private async ensureOutputDir(): Promise<void> {
    await fs.mkdir(this.outputDir, { recursive: true });
  }

  /**
   * Stitch videos together using FFmpeg concat demuxer
   */
  async stitchVideos(
    videos: GeneratedVideo[],
    options: StitchOptions = {}
  ): Promise<string> {
    await this.ensureOutputDir();

    const {
      outputFilename = `video_${Date.now()}.mp4`,
      format = 'mp4',
      codec = 'libx264',
      crf = 23,
      preset = 'medium',
      audioCodec = 'aac',
      resolution = '1920x1080'
    } = options;

    const outputPath = path.join(this.outputDir, outputFilename);

    // Sort videos by scene number
    const sortedVideos = [...videos].sort((a, b) => a.sceneNumber - b.sceneNumber);

    // Create concat file
    const concatFilePath = await this.createConcatFile(sortedVideos);

    try {
      console.log('Stitching videos with FFmpeg...');

      // FFmpeg command to concatenate videos
      const command = `ffmpeg -f concat -safe 0 -i "${concatFilePath}" ` +
        `-c:v ${codec} -crf ${crf} -preset ${preset} ` +
        `-c:a ${audioCodec} -b:a 192k ` +
        `-vf "scale=${resolution}:force_original_aspect_ratio=decrease,pad=${resolution}:(ow-iw)/2:(oh-ih)/2" ` +
        `-y "${outputPath}"`;

      console.log(`Executing FFmpeg command: ${command}`);

      const { stdout, stderr } = await execAsync(command);

      if (stderr) {
        console.log('FFmpeg stderr:', stderr);
      }

      console.log(`Video stitched successfully: ${outputPath}`);

      // Clean up concat file
      await fs.unlink(concatFilePath);

      return outputPath;
    } catch (error) {
      console.error('Error stitching videos:', error);
      throw error;
    }
  }

  /**
   * Create concat file for FFmpeg
   */
  private async createConcatFile(videos: GeneratedVideo[]): Promise<string> {
    const concatFilePath = path.join(this.outputDir, `concat_${Date.now()}.txt`);

    const lines = videos.map(video => {
      // Convert to absolute path if needed
      const absolutePath = path.isAbsolute(video.videoPath)
        ? video.videoPath
        : path.resolve(video.videoPath);

      return `file '${absolutePath}'`;
    });

    await fs.writeFile(concatFilePath, lines.join('\n'), 'utf-8');

    console.log(`Created concat file: ${concatFilePath}`);
    console.log(`Contents:\n${lines.join('\n')}`);

    return concatFilePath;
  }

  /**
   * Verify FFmpeg is installed
   */
  async verifyFFmpeg(): Promise<boolean> {
    try {
      const { stdout } = await execAsync('ffmpeg -version');
      console.log('FFmpeg is installed:', stdout.split('\n')[0]);
      return true;
    } catch (error) {
      console.error('FFmpeg is not installed or not in PATH');
      return false;
    }
  }

  /**
   * Create a more complex composition with narrator and B-roll
   */
  async createComposition(
    narratorVideos: GeneratedVideo[],
    brollVideos: GeneratedVideo[],
    options: StitchOptions = {}
  ): Promise<string> {
    await this.ensureOutputDir();

    const {
      outputFilename = `composition_${Date.now()}.mp4`,
      codec = 'libx264',
      crf = 23,
      preset = 'medium',
      audioCodec = 'aac',
      resolution = '1920x1080'
    } = options;

    const outputPath = path.join(this.outputDir, outputFilename);

    // Sort videos
    const sortedNarrator = [...narratorVideos].sort((a, b) => a.sceneNumber - b.sceneNumber);
    const sortedBroll = [...brollVideos].sort((a, b) => a.sceneNumber - b.sceneNumber);

    try {
      console.log('Creating video composition...');

      // For now, we'll interleave narrator and b-roll
      // More complex compositions can be added later
      const interleavedVideos: GeneratedVideo[] = [];

      for (let i = 0; i < Math.max(sortedNarrator.length, sortedBroll.length); i++) {
        if (i < sortedNarrator.length) {
          interleavedVideos.push(sortedNarrator[i]);
        }
        if (i < sortedBroll.length) {
          interleavedVideos.push(sortedBroll[i]);
        }
      }

      // Use the regular stitch method with interleaved videos
      return await this.stitchVideos(interleavedVideos, {
        outputFilename,
        codec,
        crf,
        preset,
        audioCodec,
        resolution
      });
    } catch (error) {
      console.error('Error creating composition:', error);
      throw error;
    }
  }
}
