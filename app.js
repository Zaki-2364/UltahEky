(() => {
  'use strict';

  const WISH_STORAGE_KEY = 'rezky_19th_wish';
  const TOTAL_STAGES = 6;

  const FUNNY_WRONG_MESSAGES = [
    'Loh, kok ? 😭',
    'Coba ingat lagi, Sayang!',
    'CKPTW! 🥺',
    'Jawab yang benar dong, Cantik!',
  ];

  const QUIZ_QUESTIONS = [
    {
      badge: 'Pertanyaan 1 dari 4',
      question: 'Siapa nama pacar kamu yang paling ganteng dan paling sayang sama kamu?',
      placeholder: 'Ketik namanya di sini...',
      validate: (ans) => ans === 'zaki',
    },
    {
      badge: 'Pertanyaan 2 dari 4',
      question: 'Siapa nama perempuan cantik yang sedang ulang tahun hari ini?',
      placeholder: 'Ketik nama lengkapnya ya...',
      validate: (ans) => ans === 'rezky arfiah rahim',
    },
    {
      badge: 'Pertanyaan 3 dari 4',
      question: 'Sekarang kamu ulang tahun yang keberapa?',
      placeholder: 'Contoh: 19 tahun',
      validate: (ans) => ans === '19 tahun' || ans === '19',
    },
  ];

  const LOVE_LETTER_TEXT = `Selamat ulang tahun yang ke-19, Sayangkuu.

Terima kasih sudah hadir dalam hidup aku. Terima kasih sudah menjadi Rezky yang aku kenal dan sayangi.

Di usia yang baru ini, aku berharap kamu selalu sehat, bahagia, semakin kuat, dan dimudahkan dalam mengejar semua impianmu.

Kalau suatu hari kamu merasa lelah, ingat bahwa kamu tidak harus menghadapi semuanya sendirian, aku akan selalu berusaha menjadi seseorang yang bisa kamu andalkan.

Semoga setiap doa baikmu menemukan jalannya untuk menjadi kenyataan.

Selamat bertambah usia, perempuanku yang paling aku sayang.

I love you, Rezky Arfiah Rahim. 🤍

With Love,
Zaki.`;

  /* ------------------------------------------------------------------
   * Romantic Instrumental Music Engine (Web Audio API)
   * ------------------------------------------------------------------ */
  const MELODY_STEPS = [
    { melody: 523.25, bass: 174.61, dur: 0.55 },
    { melody: 587.33, bass: null, dur: 0.55 },
    { melody: 659.25, bass: 261.63, dur: 0.55 },
    { melody: 698.46, bass: null, dur: 0.55 },
    { melody: 659.25, bass: 164.81, dur: 0.55 },
    { melody: 587.33, bass: null, dur: 0.55 },
    { melody: 523.25, bass: 261.63, dur: 1.1 },
    { melody: 440.0, bass: 146.83, dur: 0.55 },
    { melody: 523.25, bass: null, dur: 0.55 },
    { melody: 587.33, bass: 220.0, dur: 0.55 },
    { melody: 659.25, bass: null, dur: 0.55 },
    { melody: 587.33, bass: 233.08, dur: 0.55 },
    { melody: 523.25, bass: null, dur: 0.55 },
    { melody: 440.0, bass: 196.0, dur: 1.1 },
    { melody: 698.46, bass: 174.61, dur: 0.55 },
    { melody: 659.25, bass: null, dur: 0.55 },
    { melody: 587.33, bass: 261.63, dur: 0.55 },
    { melody: 523.25, bass: null, dur: 0.55 },
    { melody: 587.33, bass: 220.0, dur: 0.55 },
    { melody: 523.25, bass: null, dur: 0.55 },
    { melody: 440.0, bass: 164.81, dur: 1.1 },
    { melody: 392.0, bass: 196.0, dur: 0.55 },
    { melody: 440.0, bass: null, dur: 0.55 },
    { melody: 466.16, bass: 261.63, dur: 0.55 },
    { melody: 523.25, bass: null, dur: 0.55 },
    { melody: 440.0, bass: 174.61, dur: 1.65 },
    { melody: null, bass: null, dur: 0.55 },
  ];

  const musicEngine = {
    ctx: null,
    masterGain: null,
    playing: false,
    stepIdx: 0,
    timerId: null,
    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1800;
        this.masterGain.connect(filter);
        filter.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    },
    playTone(freq, dur, vol, type) {
      if (!this.ctx || !this.masterGain || !freq) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const overGain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);
      overGain.gain.setValueAtTime(0.12, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 1.45);

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + dur * 1.5);
      overtone.stop(now + dur * 1.5);
    },
    scheduleNext() {
      if (!this.playing) return;
      const step = MELODY_STEPS[this.stepIdx];
      if (step.melody) this.playTone(step.melody, step.dur, 0.16, 'sine');
      if (step.bass) this.playTone(step.bass, step.dur * 1.8, 0.09, 'triangle');
      this.stepIdx = (this.stepIdx + 1) % MELODY_STEPS.length;
      this.timerId = setTimeout(() => this.scheduleNext(), step.dur * 1000);
    },
    play() {
      if (this.playing) return;
      this.init();
      this.playing = true;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value || 0.001, now);
      this.masterGain.gain.linearRampToValueAtTime(0.75, now + 0.8);
      this.scheduleNext();
      updateMusicButton();
    },
    pause() {
      if (!this.playing) return;
      this.playing = false;
      if (this.timerId) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
      }
      updateMusicButton();
    },
    toggle() {
      if (this.playing) this.pause();
      else this.play();
    },
  };

  /* ------------------------------------------------------------------
   * Pure JS Pastel Confetti Canvas
   * ------------------------------------------------------------------ */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiPieces = [];
  let confettiRaf = null;

  function resizeConfettiCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfettiCanvas);
  resizeConfettiCanvas();

  function launchConfetti(count = 90) {
    const colors = ['#F9A8D4', '#FBCFE8', '#DDD6FE', '#FEF08A', '#FB7185', '#FFFFFF'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI) - Math.PI / 2;
      const speed = 5 + Math.random() * 8;
      confettiPieces.push({
        x: confettiCanvas.width * (0.25 + Math.random() * 0.5),
        y: confettiCanvas.height * 0.52,
        vx: Math.sin(angle) * speed + (Math.random() - 0.5) * 4,
        vy: -Math.cos(angle) * speed - Math.random() * 4,
        size: 6 + Math.random() * 6,
        color: colors[i % colors.length],
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        life: 1,
      });
    }
    if (!confettiRaf) animateConfetti();
  }

  function animateConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => p.life > 0.02 && p.y < confettiCanvas.height + 30);

    for (const p of confettiPieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22; // gravity
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.life -= 0.007;

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rot * Math.PI) / 180);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.6);
      confettiCtx.restore();
    }

    if (confettiPieces.length > 0) {
      confettiRaf = requestAnimationFrame(animateConfetti);
    } else {
      confettiRaf = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* ------------------------------------------------------------------
   * Ambient Falling Petals, Hearts & Stars
   * ------------------------------------------------------------------ */
  function initAmbientParticles() {
    const container = document.getElementById('ambient-particles');
    container.innerHTML = '';
    for (let i = 0; i < 18; i++) {
      const el = document.createElement('div');
      el.className = 'particle';
      const type = i % 3;
      const size = 12 + (i % 4) * 5;
      const left = (i * 19 + 5) % 94;
      const dur = 9 + (i % 5) * 2.5;
      const delay = (i % 7) * 1.1;
      const drift = (i % 2 === 0 ? 1 : -1) * (18 + (i % 3) * 12);

      el.style.left = `${left}%`;
      el.style.animationDuration = `${dur}s`;
      el.style.animationDelay = `${delay}s`;
      el.style.setProperty('--drift', `${drift}px`);

      if (type === 0) {
        el.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"><path d="M12 2 C17 6 19 14 12 22 C5 14 7 6 12 2 Z" fill="${i % 2 === 0 ? '#FBCFE8' : '#FFFFFF'}" stroke="#F9A8D4" stroke-width="0.9"/></svg>`;
      } else if (type === 1) {
        el.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="#F9A8D4"><path d="M12 21s-7.5-4.7-9.5-9.2C1.2 8.7 3.1 5 6.8 5c2 0 3.6 1 5.2 2.7C13.6 6 15.2 5 17.2 5c3.7 0 5.6 3.7 4.3 6.8C19.5 16.3 12 21 12 21z"/></svg>`;
      } else {
        el.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="#FDE68A"><path d="M12 2l2.4 7.2H22l-6 4.5 2.3 7.3L12 16.5 5.7 21l2.3-7.3-6-4.5h7.6L12 2z"/></svg>`;
      }
      container.appendChild(el);
    }
  }

  /* ------------------------------------------------------------------
   * SVG Illustrations
   * ------------------------------------------------------------------ */
  function lilyFlowerSVG(variant = 'pink', bloomProgress = 1, width = 96) {
    const isPink = variant === 'pink';
    const uid = `${variant}-${Math.random().toString(36).slice(2, 7)}`;
    const scaleX = 0.56 + bloomProgress * 0.44;
    const scaleY = 0.74 + bloomProgress * 0.26;
    const stamenScale = 0.35 + bloomProgress * 0.65;
    const stamenOpacity = 0.25 + bloomProgress * 0.75;

    return `
      <svg width="${width}" height="${width}" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="po-${uid}" cx="50%" cy="75%" r="75%">
            <stop offset="0%" stop-color="${isPink ? '#FFF5F8' : '#FFFDF9'}"/>
            <stop offset="50%" stop-color="${isPink ? '#FBB6CE' : '#FFFFFF'}"/>
            <stop offset="100%" stop-color="${isPink ? '#DB2777' : '#FBCFE8'}"/>
          </radialGradient>
          <radialGradient id="pi-${uid}" cx="50%" cy="80%" r="75%">
            <stop offset="0%" stop-color="${isPink ? '#FFF8FA' : '#FEF9C3'}" stop-opacity="${isPink ? '1' : '0.5'}"/>
            <stop offset="45%" stop-color="${isPink ? '#FBCFE8' : '#FFFFFF'}"/>
            <stop offset="100%" stop-color="${isPink ? '#EC4899' : '#FDE7F3'}"/>
          </radialGradient>
        </defs>
        <g transform="translate(100,108)">
          ${[0, 120, 240]
            .map(
              (a) => `
            <g transform="rotate(${a}) scale(${scaleX} ${scaleY})">
              <path d="M0 0 C-22 -28 -26 -72 0 -92 C26 -72 22 -28 0 0 Z" fill="url(#po-${uid})" stroke="${isPink ? '#F9A8D4' : '#F3E8FF'}" stroke-width="1"/>
              <path d="M0 -4 Q0 -45 0 -84" stroke="${isPink ? '#FDF2F8' : '#E9D5FF'}" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
            </g>`
            )
            .join('')}
          ${[60, 180, 300]
            .map(
              (a) => `
            <g transform="rotate(${a}) scale(${scaleX} ${scaleY})">
              <path d="M0 0 C-25 -26 -28 -68 0 -88 C28 -68 25 -26 0 0 Z" fill="url(#pi-${uid})" stroke="${isPink ? '#FBCFE8' : '#FCE7F3'}" stroke-width="1.2"/>
              <circle cx="-5" cy="-28" r="1.3" fill="${isPink ? '#BE185D' : '#F472B6'}" opacity="0.6"/>
              <circle cx="4" cy="-34" r="1.2" fill="${isPink ? '#BE185D' : '#F472B6'}" opacity="0.55"/>
              <circle cx="-3" cy="-41" r="1.1" fill="${isPink ? '#BE185D' : '#F472B6'}" opacity="0.5"/>
            </g>`
            )
            .join('')}
          <g transform="scale(${stamenScale})" opacity="${stamenOpacity}">
            <path d="M0 0 Q-6 -14 -16 -26" stroke="#D9F99D" stroke-width="1.6" stroke-linecap="round"/>
            <ellipse cx="-16" cy="-26" rx="3.4" ry="1.8" fill="#D97706"/>
            <path d="M0 0 Q6 -14 16 -26" stroke="#D9F99D" stroke-width="1.6" stroke-linecap="round"/>
            <ellipse cx="16" cy="-26" rx="3.4" ry="1.8" fill="#D97706"/>
            <path d="M0 0 Q0 -16 0 -32" stroke="#D9F99D" stroke-width="1.6" stroke-linecap="round"/>
            <ellipse cx="0" cy="-32" rx="3.4" ry="1.8" fill="#D97706"/>
            <circle cx="0" cy="-2" r="4.5" fill="#FEF08A" stroke="#A3E635" stroke-width="1"/>
          </g>
        </g>
      </svg>`;
  }

  function lilyBouquetHTML(isBloomed = true, sizePx = 260) {
    const bloom = isBloomed ? 1 : 0.1;
    return `
      <div style="position:relative;width:${sizePx}px;height:${Math.round(sizePx * 1.12)}px;margin:0 auto;">
        <svg viewBox="0 0 320 360" style="width:100%;height:100%;overflow:visible" fill="none">
          <defs>
            <linearGradient id="wpb" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FCE7F3"/><stop offset="100%" stop-color="#E9D5FF"/>
            </linearGradient>
            <linearGradient id="wpf" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#FFF5F8"/><stop offset="50%" stop-color="#FBCFE8"/><stop offset="100%" stop-color="#F9A8D4"/>
            </linearGradient>
          </defs>
          <path d="M65 145 Q160 110 255 145 L188 320 Q160 332 132 320 Z" fill="url(#wpb)" stroke="#F5D0FE" stroke-width="2"/>
          <path d="M150 210 C105 165 72 125 55 95 C92 108 128 148 158 198 Z" fill="#4ADE80"/>
          <path d="M170 210 C215 165 248 125 265 95 C228 108 192 148 162 198 Z" fill="#4ADE80"/>
          <path d="M160 220 L160 120" stroke="#4ADE80" stroke-width="4" stroke-linecap="round"/>
          <path d="M152 225 L108 135" stroke="#4ADE80" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M168 225 L212 135" stroke="#4ADE80" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M78 180 Q160 212 242 180 L185 322 Q160 334 135 322 Z" fill="url(#wpf)" stroke="#FBCFE8" stroke-width="2"/>
          <rect x="134" y="236" width="52" height="14" rx="7" fill="#EC4899"/>
          <path d="M160 243 C130 220 112 240 138 250 Z" fill="#F472B6" stroke="#DB2777" stroke-width="1"/>
          <path d="M160 243 C190 220 208 240 182 250 Z" fill="#F472B6" stroke="#DB2777" stroke-width="1"/>
          <circle cx="160" cy="244" r="7" fill="#DB2777"/>
        </svg>
        <div style="position:absolute;top:10%;left:6%;transform:rotate(${isBloomed ? -16 : -4}deg);transition:transform 1.1s ease;">
          ${lilyFlowerSVG('white', bloom, Math.round(sizePx * 0.36))}
        </div>
        <div style="position:absolute;top:8%;right:6%;transform:rotate(${isBloomed ? 16 : 4}deg);transition:transform 1.1s ease;">
          ${lilyFlowerSVG('pink', bloom, Math.round(sizePx * 0.36))}
        </div>
        <div style="position:absolute;top:0%;left:50%;transform:translateX(-50%) scale(${isBloomed ? 1.08 : 0.88});transition:transform 1.1s ease;z-index:2;">
          ${lilyFlowerSVG('pink', bloom, Math.round(sizePx * 0.42))}
        </div>
        <div style="position:absolute;top:22%;left:22%;z-index:2;">
          ${lilyFlowerSVG('white', bloom, Math.round(sizePx * 0.32))}
        </div>
        <div style="position:absolute;top:22%;right:22%;z-index:2;">
          ${lilyFlowerSVG('white', bloom, Math.round(sizePx * 0.32))}
        </div>
      </div>`;
  }

  function teddyHeartSVG(width = 104) {
    return `
      <svg width="${width}" height="${width}" viewBox="0 0 200 210" class="float-slow" fill="none">
        <defs>
          <radialGradient id="bf" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#FDE8D7"/><stop offset="70%" stop-color="#E9BE9F"/><stop offset="100%" stop-color="#D69E7B"/>
          </radialGradient>
          <radialGradient id="hg" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FDA4AF"/><stop offset="60%" stop-color="#F43F5E"/><stop offset="100%" stop-color="#BE123C"/>
          </radialGradient>
        </defs>
        <circle cx="54" cy="52" r="22" fill="url(#bf)"/><circle cx="54" cy="52" r="12" fill="#FBCFE8"/>
        <circle cx="146" cy="52" r="22" fill="url(#bf)"/><circle cx="146" cy="52" r="12" fill="#FBCFE8"/>
        <ellipse cx="100" cy="148" rx="46" ry="44" fill="url(#bf)"/>
        <ellipse cx="100" cy="150" rx="28" ry="28" fill="#FFF1E6"/>
        <ellipse cx="64" cy="182" rx="18" ry="14" transform="rotate(-15 64 182)" fill="url(#bf)"/>
        <ellipse cx="136" cy="182" rx="18" ry="14" transform="rotate(15 136 182)" fill="url(#bf)"/>
        <ellipse cx="100" cy="84" rx="48" ry="42" fill="url(#bf)"/>
        <ellipse cx="100" cy="94" rx="20" ry="15" fill="#FFF5ED"/>
        <ellipse cx="100" cy="88" rx="7" ry="5" fill="#5D3A3A"/>
        <path d="M100 93 L100 99 M94 100 Q100 105 106 100" stroke="#5D3A3A" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="80" cy="76" r="5.5" fill="#3B2525"/><circle cx="78.5" cy="74" r="2" fill="#FFF"/>
        <circle cx="120" cy="76" r="5.5" fill="#3B2525"/><circle cx="118.5" cy="74" r="2" fill="#FFF"/>
        <ellipse cx="67" cy="88" rx="8" ry="5" fill="#F9A8D4" opacity="0.65"/>
        <ellipse cx="133" cy="88" rx="8" ry="5" fill="#F9A8D4" opacity="0.65"/>
        <path d="M100 165 C100 165 70 146 70 128 C70 118 78 112 87 112 C93 112 98 116 100 120 C102 116 107 112 113 112 C122 112 130 118 130 128 C130 146 100 165 100 165 Z" fill="url(#hg)"/>
        <ellipse cx="66" cy="138" rx="16" ry="11" transform="rotate(28 66 138)" fill="url(#bf)"/>
        <ellipse cx="134" cy="138" rx="16" ry="11" transform="rotate(-28 134 138)" fill="url(#bf)"/>
      </svg>`;
  }

  function huggingBearsSVG(width = 220) {
    return `
      <svg width="${width}" height="${Math.round(width * 0.78)}" viewBox="0 0 280 220" class="float-slow" fill="none">
        <defs>
          <radialGradient id="lb" cx="45%" cy="35%" r="65%"><stop offset="0%" stop-color="#FDE8D7"/><stop offset="100%" stop-color="#D69E7B"/></radialGradient>
          <radialGradient id="rb" cx="55%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFF5F8"/><stop offset="100%" stop-color="#F9A8D4"/></radialGradient>
        </defs>
        <g transform="translate(0,8)">
          <circle cx="62" cy="52" r="19" fill="url(#lb)"/><circle cx="62" cy="52" r="10" fill="#FBCFE8"/>
          <circle cx="122" cy="48" r="19" fill="url(#lb)"/><circle cx="122" cy="48" r="10" fill="#FBCFE8"/>
          <ellipse cx="95" cy="142" rx="40" ry="44" fill="url(#lb)"/>
          <ellipse cx="95" cy="82" rx="40" ry="36" fill="url(#lb)"/>
          <path d="M77 76 Q83 70 89 76" stroke="#3B2525" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M104 75 Q110 69 116 75" stroke="#3B2525" stroke-width="2.6" stroke-linecap="round"/>
          <ellipse cx="97" cy="91" rx="16" ry="12" fill="#FFF5ED"/>
          <ellipse cx="97" cy="86" rx="5.5" ry="4" fill="#5D3A3A"/>
          <path d="M91 95 Q97 100 103 95" stroke="#5D3A3A" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="68" cy="178" rx="16" ry="12" fill="url(#lb)"/>
        </g>
        <g transform="translate(0,8)">
          <circle cx="158" cy="48" r="19" fill="url(#rb)"/><circle cx="158" cy="48" r="10" fill="#FDF2F8"/>
          <circle cx="218" cy="52" r="19" fill="url(#rb)"/><circle cx="218" cy="52" r="10" fill="#FDF2F8"/>
          <ellipse cx="185" cy="142" rx="40" ry="44" fill="url(#rb)"/>
          <ellipse cx="185" cy="82" rx="40" ry="36" fill="url(#rb)"/>
          <path d="M164 75 Q170 69 176 75" stroke="#4A2535" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M191 76 Q197 70 203 76" stroke="#4A2535" stroke-width="2.6" stroke-linecap="round"/>
          <ellipse cx="183" cy="91" rx="16" ry="12" fill="#FFFDFD"/>
          <ellipse cx="183" cy="86" rx="5.5" ry="4" fill="#6D3B52"/>
          <path d="M177 95 Q183 100 189 95" stroke="#6D3B52" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="212" cy="178" rx="16" ry="12" fill="url(#rb)"/>
        </g>
        <ellipse cx="136" cy="136" rx="22" ry="11" transform="rotate(-10 136 136)" fill="url(#lb)"/>
        <ellipse cx="144" cy="150" rx="22" ry="11" transform="rotate(10 144 150)" fill="url(#rb)"/>
        <path d="M140 50 C140 50 123 38 123 27 C123 21 128 17 133 17 C137 17 139 19 140 22 C141 19 143 17 147 17 C152 17 157 21 157 27 C157 38 140 50 140 50 Z" fill="#F43F5E"/>
      </svg>`;
  }

  function birthdayCakeSVG(isLit = true, width = 220) {
    return `
      <svg width="${width}" height="${width}" viewBox="0 0 280 280" fill="none">
        <defs>
          <linearGradient id="cs" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#FDE68A"/><stop offset="50%" stop-color="#FEF3C7"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient>
          <linearGradient id="bt" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#FBCFE8"/><stop offset="100%" stop-color="#F472B6"/></linearGradient>
          <linearGradient id="tt" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#FFF5F8"/><stop offset="100%" stop-color="#FDE7F3"/></linearGradient>
          <linearGradient id="cg" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#FDE68A"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient>
          <radialGradient id="fg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FDE047" stop-opacity="0.7"/><stop offset="100%" stop-color="#FB923C" stop-opacity="0"/></radialGradient>
        </defs>
        <ellipse cx="140" cy="252" rx="52" ry="10" fill="url(#cs)"/>
        <rect x="128" y="226" width="24" height="26" rx="4" fill="#FCD34D"/>
        <ellipse cx="140" cy="226" rx="96" ry="16" fill="url(#cs)" stroke="#FBBF24" stroke-width="1.5"/>
        <ellipse cx="140" cy="223" rx="88" ry="12" fill="#FFFBEB"/>
        <rect x="62" y="156" width="156" height="68" rx="14" fill="url(#bt)"/>
        <path d="M62 162 Q62 152 76 152 L204 152 Q218 152 218 162 L218 176 Q208 186 200 174 Q190 164 182 178 Q172 192 162 176 Q152 164 140 180 Q128 192 118 176 Q108 164 98 178 Q88 188 78 174 Q68 166 62 176 Z" fill="#FFFDF9"/>
        ${[72, 88, 104, 120, 136, 152, 168, 184, 200, 210].map((cx) => `<circle cx="${cx}" cy="220" r="4.5" fill="#FFF5F8" stroke="#F9A8D4" stroke-width="0.8"/>`).join('')}
        <rect x="84" y="102" width="112" height="54" rx="12" fill="url(#tt)" stroke="#FBCFE8" stroke-width="1.5"/>
        <path d="M84 110 Q84 98 98 98 L182 98 Q196 98 196 110 L196 122 Q186 132 178 120 Q168 110 158 124 Q148 134 140 120 Q130 108 120 124 Q110 132 100 120 Q92 112 84 122 Z" fill="#F9A8D4"/>
        ${[90, 104, 118, 132, 146, 160, 174, 188].map((cx) => `<circle cx="${cx}" cy="154" r="4" fill="#FDF2F8" stroke="#F472B6" stroke-width="0.8"/>`).join('')}
        <rect x="80" y="192" width="7" height="3" rx="1.5" transform="rotate(25 80 192)" fill="#FEF08A"/>
        <rect x="115" y="198" width="7" height="3" rx="1.5" transform="rotate(-20 115 198)" fill="#C4B5FD"/>
        <rect x="155" y="195" width="7" height="3" rx="1.5" transform="rotate(15 155 195)" fill="#A7F3D0"/>
        <g transform="translate(114,52)">
          <line x1="8" y1="-6" x2="8" y2="2" stroke="#4B5563" stroke-width="2" stroke-linecap="round"/>
          <path d="M2 10 L8 2 L14 2 L14 46 L4 46 L4 38 L8 38 L8 12 L2 16 Z" fill="url(#cg)" stroke="#FFF" stroke-width="1.5"/>
        </g>
        <g transform="translate(148,52)">
          <line x1="10" y1="-6" x2="10" y2="2" stroke="#4B5563" stroke-width="2" stroke-linecap="round"/>
          <path d="M10 2 C16 2 20 7 20 14 L20 34 C20 42 15 46 8 46 C4 46 1 44 0 41 L5 36 C6 38 7 39 9 39 C12 39 13 37 13 33 L13 26 C11 28 9 29 7 29 C2 29 -1 24 -1 16 C-1 8 3 2 10 2 Z M10 9 C7 9 6 12 6 16 C6 20 7 22 10 22 C12 22 13 20 13 16 C13 12 12 9 10 9 Z" fill="url(#cg)" stroke="#FFF" stroke-width="1.5"/>
        </g>
        ${
          isLit
            ? `
          <g transform="translate(122,36)"><circle cx="0" cy="0" r="22" fill="url(#fg)"/><path class="flame-flicker" d="M0 -14 C6 -5 7 4 0 8 C-7 4 -6 -5 0 -14 Z" fill="#FB923C"/><path class="flame-flicker" d="M0 -8 C3 -2 4 3 0 6 C-4 3 -3 -2 0 -8 Z" fill="#FEF08A"/></g>
          <g transform="translate(158,36)"><circle cx="0" cy="0" r="22" fill="url(#fg)"/><path class="flame-flicker" d="M0 -14 C6 -5 7 4 0 8 C-7 4 -6 -5 0 -14 Z" fill="#FB923C"/><path class="flame-flicker" d="M0 -8 C3 -2 4 3 0 6 C-4 3 -3 -2 0 -8 Z" fill="#FEF08A"/></g>
        `
            : `
          <g class="smoke-rise">
            <path d="M122 40 Q116 28 124 18 Q130 10 120 0" stroke="#CBD5E1" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M158 40 Q164 28 156 18 Q150 10 160 0" stroke="#CBD5E1" stroke-width="2.5" stroke-linecap="round"/>
          </g>
        `
        }
      </svg>`;
  }

  function balloonSVG(color) {
    return `
      <svg width="38" height="66" viewBox="0 0 46 78" class="float-slow" fill="none">
        <ellipse cx="23" cy="24" rx="20" ry="23" fill="${color}"/>
        <ellipse cx="16" cy="15" rx="4.5" ry="7" transform="rotate(-25 16 15)" fill="#FFF" opacity="0.45"/>
        <path d="M20 47 L26 47 L23 44 Z" fill="${color}"/>
        <path d="M23 47 Q20 60 25 76" stroke="#D1D5DB" stroke-width="1.2"/>
      </svg>`;
  }

  /* ------------------------------------------------------------------
   * App State & Navigation
   * ------------------------------------------------------------------ */
  const state = {
    stage: 0,
    quizStep: 0,
    wishSubmitted: false,
    cakeLit: true,
    bouquetBloomed: false,
    finalAnswered: false,
    wish: localStorage.getItem(WISH_STORAGE_KEY) || '',
    letterTimer: null,
  };

  const stageRoot = document.getElementById('stage-root');
  const heartProgressEl = document.getElementById('heart-progress');
  const musicBtn = document.getElementById('music-toggle-btn');
  const musicIcon = document.getElementById('music-icon');
  const musicLabel = document.getElementById('music-label');
  const restartBtn = document.getElementById('restart-btn');

  function updateMusicButton() {
    if (musicEngine.playing) {
      musicIcon.textContent = '🎵';
      musicLabel.textContent = 'Musik';
    } else {
      musicIcon.textContent = '🔇';
      musicLabel.textContent = 'Putar';
    }
  }

  function renderHeartProgress() {
    heartProgressEl.innerHTML = Array.from({ length: TOTAL_STAGES }, (_, idx) => {
      const active = idx === state.stage;
      const done = idx < state.stage;
      const fill = done || active ? (active ? '#EC4899' : '#F472B6') : '#FCE7F3';
      const stroke = active ? '#BE185D' : '#F9A8D4';
      return `
        <svg class="heart-dot ${active ? 'active' : ''}" width="18" height="18" viewBox="0 0 24 24" fill="${fill}" stroke="${stroke}" stroke-width="1.5">
          <path d="M12 21s-7.5-4.7-9.5-9.2C1.2 8.7 3.1 5 6.8 5c2 0 3.6 1 5.2 2.7C13.6 6 15.2 5 17.2 5c3.7 0 5.6 3.7 4.3 6.8C19.5 16.3 12 21 12 21z"/>
        </svg>`;
    }).join('');
  }

  function normalizeAnswer(str) {
    return str.trim().replace(/\s+/g, ' ').toLowerCase();
  }

  function escapeHTML(str) {
    return str.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function clearLetterTimer() {
    if (state.letterTimer) {
      clearInterval(state.letterTimer);
      state.letterTimer = null;
    }
  }

  function goToStage(nextStage) {
    clearLetterTimer();
    state.stage = nextStage;
    render();
  }

  function restartAll() {
    clearLetterTimer();
    state.stage = 0;
    state.quizStep = 0;
    state.wishSubmitted = false;
    state.cakeLit = true;
    state.bouquetBloomed = false;
    state.finalAnswered = false;
    render();
  }

  /* ------------------------------------------------------------------
   * Stage Renderers
   * ------------------------------------------------------------------ */
  function render() {
    renderHeartProgress();
    if (state.stage === 0) renderOpeningStage();
    else if (state.stage === 1) renderQuizStage();
    else if (state.stage === 2) renderCakeStage();
    else if (state.stage === 3) renderLilyStage();
    else if (state.stage === 4) renderLoveLetterStage();
    else renderFinalStage();
  }

  function renderOpeningStage() {
    stageRoot.innerHTML = `
      <div class="stage-wrapper">
        <div style="display:flex;justify-content:center;margin-bottom:-14px;position:relative;z-index:5;">
          ${lilyFlowerSVG('pink', 1, 92)}
        </div>
        <div class="glass-card">
          <span class="badge">Spesial untuk Rezky Arfiah Rahim ✨</span>
          <div id="envelope-box" class="envelope-box" role="button" tabindex="0" aria-label="Buka amplop surat cinta">
            <div class="envelope-back"></div>
            <div class="envelope-letter">
              <p class="font-script" style="font-size:24px;color:#ec4899;">For My Love</p>
              <p style="font-size:11px;color:#f472b6;font-weight:700;">19th Birthday Surprise 🤍</p>
            </div>
            <svg class="envelope-front" viewBox="0 0 240 160" fill="none">
              <path d="M0 16 L120 96 L0 160 Z" fill="#FCE7F3"/>
              <path d="M240 16 L120 96 L240 160 Z" fill="#FBCFE8"/>
              <path d="M0 160 L120 86 L240 160 Z" fill="#FDF2F8" stroke="#F9A8D4" stroke-width="1"/>
            </svg>
            <div class="envelope-flap">
              <svg viewBox="0 0 240 96" style="width:100%;height:100%;" fill="none">
                <path d="M0 0 L240 0 L120 92 Z" fill="#F9A8D4"/>
              </svg>
              <div class="wax-seal">💗</div>
            </div>
          </div>
          <p class="lead-text">“Hai, Sayang! Ada sesuatu yang spesial untuk kamu hari ini. Tapi sebelum itu, aku mau tanya beberapa hal dulu.”</p>
          <button type="button" id="open-surprise-btn" class="primary-btn">Buka Kejutan 💗</button>
        </div>
      </div>`;

    const triggerOpen = () => {
      const box = document.getElementById('envelope-box');
      if (box.classList.contains('opened')) return;
      box.classList.add('opened');
      if (!musicEngine.playing) musicEngine.play();
      setTimeout(() => goToStage(1), 850);
    };

    document.getElementById('envelope-box').addEventListener('click', triggerOpen);
    document.getElementById('open-surprise-btn').addEventListener('click', triggerOpen);
  }

  function renderQuizStage() {
    if (state.quizStep < 3) {
      const q = QUIZ_QUESTIONS[state.quizStep];
      stageRoot.innerHTML = `
        <div class="stage-wrapper">
          <div class="glass-card">
            <div style="display:flex;justify-content:center;margin-bottom:4px;">${teddyHeartSVG(92)}</div>
            <span class="badge lavender">${q.badge}</span>
            <h2 class="question-title">${q.question}</h2>
            <form id="quiz-form">
              <input type="text" id="quiz-input" class="romantic-input" placeholder="${q.placeholder}" autocomplete="off" autofocus />
              <div id="quiz-feedback"></div>
              <button type="submit" id="quiz-submit-btn" class="primary-btn">Kirim Jawaban 💌</button>
            </form>
          </div>
        </div>`;

      const form = document.getElementById('quiz-form');
      const input = document.getElementById('quiz-input');
      const feedbackEl = document.getElementById('quiz-feedback');
      const submitBtn = document.getElementById('quiz-submit-btn');

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const ans = normalizeAnswer(input.value);
        if (!ans) {
          feedbackEl.innerHTML = `<div class="feedback-box error">Isi dulu jawabannya, Sayang! 🥺</div>`;
          return;
        }
        if (q.validate(ans)) {
          feedbackEl.innerHTML = `<div class="feedback-box success">Benar cekaliiii! 🥰</div>`;
          submitBtn.disabled = true;
          setTimeout(() => {
            state.quizStep += 1;
            renderQuizStage();
          }, 1100);
        } else {
          const msg = FUNNY_WRONG_MESSAGES[Math.floor(Math.random() * FUNNY_WRONG_MESSAGES.length)];
          feedbackEl.innerHTML = `<div class="feedback-box error">${msg}</div>`;
        }
      });
    } else if (!state.wishSubmitted) {
      stageRoot.innerHTML = `
        <div class="stage-wrapper">
          <div class="glass-card">
            <div style="display:flex;justify-content:center;margin-bottom:4px;">${lilyFlowerSVG('white', 1, 90)}</div>
            <span class="badge">Pertanyaan 4 dari 4</span>
            <h2 class="question-title">Di umur 19 tahun ini, apa impian, harapan, dan doa yang ingin kamu wujudkan, Sayang?</h2>
            <form id="wish-form">
              <textarea id="wish-input" rows="4" class="romantic-textarea" placeholder="Tuliskan semua doa dan harapanmu di sini ya, Sayang...">${escapeHTML(state.wish)}</textarea>
              <div id="wish-feedback"></div>
              <button type="submit" class="primary-btn lavender-grad">Aamiin-kan Doaku 🤲🏻</button>
            </form>
          </div>
        </div>`;

      const wishInput = document.getElementById('wish-input');
      wishInput.addEventListener('input', () => {
        state.wish = wishInput.value;
        try {
          localStorage.setItem(WISH_STORAGE_KEY, state.wish);
        } catch {}
      });

      document.getElementById('wish-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!wishInput.value.trim()) {
          document.getElementById('wish-feedback').innerHTML =
            `<div class="feedback-box error">Tulis dulu harapan & doanya ya, Sayang 🤍</div>`;
          return;
        }
        state.wish = wishInput.value.trim();
        try {
          localStorage.setItem(WISH_STORAGE_KEY, state.wish);
        } catch {}
        state.wishSubmitted = true;
        launchConfetti(45);
        renderQuizStage();
      });
    } else {
      stageRoot.innerHTML = `
        <div class="stage-wrapper">
          <div class="glass-card">
            <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:12px;">
              <span style="font-size:26px;">✨</span>
              ${lilyFlowerSVG('pink', 1, 84)}
              <span style="font-size:26px;">✨</span>
            </div>
            <p class="lead-text" style="margin-top:6px;">
              “Aamiin Ya Rabbal Alamin. Semoga Allah mengabulkan setiap doa dan impianmu, Sayang. Semoga langkahmu selalu dimudahkan dan kebahagiaan selalu menyertaimu. Aku akan selalu mendoakan yang terbaik untuk kamu sayanggku 🤍”
            </p>
            <button type="button" id="to-cake-btn" class="primary-btn">Lanjut ke Kejutan Berikutnya →</button>
          </div>
        </div>`;

      document.getElementById('to-cake-btn').addEventListener('click', () => goToStage(2));
    }
  }

  function renderCakeStage() {
    stageRoot.innerHTML = `
      <div class="stage-wrapper">
        <div class="glass-card">
          <div class="balloons-row">
            <div style="display:flex;gap:4px;">${balloonSVG('#F9A8D4')}${balloonSVG('#DDD6FE')}</div>
            <div style="display:flex;gap:4px;">${balloonSVG('#FDE68A')}${balloonSVG('#FBCFE8')}</div>
          </div>

          <div id="cake-heading">
            ${
              state.cakeLit
                ? `<p class="cake-title-wish">Make a Wish, My Love!</p>`
                : `<h1 class="cake-title-happy">Happy 19th Birthday, Rezky Arfiah Rahim!</h1>`
            }
          </div>

          <div class="cake-scene">
            <div style="margin-right:-16px;margin-bottom:6px;">${teddyHeartSVG(76)}</div>
            <div id="cake-graphic">${birthdayCakeSVG(state.cakeLit, 200)}</div>
            <div style="margin-left:-18px;margin-bottom:6px;">${lilyBouquetHTML(true, 76)}</div>
          </div>

          ${
            state.cakeLit
              ? `<button type="button" id="blow-btn" class="primary-btn">Tiup Lilin 🎂</button>`
              : `<p style="font-size:14px;color:#db2777;font-weight:600;margin-top:6px;">Yeay! Semoga semua harapanmu di usia 19 tahun tercapai ✨</p>
                 <button type="button" id="to-lily-btn" class="primary-btn lavender-grad">Buka Kejutan Selanjutnya →</button>`
          }
        </div>
      </div>`;

    if (state.cakeLit) {
      document.getElementById('blow-btn').addEventListener('click', () => {
        state.cakeLit = false;
        launchConfetti(100);
        setTimeout(() => launchConfetti(60), 300);
        renderCakeStage();
      });
    } else {
      document.getElementById('to-lily-btn').addEventListener('click', () => goToStage(3));
    }
  }

  function renderLilyStage() {
    stageRoot.innerHTML = `
      <div class="stage-wrapper">
        <div class="glass-card">
          <span class="badge">Kejutan Buket Bunga Lily 💐</span>
          <div id="bouquet-touch" class="bouquet-touch" role="button" tabindex="0" aria-label="Sentuh buket bunga untuk memekarkannya">
            ${state.bouquetBloomed ? '<div class="bouquet-glow"></div>' : ''}
            <div style="position:relative;z-index:1;">${lilyBouquetHTML(state.bouquetBloomed, 250)}</div>
          </div>
          ${
            !state.bouquetBloomed
              ? `<div class="tap-hint-pill">✨ Sentuh buket bunganya untuk memekarkannya</div>`
              : `<p class="font-serif-romantic" style="font-size:18px;line-height:1.6;margin:10px 0 18px;font-weight:600;">
                   “Bunga lily kesukaan kamu, khusus dari Zaki untuk perempuan paling istimewa di hidup Zaki. 💐”
                 </p>
                 <button type="button" id="to-letter-btn" class="primary-btn">Baca Surat dari Zaki 💌 →</button>`
          }
        </div>
      </div>`;

    if (!state.bouquetBloomed) {
      document.getElementById('bouquet-touch').addEventListener('click', () => {
        state.bouquetBloomed = true;
        launchConfetti(50);
        renderLilyStage();
      });
    } else {
      document.getElementById('to-letter-btn').addEventListener('click', () => goToStage(4));
    }
  }

  function renderLoveLetterStage() {
    stageRoot.innerHTML = `
      <div class="stage-wrapper">
        <div class="glass-card">
          <div class="letter-header">
            <div style="display:flex;align-items:center;gap:8px;">
              ${lilyFlowerSVG('white', 1, 42)}
              <div>
                <h2 class="font-script" style="font-size:26px;color:#ec4899;line-height:1;">Surat Cinta</h2>
                <p style="font-size:11px;color:#f472b6;font-weight:700;">Untuk Rezky Arfiah Rahim</p>
              </div>
            </div>
            <button type="button" id="skip-letter-btn" class="skip-link">Tampilkan semua</button>
          </div>

          <div id="letter-paper" class="letter-paper">
            <p id="letter-body" class="letter-body"></p>
          </div>

          <div id="letter-next-wrap" style="display:none;">
            <button type="button" id="to-final-btn" class="primary-btn">Satu Pertanyaan Terakhir 🤍 →</button>
          </div>
        </div>
      </div>`;

    const bodyEl = document.getElementById('letter-body');
    const paperEl = document.getElementById('letter-paper');
    const skipBtn = document.getElementById('skip-letter-btn');
    const nextWrap = document.getElementById('letter-next-wrap');
    let idx = 0;

    const finishLetter = () => {
      clearLetterTimer();
      bodyEl.textContent = LOVE_LETTER_TEXT;
      skipBtn.style.display = 'none';
      nextWrap.style.display = 'block';
    };

    state.letterTimer = setInterval(() => {
      idx += 1;
      bodyEl.textContent = LOVE_LETTER_TEXT.slice(0, idx);
      paperEl.scrollTop = paperEl.scrollHeight;
      if (idx >= LOVE_LETTER_TEXT.length) finishLetter();
    }, 32);

    skipBtn.addEventListener('click', finishLetter);
    document.getElementById('to-final-btn').addEventListener('click', () => goToStage(5));
  }

  function renderFinalStage() {
    if (!state.finalAnswered) {
      stageRoot.innerHTML = `
        <div class="stage-wrapper">
          <div class="glass-card">
            <div style="display:flex;justify-content:center;margin-bottom:8px;">${teddyHeartSVG(110)}</div>
            <h2 class="font-serif-romantic" style="font-size:25px;font-weight:700;margin-bottom:16px;">Kamu masih sayang aku kan?</h2>
            <button type="button" class="primary-btn final-choice-btn">Sayang banget! 💗</button>
            <button type="button" class="primary-btn lavender-grad final-choice-btn">Sayang banget banget! 😘</button>
          </div>
        </div>`;

      document.querySelectorAll('.final-choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.finalAnswered = true;
          launchConfetti(95);
          renderFinalStage();
        });
      });
    } else {
      const wishBlock = state.wish
        ? `<div class="wish-keepsake">
             <p class="wish-keepsake-label">💗 Doa & Harapanmu di Usia 19 Tahun:</p>
             <p class="wish-keepsake-text">“${escapeHTML(state.wish)}”</p>
           </div>`
        : '';

      stageRoot.innerHTML = `
        <div class="stage-wrapper">
          <div class="glass-card">
            <div style="display:flex;align-items:center;justify-content:center;gap:4px;">
              ${lilyFlowerSVG('white', 1, 44)}
              ${huggingBearsSVG(200)}
              ${lilyFlowerSVG('pink', 1, 44)}
            </div>
            <h2 class="font-serif-romantic" style="font-size:25px;font-weight:700;color:#db2777;margin:6px 0 8px;">
              Aku juga sayang banget sama kamu!
            </h2>
            <p style="font-size:14px;color:#6d4c5c;font-weight:600;">
              Selamat ulang tahun ke-19 sekali lagi, Rezky Arfiah Rahim 🤍
            </p>
            ${wishBlock}
            <button type="button" id="replay-all-btn" class="secondary-btn">↺ Ulangi Kejutan dari Awal</button>
          </div>
        </div>`;

      document.getElementById('replay-all-btn').addEventListener('click', restartAll);
    }
  }

  /* ------------------------------------------------------------------
   * Boot
   * ------------------------------------------------------------------ */
  musicBtn.addEventListener('click', () => musicEngine.toggle());
  restartBtn.addEventListener('click', restartAll);

  initAmbientParticles();
  updateMusicButton();
  render();
})();
