/**
 * Video Downloader - Downloads videos from URLs
 */

import * as fs from 'fs';
import * as path from 'path';
import { pipeline } from 'stream/promises';

export class VideoDownloader {
  private outputDir: string;

  constructor(outputDir: string = './output/videos') {
    this.outputDir = outputDir;
  }

  /**
   * Ensure output directory exists
   */
  private async ensureOutputDir(): Promise<void> {
    await fs.promises.mkdir(this.outputDir, { recursive: true });
  }

  /**
   * Download video from URL
   */
  async downloadVideo(videoUrl: string, filename: string): Promise<string> {
    await this.ensureOutputDir();

    const outputPath = path.join(this.outputDir, filename);

    console.log(`Downloading video to: ${outputPath}`);

    try {
      const response = await fetch(videoUrl);

      if (!response.ok) {
        throw new Error(`Failed to download video: ${response.status} ${response.statusText}`);
      }

      if (!response.body) {
        throw new Error('Response body is null');
      }

      // Create write stream
      const fileStream = fs.createWriteStream(outputPath);

      // @ts-ignore - pipeline works with web streams
      await pipeline(response.body, fileStream);

      console.log(`Video downloaded successfully: ${outputPath}`);
      return outputPath;
    } catch (error) {
      console.error(`Error downloading video from ${videoUrl}:`, error);
      throw error;
    }
  }

  /**
   * Download video with retry logic
   */
  async downloadWithRetry(
    videoUrl: string,
    filename: string,
    maxRetries: number = 3
  ): Promise<string> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.downloadVideo(videoUrl, filename);
      } catch (error) {
        lastError = error as Error;
        console.log(`Download attempt ${attempt} failed. ${maxRetries - attempt} retries left.`);

        if (attempt < maxRetries) {
          // Wait before retry (exponential backoff)
          await this.sleep(Math.pow(2, attempt) * 1000);
        }
      }
    }

    throw new Error(`Failed to download video after ${maxRetries} attempts: ${lastError?.message}`);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get output directory path
   */
  getOutputDir(): string {
    return this.outputDir;
  }
}
