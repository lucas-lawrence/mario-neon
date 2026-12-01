(function () {
  window.MarioNeon = window.MarioNeon || {};

  const NOTE_FREQ = {
    C2: 65.41, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.50, G2: 98.00, Ab2: 103.83, A2: 110.00, Bb2: 116.54, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51, G6: 1567.98
  };

  // Original upbeat chiptune melodies inspired by classic NES platformers
  const TRACKS = {
    overworld: {
      tempo: 152,
      lead: [
        'E5', 0.5, 'E5', 0.5, null, 0.5, 'E5', 0.5, null, 0.5, 'C5', 0.5, 'E5', 1,
        'G5', 1, null, 1, 'G4', 1, null, 1,
        'C5', 0.75, null, 0.25, 'G4', 0.75, null, 0.75, 'E4', 0.75, null, 0.75,
        'A4', 0.75, 'B4', 0.75, 'Bb4', 0.5, 'A4', 1,
        'G4', 0.66, 'E5', 0.67, 'G5', 0.67, 'A5', 1, 'F5', 0.5, 'G5', 0.5,
        null, 0.5, 'E5', 0.75, 'C5', 0.5, 'D5', 0.5, 'B4', 1.25,
        'C5', 0.5, 'G5', 0.5, 'Fs5', 0.5, 'F5', 0.5, 'Eb5', 0.75, 'E5', 0.75,
        null, 0.5, 'Ab4', 0.5, 'A4', 0.5, 'C5', 0.5, null, 0.5, 'A4', 0.5, 'C5', 0.5, 'D5', 0.5,
        'G5', 0.5, 'Fs5', 0.5, 'F5', 0.5, 'Eb5', 0.75, 'E5', 0.75, null, 0.5,
        'C6', 0.5, null, 0.25, 'C6', 0.5, 'C6', 1.25, null, 1
      ],
      bass: [
        'D3', 0.5, 'D3', 0.5, null, 0.5, 'D3', 0.5, null, 0.5, 'D3', 0.5, 'D3', 1,
        'G2', 1, null, 1, 'G2', 1, null, 1,
        'C3', 1, 'G2', 1, 'E2', 1, 'A2', 1,
        'F2', 1, 'G2', 1, 'C3', 1, 'G2', 1,
        'C3', 1, 'E3', 1, 'F3', 1, 'G3', 1,
        'C3', 1, 'G2', 1, 'B2', 1, 'G2', 1,
        'C3', 1, 'G2', 1, 'C3', 1, 'G2', 1,
        'F2', 1, 'C3', 1, 'F2', 1, 'G2', 1,
        'C3', 1, 'G2', 1, 'Ab2', 1, 'Bb2', 1,
        'C3', 1, 'G2', 1, 'C3', 2
      ]
    },
    cavern: {
      tempo: 136,
      lead: [
        'C4', 0.5, 'C5', 0.5, 'A3', 0.5, 'A4', 0.5, 'Bb3', 0.5, 'Bb4', 0.5, null, 1,
        'C4', 0.5, 'C5', 0.5, 'A3', 0.5, 'A4', 0.5, 'Bb3', 0.5, 'Bb4', 0.5, null, 1,
        'F3', 0.5, 'F4', 0.5, 'D3', 0.5, 'D4', 0.5, 'Eb3', 0.5, 'Eb4', 0.5, null, 1,
        'F3', 0.5, 'F4', 0.5, 'D3', 0.5, 'D4', 0.5, 'Eb3', 0.5, 'Eb4', 0.5, null, 0.5,
        'Eb4', 0.33, 'D4', 0.33, 'Cs4', 0.34, 'C4', 0.5, 'Eb4', 0.5, 'D4', 0.5, 'Ab3', 0.5, 'G3', 1, null, 1
      ],
      bass: [
        'C2', 0.5, null, 0.5, 'C2', 0.5, 'G2', 0.5, 'Bb2', 0.5, null, 0.5, 'G2', 1,
        'C2', 0.5, null, 0.5, 'C2', 0.5, 'G2', 0.5, 'Bb2', 0.5, null, 0.5, 'G2', 1,
        'F2', 0.5, null, 0.5, 'F2', 0.5, 'C3', 0.5, 'Eb3', 0.5, null, 0.5, 'C3', 1,
        'F2', 0.5, null, 0.5, 'F2', 0.5, 'C3', 0.5, 'G2', 1, 'C2', 1, 'G2', 1, 'C2', 1
      ]
    },
    fortress: {
      tempo: 164,
      lead: [
        'D4', 0.25, 'G4', 0.25, 'Fs4', 0.25, 'G4', 0.25, 'Ab4', 0.25, 'G4', 0.25, 'Fs4', 0.25, 'G4', 0.25,
        'Cs4', 0.25, 'G4', 0.25, 'Fs4', 0.25, 'G4', 0.25, 'Ab4', 0.25, 'G4', 0.25, 'Fs4', 0.25, 'G4', 0.25,
        'C4', 0.25, 'F4', 0.25, 'E4', 0.25, 'F4', 0.25, 'Fs4', 0.25, 'F4', 0.25, 'E4', 0.25, 'F4', 0.25,
        'B3', 0.25, 'F4', 0.25, 'E4', 0.25, 'F4', 0.25, 'G4', 0.25, 'F4', 0.25, 'E4', 0.25, 'D4', 0.25,
        'A4', 0.5, 'Bb4', 0.5, 'A4', 0.5, 'G4', 0.5, 'F4', 0.5, 'E4', 0.5, 'D4', 1
      ],
      bass: [
        'D2', 0.5, 'D3', 0.5, 'D2', 0.5, 'D3', 0.5,
        'Cs2', 0.5, 'Cs3', 0.5, 'Cs2', 0.5, 'Cs3', 0.5,
        'C2', 0.5, 'C3', 0.5, 'C2', 0.5, 'C3', 0.5,
        'B2', 0.5, 'B2', 0.5, 'Bb2', 0.5, 'A2', 0.5,
        'D2', 0.5, 'A2', 0.5, 'D2', 0.5, 'A2', 0.5, 'D2', 1, 'A2', 1
      ]
    },
    starman: {
      tempo: 205,
      lead: [
        'C5', 0.5, 'C5', 0.5, 'C5', 0.5, 'D5', 0.25, 'C5', 0.5, 'C5', 0.25, 'D5', 0.5, 'C5', 0.5, 'D5', 0.5,
        'B4', 0.5, 'B4', 0.5, 'B4', 0.5, 'C5', 0.25, 'B4', 0.5, 'B4', 0.25, 'C5', 0.5, 'B4', 0.5, 'C5', 0.5
      ],
      bass: [
        'F2', 0.5, 'C3', 0.5, 'F3', 0.5, 'C3', 0.5, 'F2', 0.5, 'C3', 0.5, 'F3', 0.5, 'C3', 0.5,
        'E2', 0.5, 'B2', 0.5, 'E3', 0.5, 'B2', 0.5, 'E2', 0.5, 'B2', 0.5, 'E3', 0.5, 'B2', 0.5
      ]
    }
  };

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.currentTrack = null;
      this.musicTimer = null;
      this.leadIdx = 0;
      this.bassIdx = 0;
      this.leadNext = 0;
      this.bassNext = 0;
      this.speedMult = 1;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.36;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.26;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.masterGain);
    }

    setMuted(flag) {
      this.muted = flag;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(flag ? 0 : 0.36, this.ctx.currentTime, 0.02);
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    _tone(freq, startTime, duration, type, volume, targetGain, slideTo) {
      if (!this.ctx || !freq) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, startTime);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), startTime + duration);
      }
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(targetGain || this.sfxGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }

    _noise(startTime, duration, volume, filterFreq) {
      if (!this.ctx) return;
      const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq || 900, startTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      noise.start(startTime);
      noise.stop(startTime + duration + 0.02);
    }

    // --- Sound Effects ---
    playJump(isBig) {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const base = isBig ? 175 : 240;
      const top = isBig ? 540 : 680;
      this._tone(base, t, 0.16, 'square', 0.28, this.sfxGain, top);
    }

    playCoin() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this._tone(NOTE_FREQ.B5, t, 0.075, 'square', 0.25, this.sfxGain);
      this._tone(NOTE_FREQ.E6, t + 0.07, 0.26, 'square', 0.25, this.sfxGain);
    }

    playBump() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this._tone(160, t, 0.09, 'triangle', 0.45, this.sfxGain, 65);
      this._noise(t, 0.05, 0.14, 300);
    }

    playBrickBreak() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this._noise(t, 0.16, 0.35, 1100);
      this._tone(210, t, 0.12, 'sawtooth', 0.28, this.sfxGain, 55);
      this._noise(t + 0.05, 0.14, 0.22, 600);
    }

    playStomp(combo) {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const mult = Math.pow(1.12, Math.min(combo || 0, 7));
      this._tone(280 * mult, t, 0.09, 'square', 0.3, this.sfxGain, 560 * mult);
      this._tone(140 * mult, t + 0.02, 0.08, 'triangle', 0.35, this.sfxGain, 90);
    }

    playKick() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this._tone(340, t, 0.08, 'square', 0.28, this.sfxGain, 120);
      this._noise(t, 0.06, 0.18, 1200);
    }

    playPowerupSpawn() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const notes = [330, 392, 494, 587, 659, 784];
      notes.forEach((n, i) => {
        this._tone(n, t + i * 0.045, 0.06, 'square', 0.2, this.sfxGain);
      });
    }

    playPowerup() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const notes = [
        NOTE_FREQ.C4, NOTE_FREQ.E4, NOTE_FREQ.G4, NOTE_FREQ.C5,
        NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.C6
      ];
      notes.forEach((n, i) => {
        this._tone(n, t + i * 0.055, 0.09, 'square', 0.24, this.sfxGain);
      });
    }

    playOneUp() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const notes = [NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.E6, NOTE_FREQ.C6, NOTE_FREQ.D6, NOTE_FREQ.G6];
      notes.forEach((n, i) => {
        this._tone(n, t + i * 0.075, 0.09, 'square', 0.24, this.sfxGain);
      });
    }

    playFireball() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this._tone(780, t, 0.09, 'sawtooth', 0.22, this.sfxGain, 240);
      this._noise(t, 0.06, 0.12, 1800);
    }

    playSkid() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this._noise(t, 0.05, 0.09, 2400);
    }

    playPipe() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        this._tone(420 - i * 40, t + i * 0.09, 0.07, 'square', 0.24, this.sfxGain, 120);
      }
    }

    playShrink() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const freqs = [620, 480, 520, 360, 400, 240];
      freqs.forEach((f, i) => {
        this._tone(f, t + i * 0.055, 0.065, 'square', 0.25, this.sfxGain);
      });
    }

    playDie() {
      this.init();
      if (!this.ctx) return;
      this.stopMusic();
      const t = this.ctx.currentTime;
      const seq = [
        [NOTE_FREQ.B4, 0.12], [NOTE_FREQ.F5, 0.12], [null, 0.08],
        [NOTE_FREQ.F5, 0.12], [NOTE_FREQ.F5, 0.14], [NOTE_FREQ.E5, 0.14],
        [NOTE_FREQ.D5, 0.14], [NOTE_FREQ.C5, 0.28]
      ];
      let offset = 0;
      seq.forEach(([f, d]) => {
        if (f) this._tone(f, t + offset, d * 0.95, 'square', 0.26, this.sfxGain);
        offset += d;
      });
    }

    playFlagpole() {
      this.init();
      if (!this.ctx) return;
      this.stopMusic();
      const t = this.ctx.currentTime;
      this._tone(740, t, 0.55, 'square', 0.22, this.sfxGain, 260);
    }

    playStageClear() {
      this.init();
      if (!this.ctx) return;
      this.stopMusic();
      const t = this.ctx.currentTime;
      const seq = [
        [NOTE_FREQ.G4, 0.1], [NOTE_FREQ.C5, 0.1], [NOTE_FREQ.E5, 0.1], [NOTE_FREQ.G5, 0.1],
        [NOTE_FREQ.C6, 0.1], [NOTE_FREQ.E6, 0.1], [NOTE_FREQ.G6, 0.26], [NOTE_FREQ.E6, 0.26],
        [NOTE_FREQ.Ab4, 0.1], [NOTE_FREQ.C5, 0.1], [NOTE_FREQ.Eb5, 0.1], [NOTE_FREQ.Ab5, 0.1],
        [NOTE_FREQ.C6, 0.1], [NOTE_FREQ.Eb6 || 1244.5, 0.1], [NOTE_FREQ.Ab5, 0.24], [NOTE_FREQ.Eb5, 0.24],
        [NOTE_FREQ.Bb4, 0.1], [NOTE_FREQ.D5, 0.1], [NOTE_FREQ.F5, 0.1], [NOTE_FREQ.Bb5, 0.1],
        [NOTE_FREQ.D6, 0.1], [NOTE_FREQ.C6, 0.45]
      ];
      let offset = 0;
      seq.forEach(([f, d]) => {
        this._tone(f, t + offset, d * 0.92, 'square', 0.24, this.sfxGain);
        offset += d;
      });
    }

    playBossCollapse() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this._noise(t, 0.22, 0.35, 420);
      this._tone(140, t, 0.2, 'sawtooth', 0.3, this.sfxGain, 45);
    }

    playFirework() {
      this.init();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this._noise(t, 0.22, 0.28, 1600);
      this._tone(520, t, 0.14, 'triangle', 0.2, this.sfxGain, 110);
    }

    // --- Music Sequencer ---
    startMusic(trackName, speedMult) {
      this.init();
      if (!this.ctx) return;
      const target = TRACKS[trackName] ? trackName : 'overworld';
      const mult = speedMult || 1;
      if (this.currentTrack === target && this.musicTimer && this.speedMult === mult) return;

      this.stopMusic();
      this.currentTrack = target;
      this.speedMult = mult;
      this.leadIdx = 0;
      this.bassIdx = 0;
      const now = this.ctx.currentTime + 0.05;
      this.leadNext = now;
      this.bassNext = now;

      this.musicTimer = setInterval(() => this._scheduleMusic(), 45);
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      this.currentTrack = null;
    }

    _scheduleMusic() {
      if (!this.ctx || !this.currentTrack || this.ctx.state !== 'running') return;
      const track = TRACKS[this.currentTrack];
      if (!track) return;
      const beatDur = (60 / (track.tempo * this.speedMult)) * 0.5; // eighth-note feel
      const lookahead = this.ctx.currentTime + 0.18;

      while (this.leadNext < lookahead) {
        const note = track.lead[this.leadIdx];
        const beats = track.lead[this.leadIdx + 1];
        const dur = beats * beatDur;
        if (note && NOTE_FREQ[note]) {
          this._tone(NOTE_FREQ[note], this.leadNext, dur * 0.84, 'square', 0.22, this.musicGain);
        }
        this.leadNext += dur;
        this.leadIdx = (this.leadIdx + 2) % track.lead.length;
      }

      while (this.bassNext < lookahead) {
        const note = track.bass[this.bassIdx];
        const beats = track.bass[this.bassIdx + 1];
        const dur = beats * beatDur;
        if (note && NOTE_FREQ[note]) {
          this._tone(NOTE_FREQ[note], this.bassNext, dur * 0.88, 'triangle', 0.34, this.musicGain);
        }
        this.bassNext += dur;
        this.bassIdx = (this.bassIdx + 2) % track.bass.length;
      }
    }
  }

  window.MarioNeon.audio = new SoundEngine();
})();
