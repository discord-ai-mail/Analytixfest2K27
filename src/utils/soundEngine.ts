import backgroundTrack from "../assets/audio/notification.mp3";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private masterGain: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private lfo: OscillatorNode | null = null;

  // One continuous custom background track (existing generated effects remain).
  private backgroundAudio: HTMLAudioElement | null = null;
  private backgroundMuted = false;
  private backgroundVolume = 0.3;

  // Start the single looping background track. Call after a user gesture.
  public async startBackgroundMusic(): Promise<void> {
    if (!this.backgroundAudio) {
      this.backgroundAudio = new Audio(backgroundTrack);
      this.backgroundAudio.loop = true;
      this.backgroundAudio.preload = "auto";
      this.backgroundAudio.volume = this.backgroundVolume;
      this.backgroundAudio.muted = this.backgroundMuted;
    }

    if (this.backgroundAudio.paused) {
      await this.backgroundAudio.play();
    }
  }

  public pauseBackgroundMusic(): void {
    this.backgroundAudio?.pause();
  }

  public toggleBackgroundMusic(): boolean {
    if (!this.backgroundAudio || this.backgroundAudio.paused) {
      void this.startBackgroundMusic().catch((error) => {
        console.error("Background music could not start:", error);
      });
      return true;
    }

    this.backgroundAudio.pause();
    return false;
  }

  public setBackgroundVolume(value: number): void {
    this.backgroundVolume = Math.max(0, Math.min(1, value));
    if (this.backgroundAudio) {
      this.backgroundAudio.volume = this.backgroundVolume;
    }
  }

  public toggleBackgroundMute(): boolean {
    this.backgroundMuted = !this.backgroundMuted;
    if (this.backgroundAudio) {
      this.backgroundAudio.muted = this.backgroundMuted;
    }
    return this.backgroundMuted;
  }

  public get isBackgroundMusicPlaying(): boolean {
    return !!this.backgroundAudio && !this.backgroundAudio.paused;
  }

  public disposeBackgroundMusic(): void {
    if (this.backgroundAudio) {
      this.backgroundAudio.pause();
      this.backgroundAudio.currentTime = 0;
      this.backgroundAudio.src = "";
      this.backgroundAudio = null;
    }
  }

  public toggleDrone(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  public start() {
    if (this.isPlaying) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.14, now + 2.0);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, now);
    filter.Q.setValueAtTime(4, now);

    this.lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    this.lfo.frequency.setValueAtTime(0.18, now);
    lfoGain.gain.setValueAtTime(110, now);
    this.lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    this.osc1 = this.ctx.createOscillator();
    this.osc2 = this.ctx.createOscillator();
    this.osc1.type = 'sawtooth';
    this.osc2.type = 'sawtooth';
    this.osc1.frequency.setValueAtTime(55.0, now);
    this.osc2.frequency.setValueAtTime(55.45, now);

    this.osc1.connect(filter);
    this.osc2.connect(filter);
    filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.osc1.start();
    this.osc2.start();
    this.lfo.start();
    this.isPlaying = true;
  }

  public stop() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    setTimeout(() => {
      try {
        this.osc1?.stop();
        this.osc2?.stop();
        this.lfo?.stop();
      } catch {
        
      }
      this.isPlaying = false;
    }, 650);
  }

  public playHoverPulse() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.12);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playRiftThunder() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.62);
  }
}

export const soundEngine = new SoundEngine();
