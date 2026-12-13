/**
 * audioEngine.js
 * Tone.js 微觀世界互動音訊引擎
 * 提供：
 * 1. 細胞微觀環境低頻生物聲景 (Ambient Bio-Soundscape)
 * 2. 胞器點擊和聲回饋 (Organelle Sonification)
 * 3. 生理事件即時音效 (動作電位脈衝、ATP 能量湧動、分子馬達步進、角色語音提示)
 */

export class AudioEngine {
  constructor() {
    this.initialized = false;
    this.muted = true;
    this.ambientPad = null;
    this.chimeSynth = null;
    this.pulseSynth = null;
    this.reverb = null;
    this.ambientLoop = null;
  }

  async init() {
    if (this.initialized) return true;
    if (typeof window.Tone === 'undefined') {
      console.warn('Tone.js 尚未載入，音訊功能將以靜音模式運行。');
      return false;
    }

    const Tone = window.Tone;
    await Tone.start();

    this.reverb = new Tone.Reverb({ decay: 3.5, wet: 0.42 }).toDestination();

    // 柔和深海／微觀細胞質環境音墊
    this.ambientPad = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 2.2, decay: 1.0, sustain: 0.7, release: 3.0 },
    }).connect(this.reverb);
    this.ambientPad.volume.value = -24;

    // 胞器與互動元素清脆音色
    this.chimeSynth = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 2.5,
      modulationIndex: 4,
      envelope: { attack: 0.02, decay: 0.35, sustain: 0.08, release: 1.1 },
    }).connect(this.reverb);
    this.chimeSynth.volume.value = -12;

    // 動作電位與生電脈衝合成器
    this.pulseSynth = new Tone.MembraneSynth({
      pitchDecay: 0.06,
      octaves: 5,
      envelope: { attack: 0.005, decay: 0.28, sustain: 0.01, release: 0.4 },
    }).connect(this.reverb);
    this.pulseSynth.volume.value = -10;

    // 週期性微觀環境呼吸和弦
    const chords = [
      ['C2', 'G2', 'D3'],
      ['A1', 'E2', 'B2'],
      ['F1', 'C2', 'G2'],
      ['G1', 'D2', 'A2'],
    ];
    let chordIndex = 0;

    this.ambientLoop = new Tone.Loop((time) => {
      if (!this.muted && this.ambientPad) {
        this.ambientPad.triggerAttackRelease(chords[chordIndex], '3.5s', time);
        chordIndex = (chordIndex + 1) % chords.length;
      }
    }, '4.5s');

    Tone.Transport.start();
    this.ambientLoop.start(0);

    this.initialized = true;
    this.muted = false;
    return true;
  }

  async toggleMute() {
    if (!this.initialized) {
      const ok = await this.init();
      return !ok ? true : this.muted;
    }
    this.muted = !this.muted;
    if (window.Tone) {
      window.Tone.Destination.mute = this.muted;
    }
    return this.muted;
  }

  playOrganelleSelect(organelleId) {
    if (!this.initialized || this.muted || !this.chimeSynth) return;
    const noteMap = {
      nucleus: ['C4', 'E4', 'G4'],
      mitochondria: ['E4', 'B4', 'E5'],
      er: ['D4', 'A4'],
      golgi: ['F4', 'C5'],
      lysosome: ['G4', 'D5'],
      membrane: ['A3', 'E4', 'A4'],
      drLin: ['C5', 'G5'],
      kinesin: ['D5', 'F#5', 'A5'],
      probe: ['B4', 'E5'],
    };
    const notes = noteMap[organelleId] || ['C4', 'G4'];
    this.chimeSynth.triggerAttackRelease(notes, '8n');
  }

  playActionPotential() {
    if (!this.initialized || this.muted || !this.pulseSynth) return;
    const now = window.Tone.now();
    this.pulseSynth.triggerAttackRelease('C2', '16n', now);
    this.chimeSynth.triggerAttackRelease(['G5', 'C6'], '32n', now + 0.06);
  }

  playAtpSurge() {
    if (!this.initialized || this.muted || !this.chimeSynth) return;
    const now = window.Tone.now();
    ['C5', 'E5', 'G5', 'B5', 'C6'].forEach((n, idx) => {
      this.chimeSynth.triggerAttackRelease(n, '16n', now + idx * 0.07);
    });
  }

  playCharacterChirp() {
    if (!this.initialized || this.muted || !this.chimeSynth) return;
    const now = window.Tone.now();
    this.chimeSynth.triggerAttackRelease('A5', '32n', now);
    this.chimeSynth.triggerAttackRelease('D6', '32n', now + 0.08);
  }

  playCameraReset() {
    if (!this.initialized || this.muted || !this.chimeSynth) return;
    this.chimeSynth.triggerAttackRelease(['G4', 'D4', 'C4'], '8n');
  }
}
