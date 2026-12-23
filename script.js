/* ==========================================================================
   JOYEUX NOËL TYRA — Interactions, Neige, Compte à rebours, Confettis & Lettre
   ========================================================================== */

(() => {
  'use strict';

  // Date cible officielle : 10 janvier 2027 à 00:00:00 (heure UTC+1 / WAT)
  const TARGET_ISO = '2027-01-10T00:00:00+01:00';
  const TARGET_TIMESTAMP = new Date(TARGET_ISO).getTime();

  // Permet un aperçu de test uniquement via ?preview=unlock (invisible dans l'interface)
  const urlParams = new URLSearchParams(window.location.search);
  const previewUnlocked = urlParams.get('preview') === 'unlock';

  function isGiftUnlocked() {
    if (previewUnlocked) return true;
    return Date.now() >= TARGET_TIMESTAMP;
  }

  /* ==================== 1. NEIGE LÉGÈRE SUR CANVAS ==================== */
  const snowCanvas = document.getElementById('snow-canvas');
  const snowCtx = snowCanvas ? snowCanvas.getContext('2d') : null;
  const snowToggleBtn = document.getElementById('snow-toggle');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let snowEnabled = !prefersReducedMotion;
  let snowflakes = [];
  let snowAnimId = null;

  function resizeCanvas(canvas) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createFlakes() {
    const count = window.innerWidth < 640 ? 46 : 78;
    snowflakes = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: 1.1 + Math.random() * 2.9,
      speedY: 0.45 + Math.random() * 1.15,
      speedX: (Math.random() - 0.5) * 0.45,
      swayAmp: 0.4 + Math.random() * 1.1,
      swayPhase: Math.random() * Math.PI * 2,
      opacity: 0.3 + Math.random() * 0.6,
      crystal: Math.random() > 0.82
    }));
  }

  function drawCrystal(ctx, x, y, r, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = `rgba(255, 250, 240, ${opacity})`;
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-r * 1.7, 0);
      ctx.lineTo(r * 1.7, 0);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
  }

  function renderSnow() {
    if (!snowCtx || !snowCanvas) return;
    snowCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (!snowEnabled) return;

    for (const f of snowflakes) {
      f.swayPhase += 0.012;
      f.y += f.speedY;
      f.x += f.speedX + Math.sin(f.swayPhase) * f.swayAmp * 0.35;

      if (f.y > window.innerHeight + 10) {
        f.y = -10;
        f.x = Math.random() * window.innerWidth;
      }
      if (f.x > window.innerWidth + 10) f.x = -10;
      if (f.x < -10) f.x = window.innerWidth + 10;

      if (f.crystal) {
        drawCrystal(snowCtx, f.x, f.y, f.radius, f.opacity);
      } else {
        snowCtx.beginPath();
        snowCtx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        snowCtx.fillStyle = `rgba(255, 250, 240, ${f.opacity})`;
        snowCtx.fill();
      }
    }

    snowAnimId = requestAnimationFrame(renderSnow);
  }

  if (snowCanvas && snowCtx) {
    resizeCanvas(snowCanvas);
    createFlakes();
    if (snowEnabled) {
      renderSnow();
    } else if (snowToggleBtn) {
      snowToggleBtn.setAttribute('aria-pressed', 'false');
    }
  }

  if (snowToggleBtn) {
    snowToggleBtn.addEventListener('click', () => {
      snowEnabled = !snowEnabled;
      snowToggleBtn.setAttribute('aria-pressed', String(snowEnabled));
      if (snowEnabled) {
        renderSnow();
      } else {
        if (snowAnimId) cancelAnimationFrame(snowAnimId);
        if (snowCtx) snowCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    });
  }

  /* ==================== 2. BOULE À NEIGE INTERACTIVE ==================== */
  const globeFlakesContainer = document.getElementById('globe-flakes');
  const snowglobeBtn = document.getElementById('snowglobe-btn');

  if (globeFlakesContainer) {
    for (let i = 0; i < 26; i++) {
      const flake = document.createElement('span');
      flake.className = 'globe-flake';
      flake.style.left = `${8 + Math.random() * 84}%`;
      flake.style.top = `${Math.random() * 35}%`;
      const size = 2 + Math.random() * 3.2;
      flake.style.width = `${size}px`;
      flake.style.height = `${size}px`;
      flake.style.setProperty('--dur', `${3 + Math.random() * 3.5}s`);
      flake.style.setProperty('--delay', `${-Math.random() * 5}s`);
      flake.style.setProperty('--drift', `${(Math.random() - 0.5) * 34}px`);
      globeFlakesContainer.appendChild(flake);
    }
  }

  if (snowglobeBtn) {
    snowglobeBtn.addEventListener('click', () => {
      snowglobeBtn.classList.remove('shaking');
      void snowglobeBtn.offsetWidth; // Force reflow
      snowglobeBtn.classList.add('shaking');
      setTimeout(() => snowglobeBtn.classList.remove('shaking'), 900);
    });
  }

  /* ==================== 3. PLEIN ÉCRAN VIDÉO ==================== */
  const videoEl = document.getElementById('santa-video');
  const fullscreenBtn = document.getElementById('fullscreen-btn');

  if (videoEl && fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      if (videoEl.requestFullscreen) {
        videoEl.requestFullscreen().catch(() => {});
      } else if (videoEl.webkitEnterFullscreen) {
        // Support iOS Safari
        videoEl.webkitEnterFullscreen();
      } else if (videoEl.webkitRequestFullscreen) {
        videoEl.webkitRequestFullscreen();
      }
    });
  }

  /* ==================== 4. COMPTE À REBOURS EN DIRECT ==================== */
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const statusEl = document.getElementById('countdown-status');

  function pad(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = previewUnlocked ? 0 : Math.max(0, TARGET_TIMESTAMP - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (daysEl) daysEl.textContent = pad(days);
    if (hoursEl) hoursEl.textContent = pad(hours);
    if (minutesEl) minutesEl.textContent = pad(minutes);
    if (secondsEl) secondsEl.textContent = pad(seconds);

    if (statusEl) {
      const dot = statusEl.querySelector('.status-dot');
      const textSpan = statusEl.querySelector('span:last-child');
      if (diff <= 0) {
        if (dot) dot.classList.add('ready');
        if (textSpan) {
          textSpan.textContent = 'C’est l’heure ! Le Père Noël a fini de digérer : ton bon cadeau est débloqué !';
        }
      } else {
        if (dot) dot.classList.remove('ready');
        if (textSpan) {
          textSpan.textContent = 'Statut actuel : le Père Noël digère tranquillement son eru sur le canapé…';
        }
      }
    }
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ==================== 5. COPIER LE CODE VIP ERU-2027 ==================== */
  const copyBtn = document.getElementById('copy-code-btn');
  const vipCodeEl = document.getElementById('vip-code');

  if (copyBtn && vipCodeEl) {
    copyBtn.addEventListener('click', async () => {
      const code = vipCodeEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(code);
        copyBtn.textContent = 'Copié ✓';
      } catch {
        const tempInput = document.createElement('input');
        tempInput.value = code;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
        copyBtn.textContent = 'Copié ✓';
      }
      setTimeout(() => {
        copyBtn.textContent = 'Copier';
      }, 2200);
    });
  }

  /* ==================== 6. CONFETTIS + DÉBLOCAGE 15 000 FCFA ==================== */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  let confettiPieces = [];
  let confettiAnimId = null;

  function launchConfetti() {
    if (!confettiCanvas || !confettiCtx) return;
    resizeCanvas(confettiCanvas);

    const colors = ['#f6e6be', '#e7c068', '#c89738', '#cc2229', '#1b6b45', '#ffffff'];
    confettiPieces = [];

    for (let i = 0; i < 160; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = 7 + Math.random() * 11;
      confettiPieces.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.55 + (Math.random() - 0.5) * 60,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 4,
        vy: Math.sin(angle) * speed - Math.random() * 3,
        size: 6 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        gravity: 0.24 + Math.random() * 0.12,
        drag: 0.985,
        opacity: 1
      });
    }

    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

    function animateConfetti() {
      confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let active = 0;

      for (const p of confettiPieces) {
        p.vx *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;

        if (p.y > window.innerHeight + 30) {
          p.opacity -= 0.04;
        }

        if (p.opacity > 0) {
          active++;
          confettiCtx.save();
          confettiCtx.translate(p.x, p.y);
          confettiCtx.rotate((p.rotation * Math.PI) / 180);
          confettiCtx.globalAlpha = Math.max(0, p.opacity);
          confettiCtx.fillStyle = p.color;
          confettiCtx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
          confettiCtx.restore();
        }
      }

      if (active > 0) {
        confettiAnimId = requestAnimationFrame(animateConfetti);
      } else {
        confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }

    animateConfetti();
  }

  const unlockBtn = document.getElementById('unlock-btn');
  const unlockFeedback = document.getElementById('unlock-feedback');
  const feedbackIcon = document.getElementById('feedback-icon');
  const feedbackTitle = document.getElementById('feedback-title');
  const feedbackText = document.getElementById('feedback-text');

  const funnySubNotes = [
    'Les rennes viennent de vérifier : il est toujours calé sur le canapé avec un verre d’eau fraîche. Rendez-vous le 10 janvier 2027 à 00h00 (WAT) !',
    'Même les lutins n’arrivent pas à refermer son manteau rouge pour aller faire le dépôt. Reviens le 10 janvier 2027 avec ton code ERU-2027 !',
    'Alerte du Pôle Nord : tentative d’accès anticipé détectée ! Garde bien ton code VIP ERU-2027 au chaud jusqu’au 10 janvier 2027.'
  ];
  let earlyClicks = 0;

  if (unlockBtn && unlockFeedback) {
    unlockBtn.addEventListener('click', () => {
      unlockFeedback.hidden = false;

      if (isGiftUnlocked()) {
        unlockFeedback.classList.add('unlocked');
        if (feedbackIcon) feedbackIcon.textContent = '🎉';
        if (feedbackTitle) {
          feedbackTitle.textContent = 'Félicitations Tyra ! Tes 15 000 FCFA sont débloqués !';
        }
        if (feedbackText) {
          feedbackText.textContent =
            'Le Père Noël a enfin digéré son eru ! Montre le code VIP ERU-2027 pour déclencher ton dépôt tiguinling de 15 000 FCFA sur le compte de Maryella — à toi les habits, chaussures, cadeaux et le farotage !';
        }
        launchConfetti();
      } else {
        unlockFeedback.classList.remove('unlocked');
        unlockBtn.classList.remove('wiggle');
        void unlockBtn.offsetWidth;
        unlockBtn.classList.add('wiggle');

        if (feedbackIcon) feedbackIcon.textContent = '🍲';
        if (feedbackTitle) {
          feedbackTitle.textContent = 'Patience Tyra, le Père Noël digère encore son eru !';
        }
        if (feedbackText) {
          feedbackText.textContent = funnySubNotes[earlyClicks % funnySubNotes.length];
        }
        earlyClicks++;
      }

      unlockFeedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  /* ==================== 7. ENVELOPPE & LETTRE DU PÈRE NOËL ==================== */
  const envelopeEl = document.getElementById('christmas-envelope');
  const envelopeWrapper = document.getElementById('envelope-wrapper');
  const envelopeStage = document.getElementById('envelope-stage');
  const openLetterBtn = document.getElementById('open-letter-btn');
  const closeLetterBtn = document.getElementById('close-letter-btn');
  const letterPaperWrap = document.getElementById('letter-paper-wrap');

  let letterAnimating = false;

  function openLetter() {
    if (letterAnimating || !envelopeEl || !envelopeWrapper || !envelopeStage || !letterPaperWrap) {
      return;
    }
    letterAnimating = true;
    envelopeEl.classList.add('is-opening');

    setTimeout(() => {
      envelopeWrapper.classList.add('fading-out');
    }, 680);

    setTimeout(() => {
      envelopeStage.hidden = true;
      letterPaperWrap.hidden = false;
      letterPaperWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
      letterAnimating = false;
    }, 1050);
  }

  function closeLetter() {
    if (letterAnimating || !envelopeEl || !envelopeWrapper || !envelopeStage || !letterPaperWrap) {
      return;
    }
    letterPaperWrap.hidden = true;
    envelopeEl.classList.remove('is-opening');
    envelopeWrapper.classList.remove('fading-out');
    envelopeStage.hidden = false;
    envelopeStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  if (openLetterBtn) {
    openLetterBtn.addEventListener('click', openLetter);
  }

  if (envelopeEl) {
    envelopeEl.addEventListener('click', openLetter);
    envelopeEl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLetter();
      }
    });
  }

  if (closeLetterBtn) {
    closeLetterBtn.addEventListener('click', closeLetter);
  }

  /* ==================== 8. RÉVÉLATION DOUCE AU SCROLL ==================== */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ==================== REDIMENSIONNEMENT ==================== */
  window.addEventListener('resize', () => {
    if (snowCanvas) {
      resizeCanvas(snowCanvas);
      createFlakes();
    }
    if (confettiCanvas) {
      resizeCanvas(confettiCanvas);
    }
  });
})();
