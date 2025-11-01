/**
 * Scene Parser - Parses scene format into structured data
 */

import { Scene, ParsedScenes } from './types';

export class SceneParser {
  /**
   * Parse scene text format into structured Scene objects
   */
  static parseScenes(input: string): ParsedScenes {
    const scenes: Scene[] = [];

    // Split by scene markers
    const sceneBlocks = input.split(/\*\*\*Scene\s+(\w+)\*\*\*/i).filter(s => s.trim());

    // Process pairs (scene number, scene content)
    for (let i = 0; i < sceneBlocks.length; i += 2) {
      const sceneNumberStr = sceneBlocks[i].trim();
      const sceneContent = sceneBlocks[i + 1];

      if (!sceneContent) continue;

      const scene = this.parseScene(sceneNumberStr, sceneContent);
      if (scene) {
        scenes.push(scene);
      }
    }

    return { scenes };
  }

  /**
   * Parse individual scene
   */
  private static parseScene(sceneNumberStr: string, content: string): Scene | null {
    try {
      // Extract scene number
      const sceneNumber = this.extractSceneNumber(sceneNumberStr);

      // Extract narrator description
      const narratorDescription = this.extractSection(content, '[Narrator description]', '[Narrator script]');

      // Extract narrator script
      const narratorScript = this.extractSection(content, '[Narrator script]', '[B-roll setup]');

      // Extract B-roll prompt
      const brollPrompt = this.extractBrollPrompt(content);

      // Extract duration
      const duration = this.extractDuration(content);

      return {
        sceneNumber,
        narratorDescription: narratorDescription.trim(),
        narratorScript: narratorScript.trim(),
        brollPrompt: brollPrompt.trim(),
        duration
      };
    } catch (error) {
      console.error(`Error parsing scene ${sceneNumberStr}:`, error);
      return null;
    }
  }

  /**
   * Extract scene number from text like "one", "two", "three"
   */
  private static extractSceneNumber(str: string): number {
    const numberMap: { [key: string]: number } = {
      'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
      'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10
    };

    const normalized = str.toLowerCase().trim();
    return numberMap[normalized] || parseInt(normalized) || 0;
  }

  /**
   * Extract content between two section markers
   */
  private static extractSection(content: string, startMarker: string, endMarker: string): string {
    const startIdx = content.indexOf(startMarker);
    const endIdx = content.indexOf(endMarker, startIdx);

    if (startIdx === -1) return '';

    const start = startIdx + startMarker.length;
    const end = endIdx !== -1 ? endIdx : content.length;

    return content.substring(start, end).trim();
  }

  /**
   * Extract B-roll prompt
   */
  private static extractBrollPrompt(content: string): string {
    const match = content.match(/B-ROLL PROMPT:\s*(.+?)(?:\n\[|$)/is);
    return match ? match[1].trim() : '';
  }

  /**
   * Extract duration in seconds
   */
  private static extractDuration(content: string): number {
    const match = content.match(/\[(\d+)\s*seconds?\]/i);
    return match ? parseInt(match[1]) : 5; // default 5 seconds
  }

  /**
   * Read scenes from file
   */
  static async parseScenesFromFile(filePath: string): Promise<ParsedScenes> {
    const fs = await import('fs/promises');
    const content = await fs.readFile(filePath, 'utf-8');
    return this.parseScenes(content);
  }
}
