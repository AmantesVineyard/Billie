/**
 * Types for Sora2 Video Generator
 */

export interface Scene {
  sceneNumber: number;
  narratorDescription: string;
  narratorScript: string;
  brollPrompt: string;
  duration: number; // in seconds
}

export interface ParsedScenes {
  scenes: Scene[];
}

export interface KieAIConfig {
  apiKey: string;
  baseUrl: string;
}

export interface SoraVideoRequest {
  model: string; // "sora-2-pro-storyboard"
  prompt: string;
  duration?: number;
  aspectRatio?: string;
  scenes?: Array<{
    prompt: string;
    duration?: number;
  }>;
}

export interface SoraVideoResponse {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  thumbnailUrl?: string;
  error?: string;
}

export interface GeneratedVideo {
  sceneNumber: number;
  type: 'narrator' | 'broll';
  videoPath: string;
  duration: number;
}
