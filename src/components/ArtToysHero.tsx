import React, { useEffect, useRef, useState } from 'react';
import { CATCAGE_VARIANTS, type CatcageVariant } from '../data/products';

interface ArtToysHeroProps {
  activeIndex: number;
  onChangeIndex: (idx: number) => void;
  cartCount: number;
  onAddToCart: (variant: CatcageVariant, qty: number) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
}

const easings = {
  out3: (t: number) => 1 - Math.pow(1 - t, 3),
  out4: (t: number) => 1 - Math.pow(1 - t, 4),
  in2: (t: number) => t * t,
  io2: (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  io3: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  land: (t: number) => 0.55 * Math.sin((t * Math.PI) / 2) + 0.45 * (1 - Math.pow(1 - t, 3)),
  in3s: (t: number) => 1.6 * t * t * t - 0.6 * t * t * t * t,
};

type EasingKey = keyof typeof easings;

interface ActiveTween {
  start: number;
  dur: number;
  ease: (t: number) => number;
  cb: (eased: number, raw: number) => void;
  resolve: () => void;
}

export const ArtToysHero: React.FC<ArtToysHeroProps> = ({
  activeIndex,
  onChangeIndex,
  cartCount,
  onAddToCart,
  onOpenCart,
  onOpenSearch,
}) => {
  const [qty, setQty] = useState(1);
  const [isPortrait, setIsPortrait] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [buyDisabled, setBuyDisabled] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const [textIdx, setTextIdx] = useState(activeIndex);

  const stageRef = useRef<HTMLElement | null>(null);
  const navLinksRef = useRef<HTMLElement | null>(null);
  const variantRef = useRef<HTMLDivElement | null>(null);
  const variantTextRef = useRef<HTMLDivElement | null>(null);
  const descRef = useRef<HTMLParagraphElement | null>(null);
  const arrowsRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const wordLeftRef = useRef<HTMLHeadingElement | null>(null);
  const wordRightRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const cartBtnRef = useRef<HTMLButtonElement | null>(null);

  const mainRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const sideRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const blurRefs = useRef<(SVGFEGaussianBlurElement | null)[]>([null, null]);

  const uRef = useRef(1);
  const portraitRef = useRef(false);
  const curIdxRef = useRef(activeIndex);
  const busyRef = useRef(true);
  const queuedDirRef = useRef<number | null>(null);
  const queuedBuyRef = useRef(false);
  const autoTimerRef = useRef<number | null>(null);
  const tweensRef = useRef<ActiveTween[]>([]);
  const rafRef = useRef<number | null>(null);
  const qtyRef = useRef(qty);
  qtyRef.current = qty;

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    const step = (now: number) => {
      const list = tweensRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const tw = list[i];
        const raw = Math.min(1, Math.max(0, (now - tw.start) / tw.dur));
        tw.cb(tw.ease(raw), raw);
        if (raw >= 1) {
          list.splice(i, 1);
          tw.resolve();
        }
      }
      if (list.length > 0) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const tween = (dur: number, cb: (e: number, raw: number) => void, easeName: EasingKey = 'out3') =>
    new Promise<void>((resolve) => {
      tweensRef.current.push({
        start: performance.now(),
        dur,
        ease: easings[easeName],
        cb,
        resolve,
      });
      ensureLoop();
    });

  const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

  const getMetrics = () => {
    const portrait = portraitRef.current;
    const fw = portrait ? 390 : 1440;
    const fh = portrait ? 844 : 900;
    const u = uRef.current;
    const frameTop = portrait ? 0 : Math.max(0, (window.innerHeight - fh * u) / 2 / u);
    return {
      portrait,
      fw,
      fh,
      u,
      frameTop,
      mainX: portrait ? 240 : 737,
      mainBase: portrait ? 600 : 680,
      mainH: portrait ? 305 : 495,
      sideX: portrait ? 112 : 478,
      sideBase: portrait ? 550 : 578,
      sideSize: portrait ? 115 : 195,
    };
  };

  const setShadow = (op: number) => {
    const el = shadowRef.current;
    if (!el) return;
    const sx = 0.55 + 0.45 * op;
    el.style.opacity = `${op}`;
    el.style.transform = `scaleX(${sx})`;
  };

  const setMainTransform = (idx: number, xU: number, yU: number, rotDeg = 0, scale = 1) => {
    const el = mainRefs.current[idx];
    if (!el) return;
    const u = uRef.current;
    el.style.transform = `translate3d(${xU * u}px, ${yU * u}px, 0) rotate(${rotDeg}deg) scale(${scale})`;
  };

  const setSideTransform = (idx: number, xU: number, yU: number, rotDeg: number, scale: number) => {
    const el = sideRefs.current[idx];
    if (!el) return;
    const u = uRef.current;
    el.style.transform = `translate3d(${xU * u}px, ${yU * u}px, 0) rotate(${rotDeg}deg) scale(${scale})`;
  };

  const applyBlur = (el: HTMLDivElement | null, blurIdx: 0 | 1, blurU: number) => {
    const blurEl = blurRefs.current[blurIdx];
    if (!el || !blurEl) return;
    const u = uRef.current;
    if (blurU < 0.4) {
      blurEl.setAttribute('stdDeviation', '0 0');
      el.style.filter = `drop-shadow(0 ${18 * u}px ${22 * u}px rgba(60, 10, 40, 0.22))`;
    } else {
      blurEl.setAttribute('stdDeviation', `0 ${(blurU * u).toFixed(2)}`);
      el.style.filter = `url(#vb${blurIdx}) drop-shadow(0 ${18 * u}px ${22 * u}px rgba(60, 10, 40, 0.22))`;
    }
  };

  const positionAllFigures = () => {
    const m = getMetrics();
    CATCAGE_VARIANTS.forEach((_, idx) => {
      const mEl = mainRefs.current[idx];
      if (mEl) {
        mEl.style.width = `${m.mainH * m.u}px`;
        mEl.style.height = `${m.mainH * m.u}px`;
        mEl.style.left = `${(m.mainX - m.mainH / 2) * m.u}px`;
        mEl.style.top = `${(m.mainBase - m.mainH) * m.u}px`;
        mEl.style.filter = `drop-shadow(0 ${18 * m.u}px ${22 * m.u}px rgba(60, 10, 40, 0.22))`;
      }
      const sEl = sideRefs.current[idx];
      if (sEl) {
        sEl.style.width = `${m.sideSize * m.u}px`;
        sEl.style.height = `${m.sideSize * m.u}px`;
        sEl.style.left = `${(m.sideX - m.sideSize / 2) * m.u}px`;
        sEl.style.top = `${(m.sideBase - m.sideSize) * m.u}px`;
      }
    });
  };

  const dropIn = async (idx: number, blurSlot: 0 | 1, dur = 950) => {
    const el = mainRefs.current[idx];
    if (!el) return;
    const m = getMetrics();
    const startY = -(m.mainBase + m.frameTop + 40);
    el.style.visibility = 'visible';
    el.style.opacity = '1';
    let prevY = startY;

    await tween(
      dur,
      (e, raw) => {
        const y = startY * (1 - e);
        const dy = Math.abs(y - prevY);
        prevY = y;
        setMainTransform(idx, 0, y, 0, 1);
        const blur = raw < 0.6 ? Math.min(12, dy * 0.45) : 0;
        applyBlur(el, blurSlot, blur);
        const shOp = easings.out3(Math.min(1, raw / 0.9));
        setShadow(shOp);
      },
      'land'
    );
    applyBlur(el, blurSlot, 0);
    setMainTransform(idx, 0, 0, 0, 1);
    setShadow(1);
  };

  const fallOut = async (idx: number, blurSlot: 0 | 1) => {
    const el = mainRefs.current[idx];
    if (!el) return;
    const m = getMetrics();
    const endY = m.fh + m.frameTop - m.mainBase + 760;
    let prevY = 0;

    await tween(
      700,
      (e, raw) => {
        const y = endY * e;
        const dy = Math.abs(y - prevY);
        prevY = y;
        setMainTransform(idx, 0, y, 0, 1);
        const blur = Math.min(12, dy * 0.45);
        applyBlur(el, blurSlot, blur);
        const shOp = Math.max(0, 1 - raw / 0.7);
        setShadow(shOp);
      },
      'in3s'
    );
    applyBlur(el, blurSlot, 0);
    el.style.visibility = 'hidden';
    setMainTransform(idx, 0, 0, 0, 1);
  };

  const sidekickOut = async (idx: number) => {
    const el = sideRefs.current[idx];
    if (!el) return;
    const m = getMetrics();
    const sx = m.mainX - m.sideX;
    const sy = (m.mainBase - m.sideBase) * 0.4;
    el.style.visibility = 'visible';
    el.style.opacity = '1';
    await tween(
      850,
      (e) => {
        setSideTransform(idx, sx * (1 - e), sy * (1 - e), -12 * e, 0.86 + 0.14 * e);
      },
      'out3'
    );
  };

  const sidekickIn = async (idx: number) => {
    const el = sideRefs.current[idx];
    if (!el) return;
    const m = getMetrics();
    const sx = m.mainX - m.sideX;
    const sy = (m.mainBase - m.sideBase) * 0.4;
    await tween(
      480,
      (e) => {
        setSideTransform(idx, sx * e, sy * e, -12 * (1 - e), 1 - 0.14 * e);
      },
      'io2'
    );
    el.style.visibility = 'hidden';
  };

  const swapText = async (nextIdx: number) => {
    const wrap = variantTextRef.current;
    const u = uRef.current;
    if (!wrap) {
      setTextIdx(nextIdx);
      return;
    }
    await tween(
      320,
      (e) => {
        wrap.style.opacity = `${1 - e}`;
        wrap.style.transform = `translate3d(0, ${-10 * e * u}px, 0)`;
      },
      'in2'
    );
    setTextIdx(nextIdx);
    await tween(
      650,
      (e) => {
        wrap.style.opacity = `${e}`;
        wrap.style.transform = `translate3d(0, ${12 * (1 - e) * u}px, 0)`;
      },
      'out3'
    );
  };

  const clearAutoplay = () => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  };

  const scheduleAutoplay = () => {
    clearAutoplay();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    autoTimerRef.current = window.setTimeout(() => {
      runSwitch(1);
    }, 3400);
  };

  const drainQueue = () => {
    if (queuedBuyRef.current) {
      queuedBuyRef.current = false;
      runBuyNow();
      return;
    }
    if (queuedDirRef.current !== null) {
      const dir = queuedDirRef.current;
      queuedDirRef.current = null;
      runSwitch(dir);
      return;
    }
    scheduleAutoplay();
  };

  const runSwitch = async (dir: number) => {
    if (busyRef.current) {
      queuedDirRef.current = dir;
      return;
    }
    clearAutoplay();
    const cur = curIdxRef.current;
    const next = (cur + dir + CATCAGE_VARIANTS.length) % CATCAGE_VARIANTS.length;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const curM = mainRefs.current[cur];
      const curS = sideRefs.current[cur];
      if (curM) curM.style.visibility = 'hidden';
      if (curS) curS.style.visibility = 'hidden';
      curIdxRef.current = next;
      onChangeIndex(next);
      setTextIdx(next);
      document.documentElement.style.setProperty('--bg', CATCAGE_VARIANTS[next].bg);
      const nextM = mainRefs.current[next];
      const nextS = sideRefs.current[next];
      if (nextM) {
        nextM.style.visibility = 'visible';
        setMainTransform(next, 0, 0, 0, 1);
      }
      if (nextS) {
        nextS.style.visibility = 'visible';
        setSideTransform(next, 0, 0, -12, 1);
      }
      setShadow(1);
      return;
    }

    busyRef.current = true;
    sidekickIn(cur);

    await wait(260);
    fallOut(cur, 0);

    await wait(360);
    document.documentElement.style.setProperty('--bg', CATCAGE_VARIANTS[next].bg);
    swapText(next);

    await wait(200);
    curIdxRef.current = next;
    onChangeIndex(next);
    await dropIn(next, 1, 950);

    await wait(350);
    await sidekickOut(next);

    busyRef.current = false;
    drainQueue();
  };

  const runBuyNow = async () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onAddToCart(CATCAGE_VARIANTS[curIdxRef.current], qtyRef.current);
      return;
    }
    if (busyRef.current) {
      queuedBuyRef.current = true;
      return;
    }
    clearAutoplay();
    busyRef.current = true;
    setBuyDisabled(true);

    const cur = curIdxRef.current;
    const variant = CATCAGE_VARIANTS[cur];
    const mEl = mainRefs.current[cur];
    const cartEl = cartBtnRef.current;

    if (mEl && cartEl) {
      const from = mEl.getBoundingClientRect();
      const to = cartEl.getBoundingClientRect();

      const flyer = document.createElement('img');
      flyer.src = variant.image;
      flyer.alt = '';
      Object.assign(flyer.style, {
        position: 'fixed',
        left: `${from.left}px`,
        top: `${from.top}px`,
        width: `${from.width}px`,
        height: `${from.height}px`,
        objectFit: 'contain',
        zIndex: '9999',
        pointerEvents: 'none',
        transformOrigin: 'center center',
        filter: `drop-shadow(0 ${18 * uRef.current}px ${22 * uRef.current}px rgba(60, 10, 40, 0.22))`,
      });
      document.body.appendChild(flyer);

      mEl.style.visibility = 'hidden';
      sidekickIn(cur);
      tween(300, (e) => setShadow(1 - e), 'out3');

      const sx = from.left + from.width / 2;
      const sy = from.top + from.height / 2;
      const ex = to.left + to.width / 2;
      const ey = to.top + to.height / 2;
      const cx = sx + (ex - sx) * 0.35;
      const cy = Math.min(sy, ey) - from.height * 0.35;
      const endScale = Math.max(0.05, (to.width * 0.55) / from.width);

      await tween(
        1200,
        (e, raw) => {
          const inv = 1 - e;
          const x = inv * inv * sx + 2 * inv * e * cx + e * e * ex;
          const y = inv * inv * sy + 2 * inv * e * cy + e * e * ey;
          const sc = 1 + (endScale - 1) * easings.out3(raw);
          const rot = -16 * e;
          const op = raw > 0.9 ? Math.max(0, 1 - (raw - 0.9) / 0.1) : 1;
          flyer.style.left = `${x - from.width / 2}px`;
          flyer.style.top = `${y - from.height / 2}px`;
          flyer.style.transform = `scale(${sc}) rotate(${rot}deg)`;
          flyer.style.opacity = `${op}`;
        },
        'io3'
      );

      flyer.remove();
      onAddToCart(variant, qtyRef.current);
      setCartBump(true);
      window.setTimeout(() => setCartBump(false), 720);

      await wait(250);
      await dropIn(cur, 1, 950);
      await wait(300);
      await sidekickOut(cur);
    } else {
      onAddToCart(variant, qtyRef.current);
    }

    setBuyDisabled(false);
    busyRef.current = false;
    drainQueue();
  };

  useEffect(() => {
    if (activeIndex !== curIdxRef.current && !busyRef.current) {
      const diff = (activeIndex - curIdxRef.current + CATCAGE_VARIANTS.length) % CATCAGE_VARIANTS.length;
      if (diff !== 0) runSwitch(diff);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  useEffect(() => {
    const updateUnit = () => {
      const portrait = window.innerHeight > window.innerWidth && window.innerWidth <= 1100;
      portraitRef.current = portrait;
      setIsPortrait(portrait);
      const fw = portrait ? 390 : 1440;
      const fh = portrait ? 844 : 900;
      const u = Math.min(window.innerWidth / fw, window.innerHeight / fh);
      uRef.current = u;
      document.documentElement.style.setProperty('--u', `${u}px`);
      positionAllFigures();
    };

    updateUnit();
    window.addEventListener('resize', updateUnit);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') runSwitch(1);
      if (e.key === 'ArrowLeft') runSwitch(-1);
    };
    window.addEventListener('keydown', onKey);

    let cancelled = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const runIntro = async () => {
      const riseEls = [navLinksRef.current, variantRef.current, arrowsRef.current, barRef.current];
      const wL = wordLeftRef.current;
      const wR = wordRightRef.current;
      const desc = descRef.current;

      if (reduced) {
        riseEls.forEach((el) => {
          if (el) {
            el.style.opacity = '1';
            el.style.transform = 'none';
          }
        });
        if (wL) {
          wL.style.opacity = '1';
          wL.style.transform = 'none';
        }
        if (wR) {
          wR.style.opacity = '0.93';
          wR.style.transform = 'none';
        }
        if (desc) {
          desc.style.opacity = '0.86';
          desc.style.transform = 'none';
        }
        const m0 = mainRefs.current[0];
        const s0 = sideRefs.current[0];
        if (m0) {
          m0.style.visibility = 'visible';
          setMainTransform(0, 0, 0, 0, 1);
        }
        if (s0) {
          s0.style.visibility = 'visible';
          setSideTransform(0, 0, 0, -12, 1);
        }
        setShadow(1);
        busyRef.current = false;
        return;
      }

      riseEls.forEach((el) => {
        if (el) el.style.opacity = '0';
      });
      if (wL) wL.style.opacity = '0';
      if (wR) wR.style.opacity = '0';
      if (desc) desc.style.opacity = '0';
      setShadow(0);

      try {
        await Promise.race([document.fonts.ready, wait(1500)]);
      } catch {
        // continue
      }
      if (cancelled) return;

      const u = uRef.current;

      tween(
        800,
        (e) => {
          riseEls.forEach((el) => {
            if (!el) return;
            el.style.opacity = `${e}`;
            el.style.transform = `translate3d(0, ${16 * (1 - e) * u}px, 0)`;
          });
        },
        'out3'
      );

      await wait(300);
      if (cancelled) return;
      if (wL) {
        const startX = -(wL.offsetLeft + wL.offsetWidth + 40 * u);
        tween(
          950,
          (e, raw) => {
            wL.style.transform = `translate3d(${startX * (1 - e)}px, 0, 0)`;
            wL.style.opacity = `${Math.min(1, easings.out3(raw) * 1.15)}`;
          },
          'out4'
        );
      }

      await wait(700);
      if (cancelled) return;
      if (wR) {
        const startX = window.innerWidth - wR.getBoundingClientRect().left + 40 * u;
        tween(
          950,
          (e, raw) => {
            wR.style.transform = `translate3d(${startX * (1 - e)}px, 0, 0)`;
            wR.style.opacity = `${Math.min(0.93, easings.out3(raw) * 1.07)}`;
          },
          'out4'
        );
      }
      dropIn(0, 0, 1000);

      await wait(500);
      if (cancelled) return;
      if (desc) {
        tween(
          900,
          (e) => {
            desc.style.opacity = `${0.86 * e}`;
            desc.style.transform = `translate3d(0, ${10 * (1 - e) * u}px, 0)`;
          },
          'out3'
        );
      }

      await wait(950);
      if (cancelled) return;
      await sidekickOut(0);

      busyRef.current = false;
      drainQueue();
    };

    runIntro();

    return () => {
      cancelled = true;
      clearAutoplay();
      window.removeEventListener('resize', updateUnit);
      window.removeEventListener('keydown', onKey);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    active: boolean;
    dx: number;
  } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    if (busyRef.current) return;
    if ((e.target as HTMLElement).closest('a, button')) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, active: false, dx: 0 };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.active) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        d.active = true;
        clearAutoplay();
        setIsDragging(true);
      } else {
        return;
      }
    }
    d.dx = dx;
    const dxU = dx / Math.max(0.2, uRef.current);
    setMainTransform(curIdxRef.current, dxU * 0.35, 0, dxU * 0.012, 1);
  };

  const onPointerUp = async () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d || !d.active) return;
    setIsDragging(false);

    if (Math.abs(d.dx) > 60) {
      runSwitch(d.dx < 0 ? 1 : -1);
    } else {
      const startDxU = d.dx / Math.max(0.2, uRef.current);
      const cur = curIdxRef.current;
      await tween(
        520,
        (e) => {
          const curU = startDxU * (1 - e);
          setMainTransform(cur, curU * 0.35, 0, curU * 0.012, 1);
        },
        'out3'
      );
      scheduleAutoplay();
    }
  };

  const displayedVariant = CATCAGE_VARIANTS[textIdx];

  return (
    <section
      ref={stageRef}
      id="home"
      className={`art-stage ${isPortrait ? 'is-portrait' : ''} ${isDragging ? 'dragging' : ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="vb0" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur
              ref={(el) => {
                blurRefs.current[0] = el;
              }}
              in="SourceGraphic"
              stdDeviation="0 0"
            />
          </filter>
          <filter id="vb1" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur
              ref={(el) => {
                blurRefs.current[1] = el;
              }}
              in="SourceGraphic"
              stdDeviation="0 0"
            />
          </filter>
        </defs>
      </svg>

      <header className="art-nav">
        <a href="#home" className="art-brand">
          CATCAGE
        </a>

        <nav ref={navLinksRef} className="art-links" aria-label="Primary">
          <a href="#home" className="art-link is-active">
            Home
          </a>
          <a href="#laser-demo" className="art-link">
            Laser Demo
          </a>
          <a href="#specs" className="art-link">
            Specs
          </a>
          <a href="#faq" className="art-link">
            FAQ
          </a>
        </nav>

        <div className="art-icons">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search editions"
            className="art-circle-search art-spring"
          >
            <svg viewBox="0 0 24 24" className="h-[42%] w-[42%]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="11" cy="11" r="6.5" />
              <line x1="16" y1="16" x2="20" y2="20" />
            </svg>
          </button>

          <button
            ref={cartBtnRef}
            type="button"
            onClick={onOpenCart}
            aria-label="Open cart"
            className={`art-circle-cart art-spring ${cartBump ? 'cart-bump' : ''}`}
          >
            <svg viewBox="0 0 24 24" className="h-[42%] w-[42%]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 8h12l-1 12H7L6 8Z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF2E4D] px-1 text-[11px] font-semibold text-white shadow">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="art-frame">
        <h1
          ref={wordLeftRef}
          aria-label="CATCAGE Automatic Red Laser Mouse Projector Cat Toy"
          className="art-word art-word-left m-0"
        >
          CAT
        </h1>

        <div ref={shadowRef} className="art-shadow" aria-hidden="true" />

        {CATCAGE_VARIANTS.map((v, idx) => (
          <div
            key={`side-${v.id}`}
            ref={(el) => {
              sideRefs.current[idx] = el;
            }}
            aria-hidden="true"
            className="pointer-events-none absolute z-[3]"
            style={{
              visibility: 'hidden',
              transformOrigin: '50% 100%',
              filter: 'drop-shadow(0 12px 20px rgba(45, 8, 28, 0.28))',
            }}
          >
            <svg viewBox="0 0 180 180" className="h-full w-full" fill="none">
              <circle cx="90" cy="96" r="56" fill="#FF2E54" fillOpacity="0.22" />
              <ellipse cx="90" cy="108" rx="46" ry="34" fill="#23161E" stroke="#FF4E70" strokeWidth="3.5" />
              <circle cx="62" cy="68" r="21" fill="#23161E" stroke="#FF4E70" strokeWidth="3.5" />
              <circle cx="62" cy="68" r="11" fill="#FF3B5C" fillOpacity="0.55" />
              <circle cx="114" cy="65" r="20" fill="#23161E" stroke="#FF4E70" strokeWidth="3.5" />
              <circle cx="114" cy="65" r="10" fill="#FF3B5C" fillOpacity="0.55" />
              <ellipse cx="77" cy="92" rx="14" ry="6" transform="rotate(-18 77 92)" fill="#FFFFFF" fillOpacity="0.16" />
              <circle cx="76" cy="104" r="5.5" fill="#FF5A79" />
              <circle cx="78" cy="102" r="2" fill="#FFFFFF" />
              <circle cx="102" cy="104" r="5.5" fill="#FF5A79" />
              <circle cx="104" cy="102" r="2" fill="#FFFFFF" />
              <ellipse cx="89" cy="115" rx="4.5" ry="3" fill="#FF8FA3" />
              <path
                d="M134 114C152 114 162 96 151 82"
                stroke="#FF4E70"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        ))}

        {CATCAGE_VARIANTS.map((v, idx) => (
          <div
            key={`main-${v.id}`}
            ref={(el) => {
              mainRefs.current[idx] = el;
            }}
            className="pointer-events-none absolute z-[4]"
            style={{
              visibility: 'hidden',
              transformOrigin: '50% 100%',
              willChange: 'transform, filter',
            }}
          >
            <img
              src={v.image}
              alt={`CATCAGE ${v.name} — Red Laser Mouse Projector Cat Toy`}
              draggable={false}
              className="h-full w-full object-contain"
            />
          </div>
        ))}

        <div ref={wordRightRef} aria-hidden="true" className="art-word art-word-right">
          CAGE
        </div>

        <div ref={variantRef} className="art-variant">
          <span className="art-badge">{displayedVariant.badge}</span>
          <div ref={variantTextRef}>
            <h2 className="art-vname m-0">{displayedVariant.name}</h2>
            <p className="art-vspec m-0">{displayedVariant.specLine}</p>
          </div>
        </div>

        <p ref={descRef} className="art-desc m-0">
          Automatic nocturnal mischief for curious indoor cats. Dual optical lenses cast a glowing
          red mouse trail across your floor—hands-free play, cyber-pet style.
        </p>

        <div ref={arrowsRef} className="art-arrows">
          <button
            type="button"
            onClick={() => runSwitch(-1)}
            aria-label="Previous edition"
            className="art-arrow-btn art-spring"
          >
            <svg viewBox="0 0 24 24" className="h-[46%] w-[46%]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.5 6l-6 6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => runSwitch(1)}
            aria-label="Next edition"
            className="art-arrow-btn art-spring"
          >
            <svg viewBox="0 0 24 24" className="h-[46%] w-[46%]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9.5 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>

      <div ref={barRef} className="art-bar">
        <div className="art-ghost-group">
          <a href="#laser-demo" className="art-ghost-pill art-spring">
            Laser Demo
          </a>
          <a href="#specs" className="art-ghost-pill art-spring">
            Pet-Safe Laser
          </a>
        </div>

        <div className="art-price">${displayedVariant.price.toFixed(2)}</div>

        <div className="art-stepper">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="art-step-btn art-spring"
          >
            −
          </button>
          <span className="art-qty" aria-live="polite">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(9, q + 1))}
            aria-label="Increase quantity"
            className="art-step-btn art-spring"
          >
            +
          </button>
        </div>

        <button
          type="button"
          disabled={buyDisabled}
          onClick={runBuyNow}
          className="art-buy art-spring"
        >
          Buy Now
        </button>
      </div>
    </section>
  );
};
