import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AudioService {
  readonly audioDictionary = {
    'likut-warehouse-scan-success': '/assets/audio/likut_ar_success.mp3',
    'likut-warehouse-scan-failure': '/assets/audio/likut_ar_failure.mp3',
    'likut-warehouse-action-success': '/assets/audio/likut_ar_action_success.mp3',
    'scan-not-found': '/assets/audio/scan-error.mp3',
    'scan-found': '/assets/audio/scan-ok.mp3',
  } as const;

  audioPlaying$ = new BehaviorSubject(false);
  private audioContext: AudioContext;
  private audioBuffers: Map<string, AudioBuffer> = new Map();

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.preloadAudio();
  }

  private async preloadAudio() {
    const loadPromises = Object.entries(this.audioDictionary).map(async ([key, src]) => {
      try {
        const response = await fetch(src);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
        this.audioBuffers.set(key, audioBuffer);
      } catch (error) {
        console.error(`Failed to load audio for ${key}:`, error);
      }
    });

    await Promise.all(loadPromises);
  }

  async playAudio(key: keyof typeof this.audioDictionary) {
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    const buffer = this.audioBuffers.get(key);
    if (!buffer) {
      console.warn(`Audio buffer for ${key} not found (maybe not loaded yet)`);
      return;
    }

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audioContext.destination);

    source.onended = () => {
      this.audioPlaying$.next(false);
    };

    this.audioPlaying$.next(true);
    source.start(0);
  }
}
