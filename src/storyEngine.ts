import { createChocolateScene } from './chocolateScene';

declare global {
  interface Window {
    Lenis: new (opts?: Record<string, unknown>) => LenisInstance;
  }
}

export interface LenisInstance {
  scroll: number;
  velocity: number;
  raf: (time: number) => void;
  stop: () => void;
  start: () => void;
  scrollTo: (
    target: number | string | HTMLElement,
    opts?: { duration?: number; immediate?: boolean }
  ) => void;
  resize: () => void;
  destroy: () => void;
}

export interface StoryCallbacks {
  onSectionChange?: (section: number) => void;
}

export interface StoryController {
  nextSection: () => void;
  goToSection: (sec: number) => void;
  setModalOpen: (open: boolean) => void;
  destroy: () => void;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);
const ss = (t: number) => t * t * (3 - 2 * t);
const eo3 = (t: number) => 1 - Math.pow(1 - t, 3);
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function initStoryEngine(callbacks?: StoryCallbacks): StoryController {
  const spacer = document.getElementById('spacer') as HTMLElement;
  const nav = document.getElementById('nav') as HTMLElement;
  const shadow = document.getElementById('shadow') as HTMLElement;
  const canvas = document.getElementById('gl') as HTMLCanvasElement;

  const bg1 = document.querySelector('.bg1') as HTMLElement;
  const bg2 = document.querySelector('.bg2') as HTMLElement;
  const bg3 = document.querySelector('.bg3') as HTMLElement;
  const bg4 = document.querySelector('.bg4') as HTMLElement;

  const t1 = document.getElementById('t1') as HTMLElement;
  const t2 = document.getElementById('t2') as HTMLElement;
  const t3 = document.getElementById('t3') as HTMLElement;
  const t4 = document.getElementById('t4') as HTMLElement;
  const g4 = document.getElementById('g4') as HTMLElement;
  const g5 = document.getElementById('g5') as HTMLElement;
  const h5a = document.getElementById('h5a') as HTMLElement;
  const h5b = document.getElementById('h5b') as HTMLElement;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Layout state
  let W = window.innerWidth;
  let H = window.innerHeight;
  let u = Math.min(W / 1440, H / 900);
  let isMobile = W <= 820 || (H > W && W <= 1100);
  let NAVH = isMobile ? 64 : Math.round(74 * u);
  let H2 = isMobile ? H : Math.round(H * 0.65);
  let MAXA = H + H2;

  const applyLayout = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    u = Math.min(W / 1440, H / 900);
    isMobile = W <= 820 || (H > W && W <= 1100);
    NAVH = isMobile ? 64 : Math.round(74 * u);
    H2 = isMobile ? H : Math.round(H * 0.65);
    MAXA = H + H2;

    document.documentElement.style.setProperty('--u', `${u}px`);
    document.documentElement.classList.toggle('is-mobile', isMobile);

    spacer.style.height = `${MAXA + H}px`;
    bg2.style.height = `${H2}px`;
    t2.style.height = `${H2}px`;

    if (isMobile) {
      const hy = `${Math.round(Math.max(84, 0.115 * H))}px`;
      const cb = `${Math.round(0.095 * H)}px`;
      const db = `${Math.round(0.045 * H)}px`;
      const chb = `${Math.round(0.03 * H)}px`;
      const cy = `${Math.round(0.5 * H - 24)}px`;
      for (const el of [t1, t2, t3, t4]) {
        el.style.setProperty('--hy', hy);
        el.style.setProperty('--cb', cb);
        el.style.setProperty('--db', db);
        el.style.setProperty('--chb', chb);
        el.style.setProperty('--cy', cy);
      }
    } else {
      const hy = `${Math.round(H * 0.165)}px`;
      const cb = `${Math.round(53 * u + H * 0.02)}px`;
      const db = `${Math.round(42 * u)}px`;
      const chb = `${Math.round(26 * u + H * 0.02)}px`;
      const cy = `${Math.round(H * 0.165 + 160 * u - 24 * u)}px`;
      for (const el of [t1, t3, t4]) {
        el.style.setProperty('--hy', hy);
        el.style.setProperty('--cb', cb);
        el.style.setProperty('--db', db);
        el.style.setProperty('--chb', chb);
        el.style.setProperty('--cy', cy);
      }

      t2.style.setProperty('--hy', `${Math.round(H2 * 0.2 + NAVH * 0.2)}px`);
      t2.style.setProperty('--cb', `${Math.round(H2 * 0.085)}px`);
      t2.style.setProperty('--cy', `${Math.round(H2 * 0.2 + NAVH * 0.2 + 136 * u)}px`);
      t2.style.setProperty('--db', `${Math.round(H2 * 0.045)}px`);
      t2.style.setProperty('--chb', `${Math.round(H2 * 0.045)}px`);
    }
  };

  applyLayout();

  // Lenis setup
  const lenis = window.Lenis
    ? new window.Lenis({
        duration: 1.25,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1,
        autoRaf: false,
      })
    : null;

  lenis?.stop();

  // Initialize Three.js Chocolate Scene
  const sceneController = createChocolateScene(canvas);

  // Story State
  let introStarted = true;
  let introDone = reducedMotion;
  const introStartTime = performance.now();
  let introCT = reducedMotion ? 2.04 : 0;

  let state: 3 | 4 | 5 = 3;
  let Q1 = 0;
  let Q2 = 0;
  let P3 = 0;
  let P4 = 0;

  let anim: {
    prop: 'P3' | 'P4';
    from: number;
    to: number;
    dur: number;
    start: number;
    targetState: 3 | 4 | 5;
  } | null = null;

  let lastStep = -9999;
  let pending: 1 | -1 | null = null;
  let pendingTimer: number | null = null;
  let atBottomSince: number | null = null;
  let modalOpen = false;
  let destroyed = false;

  // Text Reveal on section 1
  const revealEls = Array.from(t1.querySelectorAll('.reveal')) as HTMLElement[];
  const forceReveal = () => {
    for (const el of revealEls) {
      el.style.opacity = '1';
      el.style.transform = 'none';
    }
  };

  if (reducedMotion) {
    forceReveal();
    lenis?.start();
  } else {
    document.fonts.ready.then(() => {
      if (destroyed) return;
      revealEls.forEach((el, i) => {
        el.animate(
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0px)' },
          ],
          {
            duration: 1000,
            easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
            delay: 120 + i * 70,
            fill: 'forwards',
          }
        );
      });
    });
  }

  const revealFailsafe = window.setTimeout(forceReveal, 2500);
  const introFailsafe = window.setTimeout(() => {
    if (!introDone) {
      introDone = true;
      introCT = 2.04;
      lenis?.start();
    }
  }, 3000);

  // Transition helpers
  const startTransition = (target: 3 | 4 | 5) => {
    const now = performance.now();
    lastStep = now;
    if (target === 4 && state === 3) {
      state = 4;
      lenis?.stop();
      const dur = reducedMotion ? 500 : 1750 * Math.abs(1 - P3);
      anim = { prop: 'P3', from: P3, to: 1, dur, start: now, targetState: 4 };
    } else if (target === 5 && state === 4) {
      state = 5;
      lenis?.stop();
      const dur = reducedMotion ? 500 : 3200 * Math.abs(1 - P4);
      anim = { prop: 'P4', from: P4, to: 1, dur, start: now, targetState: 5 };
    } else if (target === 4 && state === 5) {
      state = 4;
      lenis?.stop();
      const dur = reducedMotion ? 500 : 3200 * 0.7 * Math.abs(0 - P4);
      anim = { prop: 'P4', from: P4, to: 0, dur, start: now, targetState: 4 };
    } else if (target === 3 && state === 4) {
      lenis?.stop();
      const dur = reducedMotion ? 500 : 1750 * 0.7 * Math.abs(0 - P3);
      anim = { prop: 'P3', from: P3, to: 0, dur, start: now, targetState: 3 };
    }
  };

  const isAtBottomNow = () => {
    const sc = lenis ? lenis.scroll : window.scrollY;
    const vel = lenis ? lenis.velocity : 0;
    return !anim && state === 3 && sc >= MAXA - 2 && Math.abs(vel) < 0.5;
  };

  const step = (dir: 1 | -1) => {
    if (modalOpen) return;
    if (state === 3 && dir < 0) return;

    const now = performance.now();
    const animLeft = anim ? Math.max(0, anim.dur - (now - anim.start)) : 0;
    const cooldownLeft = Math.max(0, lastStep + 1100 - now);
    const wait = Math.max(cooldownLeft, animLeft);

    const canStepFrom3 =
      state === 3 &&
      dir > 0 &&
      introDone &&
      Q2 >= 1 &&
      atBottomSince !== null &&
      now - atBottomSince > 250;

    if (wait > 0 || (state === 3 && !canStepFrom3)) {
      if (state === 3 && !isAtBottomNow()) return;
      pending = dir;
      if (pendingTimer) window.clearTimeout(pendingTimer);
      pendingTimer = window.setTimeout(() => {
        pendingTimer = null;
        if (pending !== null) {
          const pDir = pending;
          pending = null;
          step(pDir);
        }
      }, Math.max(wait, 120));
      return;
    }

    if (dir > 0) {
      if (state === 3 && canStepFrom3) startTransition(4);
      else if (state === 4) startTransition(5);
    } else {
      if (state === 5) startTransition(4);
      else if (state === 4) startTransition(3);
    }
  };

  const nextSection = () => {
    if (modalOpen) return;
    if (state >= 4) {
      step(1);
      return;
    }
    const sc = lenis ? lenis.scroll : window.scrollY;
    if (sc < H - NAVH - 4) {
      lenis?.scrollTo(isMobile ? H : H - Math.round(0.28 * H), { duration: 1.3 });
    } else if (sc < MAXA - 4) {
      lenis?.scrollTo(MAXA, { duration: 1.1 });
    } else {
      step(1);
    }
  };

  const goToSection = (sec: number) => {
    if (!introDone) return;
    if (sec <= 3) {
      anim = null;
      P3 = 0;
      P4 = 0;
      state = 3;
      lenis?.start();
      const targetScroll =
        sec === 1 ? 0 : sec === 2 ? (isMobile ? H : H - Math.round(0.28 * H)) : MAXA;
      lenis?.scrollTo(targetScroll, { duration: 1.1 });
    } else if (sec === 4) {
      lenis?.scrollTo(MAXA, { immediate: true });
      Q1 = 1;
      Q2 = 1;
      if (state === 3 || state === 5) {
        startTransition(4);
      }
    } else if (sec === 5) {
      lenis?.scrollTo(MAXA, { immediate: true });
      Q1 = 1;
      Q2 = 1;
      P3 = 1;
      state = 4;
      startTransition(5);
    }
  };

  // Input listeners: Wheel
  let lastEvt = 0;
  let wheelHist: number[] = [];
  let armed = true;

  const onWheel = (e: WheelEvent) => {
    if (modalOpen) return;
    if (state > 3 || !introDone) {
      e.preventDefault();
    }
    if (!introDone) return;

    let d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (e.deltaMode === 1) d *= 33;
    else if (e.deltaMode === 2) d *= H;

    const now = performance.now();
    const gap = now - lastEvt;
    lastEvt = now;

    if (Math.abs(d) < 1) return;
    if (gap > 180) {
      wheelHist = [];
      armed = true;
    }

    const absD = Math.abs(d);
    const prev4 = wheelHist.slice(-4);
    const avg = prev4.length ? prev4.reduce((a, b) => a + b, 0) / prev4.length : 0;
    const prevMag = wheelHist.length ? wheelHist[wheelHist.length - 1] : 0;
    const hadHist = wheelHist.length > 0;

    wheelHist.push(absD);
    if (wheelHist.length > 8) wheelHist.shift();

    if (hadHist && absD < prevMag * 0.97) armed = true;
    const impulse = armed && (!hadHist || absD > avg * 1.35 + 2);
    if (impulse) armed = false;

    const sustained =
      wheelHist.length >= 2 && absD >= avg * 0.98 && absD >= 8 && now - lastStep >= 1100;

    if (state === 3) {
      if (d > 0 && impulse && isAtBottomNow()) {
        step(1);
      }
    } else {
      if (impulse || sustained) {
        step(d > 0 ? 1 : -1);
      }
    }
  };

  // Input listeners: Touch
  let touchStartX = 0;
  let touchStartY = 0;

  const onTouchStart = (e: TouchEvent) => {
    if (e.touches.length > 0) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
  };

  const onTouchMove = (e: TouchEvent) => {
    if (modalOpen) return;
    if (state > 3 || !introDone) {
      e.preventDefault();
    }
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (modalOpen || !introDone || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) {
      const dir: 1 | -1 = dy < 0 ? 1 : -1;
      if (state > 3) {
        step(dir);
      } else if (state === 3 && dir > 0 && isAtBottomNow()) {
        step(1);
      }
    }
  };

  // Input listeners: Keyboard
  const onKeyDown = (e: KeyboardEvent) => {
    if (modalOpen || !introDone) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      if (state > 3 || (state === 3 && isAtBottomNow())) {
        e.preventDefault();
        step(1);
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      if (state > 3) {
        e.preventDefault();
        step(-1);
      }
    }
  };

  const onResize = () => {
    applyLayout();
    lenis?.resize();
  };

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: false });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);

  // Main RAF Loop
  let lastNow = performance.now();
  let lastReportedSec = 1;
  let rafId = 0;

  const tick = (now: number) => {
    if (destroyed) return;
    rafId = requestAnimationFrame(tick);

    const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;

    lenis?.raf(now);

    const sc = lenis ? lenis.scroll : window.scrollY;
    const vel = lenis ? lenis.velocity : 0;

    // Intro progression
    if (introStarted && !introDone) {
      const introT = (now - introStartTime) / 1000;
      if (introT >= 2.1) {
        introDone = true;
        introCT = 2.04;
        lenis?.start();
      } else {
        const s = seg(introT, 0.35, 2.1);
        introCT = lerp(0, 2.04, eio(s) * 0.25 + s * 0.75);
      }
    }

    // Phase B animation progression
    if (anim) {
      const p = anim.dur <= 0 ? 1 : clamp((now - anim.start) / anim.dur, 0, 1);
      const val = lerp(anim.from, anim.to, p);
      if (anim.prop === 'P3') P3 = val;
      else P4 = val;

      if (p >= 1) {
        if (anim.prop === 'P3') P3 = anim.to;
        else P4 = anim.to;
        state = anim.targetState;
        anim = null;
        if (state === 3) {
          lenis?.start();
        }
      }
    }

    const top2 = H - sc;
    const top3 = H + H2 - sc;

    // Phase A beats
    const want1 = top2 < 0.5 * H;
    const want2 = top3 < 0.45 * H;

    if (reducedMotion) {
      Q1 = want1 ? 1 : 0;
      Q2 = want2 && Q1 >= 1 ? 1 : 0;
    } else {
      if (want1 && Q1 < 1 && Q2 <= 0) Q1 = clamp(Q1 + dt / 1.9, 0, 1);
      if (!want1 && Q2 <= 0 && Q1 > 0) Q1 = clamp(Q1 - dt / (1.9 * 0.6), 0, 1);
      if (want2 && Q1 >= 1 && Q2 < 1) Q2 = clamp(Q2 + dt / 1.0, 0, 1);
      if (!want2 && Q2 > 0 && P3 <= 0) Q2 = clamp(Q2 - dt / (1.0 * 0.6), 0, 1);
    }

    // Bottom check
    const atBottom = !anim && state === 3 && sc >= MAXA - 2 && Math.abs(vel) < 0.5;
    if (atBottom) {
      if (atBottomSince === null) atBottomSince = now;
    } else {
      atBottomSince = null;
    }

    // Panel positions & visibility
    const c = eio(seg(P3, 0, 0.38));

    const v1 = sc < H;
    bg1.style.visibility = v1 ? 'visible' : 'hidden';
    t1.style.visibility = v1 ? 'visible' : 'hidden';
    if (v1) {
      const tr1 = `translate3d(0, ${-sc}px, 0)`;
      bg1.style.transform = tr1;
      t1.style.transform = tr1;
    }

    const v2 = top2 < H && top2 > -H2;
    bg2.style.visibility = v2 ? 'visible' : 'hidden';
    t2.style.visibility = v2 ? 'visible' : 'hidden';
    if (v2) {
      const tr2 = `translate3d(0, ${top2}px, 0)`;
      bg2.style.transform = tr2;
      t2.style.transform = tr2;
    }

    const v3 = top3 < H && c < 1;
    bg3.style.visibility = v3 ? 'visible' : 'hidden';
    t3.style.visibility = v3 ? 'visible' : 'hidden';
    if (v3) {
      const tr3 = `translate3d(0, ${top3 + c * H}px, 0)`;
      bg3.style.transform = tr3;
      t3.style.transform = tr3;
    }

    const v4 = c > 0;
    bg4.style.visibility = v4 ? 'visible' : 'hidden';
    t4.style.visibility = v4 ? 'visible' : 'hidden';
    if (v4) {
      const tr4 = `translate3d(0, ${-H + c * H}px, 0)`;
      bg4.style.transform = tr4;
      t4.style.transform = tr4;
    }

    // P4 copy transitions inside #t4
    const xo = seg(P4, 0, 0.15);
    g4.style.opacity = `${1 - ss(xo)}`;
    g4.style.transform = `translate3d(0, ${-xo * xo * H * 0.3}px, 0)`;
    g4.style.visibility = xo >= 1 ? 'hidden' : 'visible';

    const xi = seg(P4, 0.09, 0.2);
    g5.style.opacity = `${ss(xi)}`;
    g5.style.transform = `translate3d(0, ${(1 - eo3(xi)) * H * 0.06}px, 0)`;
    g5.style.visibility = xi <= 0 ? 'hidden' : 'visible';

    const hy = ss(seg(P4, 0.92, 1));
    h5a.style.opacity = `${1 - hy}`;
    h5b.style.opacity = `${hy}`;

    // Nav colour (instant switch)
    const navDark = c * H > NAVH * 0.5;
    nav.style.background = navDark ? '#1A0807' : top3 < NAVH ? '#F8F1E7' : '#F2E8DA';
    nav.style.color = navDark ? '#F6EADB' : '#2A0F0D';

    // Active section callback
    const curSec = P4 > 0.2 ? 5 : P3 > 0.2 ? 4 : top3 < H * 0.5 ? 3 : top2 < H * 0.5 ? 2 : 1;
    if (curSec !== lastReportedSec) {
      lastReportedSec = curSec;
      callbacks?.onSectionChange?.(curSec);
    }

    // Clip time
    let ct = 0;
    if (P4 > 0) {
      ct =
        P4 < 0.62
          ? lerp(7.6, 9.85, seg(P4, 0.2, 0.6))
          : lerp(9.85, 11.8, seg(P4, 0.63, 0.9));
    } else if (P3 > 0) {
      ct = lerp(5.9, 7.6, seg(P3, 0.38, 1));
    } else if (Q2 > 0) {
      ct = lerp(4.4, 5.9, Q2);
    } else if (Q1 > 0) {
      ct = lerp(2.04, 4.4, Q1);
    } else {
      ct = introCT;
    }

    // Floor shadow DOM update
    const barCx = isMobile ? 0.5 * W : 0.4 * W;
    const barCy = isMobile ? 0.47 * H : 0.53 * H;
    const barTw = isMobile ? Math.min(0.78 * W, 0.34 * H) : Math.min(0.39 * W, 0.65 * H);

    const sw = barTw * 1.05;
    const sh = barTw * 0.13;
    const sl = barCx - sw / 2 + barTw * 0.04;
    const st = barCy + barTw * 0.36;
    const onRed = clamp(1 - Math.abs(top2 + H2 / 2 - 0.55 * H) / (0.6 * H), 0, 1);
    const shOp =
      (1 - seg(P4, 0.2, 0.45)) *
      lerp(1, 0.25, c) *
      lerp(1, 0.8, onRed);

    shadow.style.width = `${sw}px`;
    shadow.style.height = `${sh}px`;
    shadow.style.transform = `translate3d(${sl}px, ${st}px, 0)`;
    shadow.style.opacity = `${shOp}`;

    // Render 3D Fruits & Nuts Chocolate Bar Frame
    sceneController.renderFrame({
      W,
      H,
      isMobile,
      ct,
      P3,
      P4,
      c,
    });
  };

  rafId = requestAnimationFrame(tick);

  return {
    nextSection,
    goToSection,
    setModalOpen: (open: boolean) => {
      modalOpen = open;
    },
    destroy: () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(introFailsafe);
      window.clearTimeout(revealFailsafe);
      if (pendingTimer) window.clearTimeout(pendingTimer);

      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);

      sceneController.dispose();
      lenis?.destroy();
    },
  };
}
