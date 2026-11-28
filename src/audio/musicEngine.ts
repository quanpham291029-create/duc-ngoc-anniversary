/* Background music controller playing /music.mp3 with smooth fade-in and loop */
class MusicEngine {
  private audio: HTMLAudioElement | null = null;
  private isPlaying = false;
  private fadeTimer: number | null = null;

  private ensureAudio(): HTMLAudioElement {
    if (!this.audio) {
      this.audio = new Audio('/music.mp3');
      this.audio.loop = true;
      this.audio.preload = 'auto';
      this.audio.volume = 0;
    }
    return this.audio;
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }

  public start(): void {
    if (this.isPlaying) return;
    const el = this.ensureAudio();
    this.isPlaying = true;
    el.volume = 0;
    void el.play().catch(() => {
      this.isPlaying = false;
    });

    if (this.fadeTimer !== null) clearInterval(this.fadeTimer);
    this.fadeTimer = window.setInterval(() => {
      if (!this.audio || !this.isPlaying) return;
      if (this.audio.volume < 0.85) {
        this.audio.volume = Math.min(0.85, this.audio.volume + 0.05);
      } else if (this.fadeTimer !== null) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, 60);
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.fadeTimer !== null) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this.audio) {
      this.audio.pause();
    }
  }

  public get playing(): boolean {
    return this.isPlaying;
  }
}

export const musicEngine = new MusicEngine();
