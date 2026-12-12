/* ==========================================================================
   Birthday Interactive Web — Revised Script
   (Gift Unwrap -> Blow Candles Cake -> Typewriter Letter -> Flip Wish Cards)
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. ORIGINAL BIRTHDAY LETTER CONTENT
     ------------------------------------------------------------------------ */
  const LETTER_PARAGRAPHS = [
    { text: 'Hai Sayang,', signature: false },
    { text: 'Hai Sayang,', signature: false },
    {
      text: 'Selamat ulang tahun, sayang! Semoga hari ini terasa hangat dan menyenangkan dari pagi sampai malam. Terima kasih sudah hadir dan jadi bagian dari cerita yang bikin hari-hari aku terasa jauh lebih berwarna. Di usia yang baru ini, semoga kesehatan, ketenangan, dan kebahagiaan kecil selalu nemenin langkahmu setiap hari.',
      signature: false,
    },
    {
      text: "Semoga semua rencana yang lagi kamu susun pelan-pelan ketemu jalannya. Nggak apa-apa kalau sesekali butuh berhenti sebentar buat ambil napas—you don't have to rush everything. Yang penting kamu tetap jalan dengan ritmemu sendiri.",
      signature: false,
    },
    {
      text: 'Aku doain tahun ini banyak kejutan baik yang datang tanpa diduga: obrolan yang bikin lupa waktu, kopi atau makanan favorit di hari yang capek, dan orang-orang tulus yang bikin kamu selalu merasa cukup.',
      signature: false,
    },
    {
      text: 'Hidup memang nggak selalu mulus, dan wajar banget kalau kadang ada hari yang bikin ragu atau lelah. Tapi coba lihat ke belakang sebentar—sudah sejauh ini kamu bertahan dan tumbuh jadi versi dirimu yang luar biasa. Di babak baru ini, semoga kamu makin berani ngejar hal-hal yang kamu mau, makin lembut sama diri sendiri, dan selalu inget kalau kamu layak dapetin semua hal baik di dunia ini. Semoga rezekimu dilapangkan, urusanmu dimudahkan, dan hatimu selalu dijaga tetap tenang.',
      signature: false,
    },
    {
      text: 'Tetap jadi kamu yang hangat dan apa adanya, ya. The world is genuinely nicer with you in it.',
      signature: false,
    },
    {
      text: 'Warmest wishes,\nsomeone cheering for you',
      signature: true,
    },
  ];

  /* ------------------------------------------------------------------------
     2. DOM REFERENCES
     ------------------------------------------------------------------------ */
  const coverSection = document.getElementById('coverSection');
  const giftBtn = document.getElementById('giftBtn');
  const mainContent = document.getElementById('mainContent');

  const candleBtns = Array.from(document.querySelectorAll('.candle-hotspot'));
  const wishBtn = document.getElementById('wishBtn');
  const wishBtnLabel = document.getElementById('wishBtnLabel');
  const cakeSubtitle = document.getElementById('cakeSubtitle');
  const scrollCue = document.getElementById('scrollCue');

  const letterSection = document.getElementById('letterSection');
  const letterBody = document.getElementById('letterBody');

  const flipCards = Array.from(document.querySelectorAll('.flip-card'));

  const wishPopup = document.getElementById('wishPopup');
  const wishPopupBackdrop = document.getElementById('wishPopupBackdrop');
  const wishPopupClose = document.getElementById('wishPopupClose');
  const popupReadLetterBtn = document.getElementById('popupReadLetterBtn');

  const musicPlayer = document.getElementById('musicPlayer');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const bgAudio = document.getElementById('bgAudio');

  const ambientCanvas = document.getElementById('ambientCanvas');
  const burstCanvas = document.getElementById('burstCanvas');

  /* ------------------------------------------------------------------------
     3. WARM LO-FI MUSIC ENGINE + SOFT UI CHIMES
     ------------------------------------------------------------------------ */
  class CozyMusicEngine {
    constructor(audioEl, playerEl) {
      this.audioEl = audioEl;
      this.playerEl = playerEl;
      this.isPlaying = false;
      this.useSynth = false;
      this.audioCtx = null;
      this.timer = null;
      this.step = 0;

      this.chords = [
        [174.61, 220.0, 261.63, 329.63, 392.0],
        [164.81, 196.0, 246.94, 293.66, 392.0],
        [146.83, 220.0, 261.63, 329.63, 349.23],
        [130.81, 196.0, 246.94, 293.66, 329.63],
      ];
      this.melody = [
        523.25, 659.25, 587.33, 523.25,
        493.88, 587.33, 523.25, 440.0,
        440.0, 523.25, 659.25, 587.33,
        523.25, 493.88, 392.0, 440.0,
      ];
    }

    ensureContext() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      if (!this.audioCtx) this.audioCtx = new AudioContextClass();
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      return this.audioCtx;
    }

    async play() {
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.playerEl.classList.add('is-playing');

      if (!this.useSynth) {
        try {
          await this.audioEl.play();
          return;
        } catch {
          this.useSynth = true;
        }
      }
      this.startSynth();
    }

    pause() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      this.playerEl.classList.remove('is-playing');

      if (!this.useSynth) this.audioEl.pause();
      this.stopSynth();
    }

    toggle() {
      if (this.isPlaying) this.pause();
      else this.play();
    }

    startSynth() {
      if (!this.ensureContext()) return;
      this.playBeat();
      this.timer = window.setInterval(() => this.playBeat(), 920);
    }

    stopSynth() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }

    playBeat() {
      if (!this.audioCtx || !this.isPlaying) return;
      const now = this.audioCtx.currentTime;

      if (this.step % 4 === 0) {
        const chordIdx = Math.floor(this.step / 4) % this.chords.length;
        this.chords[chordIdx].forEach((freq, i) => {
          this.triggerTone(freq, now + i * 0.045, 3.3, 0.022, 'sine');
        });
      }

      const melFreq = this.melody[this.step % this.melody.length];
      if (this.step % 2 === 0 || Math.random() > 0.35) {
        this.triggerTone(melFreq, now + 0.02, 1.35, 0.02, 'triangle');
      }
      this.step += 1;
    }

    playSparkleChime() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        this.triggerTone(freq, now + i * 0.075, 0.9, 0.035, 'triangle');
      });
    }

    playSoftPop() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      this.triggerTone(587.33, now, 0.25, 0.025, 'sine');
    }

    triggerTone(freq, startTime, duration, volume, type) {
      const ctx = this.audioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }
  }

  const music = new CozyMusicEngine(bgAudio, musicPlayer);
  musicToggleBtn.addEventListener('click', () => music.toggle());

  /* ------------------------------------------------------------------------
     4. SUBTLE AMBIENT PARTICLES + TASTEFUL CONFETTI BURST
     ------------------------------------------------------------------------ */
  const ambientCtx = ambientCanvas.getContext('2d');
  const burstCtx = burstCanvas.getContext('2d');
  let ambientParticles = [];
  let burstParticles = [];

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [ambientCanvas, burstCanvas].forEach((canvas) => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }

  function initAmbientParticles() {
    const count = Math.min(20, Math.floor(window.innerWidth / 65));
    ambientParticles = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.4 + Math.random() * 2.2,
      vy: -0.14 - Math.random() * 0.24,
      vx: (Math.random() - 0.5) * 0.18,
      alpha: 0.12 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function spawnConfettiBurst(originX, originY, count = 36) {
    const colors = ['#ec6d96', '#f6d57a', '#8cb592', '#8db9e6', '#f5a98b'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 2.4 + Math.random() * 6.2;
      burstParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.8,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.16,
        color: colors[i % colors.length],
        shape: i % 3 === 0 ? 'ribbon' : i % 3 === 1 ? 'heart' : 'circle',
        life: 1,
        decay: 0.012 + Math.random() * 0.009,
        gravity: 0.14,
      });
    }
  }

  // Festive full-screen confetti rain & party poppers when candles are blown out!
  let confettiRainTimer = null;

  function startConfettiRain(durationMs = 3600) {
    const colors = ['#ec6d96', '#f6d57a', '#7cc7a2', '#7fb5e8', '#f59c7f', '#c792ea', '#fffdf7'];

    // Side party popper cannons from bottom-left & bottom-right
    const fireCannon = (fromLeft) => {
      const originX = fromLeft ? 30 : window.innerWidth - 30;
      const originY = window.innerHeight - 40;
      for (let i = 0; i < 42; i++) {
        const baseAngle = fromLeft ? -Math.PI * 0.34 : -Math.PI * 0.66;
        const angle = baseAngle + (Math.random() - 0.5) * 0.55;
        const speed = 9 + Math.random() * 9.5;
        burstParticles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 6 + Math.random() * 7,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.22,
          color: colors[i % colors.length],
          shape: i % 4 === 0 ? 'heart' : i % 2 === 0 ? 'ribbon' : 'circle',
          life: 1.25,
          decay: 0.008 + Math.random() * 0.005,
          gravity: 0.18,
        });
      }
    };

    fireCannon(true);
    fireCannon(false);

    // Continuous confetti shower from top of viewport
    const startTime = performance.now();
    if (confettiRainTimer) clearInterval(confettiRainTimer);

    const dropBatch = () => {
      if (performance.now() - startTime > durationMs) {
        clearInterval(confettiRainTimer);
        confettiRainTimer = null;
        return;
      }
      for (let i = 0; i < 8; i++) {
        burstParticles.push({
          x: Math.random() * window.innerWidth,
          y: -14 - Math.random() * 30,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 2.2 + Math.random() * 3.2,
          size: 6 + Math.random() * 6.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.18,
          color: colors[Math.floor(Math.random() * colors.length)],
          shape: i % 4 === 0 ? 'heart' : i % 2 === 0 ? 'ribbon' : 'circle',
          life: 1.4,
          decay: 0.0065 + Math.random() * 0.004,
          gravity: 0.045,
        });
      }
    };

    dropBatch();
    confettiRainTimer = window.setInterval(dropBatch, 110);
  }

  function drawMiniHeart(ctx, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.55;
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.1, -s * 1.35, 0, -s * 0.65);
    ctx.bezierCurveTo(s * 1.1, -s * 1.35, s, -s * 0.4, 0, s * 0.4);
    ctx.fill();
  }

  function animateCanvases() {
    ambientCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of ambientParticles) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.phase) * 0.12;
      p.phase += 0.014;
      if (p.y < -10) {
        p.y = window.innerHeight + 10;
        p.x = Math.random() * window.innerWidth;
      }
      const twinkle = 0.55 + 0.45 * Math.sin(p.phase * 1.5);
      ambientCtx.globalAlpha = p.alpha * twinkle;
      ambientCtx.fillStyle = '#e79ab3';
      ambientCtx.beginPath();
      ambientCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ambientCtx.fill();
    }
    ambientCtx.globalAlpha = 1;

    if (burstParticles.length > 0) {
      burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const b = burstParticles[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += b.gravity ?? 0.14;
        b.vx *= 0.988;
        b.rot += b.vrot;
        b.life -= b.decay;

        if (b.life <= 0 || b.y > window.innerHeight + 40) {
          burstParticles.splice(i, 1);
          continue;
        }

        burstCtx.save();
        burstCtx.globalAlpha = Math.min(1, Math.max(0, b.life));
        burstCtx.translate(b.x, b.y);
        burstCtx.rotate(b.rot);
        if (b.shape === 'heart') {
          drawMiniHeart(burstCtx, b.size, b.color);
        } else if (b.shape === 'ribbon') {
          burstCtx.fillStyle = b.color;
          burstCtx.fillRect(-b.size * 0.55, -b.size * 0.24, b.size * 1.1, b.size * 0.48);
        } else {
          burstCtx.fillStyle = b.color;
          burstCtx.beginPath();
          burstCtx.arc(0, 0, b.size * 0.36, 0, Math.PI * 2);
          burstCtx.fill();
        }
        burstCtx.restore();
      }
    } else {
      burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }

    requestAnimationFrame(animateCanvases);
  }

  resizeCanvases();
  initAmbientParticles();
  window.addEventListener('resize', () => {
    resizeCanvases();
    initAmbientParticles();
  });
  requestAnimationFrame(animateCanvases);

  /* ------------------------------------------------------------------------
     5. GIFT BOX UNWRAP INTERACTION (Cover -> Cake Section)
     ------------------------------------------------------------------------ */
  let hasUnwrapped = false;

  giftBtn.addEventListener('click', () => {
    if (hasUnwrapped) return;
    hasUnwrapped = true;

    const rect = giftBtn.getBoundingClientRect();
    spawnConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 40);

    giftBtn.classList.add('is-unwrapping');
    music.play();
    music.playSparkleChime();

    window.setTimeout(() => {
      coverSection.classList.add('is-opened');
      document.body.classList.remove('is-locked');
      mainContent.classList.add('is-visible');
      mainContent.setAttribute('aria-hidden', 'false');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 620);
  });

  /* ------------------------------------------------------------------------
     6. INTERACTIVE BLOW-THE-CANDLES CAKE
     ------------------------------------------------------------------------ */
  let litState = [true, true, true];
  let wishCompleted = false;

  function blowOutCandle(index) {
    if (!litState[index]) return;
    litState[index] = false;

    const btn = candleBtns[index];
    btn.classList.remove('is-lit');
    btn.classList.remove('is-smoking');
    void btn.offsetWidth;
    btn.classList.add('is-smoking');

    music.playSoftPop();
    checkAllCandlesOut();
  }

  function relightAllCandles() {
    litState = [true, true, true];
    wishCompleted = false;

    candleBtns.forEach((btn) => {
      btn.classList.remove('is-smoking');
      btn.classList.add('is-lit');
    });

    wishBtn.classList.remove('is-done');
    wishBtnLabel.textContent = 'Blow the candles';
    cakeSubtitle.textContent = 'Make a wish, then tap a flame or blow out the candles.';
    scrollCue.classList.remove('is-highlighted');
    music.playSoftPop();
  }

  function openWishPopup() {
    wishPopup.classList.add('is-open');
    wishPopup.setAttribute('aria-hidden', 'false');
  }

  function closeWishPopup() {
    wishPopup.classList.remove('is-open');
    wishPopup.setAttribute('aria-hidden', 'true');
  }

  wishPopupClose.addEventListener('click', closeWishPopup);
  wishPopupBackdrop.addEventListener('click', closeWishPopup);
  popupReadLetterBtn.addEventListener('click', () => {
    closeWishPopup();
    letterSection.scrollIntoView({ behavior: 'smooth' });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && wishPopup.classList.contains('is-open')) {
      closeWishPopup();
    }
  });

  function checkAllCandlesOut() {
    const remaining = litState.filter(Boolean).length;

    if (remaining > 0) {
      cakeSubtitle.textContent =
        remaining === 1
          ? 'One more candle to go...'
          : `${remaining} candles left — keep blowing!`;
      return;
    }

    if (!wishCompleted) {
      wishCompleted = true;
      wishBtn.classList.add('is-done');
      wishBtnLabel.textContent = 'Wish made';
      cakeSubtitle.textContent =
        'Your wish is out there — now scroll down for your letter.';
      scrollCue.classList.add('is-highlighted');

      startConfettiRain(3800);
      music.playSparkleChime();
      window.setTimeout(openWishPopup, 320);
    }
  }

  candleBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (litState[idx]) {
        blowOutCandle(idx);
      }
    });
  });

  wishBtn.addEventListener('click', () => {
    if (wishCompleted) {
      relightAllCandles();
      return;
    }

    // Sequentially blow out any remaining lit candles
    let delay = 0;
    litState.forEach((isLit, idx) => {
      if (isLit) {
        window.setTimeout(() => blowOutCandle(idx), delay);
        delay += 175;
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. SCROLL-TRIGGERED BIRTHDAY LETTER TYPEWRITER
     ------------------------------------------------------------------------ */
  let wordSpans = [];
  let typewriterStarted = false;

  function buildLetterDOM() {
    letterBody.innerHTML = '';
    wordSpans = [];

    LETTER_PARAGRAPHS.forEach((para) => {
      const pEl = document.createElement('p');
      pEl.className = 'letter-paragraph' + (para.signature ? ' is-signature' : '');

      const lines = para.text.split('\n');
      lines.forEach((line, lineIdx) => {
        const words = line.split(' ');
        words.forEach((word, wordIdx) => {
          const span = document.createElement('span');
          span.className = 'tw-word';
          span.textContent = word + (wordIdx < words.length - 1 ? ' ' : '');
          pEl.appendChild(span);
          wordSpans.push(span);
        });
        if (lineIdx < lines.length - 1) {
          pEl.appendChild(document.createElement('br'));
        }
      });

      letterBody.appendChild(pEl);
    });
  }

  function startLetterTypewriter() {
    if (typewriterStarted) return;
    typewriterStarted = true;

    let idx = 0;
    const revealNext = () => {
      if (idx >= wordSpans.length) return;
      wordSpans[idx].classList.add('is-shown');
      const txt = wordSpans[idx].textContent.trim();
      idx += 1;

      let delay = 48;
      if (/[.!?]$/.test(txt)) delay = 130;
      else if (/[,;:]$/.test(txt)) delay = 80;

      window.setTimeout(revealNext, delay);
    };

    window.setTimeout(revealNext, 260);
  }

  buildLetterDOM();

  const letterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          letterSection.classList.add('is-revealed');
          startLetterTypewriter();
          letterObserver.disconnect();
        }
      });
    },
    { threshold: 0.16 }
  );

  letterObserver.observe(letterSection);

  /* ------------------------------------------------------------------------
     8. INTERACTIVE 3D FLIP WISH CARDS
     ------------------------------------------------------------------------ */
  flipCards.forEach((card) => {
    card.addEventListener('click', () => {
      const flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
      music.playSoftPop();

      if (flipped) {
        const rect = card.getBoundingClientRect();
        spawnConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
      }
    });
  });
})();
