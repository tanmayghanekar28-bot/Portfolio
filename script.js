document.documentElement.classList.add('js');
document.body.classList.add('is-starting');

(function () {
  const $ = id => document.getElementById(id);
  const body = document.body;
  // Always run the portfolio's requested 3D laptop & stage transitions smoothly.
  const RM = false;
  const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
  const EASE_LID_OPEN = 'cubic-bezier(0.22, 0.72, 0.14, 1)';
  const EASE_LID_CLOSE = 'cubic-bezier(0.55, 0, 0.75, 0.2)';
  const isMobile = () => innerWidth <= 820;

  const CASES = [
    {
      title: 'ASVAT',
      rows: ['AI AUTOMATION', 'PUBLISHED IJPREMS', '2024'],
      key: '// asvat platform',
      desc: '— an AI-powered customer service platform integrating customer communication, task management, and product showcasing into a single system.',
      actionLabel: 'Read Paper PDF ↗',
      actionHref: 'https://www.ijprems.com/uploadedfiles/paper/issue_10_october_2024/36464/final/fin_ijprems1730035201.pdf'
    },
    {
      title: 'MANOBHAV AI',
      rows: ['NLP & SENTIMENT', 'FEEDBACK PREDICTOR', '2025'],
      key: '// manobhav & akashwani',
      desc: '— AI-based feedback analysis using Natural Language Processing (NLP) and sentiment analysis to predict opinions from textual data. Type inside the laptop to test it.',
      actionLabel: 'Focus Analyzer',
      actionFocus: 'nlpInput'
    },
    {
      title: 'SMART WATER',
      rows: ['IoT MONITORING', 'AUTO BILLING SYSTEM', '2025'],
      key: '// smart water meter',
      desc: '— IoT-based smart water monitoring and automated billing system tracking real-time consumption and generating digital bills to reduce manual effort.',
      actionLabel: 'Simulate Leak',
      actionLeak: true
    }
  ];

  let mode = 'hero';
  let idx = 0;
  let busy = false;
  let badgeRaf = null;
  let badgeState = {
    angle: 0,
    vel: 0,
    cardAngle: 0,
    cardVel: 0,
    time: 0,
    lastTs: 0,
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    dragAngle: 0,
    lastDragX: 0,
    lastDragTs: 0
  };

  /* ==================== RESPONSIVE SCALING ==================== */
  function setUnit() {
    if (!isMobile()) {
      document.documentElement.style.setProperty('--n', Math.min(innerWidth / 1440, innerHeight / 900) + 'px');
      fitHero();
    } else {
      document.documentElement.style.removeProperty('--n');
      const hi = $('heroInner');
      hi.style.transform = '';
      $('wm').style.left = '';
      $('wm').style.width = '';
      $('badge').style.left = '';
      $('badge').style.top = '';
    }
  }

  function fitHero() {
    if (isMobile()) return;
    const W = innerWidth;
    const H = innerHeight;
    const cover = Math.max(W / 1440, H / 810);
    const s = Math.min(cover, Math.max(W / 1440, H / 810));
    const x = (W - 1440 * s) / 2;
    const y = H - 810 * s;
    const hi = $('heroInner');
    hi.style.transform = `translate(${x}px, ${Math.min(0, y)}px) scale(${s})`;
    // Keep wordmark & lanyard cleanly inside visible horizontal bounds
    const vl = Math.max(0, -x / s);
    const vr = Math.min(1440, (W - x) / s);
    const pad = 26 / s;
    const wm = $('wm');
    wm.style.left = (vl + pad * 0.4) + 'px';
    wm.style.width = (vr - vl - pad * 0.8) + 'px';
    $('badge').style.left = Math.min(1030, vr - pad - 284) + 'px';
    const vb = Math.min(810, (H - Math.min(0, y)) / s);
    $('badge').style.top = Math.min(-14, vb - 620) + 'px';
  }

  addEventListener('resize', () => {
    setUnit();
    if (idx === 2) resizeWaterCanvas();
  });
  setUnit();

  /* ==================== ENTRANCE CHOREOGRAPHY ==================== */
  /* ==================== MOVING LANYARD ID CARD PHYSICS ==================== */
  function stepBadge(ts) {
    badgeRaf = requestAnimationFrame(stepBadge);
    const swingEl = $('badgeSwing');
    const cardEl = $('badgeCard');
    if (!swingEl || !cardEl) return;

    const dt = badgeState.lastTs ? Math.min(0.05, (ts - badgeState.lastTs) / 1000) : 0.016;
    badgeState.lastTs = ts;

    if (mode !== 'hero') return;

    badgeState.time += dt;
    const t = badgeState.time;

    if (!badgeState.dragging) {
      // Gentle natural breeze target keeps the ID card visibly swaying at all times
      const breeze = Math.sin(t * 1.45) * 5.2 + Math.sin(t * 0.68 + 1.1) * 1.8;
      // Primary lanyard pendulum spring-damper
      const k = 12.5;
      const damp = 2.6;
      const acc = (breeze - badgeState.angle) * k - badgeState.vel * damp;
      badgeState.vel += acc * dt;
      badgeState.angle += badgeState.vel * dt;

      // Secondary swivel-clasp dangle driven by lanyard acceleration
      const cardTarget = -acc * 0.055 + Math.sin(t * 1.45 - 0.85) * 2.2;
      const cAcc = (cardTarget - badgeState.cardAngle) * 22 - badgeState.cardVel * 4.2;
      badgeState.cardVel += cAcc * dt;
      badgeState.cardAngle += badgeState.cardVel * dt;
    } else {
      const targetCard = Math.max(-10, Math.min(10, -badgeState.vel * 0.09));
      badgeState.cardAngle += (targetCard - badgeState.cardAngle) * Math.min(1, dt * 14);
    }

    const totalRot = badgeState.angle;
    const bobY = Math.abs(Math.sin(totalRot * Math.PI / 180)) * -6;
    const tiltY = totalRot * 1.15;
    const sheenX = 50 + totalRot * 3.8;

    swingEl.style.transform = `rotate(${totalRot.toFixed(2)}deg) translateY(${bobY.toFixed(2)}px)`;
    cardEl.style.transform = `rotate(${badgeState.cardAngle.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
    cardEl.style.setProperty('--sheen-x', `${Math.max(-20, Math.min(120, sheenX)).toFixed(1)}%`);
  }

  function startSway() {
    if (badgeRaf) return;
    badgeState.lastTs = 0;
    badgeRaf = requestAnimationFrame(stepBadge);
  }

  function stopSway() {
    if (badgeRaf) {
      cancelAnimationFrame(badgeRaf);
      badgeRaf = null;
    }
    badgeState.lastTs = 0;
  }

  function impulseBadge(strength) {
    badgeState.vel += strength;
    badgeState.cardVel -= strength * 0.45;
  }

  function entrance() {
    if (body.dataset.in) return;
    body.dataset.in = '1';
    body.classList.remove('is-starting');
    const show = el => el.classList.remove('pre');
    const preEls = [...document.querySelectorAll('.pre')];
    if (RM) { preEls.forEach(show); startSway(); return; }

    const anim = (el, kf, o) => {
      show(el);
      return el.animate(kf, Object.assign({ fill: 'both', easing: EASE }, o));
    };

    ['navProfile', 'navWork', 'navPaper', 'navCerts', 'navResume', 'navContact'].forEach((id, i) => {
      anim($(id),
        [{ opacity: 0, transform: 'translateY(-36px) rotate(-4deg)' }, { opacity: 1, transform: 'none' }],
        { duration: 900, delay: 120 + i * 85, easing: 'cubic-bezier(0.3, 1.45, 0.5, 1)' }
      );
    });

    anim($('wm'),
      [{ opacity: 0, transform: 'translateY(48px)', clipPath: 'inset(100% 0 0 0)' }, { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)' }],
      { duration: 1400, delay: 360 }
    );

    anim($('portrait'),
      [{ opacity: 0, transform: 'translateY(38px) scale(0.97)' }, { opacity: 1, transform: 'none' }],
      { duration: 1300, delay: 700 }
    );

    anim($('script'),
      [{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0% 0 0)' }],
      { duration: 1150, delay: 1120, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' }
    );

    anim($('subline'),
      [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }],
      { duration: 1050, delay: 1420 }
    );

    const bEl = $('badge');
    anim(bEl,
      [
        { opacity: 0, transform: 'translateY(-90%) rotate(7deg)' },
        { opacity: 1, transform: 'translateY(0) rotate(-2.5deg)', offset: 0.62 },
        { opacity: 1, transform: 'rotate(1.4deg)', offset: 0.82 },
        { opacity: 1, transform: 'rotate(0deg)' }
      ],
      { duration: 1700, delay: 1580 }
    ).finished.then(() => {
      impulseBadge(-22);
      startSway();
    });

    anim($('hintBtn'), [{ opacity: 0 }, { opacity: 0.88 }], { duration: 750, delay: 2280 });
  }

  // Kick off entrance cleanly
  Promise.race([
    Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      new Promise(r => {
        const img = $('portrait');
        if (img.complete) r(); else { img.onload = r; img.onerror = r; }
      })
    ]),
    new Promise(r => setTimeout(r, 1200))
  ]).then(() => requestAnimationFrame(entrance));
  setTimeout(entrance, 1800);

  /* ==================== SMOOTH INERTIAL POINTER PARALLAX ==================== */
  const parallax = { tx: 0, ty: 0, cx: 0, cy: 0, active: false };
  addEventListener('pointermove', e => {
    if (isMobile() || anyModalOpen()) return;
    parallax.tx = (e.clientX / innerWidth - 0.5) * 2;
    parallax.ty = (e.clientY / innerHeight - 0.5) * 2;
    parallax.active = true;
  }, { passive: true });
  addEventListener('pointerleave', () => {
    parallax.tx = 0;
    parallax.ty = 0;
  }, { passive: true });

  function stepParallax() {
    requestAnimationFrame(stepParallax);
    if (isMobile() || anyModalOpen() || busy) return;
    const ease = 0.065;
    parallax.cx += (parallax.tx - parallax.cx) * ease;
    parallax.cy += (parallax.ty - parallax.cy) * ease;
    const nx = parallax.cx;
    const ny = parallax.cy;
    if (Math.abs(nx) < 0.0005 && Math.abs(ny) < 0.0005 && !parallax.active) return;

    if (mode === 'hero') {
      $('portraitWrap').style.transform = `translate3d(calc(-50% + ${(nx * -10).toFixed(2)}px), ${(ny * -4).toFixed(2)}px, 0)`;
      $('wm').style.transform = `translate3d(${(nx * 8).toFixed(2)}px, ${(ny * 3).toFixed(2)}px, 0)`;
    } else if (mode === 'case') {
      const rig = $('laptopRig');
      if (!rig.classList.contains('is-animating')) {
        rig.style.transform = `rotateY(${(nx * 2.4).toFixed(3)}deg) rotateX(${(ny * -1.6).toFixed(3)}deg)`;
      }
    } else if (mode === 'paper') {
      const rig = $('paperRig');
      if (!rig.classList.contains('is-animating')) {
        rig.style.transform = `rotateY(${(nx * 1.9).toFixed(3)}deg) rotateX(${(ny * -1.3).toFixed(3)}deg)`;
      }
    }
  }
  requestAnimationFrame(stepParallax);

  // Interactive lanyard ID card: hover push, drag-and-release swing, click to open profile
  const badgeCardEl = $('badgeCard');
  badgeCardEl.addEventListener('pointerenter', e => {
    if (mode !== 'hero' || badgeState.dragging) return;
    const rect = badgeCardEl.getBoundingClientRect();
    const fromLeft = e.clientX < rect.left + rect.width / 2;
    impulseBadge(fromLeft ? 34 : -34);
  });

  badgeCardEl.addEventListener('pointerdown', e => {
    if (mode !== 'hero' || e.button !== 0) return;
    badgeState.dragging = true;
    badgeState.moved = false;
    badgeState.startX = e.clientX;
    badgeState.startY = e.clientY;
    badgeState.lastDragX = e.clientX;
    badgeState.lastDragTs = performance.now();
    badgeState.dragAngle = badgeState.angle;
    badgeCardEl.classList.add('dragging');
    badgeCardEl.setPointerCapture(e.pointerId);
    startSway();
  });

  badgeCardEl.addEventListener('pointermove', e => {
    if (!badgeState.dragging) return;
    const dx = e.clientX - badgeState.startX;
    const dy = e.clientY - badgeState.startY;
    if (Math.hypot(dx, dy) > 6) badgeState.moved = true;

    const now = performance.now();
    const dt = Math.max(8, now - badgeState.lastDragTs) / 1000;
    const nextAngle = Math.max(-28, Math.min(28, badgeState.dragAngle - dx * 0.14));
    badgeState.vel = (nextAngle - badgeState.angle) / dt;
    badgeState.angle = nextAngle;
    badgeState.lastDragX = e.clientX;
    badgeState.lastDragTs = now;
  });

  function endBadgeDrag(e) {
    if (!badgeState.dragging) return;
    badgeState.dragging = false;
    badgeCardEl.classList.remove('dragging');
    if (e && badgeCardEl.hasPointerCapture && badgeCardEl.hasPointerCapture(e.pointerId)) {
      badgeCardEl.releasePointerCapture(e.pointerId);
    }
    badgeState.vel = Math.max(-95, Math.min(95, badgeState.vel * 0.55));
    if (!badgeState.moved) openModal('modalProfile');
  }

  badgeCardEl.addEventListener('pointerup', endBadgeDrag);
  badgeCardEl.addEventListener('pointercancel', endBadgeDrag);
  badgeCardEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal('modalProfile'); }
  });

  /* ==================== CASE UI & TRANSITIONS ==================== */
  function clearElAnimations(...els) {
    els.forEach(el => {
      if (el && el.getAnimations) el.getAnimations().forEach(a => a.cancel());
    });
  }

  function exitHeroLayers(D) {
    stopSway();
    const exitOpt = { duration: 760 * D, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'forwards' };
    clearElAnimations($('wm'), $('script'), $('subline'), $('portraitWrap'), $('badge'));
    $('wm').animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-64px) scale(0.97)' }], exitOpt);
    $('script').animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-26px) rotate(-4deg)' }], exitOpt);
    $('subline').animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(24px)' }], exitOpt);
    $('portraitWrap').animate(
      [
        { opacity: 1, transform: 'translateX(-50%) scale(1)' },
        { opacity: 0, transform: 'translateX(-50%) scale(1.16) translateY(34px)' }
      ],
      { duration: 860 * D, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' }
    );
    $('badge').animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-100%) rotate(-6deg)' }], exitOpt);
  }

  function enterHeroLayers(D) {
    clearElAnimations($('wm'), $('script'), $('subline'), $('portraitWrap'), $('badge'));
    const inOpt = { duration: 1120 * D, easing: EASE, fill: 'both' };
    const wmAnim = $('wm').animate([{ opacity: 0, transform: 'translateY(42px)' }, { opacity: 1, transform: 'none' }], inOpt);
    const ptAnim = $('portraitWrap').animate(
      [{ opacity: 0, transform: 'translateX(-50%) scale(1.1) translateY(24px)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }],
      { duration: 1260 * D, easing: EASE, fill: 'both' }
    );
    const scAnim = $('script').animate([{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0% 0 0)' }], Object.assign({}, inOpt, { delay: 240 * D }));
    const slAnim = $('subline').animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], Object.assign({}, inOpt, { delay: 320 * D }));
    const bEl = $('badge');
    const bAnim = bEl.animate(
      [
        { opacity: 0, transform: 'translateY(-95%) rotate(7deg)' },
        { opacity: 1, transform: 'translateY(0) rotate(-2.5deg)', offset: 0.68 },
        { opacity: 1, transform: 'rotate(0deg)' }
      ],
      { duration: 1480 * D, delay: 140 * D, easing: EASE, fill: 'both' }
    );
    return Promise.all([wmAnim.finished, ptAnim.finished, scAnim.finished, slAnim.finished, bAnim.finished]).then(() => {
      clearElAnimations($('wm'), $('script'), $('subline'), $('portraitWrap'), $('badge'));
      impulseBadge(-22);
      startSway();
    });
  }

  /* ==================== CONTINUOUS SPRING CURVES FOR 120FPS LAPTOP ==================== */
  // Smooth damped-spring step response (0 -> 1 with soft natural overshoot)
  function dampedSpring(u, damping = 0.72, freq = 6.2) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const wd = freq * Math.sqrt(Math.max(0.01, 1 - damping * damping));
    const decay = Math.exp(-damping * freq * u);
    const val = 1 - decay * (Math.cos(wd * u) + (damping * freq / wd) * Math.sin(wd * u));
    return val;
  }

  function easeInOutSine(u) {
    return 0.5 * (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, u))));
  }

  function easeOutQuint(u) {
    const t = 1 - Math.max(0, Math.min(1, u));
    return 1 - t * t * t * t * t;
  }

  function buildRigOpenKeyframes(steps = 28) {
    const kf = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const e = dampedSpring(u, 0.78, 5.4);
      const y = 94 * (1 - e);
      const s = 0.76 + 0.24 * e;
      const rx = -18 * (1 - e);
      kf.push({
        offset: u,
        transform: `translate3d(0, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)}) rotateX(${rx.toFixed(2)}deg)`
      });
    }
    kf[kf.length - 1].transform = 'translate3d(0, 0px, 0) scale(1) rotateX(0deg)';
    return kf;
  }

  function buildLidOpenKeyframes(steps = 32) {
    const kf = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      // Gently stay closed first 18%, then unfold smoothly on a damped spring curve
      let deg;
      if (u < 0.18) {
        const w = easeInOutSine(u / 0.18);
        deg = -102 + 7 * w;
      } else {
        const v = (u - 0.18) / 0.82;
        const s = dampedSpring(v, 0.72, 6.2);
        deg = -95 * (1 - s);
      }
      kf.push({
        offset: u,
        transform: `rotateX(${deg.toFixed(2)}deg)`
      });
    }
    kf[kf.length - 1].transform = 'rotateX(0deg)';
    return kf;
  }

  function buildLidCloseKeyframes(steps = 20) {
    const kf = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const e = u * u * (2.2 - 1.2 * u);
      const deg = -96 * Math.min(1, e);
      kf.push({ offset: u, transform: `rotateX(${deg.toFixed(2)}deg)` });
    }
    kf[kf.length - 1].transform = 'rotateX(-96deg)';
    return kf;
  }

  async function openLaptopEntrance(stageEl, rigEl, powerEl, { fromHero = false } = {}) {
    const D = 1;
    const lid = rigEl.querySelector('.laptop-lid');
    const sheen = rigEl.querySelector('.lid-back-sheen');
    const deckGlow = rigEl.querySelector('.laptop-deck-glow');
    clearElAnimations(stageEl, rigEl, lid, sheen, powerEl, deckGlow);
    rigEl.classList.add('is-animating');
    parallax.cx = 0;
    parallax.cy = 0;
    stageEl.style.opacity = '1';
    stageEl.style.visibility = 'visible';

    // Animate opacity on stageEl ONLY so rigEl stays at opacity:1 and preserves 3D space!
    const baseDelay = fromHero ? 160 : 80;
    const stageMotion = stageEl.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 720 * D, delay: baseDelay * D, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)', fill: 'both' }
    );
    const rigMotion = rigEl.animate(buildRigOpenKeyframes(28), {
      duration: (fromHero ? 2200 : 1960) * D,
      delay: baseDelay * D,
      easing: 'linear',
      fill: 'both'
    });
    const lidMotion = lid.animate(buildLidOpenKeyframes(32), {
      duration: (fromHero ? 2420 : 2140) * D,
      delay: (baseDelay + 120) * D,
      easing: 'linear',
      fill: 'both'
    });
    const anims = [stageMotion.finished, rigMotion.finished, lidMotion.finished];

    if (sheen) {
      anims.push(sheen.animate(
        [
          { transform: 'translate3d(-55%, 0, 0)', opacity: 0.65 },
          { transform: 'translate3d(42%, 0, 0)', opacity: 1 },
          { transform: 'translate3d(76%, 0, 0)', opacity: 0.12 }
        ],
        { duration: 1700 * D, delay: (baseDelay + 160) * D, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', fill: 'both' }
      ).finished);
    }

    if (powerEl) {
      const powerKf = [];
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const wake = u < 0.28 ? 0 : easeInOutSine((u - 0.28) / 0.72);
        powerKf.push({ offset: u, opacity: Number((1 - wake).toFixed(3)) });
      }
      anims.push(powerEl.animate(powerKf, {
        duration: (fromHero ? 2180 : 1940) * D,
        delay: (baseDelay + 180) * D,
        easing: 'linear',
        fill: 'both'
      }).finished);
    }

    if (deckGlow) {
      anims.push(deckGlow.animate(
        [{ opacity: 0 }, { opacity: 0.85 }],
        { duration: 1450 * D, delay: (baseDelay + 620) * D, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)', fill: 'both' }
      ).finished);
    }

    await Promise.all(anims);
    clearElAnimations(stageEl, rigEl, lid, sheen, powerEl, deckGlow);
    rigEl.style.transform = '';
    lid.style.transform = '';
    if (powerEl) powerEl.style.opacity = '0';
    rigEl.classList.remove('is-animating');
  }

  async function closeLaptopExit(stageEl, rigEl, powerEl) {
    const D = 1;
    const lid = rigEl.querySelector('.laptop-lid');
    const deckGlow = rigEl.querySelector('.laptop-deck-glow');
    clearElAnimations(stageEl, rigEl, lid, powerEl, deckGlow);
    rigEl.classList.add('is-animating');

    // Animate opacity on stageEl ONLY so the 3D lid folding shut stays true 3D!
    const anims = [];
    if (powerEl) {
      anims.push(powerEl.animate(
        [{ opacity: 0 }, { opacity: 0.92 }],
        { duration: 480 * D, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
      ).finished);
    }
    if (deckGlow) {
      anims.push(deckGlow.animate(
        [{ opacity: 0.78 }, { opacity: 0 }],
        { duration: 440 * D, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
      ).finished);
    }
    anims.push(lid.animate(buildLidCloseKeyframes(20), {
      duration: 940 * D,
      easing: 'linear',
      fill: 'forwards'
    }).finished);
    anims.push(rigEl.animate(
      [
        { transform: 'translate3d(0, 0px, 0) scale(1) rotateX(0deg)' },
        { transform: 'translate3d(0, 74px, 0) scale(0.79) rotateX(-15deg)' }
      ],
      { duration: 960 * D, delay: 160 * D, easing: 'cubic-bezier(0.48, 0, 0.72, 0.2)', fill: 'forwards' }
    ).finished);
    anims.push(stageEl.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 640 * D, delay: 480 * D, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
    ).finished);

    await Promise.all(anims);
    clearElAnimations(stageEl, rigEl, lid, powerEl, deckGlow);
    stageEl.style.opacity = '0';
    stageEl.style.visibility = '';
    rigEl.style.transform = '';
    lid.style.transform = '';
    if (powerEl) powerEl.style.opacity = '0';
    rigEl.classList.remove('is-animating');
  }

  function animateSideUIIn(ticketEl, descEl, first, D) {
    clearElAnimations(ticketEl, ...descEl.children);
    ticketEl.animate(
      [
        { opacity: 0, transform: 'translateY(-54px) rotate(-5.5deg)' },
        { opacity: 1, transform: 'translateY(5px) rotate(1.2deg)', offset: 0.72 },
        { opacity: 1, transform: 'none' }
      ],
      { duration: 1020 * D, delay: first ? 180 * D : 40 * D, easing: EASE, fill: 'both' }
    );
    [...descEl.children].forEach((el, k) => {
      el.animate(
        [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
        { duration: 780 * D, delay: (first ? 240 : 80) * D + k * 95 * D, easing: EASE, fill: 'both' }
      );
    });
  }

  function animateSideUIOut(ticketEl, descEl, D) {
    const t = ticketEl.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-40px) rotate(4deg)' }],
      { duration: 480 * D, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'both' }
    );
    [...descEl.children].forEach((el, k) => {
      el.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }],
        { duration: 360 * D, delay: k * 45 * D, easing: 'ease-in', fill: 'both' }
      );
    });
    return t.finished;
  }

  function fillCase(i, dir = 0) {
    const c = CASES[i];
    $('tTitle').textContent = c.title;
    $('tR1').textContent = c.rows[0];
    $('tR2').textContent = c.rows[1];
    $('tR3').textContent = c.rows[2];
    $('dKey').textContent = c.key;
    $('dText').textContent = c.desc;
    $('dNum').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(CASES.length).padStart(2, '0');
    $('prevBtn').classList.toggle('dim', i === 0);

    const act = $('dAction');
    act.textContent = c.actionLabel;
    if (c.actionHref) {
      act.href = c.actionHref;
      act.target = '_blank';
      act.rel = 'noopener noreferrer';
      act.onclick = null;
    } else if (c.actionFocus) {
      act.href = '#';
      act.removeAttribute('target');
      act.onclick = e => {
        e.preventDefault();
        const inp = $(c.actionFocus);
        if (inp) { inp.focus(); inp.select(); }
      };
    } else if (c.actionLeak) {
      act.href = '#';
      act.removeAttribute('target');
      act.onclick = e => {
        e.preventDefault();
        setWaterMode(waterMode === 'leak' ? 'normal' : 'leak');
      };
    }

    document.querySelectorAll('.case-tab[data-case]').forEach((t, k) => t.classList.toggle('active', k === i));
    document.querySelectorAll('.app-slide').forEach((s, k) => {
      const wasActive = s.classList.contains('active');
      s.classList.remove('exit-left', 'exit-right');
      if (wasActive && k !== i && dir !== 0) {
        s.classList.add(dir > 0 ? 'exit-left' : 'exit-right');
        setTimeout(() => s.classList.remove('exit-left', 'exit-right'), 820);
      }
      s.classList.toggle('active', k === i);
    });
    if (i === 2) setTimeout(resizeWaterCanvas, 80);
  }

  function caseIn(i, first, dir = 0) {
    fillCase(i, dir);
    animateSideUIIn($('ticket'), $('desc'), first, RM ? 0 : 1);
  }

  function caseOut() {
    return animateSideUIOut($('ticket'), $('desc'), RM ? 0 : 1);
  }

  function paperUIIn(first) {
    animateSideUIIn($('paperTicket'), $('paperDesc'), first, RM ? 0 : 1);
  }

  function paperUIOut() {
    return animateSideUIOut($('paperTicket'), $('paperDesc'), RM ? 0 : 1);
  }

  async function certsOut(D) {
    const el = $('certsStage');
    clearElAnimations(el);
    await el.animate(
      [{ opacity: 1, transform: 'translateY(0) scale(1)' }, { opacity: 0, transform: 'translateY(34px) scale(0.965)' }],
      { duration: 640 * D, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'forwards' }
    ).finished;
    clearElAnimations(el);
    el.style.opacity = '';
  }

  async function certsIn(D) {
    const el = $('certsStage');
    const head = el.querySelector('.certs-head');
    const marquee = $('certMarquee');
    clearElAnimations(el, head, marquee);
    const anims = [
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 760 * D, easing: 'ease-out', fill: 'both' }).finished,
      head.animate([{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 1080 * D, delay: 120 * D, easing: EASE, fill: 'both' }).finished,
      marquee.animate([{ opacity: 0, transform: 'translateY(42px) scale(0.98)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 1260 * D, delay: 260 * D, easing: EASE, fill: 'both' }).finished
    ];
    await Promise.all(anims);
    clearElAnimations(el, head, marquee);
  }

  async function toCase(targetIdx = 0) {
    if (busy) return;
    if (mode === 'case') {
      if (targetIdx !== idx) return swapTo(targetIdx);
      return;
    }
    busy = true;
    const prevMode = mode;
    const fromHero = prevMode === 'hero';
    const D = RM ? 0 : 1;
    playSceneWipe();

    try {
      closeAllModals();
      if (fromHero) {
        exitHeroLayers(D);
      } else if (prevMode === 'paper') {
        await Promise.all([
          paperUIOut(),
          closeLaptopExit($('paperStage'), $('paperRig'), $('paperScreenPower'))
        ]);
      } else if (prevMode === 'certs') {
        await certsOut(D);
      }

      idx = targetIdx;
      fillCase(idx, 0);
      updateStageClasses('');
      body.classList.add('diving');

      await openLaptopEntrance($('laptopStage'), $('laptopRig'), $('screenPower'), { fromHero });

      mode = 'case';
      updateStageClasses('case');
      $('screenFlash').animate([{ opacity: 0 }, { opacity: 0.34 }, { opacity: 0 }], { duration: 720 * D, easing: 'ease-out' });
      caseIn(idx, true, 0);
    } finally {
      setTimeout(() => { busy = false; }, 320 * D);
    }
  }

  async function toHero() {
    if (busy || mode === 'hero') return;
    busy = true;
    const prevMode = mode;
    const D = RM ? 0 : 1;
    playSceneWipe();

    try {
      closeAllModals();
      if (prevMode === 'case') {
        await Promise.all([
          caseOut(),
          closeLaptopExit($('laptopStage'), $('laptopRig'), $('screenPower'))
        ]);
      } else if (prevMode === 'paper') {
        await Promise.all([
          paperUIOut(),
          closeLaptopExit($('paperStage'), $('paperRig'), $('paperScreenPower'))
        ]);
      } else if (prevMode === 'certs') {
        await certsOut(D);
      }

      mode = 'hero';
      updateStageClasses('');
      await enterHeroLayers(D);
    } finally {
      setTimeout(() => { busy = false; }, 200 * D);
    }
  }

  function switchScreenSlide(i, dir = 0) {
    document.querySelectorAll('.case-tab[data-case]').forEach((t, k) => t.classList.toggle('active', k === i));
    document.querySelectorAll('.app-slide').forEach((s, k) => {
      const wasActive = s.classList.contains('active');
      s.classList.remove('exit-left', 'exit-right');
      if (wasActive && k !== i && dir !== 0) {
        s.classList.add(dir > 0 ? 'exit-left' : 'exit-right');
        setTimeout(() => s.classList.remove('exit-left', 'exit-right'), 820);
      }
      s.classList.toggle('active', k === i);
    });
    if (i === 2) setTimeout(resizeWaterCanvas, 80);
  }

  async function swapTo(ni) {
    if (busy || ni === idx) return;
    busy = true;
    const dir = ni > idx ? 1 : -1;
    const D = 1;
    playSceneWipe();
    try {
      // Overlap old ticket exit with the smooth directional slide change inside the laptop
      const outPromise = caseOut().catch(() => {});
      await new Promise(r => setTimeout(r, 120 * D));
      idx = ni;
      switchScreenSlide(ni, dir);
      $('screenFlash').animate([{ opacity: 0 }, { opacity: 0.22 }, { opacity: 0 }], { duration: 640 * D, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' });
      await outPromise;
      caseIn(ni, false, 0);
      await new Promise(r => setTimeout(r, 380 * D));
    } finally {
      busy = false;
    }
  }

  function switchCase(dir) {
    if (busy || mode !== 'case') return;
    const ni = idx + dir;
    if (ni < 0) return toHero();
    if (ni >= CASES.length) return toPaper();
    swapTo(ni);
  }

  /* ==================== RESEARCH PAPER & CERTIFICATES STAGES ==================== */
  const PAPER_PAGES = [
    { src: 'images/paper-page-1.webp', alt: 'ASVAT Research Paper Page 1 — Title, Abstract, and Introduction', label: 'Page 1 — Abstract & Introduction' },
    { src: 'images/paper-page-2.webp', alt: 'ASVAT Research Paper Page 2 — Literature Survey', label: 'Page 2 — Literature Survey' },
    { src: 'images/paper-page-3.webp', alt: 'ASVAT Research Paper Page 3 — Proposed System, Conclusion & References', label: 'Page 3 — Proposed System & References' }
  ];
  let paperIdx = 0;
  let lbMode = null;

  function setPaperPage(i, animate = true) {
    const nextIdx = Math.max(0, Math.min(PAPER_PAGES.length - 1, i));
    const changed = nextIdx !== paperIdx;
    paperIdx = nextIdx;
    const p = PAPER_PAGES[paperIdx];
    const img = $('paperPageImg');

    const applyPage = () => {
      img.src = p.src;
      img.alt = p.alt;
      img.classList.remove('zoomed');
      $('paperZoomBtn').textContent = 'Zoom';
      $('paperScroll').scrollTop = 0;
      img.classList.remove('is-swapping');
    };

    if (animate && changed && mode === 'paper') {
      img.classList.add('is-swapping');
      setTimeout(applyPage, 280);
    } else {
      applyPage();
    }

    $('paperPageCount').textContent = `${paperIdx + 1} / ${PAPER_PAGES.length}`;
    $('paperSectionNum').textContent = `${String(paperIdx + 1).padStart(2, '0')} / 03`;
    $('paperPrevPage').disabled = paperIdx === 0;
    $('paperNextPage').disabled = paperIdx === PAPER_PAGES.length - 1;
    document.querySelectorAll('.paper-tab').forEach((b, k) => b.classList.toggle('active', k === paperIdx));
    if (lbMode === 'paper') updatePaperLightbox();
  }

  function playSceneWipe() {
    const wipe = $('sceneWipe');
    wipe.getAnimations().forEach(animation => animation.cancel());
    wipe.animate(
      [
        { opacity: 0, transform: 'translate3d(-140%, 0, 0) skewX(-16deg)' },
        { opacity: 0.65, offset: 0.28, transform: 'translate3d(-32%, 0, 0) skewX(-16deg)' },
        { opacity: 0.42, offset: 0.64, transform: 'translate3d(125%, 0, 0) skewX(-16deg)' },
        { opacity: 0, transform: 'translate3d(260%, 0, 0) skewX(-16deg)' }
      ],
      { duration: 1900, easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)' }
    );
  }

  function updateStageClasses(nextMode) {
    body.classList.remove('is-case', 'is-paper', 'is-certs', 'diving', 'paper-diving');
    ['navWork', 'navPaper', 'navCerts'].forEach(id => $(id).classList.remove('active'));
    if (nextMode === 'case') {
      body.classList.add('is-case');
      $('navWork').classList.add('active');
    } else if (nextMode === 'paper') {
      body.classList.add('is-paper');
      $('navPaper').classList.add('active');
    } else if (nextMode === 'certs') {
      body.classList.add('is-certs');
      $('navCerts').classList.add('active');
    }
    const caseStage = $('laptopStage');
    const paperStage = $('paperStage');
    if (nextMode !== 'case') {
      clearElAnimations(caseStage, $('laptopRig'));
      caseStage.style.opacity = '0';
      caseStage.style.visibility = '';
    } else {
      caseStage.style.opacity = '1';
      caseStage.style.visibility = 'visible';
    }
    if (nextMode !== 'paper') {
      clearElAnimations(paperStage, $('paperRig'));
      paperStage.style.opacity = '0';
      paperStage.style.visibility = '';
    } else {
      paperStage.style.opacity = '1';
      paperStage.style.visibility = 'visible';
    }
  }

  async function toPaper() {
    if (busy || mode === 'paper') return;
    busy = true;
    const prevMode = mode;
    const fromHero = prevMode === 'hero';
    const D = RM ? 0 : 1;
    playSceneWipe();

    try {
      closeAllModals();
      if (fromHero) {
        exitHeroLayers(D);
      } else if (prevMode === 'case') {
        await Promise.all([
          caseOut(),
          closeLaptopExit($('laptopStage'), $('laptopRig'), $('screenPower'))
        ]);
      } else if (prevMode === 'certs') {
        await certsOut(D);
      }

      setPaperPage(paperIdx, false);
      updateStageClasses('');
      body.classList.add('paper-diving');

      await openLaptopEntrance($('paperStage'), $('paperRig'), $('paperScreenPower'), { fromHero });

      mode = 'paper';
      updateStageClasses('paper');
      paperUIIn(true);
    } finally {
      setTimeout(() => { busy = false; }, 220 * D);
    }
  }

  async function toCerts() {
    if (busy || mode === 'certs') return;
    busy = true;
    const prevMode = mode;
    const D = RM ? 0 : 1;
    playSceneWipe();

    try {
      closeAllModals();
      if (prevMode === 'hero') {
        exitHeroLayers(D);
      } else if (prevMode === 'case') {
        await Promise.all([
          caseOut(),
          closeLaptopExit($('laptopStage'), $('laptopRig'), $('screenPower'))
        ]);
      } else if (prevMode === 'paper') {
        await Promise.all([
          paperUIOut(),
          closeLaptopExit($('paperStage'), $('paperRig'), $('paperScreenPower'))
        ]);
      }

      mode = 'certs';
      updateStageClasses('certs');
      await certsIn(D);
    } finally {
      setTimeout(() => { busy = false; }, 160 * D);
    }
  }

  function openPaperLightbox() {
    lbMode = 'paper';
    closeAllModals();
    updatePaperLightbox();
    $('lbNav').classList.remove('hidden');
    $('mediaLightbox').classList.add('open');
  }

  function updatePaperLightbox() {
    const p = PAPER_PAGES[paperIdx];
    $('lbMeta').textContent = `IJPREMS · Vol. 04, Issue 10 · Oct 2024 · ${p.label}`;
    $('lbTitle').textContent = 'ASVAT: Automated Customer Service Automation';
    $('lbImg').src = p.src;
    $('lbImg').alt = p.alt;
    $('lbImg').classList.remove('hidden');
    $('lbDesc').textContent = 'Authors: Vedant D. Bhele, Sujal S. Bhosale, Tanmay M. Ghanekar, Azad G. Jadhav, Prof. Tejal S. Panmand — Zeal Polytechnic, Pune.';
    $('lbCount').textContent = `${paperIdx + 1} / ${PAPER_PAGES.length}`;
    $('lbPrev').disabled = paperIdx === 0;
    $('lbNext').disabled = paperIdx === PAPER_PAGES.length - 1;
  }

  function openCertLightbox(card) {
    lbMode = 'cert';
    closeAllModals();
    $('lbMeta').textContent = card.dataset.certMeta || 'Certificate';
    $('lbTitle').textContent = card.dataset.certTitle || 'Credential';
    $('lbDesc').textContent = card.dataset.certDesc || '';
    const imgSrc = card.dataset.certImg;
    const fileLink = $('lbFileLink');
    if (card.dataset.certFile) { fileLink.href = card.dataset.certFile; fileLink.classList.remove('hidden'); }
    else { fileLink.removeAttribute('href'); fileLink.classList.add('hidden'); }
    if (imgSrc) {
      $('lbImg').src = imgSrc;
      $('lbImg').alt = card.dataset.certTitle || 'Certificate';
      $('lbImg').classList.remove('hidden');
    } else {
      $('lbImg').classList.add('hidden');
      $('lbImg').removeAttribute('src');
    }
    $('lbNav').classList.add('hidden');
    $('mediaLightbox').classList.add('open');
  }

  $('paperPrevPage').onclick = () => setPaperPage(paperIdx - 1);
  $('paperNextPage').onclick = () => setPaperPage(paperIdx + 1);
  document.querySelectorAll('.paper-tab').forEach(btn => {
    btn.addEventListener('click', () => setPaperPage(Number(btn.dataset.page)));
  });
  $('paperZoomBtn').onclick = () => {
    const zoomed = $('paperPageImg').classList.toggle('zoomed');
    $('paperZoomBtn').textContent = zoomed ? 'Fit' : 'Zoom';
  };
  $('paperPageImg').onclick = () => {
    if ($('paperPageImg').classList.contains('zoomed')) {
      $('paperPageImg').classList.remove('zoomed');
      $('paperZoomBtn').textContent = 'Zoom';
    } else {
      openPaperLightbox();
    }
  };
  $('paperFullBtn').onclick = openPaperLightbox;
  $('copyDoiBtn').onclick = async () => {
    const doi = 'https://www.doi.org/10.58257/IJPREMS36464';
    try { await navigator.clipboard.writeText(doi); showToast('DOI copied to clipboard'); }
    catch { showToast(doi); }
  };
  $('paperToProjectsBtn').onclick = () => toCase(CASES.length - 1);
  $('paperToCertsBtn').onclick = toCerts;
  $('certBackPaperBtn').onclick = toPaper;
  $('certToTopBtn').onclick = () => toHero();
  /* ==================== CERTIFICATES SMOOTH HORIZONTAL LOOP ==================== */
  let certOffset = 0;
  let certPaused = false;
  let certHover = false;
  let certLastTs = 0;
  const certMarqueeEl = $('certMarquee');
  const certTrackEl = $('certTrack');

  certMarqueeEl.addEventListener('pointerenter', () => { certHover = true; });
  certMarqueeEl.addEventListener('pointerleave', () => { certHover = false; });

  function stepCertLoop(ts) {
    requestAnimationFrame(stepCertLoop);
    const dt = certLastTs ? Math.min(0.05, (ts - certLastTs) / 1000) : 0.016;
    certLastTs = ts;
    if (mode !== 'certs' || certPaused || certHover || anyModalOpen()) return;
    const halfW = certTrackEl.scrollWidth / 2;
    if (halfW <= 0) return;
    certOffset += dt * 62;
    if (certOffset >= halfW) certOffset -= halfW;
    certTrackEl.style.transform = `translate3d(${-certOffset.toFixed(2)}px, 0, 0)`;
  }
  requestAnimationFrame(stepCertLoop);

  $('certPauseBtn').onclick = () => {
    certPaused = !certPaused;
    certMarqueeEl.classList.toggle('paused', certPaused);
    $('certPauseBtn').textContent = certPaused ? 'Resume Loop' : 'Pause Loop';
  };
  document.querySelectorAll('.cert-card').forEach(card => {
    card.addEventListener('click', () => openCertLightbox(card));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCertLightbox(card); }
    });
  });
  $('lbClose').onclick = closeAllModals;
  $('lbPrev').onclick = () => setPaperPage(paperIdx - 1);
  $('lbNext').onclick = () => setPaperPage(paperIdx + 1);
  setPaperPage(0);

  /* ==================== MODALS & TOAST ==================== */
  const MODALS = ['modalProfile', 'modalResume', 'modalContact', 'mediaLightbox'];
  function anyModalOpen() {
    return MODALS.some(id => $(id).classList.contains('open'));
  }
  function closeAllModals() {
    MODALS.forEach(id => $(id).classList.remove('open'));
    ['navProfile', 'navResume', 'navContact'].forEach(id => $(id).classList.remove('active'));
  }
  function openModal(id) {
    closeAllModals();
    $(id).classList.add('open');
    const navMap = { modalProfile: 'navProfile', modalResume: 'navResume', modalContact: 'navContact' };
    if (navMap[id]) $(navMap[id]).classList.add('active');
  }

  MODALS.forEach(id => {
    const el = $(id);
    el.addEventListener('click', e => {
      if (e.target === el || e.target.hasAttribute('data-close')) closeAllModals();
    });
  });

  let toastTimer = null;
  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied: ${val}`);
      } catch {
        showToast(val);
      }
    });
  });

  $('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('cName').value.trim();
    const subj = $('cSubject').value.trim();
    const msg = $('cMsg').value.trim();
    const bodyText = encodeURIComponent(`Hi Tanmay,\n\n${msg}\n\n— ${name}`);
    window.location.href = `mailto:tanmayghanekar28@gmail.com?subject=${encodeURIComponent(subj)}&body=${bodyText}`;
    showToast('Opening email draft...');
  });

  /* ==================== NAV / WHEEL / KEY / TOUCH ==================== */
  $('navProfile').onclick = () => openModal('modalProfile');
  $('navResume').onclick = () => openModal('modalResume');
  $('navContact').onclick = () => openModal('modalContact');
  $('navWork').onclick = () => { closeAllModals(); toCase(idx); };
  $('navPaper').onclick = toPaper;
  $('navCerts').onclick = toCerts;
  $('heroCta').onclick = () => toCase(0);
  $('hintBtn').onclick = () => toCase(0);
  $('logoBtn').onclick = () => { closeAllModals(); toHero(); };
  $('prevBtn').onclick = () => switchCase(-1);
  $('nextBtn').onclick = () => switchCase(1);
  document.querySelectorAll('.case-tab[data-case]').forEach(btn => {
    btn.addEventListener('click', () => swapTo(Number(btn.dataset.case)));
  });

  let wheelLock = 0;
  addEventListener('wheel', e => {
    if (anyModalOpen()) return;
    // Allow scrolling inside inner laptop chat/task lists if scrollable
    if (e.target.closest('.chat-feed, .task-list')) return;
    const ps = e.target.closest('.paper-scroll');
    if (ps) {
      const atTop = ps.scrollTop <= 2;
      const atBottom = ps.scrollTop + ps.clientHeight >= ps.scrollHeight - 4;
      if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) return;
    }
    if (Math.abs(e.deltaY) < 20) return;
    const now = Date.now();
    if (now < wheelLock) return;
    wheelLock = now + 820;
    if (mode === 'hero' && e.deltaY > 0) toCase(0);
    else if (mode === 'case') e.deltaY > 0 ? switchCase(1) : switchCase(-1);
    else if (mode === 'paper') e.deltaY > 0 ? toCerts() : toCase(CASES.length - 1);
    else if (mode === 'certs' && e.deltaY < 0) toPaper();
  }, { passive: true });

  let ty = null, tx = null;
  addEventListener('touchstart', e => {
    if (anyModalOpen() || e.target.closest('.paper-scroll, .cert-marquee')) return;
    ty = e.touches[0].clientY;
    tx = e.touches[0].clientX;
  }, { passive: true });
  addEventListener('touchend', e => {
    if (ty === null || anyModalOpen()) return;
    const dy = ty - e.changedTouches[0].clientY;
    const dx = tx - e.changedTouches[0].clientX;
    ty = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 48) return;
    if (mode === 'hero' && dy > 0) return toCase(0);
    if (mode === 'case') {
      if (Math.abs(dx) > Math.abs(dy)) switchCase(dx > 0 ? 1 : -1);
      else switchCase(dy > 0 ? 1 : -1);
    } else if (mode === 'paper') {
      if (dy > 0) toCerts(); else toCase(CASES.length - 1);
    } else if (mode === 'certs' && dy < 0) {
      toPaper();
    }
  }, { passive: true });

  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeAllModals(); return; }
    if ($('mediaLightbox').classList.contains('open') && lbMode === 'paper') {
      if (e.key === 'ArrowRight') setPaperPage(paperIdx + 1);
      else if (e.key === 'ArrowLeft') setPaperPage(paperIdx - 1);
      return;
    }
    if (anyModalOpen()) return;
    if (e.target.matches('input, textarea')) return;
    if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
      e.preventDefault();
      if (mode === 'hero') toCase(0);
      else if (mode === 'case') switchCase(1);
      else if (mode === 'paper') toCerts();
    } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
      e.preventDefault();
      if (mode === 'case') switchCase(-1);
      else if (mode === 'paper') toCase(CASES.length - 1);
      else if (mode === 'certs') toPaper();
    } else if (e.key === 'ArrowRight') {
      if (mode === 'case') switchCase(1);
      else if (mode === 'paper') setPaperPage(paperIdx + 1);
    } else if (e.key === 'ArrowLeft') {
      if (mode === 'case') switchCase(-1);
      else if (mode === 'paper') setPaperPage(paperIdx - 1);
    }
  });

  /* ==================== APP 1: ASVAT INTERACTIVE DEMO ==================== */
  const ASVAT_THREADS = [
    {
      cust: 'Hi! Where is my order #412 and can I preview similar products?',
      ai: 'Order #412 is packed and scheduled for delivery tomorrow. I also pinned 2 matching items in your Showcase tab and logged a tracking follow-up.'
    },
    {
      cust: 'Does your platform work with our existing product catalog?',
      ai: 'Yes — ASVAT connects product showcasing, customer messaging, and task assignment in one dashboard to eliminate manual switching.'
    },
    {
      cust: 'I need to request a quick replacement on an item from last week.',
      ai: 'Got it! Replacement ticket #RT-89 has been created automatically and assigned to the support queue for instant approval.'
    }
  ];
  let activeThread = 0;
  let aiReplied = false;

  function renderThread(tIdx, withReply) {
    activeThread = tIdx;
    aiReplied = withReply;
    const feed = $('chatFeed');
    const t = ASVAT_THREADS[tIdx];
    feed.innerHTML = `<div class="msg cust"><span class="sender">Customer</span>${t.cust}</div>`;
    if (withReply) {
      feed.innerHTML += `<div class="msg ai"><span class="sender">ASVAT AI</span>${t.ai}</div>`;
    }
    $('asvatReplyBtn').textContent = withReply ? 'Reset Thread ↺' : 'Run AI Auto-Reply →';
    document.querySelectorAll('#asvatPills .t-pill').forEach((p, k) => p.classList.toggle('active', k === tIdx));
  }

  document.querySelectorAll('#asvatPills .t-pill').forEach(pill => {
    pill.addEventListener('click', () => renderThread(Number(pill.dataset.t), true));
  });
  $('asvatReplyBtn').addEventListener('click', () => {
    renderThread(activeThread, !aiReplied);
  });

  function updateTaskCount() {
    const doneCount = document.querySelectorAll('#asvatTasks .task-item.done').length;
    $('asvatResolved').textContent = doneCount;
  }
  document.querySelectorAll('#asvatTasks .task-item').forEach(item => {
    item.addEventListener('click', () => {
      item.classList.toggle('done');
      const dot = item.querySelector('.status-dot');
      dot.textContent = item.classList.contains('done') ? 'Done' : 'Queued';
      updateTaskCount();
    });
  });
  renderThread(0, true);
  updateTaskCount();

  /* ==================== APP 2: MANOBHAV SENTIMENT ANALYZER ==================== */
  const POS_WORDS = new Set(['fast', 'clean', 'great', 'good', 'love', 'loved', 'helpful', 'awesome', 'smooth', 'easy', 'best', 'happy', 'impressed', 'excellent', 'nice', 'amazing', 'super', 'smart', 'friendly', 'wonderful', 'efficient', 'reliable', 'quick', 'clear']);
  const NEG_WORDS = new Set(['bad', 'slow', 'late', 'delayed', 'fail', 'failed', 'failing', 'broken', 'poor', 'worst', 'hate', 'issue', 'error', 'bug', 'rude', 'hard', 'confusing', 'loudly', 'terrible', 'disappointed', 'crash', 'missing', 'problem', 'stuck']);
  const NEGATIONS = new Set(['not', 'no', 'never', "don't", "didn't", "isn't", "wasn't"]);

  function analyzeSentiment(text) {
    const rawTokens = text.match(/[A-Za-z']+/g) || [];
    let score = 0;
    const tagged = [];
    for (let i = 0; i < rawTokens.length; i++) {
      const w = rawTokens[i];
      const lw = w.toLowerCase();
      const prev = i > 0 ? rawTokens[i - 1].toLowerCase() : '';
      const negated = NEGATIONS.has(prev);
      let cls = '';
      if (POS_WORDS.has(lw)) {
        score += negated ? -1.4 : 1.5;
        cls = negated ? 'neg' : 'pos';
      } else if (NEG_WORDS.has(lw)) {
        score += negated ? 1.1 : -1.5;
        cls = negated ? 'pos' : 'neg';
      }
      if (cls || tagged.length < 8) tagged.push({ w, cls });
    }

    let pos, neu, neg, label, cls;
    if (score >= 0.8) {
      pos = Math.min(96, Math.round(58 + score * 9));
      neg = Math.max(2, Math.round(12 - score * 2));
      neu = Math.max(2, 100 - pos - neg);
      label = 'POSITIVE'; cls = 'pos';
    } else if (score <= -0.8) {
      neg = Math.min(95, Math.round(56 + Math.abs(score) * 10));
      pos = Math.max(2, Math.round(12 - Math.abs(score) * 2));
      neu = Math.max(2, 100 - pos - neg);
      label = 'NEGATIVE'; cls = 'neg';
    } else {
      neu = 68;
      pos = Math.round(16 + Math.max(0, score) * 12);
      neg = 100 - neu - pos;
      label = 'NEUTRAL'; cls = 'neu';
    }

    const vEl = $('nlpVerdict');
    vEl.textContent = label;
    vEl.className = 'verdict-main ' + (cls === 'pos' ? '' : cls);
    const conf = Math.max(pos, neu, neg);
    $('nlpConf').textContent = `Confidence: ${Math.min(98, conf + 4)}%`;
    $('pVal').textContent = pos + '%'; $('pBar').style.width = pos + '%';
    $('uVal').textContent = neu + '%'; $('uBar').style.width = neu + '%';
    $('nVal').textContent = neg + '%'; $('nBar').style.width = neg + '%';

    $('nlpTokens').innerHTML = tagged.slice(0, 8)
      .map(t => `<span class="tok ${t.cls}">${t.w.replace(/</g, '&lt;')}</span>`)
      .join('');
  }

  $('nlpAnalyzeBtn').addEventListener('click', () => analyzeSentiment($('nlpInput').value));
  $('nlpInput').addEventListener('input', () => analyzeSentiment($('nlpInput').value));
  document.querySelectorAll('.nlp-sample').forEach(btn => {
    btn.addEventListener('click', () => {
      $('nlpInput').value = btn.dataset.s;
      analyzeSentiment(btn.dataset.s);
    });
  });
  analyzeSentiment($('nlpInput').value);

  /* ==================== APP 3: SMART WATER METER & BILLING ==================== */
  const canvas = $('waterCanvas');
  const ctx = canvas.getContext('2d');
  let waterMode = 'normal';
  let totalLiters = 184.2;
  const samples = Array.from({ length: 42 }, (_, i) => 4.2 + Math.sin(i * 0.35) * 0.65);

  function setWaterMode(m) {
    waterMode = m;
    document.querySelectorAll('.iot-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === m));
    const st = $('iotStatus');
    if (m === 'leak') {
      st.className = 'iot-status alert';
      st.innerHTML = '<span>▲ Anomaly: Spike detected!</span><span>Auto-Alert</span>';
      $('billState').textContent = 'Check Pipe';
    } else if (m === 'pause') {
      st.className = 'iot-status';
      st.innerHTML = '<span>■ Valve closed &middot; 0 flow</span><span>Standby</span>';
      $('billState').textContent = 'Valve Off';
    } else {
      st.className = 'iot-status';
      st.innerHTML = '<span>● Sensor active &middot; Flow steady</span><span>Node #WM-01</span>';
      $('billState').textContent = 'Live Sync';
    }
  }

  document.querySelectorAll('.iot-btn').forEach(b => {
    b.addEventListener('click', () => setWaterMode(b.dataset.mode));
  });

  function resizeWaterCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function tickWater() {
    const base = waterMode === 'leak' ? 14.5 : waterMode === 'pause' ? 0 : 4.8;
    const jitter = waterMode === 'pause' ? 0 : (Math.random() - 0.5) * (waterMode === 'leak' ? 3.8 : 1.1);
    const val = Math.max(0, base + jitter);
    samples.push(val);
    if (samples.length > 42) samples.shift();

    if (mode === 'case' && idx === 2) {
      totalLiters += val / 60;
      const cost = totalLiters * 0.25;
      $('iotFlow').textContent = val.toFixed(1) + ' L/m';
      $('iotTotal').textContent = totalLiters.toFixed(1) + ' L';
      $('iotCost').textContent = '₹' + cost.toFixed(2);
      $('billLiters').textContent = totalLiters.toFixed(1) + ' L';
      $('billTotal').textContent = '₹' + cost.toFixed(2);
      drawWater();
    }
  }

  function drawWater() {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    if (w < 10 || h < 10) return;
    ctx.clearRect(0, 0, w, h);

    // Subtle horizontal guide lines
    ctx.strokeStyle = 'rgba(207, 238, 224, 0.1)';
    ctx.lineWidth = 1;
    for (let g = 1; g < 4; g++) {
      const y = (h / 4) * g;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    const maxV = 20;
    const stepX = w / (samples.length - 1);
    ctx.beginPath();
    samples.forEach((v, i) => {
      const x = i * stepX;
      const y = h - 10 - (v / maxV) * (h - 22);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    const strokeCol = waterMode === 'leak' ? '#ff8b7d' : '#7ae7b6';
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, waterMode === 'leak' ? 'rgba(255,139,125,0.3)' : 'rgba(122,231,182,0.28)');
    grad.addColorStop(1, 'rgba(13,38,28,0)');
    ctx.fillStyle = grad;
    ctx.fill();
  }

  $('genBillBtn').addEventListener('click', () => {
    const amt = $('billTotal').textContent;
    $('billMsg').textContent = `Invoice ready: ${amt}`;
    showToast(`Digital bill generated (${amt})`);
  });

  setInterval(tickWater, 420);
})();
