/**
 * KIE.AI API Client for Sora 2 Pro Storyboard
 */

import { KieAIConfig, SoraVideoRequest, SoraVideoResponse } from './types';

export class KieAIClient {
  private config: KieAIConfig;

  constructor(config: KieAIConfig) {
    this.config = config;
  }

  /**
   * Generate video using Sora 2 Pro Storyboard
   */
  async generateVideo(request: SoraVideoRequest): Promise<SoraVideoResponse> {
    const url = `${this.config.baseUrl}/v1/sora-2-pro-storyboard/generate`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`KIE.AI API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error calling KIE.AI API:', error);
      throw error;
    }
  }

  /**
   * Check video generation status
   */
  async getVideoStatus(videoId: string): Promise<SoraVideoResponse> {
    const url = `${this.config.baseUrl}/v1/sora-2-pro-storyboard/status/${videoId}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`KIE.AI API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error checking video status:', error);
      throw error;
    }
  }

  /**
   * Poll for video completion
   */
  async waitForVideo(videoId: string, maxWaitTime: number = 600000): Promise<SoraVideoResponse> {
    const startTime = Date.now();
    const pollInterval = 5000; // 5 seconds

    while (Date.now() - startTime < maxWaitTime) {
      const status = await this.getVideoStatus(videoId);

      if (status.status === 'completed') {
        return status;
      }

      if (status.status === 'failed') {
        throw new Error(`Video generation failed: ${status.error}`);
      }

      console.log(`Video ${videoId} status: ${status.status}. Waiting...`);
      await this.sleep(pollInterval);
    }

    throw new Error(`Video generation timed out after ${maxWaitTime}ms`);
  }

  /**
   * Generate and wait for video completion
   */
  async generateAndWait(request: SoraVideoRequest): Promise<SoraVideoResponse> {
    console.log(`Generating video with prompt: ${request.prompt.substring(0, 100)}...`);
    const response = await this.generateVideo(request);
    console.log(`Video generation started. ID: ${response.id}`);

    return await this.waitForVideo(response.id);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
