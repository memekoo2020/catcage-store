import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Upload, Film, CheckCircle2, MousePointerClick } from 'lucide-react';

interface LaserSimulatorProps {
  initialMode?: 'dynamic' | 'static';
}

interface HoleSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  scale: number;
}

const HOLES: HoleSpec[] = [
  { cx: 210, cy: 404, rx: 32, ry: 14, scale: 0.94 },
  { cx: 292, cy: 356, rx: 28, ry: 12, scale: 0.86 },
  { cx: 378, cy: 418, rx: 35, ry: 15, scale: 1.02 },
  { cx: 462, cy: 364, rx: 30, ry: 13, scale: 0.9 },
  { cx: 552, cy: 424, rx: 36, ry: 16, scale: 1.04 },
  { cx: 638, cy: 366, rx: 30, ry: 13, scale: 0.9 },
  { cx: 720, cy: 412, rx: 34, ry: 15, scale: 0.98 },
  { cx: 794, cy: 358, rx: 28, ry: 12, scale: 0.86 },
];

export const LaserSimulator: React.FC<LaserSimulatorProps> = ({ initialMode = 'dynamic' }) => {
  const [mode, setMode] = useState<'dynamic' | 'static'>(initialMode);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [hasRealVideo, setHasRealVideo] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [inView, setInView] = useState(true);

  const [popState, setPopState] = useState<{
    holeIdx: number;
    facing: 1 | -1;
    popKey: number;
  }>({ holeIdx: 4, facing: -1, popKey: 1 });

  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (videoRef.current && hasRealVideo) {
          if (entry.isIntersecting && playing) videoRef.current.play().catch(() => {});
          else videoRef.current.pause();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasRealVideo, playing]);

  useEffect(() => {
    if (hasRealVideo || !inView || !playing || mode !== 'dynamic') return;
    const id = window.setInterval(() => {
      setPopState((prev) => {
        const candidates = HOLES.map((_, i) => i).filter((i) => i !== prev.holeIdx);
        const nextIdx = candidates[Math.floor(Math.random() * candidates.length)];
        const facing: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
        return { holeIdx: nextIdx, facing, popKey: prev.popKey + 1 };
      });
    }, 2350);
    return () => window.clearInterval(id);
  }, [hasRealVideo, inView, playing, mode]);

  const handleHoleClick = (idx: number) => {
    setMode('dynamic');
    setPlaying(true);
    setPopState((prev) => ({
      holeIdx: idx,
      facing: idx > 3 ? -1 : 1,
      popKey: prev.popKey + 1,
    }));
  };

  const handleLocalVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setVideoSrc(objectUrl);
    setHasRealVideo(true);
    setPlaying(true);
  };

  const togglePlay = () => {
    setPlaying((prev) => {
      const next = !prev;
      if (videoRef.current && hasRealVideo) {
        if (next) videoRef.current.play().catch(() => {});
        else videoRef.current.pause();
      }
      return next;
    });
  };

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      if (videoRef.current) videoRef.current.muted = next;
      return next;
    });
  };

  const activeHoleIdx = mode === 'static' ? 4 : popState.holeIdx;

  return (
    <section ref={sectionRef} id="laser-demo" className="relative py-20 text-white md:py-28">
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.17] px-4 py-1.5 text-xs font-normal tracking-wide text-white backdrop-blur-sm">
              <Film className="h-3.5 w-3.5" />
              Interactive Floor Projection Preview
            </span>
            <h2 className="art-section-display mt-4 text-4xl uppercase text-white md:text-6xl">
              Watch the Red Mouse Pop Out
            </h2>
            <p className="mt-3 max-w-xl text-base font-light leading-relaxed text-white/85">
              In <strong className="font-medium text-white">Dynamic Mode</strong>, the glowing red
              mouse ducks back inside and randomly pops up from a new hole. Click any hole below to
              summon it live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMode('dynamic')}
              className={`art-spring cursor-pointer rounded-full px-6 py-3 text-sm font-medium ${
                mode === 'dynamic'
                  ? 'bg-white text-[#3A1830] shadow-lg'
                  : 'bg-white/[0.16] text-white backdrop-blur-sm hover:bg-white/[0.25]'
              }`}
            >
              Dynamic · $44.99
            </button>
            <button
              type="button"
              onClick={() => setMode('static')}
              className={`art-spring cursor-pointer rounded-full px-6 py-3 text-sm font-medium ${
                mode === 'static'
                  ? 'bg-white text-[#3A1830] shadow-lg'
                  : 'bg-white/[0.16] text-white backdrop-blur-sm hover:bg-white/[0.25]'
              }`}
            >
              Static · $34.99
            </button>
          </div>
        </div>

        <div className="mt-9 rounded-[34px] border border-white/25 bg-white/[0.12] p-2.5 shadow-[0_28px_70px_rgba(40,8,28,0.28)] backdrop-blur-md">
          <div className="relative overflow-hidden rounded-[26px] bg-[#0b060d]">
            {videoSrc && hasRealVideo && (
              <video
                ref={videoRef}
                src={videoSrc}
                autoPlay
                loop
                muted={muted}
                playsInline
                className="aspect-video w-full object-cover"
              />
            )}

            {!hasRealVideo && (
              <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-b from-[#0b060e] via-[#130a15] to-[#1b0c18]">
                <div className="pointer-events-none absolute left-1/2 top-[6%] z-10 -translate-x-1/2">
                  <div
                    className="absolute -bottom-2 left-1/2 h-5 w-28 -translate-x-1/2 rounded-full blur-md"
                    style={{ background: 'rgba(255, 34, 68, 0.55)' }}
                  />
                  <img
                    src="./images/catcage-dynamic.png"
                    alt="CATCAGE laser projector unit"
                    className="relative h-24 w-24 object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.8)] sm:h-32 sm:w-32 md:h-36 md:w-36"
                  />
                </div>

                <svg
                  viewBox="0 0 1000 562"
                  className="relative z-[5] h-full w-full"
                  preserveAspectRatio="xMidYMid slice"
                  aria-label="CATCAGE red laser mouse hole pop-out projection"
                >
                  <defs>
                    <radialGradient id="fanBeam" cx="50%" cy="24%" r="76%">
                      <stop offset="0%" stopColor="#ff2046" stopOpacity="0.62" />
                      <stop offset="42%" stopColor="#ff1b40" stopOpacity="0.30" />
                      <stop offset="82%" stopColor="#c91234" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                    </radialGradient>

                    <radialGradient id="floorStreak" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#ff5474" stopOpacity="0.72" />
                      <stop offset="48%" stopColor="#ff1e42" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#ff1e42" stopOpacity="0" />
                    </radialGradient>

                    <radialGradient id="popMouseGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#ff4064" stopOpacity="0.88" />
                      <stop offset="55%" stopColor="#ff1f42" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#ff1f42" stopOpacity="0" />
                    </radialGradient>

                    {HOLES.map((h, i) => (
                      <clipPath key={`clip-${i}`} id={`hole-clip-${i}`}>
                        <path
                          d={`M ${h.cx - h.rx - 18} ${h.cy - 95} H ${h.cx + h.rx + 18} V ${h.cy} A ${h.rx} ${h.ry} 0 0 1 ${h.cx - h.rx} ${h.cy} Z`}
                        />
                      </clipPath>
                    ))}
                  </defs>

                  {[225, 272, 328, 394, 472, 545].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="1000"
                      y2={y}
                      stroke="rgba(255,255,255,0.04)"
                      strokeWidth="1"
                    />
                  ))}
                  {[-260, -100, 100, 260, 420, 580, 740, 900, 1100, 1260].map((bx, i) => (
                    <line
                      key={i}
                      x1="500"
                      y1="145"
                      x2={bx}
                      y2="562"
                      stroke="rgba(255,255,255,0.02)"
                      strokeWidth="1"
                    />
                  ))}

                  <polygon points="468,148 532,148 1120,450 1120,562 -120,562 -120,450" fill="url(#fanBeam)" />

                  <ellipse cx="500" cy="255" rx="34" ry="72" fill="url(#floorStreak)" />

                  <path
                    d="M 210 404 Q 500 330 794 358"
                    fill="none"
                    stroke="rgba(255, 62, 95, 0.28)"
                    strokeWidth="1.8"
                    strokeDasharray="7 11"
                  />

                  {HOLES.map((h, idx) => {
                    const isActive = idx === activeHoleIdx;
                    const facing = mode === 'static' ? -1 : popState.facing;
                    return (
                      <g
                        key={idx}
                        className="cursor-pointer"
                        onClick={() => handleHoleClick(idx)}
                      >
                        <ellipse
                          cx={h.cx}
                          cy={h.cy}
                          rx={h.rx}
                          ry={h.ry}
                          fill="rgba(6, 1, 5, 0.88)"
                        />

                        <ellipse
                          cx={h.cx}
                          cy={h.cy}
                          rx={h.rx}
                          ry={h.ry}
                          fill="none"
                          stroke={isActive ? '#ff6480' : 'rgba(255, 42, 74, 0.65)'}
                          strokeWidth={isActive ? '3' : '2'}
                          className={isActive ? 'hole-active-ring' : ''}
                        />

                        <path
                          d={`M ${h.cx - h.rx * 0.82} ${h.cy - h.ry * 0.45} Q ${h.cx} ${h.cy - h.ry * 1.15} ${h.cx + h.rx * 0.82} ${h.cy - h.ry * 0.45}`}
                          fill="none"
                          stroke="rgba(255, 224, 232, 0.72)"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />

                        {isActive && (
                          <g clipPath={`url(#hole-clip-${idx})`}>
                            <g transform={`translate(${h.cx}, ${h.cy + 2}) scale(${h.scale})`}>
                              <g
                                key={mode === 'static' ? 'static-mouse' : `pop-${popState.popKey}`}
                                className={mode === 'dynamic' && playing ? 'laser-mouse-pop' : ''}
                              >
                                <g transform={`scale(${facing}, 1)`}>
                                  <circle cx="0" cy="-16" r="32" fill="url(#popMouseGlow)" />

                                  <path
                                    d="M -14 8 C -15 -5, -12 -14, 0 -15 C 12 -14, 15 -5, 14 8 Z"
                                    fill="rgba(255, 38, 72, 0.42)"
                                    stroke="#ffe2e8"
                                    strokeWidth="2.1"
                                    strokeLinejoin="round"
                                  />

                                  <circle
                                    cx="-11"
                                    cy="-26"
                                    r="6.5"
                                    fill="rgba(255, 38, 72, 0.45)"
                                    stroke="#ffe2e8"
                                    strokeWidth="2.1"
                                  />
                                  <circle
                                    cx="11"
                                    cy="-26"
                                    r="6.5"
                                    fill="rgba(255, 38, 72, 0.45)"
                                    stroke="#ffe2e8"
                                    strokeWidth="2.1"
                                  />

                                  <path
                                    d="M -11 -16 C -11 -26, -5 -33, 0 -36 C 5 -33, 11 -26, 11 -16 C 11 -11, 6 -9, 0 -9 C -6 -9, -11 -11, -11 -16 Z"
                                    fill="rgba(255, 42, 74, 0.54)"
                                    stroke="#ffe2e8"
                                    strokeWidth="2.2"
                                    strokeLinejoin="round"
                                  />

                                  <circle cx="-4.2" cy="-21" r="1.7" fill="#ffffff" />
                                  <circle cx="4.2" cy="-21" r="1.7" fill="#ffffff" />
                                  <circle cx="0" cy="-35.5" r="2.1" fill="#ffffff" />

                                  <path
                                    d="M -9 -25 L -18 -27 M -9 -22 L -17 -21 M 9 -25 L 18 -27 M 9 -22 L 17 -21"
                                    stroke="#ffd2dc"
                                    strokeWidth="1.4"
                                    strokeLinecap="round"
                                  />

                                  <ellipse
                                    cx="-10"
                                    cy="-3"
                                    rx="4"
                                    ry="2.6"
                                    fill="rgba(255, 58, 92, 0.65)"
                                    stroke="#ffe2e8"
                                    strokeWidth="1.6"
                                  />
                                  <ellipse
                                    cx="10"
                                    cy="-3"
                                    rx="4"
                                    ry="2.6"
                                    fill="rgba(255, 58, 92, 0.65)"
                                    stroke="#ffe2e8"
                                    strokeWidth="1.6"
                                  />
                                </g>
                              </g>
                            </g>
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {[
                    [320, 290],
                    [410, 445],
                    [525, 355],
                    [612, 465],
                    [695, 298],
                    [255, 458],
                    [750, 442],
                  ].map(([sx, sy], i) => (
                    <circle key={i} cx={sx} cy={sy} r="1.6" fill="#ff7b93" opacity="0.55" />
                  ))}
                </svg>

                <div className="pointer-events-none absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-black/55 px-4 py-1.5 text-xs text-white/80 backdrop-blur-md">
                  <MousePointerClick className="h-3.5 w-3.5 text-rose-400" />
                  <span>Click any hole to summon the red laser mouse</span>
                </div>
              </div>
            )}

            <div className="pointer-events-none absolute left-5 top-5 z-20 flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-xs text-white/90 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              <span>
                {hasRealVideo
                  ? 'Real Cat Demo Video · Autoplay Loop'
                  : mode === 'dynamic'
                    ? `Dynamic Edition · Popping at Hole #${activeHoleIdx + 1} / 8`
                    : 'Static Edition · Steady Mouse-Hole Projection'}
              </span>
            </div>

            <div className="absolute right-5 top-5 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 text-xs text-white/80 backdrop-blur-md transition hover:bg-black/80 hover:text-white"
              >
                <Upload className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{hasRealVideo ? 'Swap MP4' : 'Preview MP4'}</span>
              </button>
              {hasRealVideo && (
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute video' : 'Mute video'}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md hover:bg-black/80"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              )}
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? 'Pause preview' : 'Play preview'}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md hover:bg-black/80"
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/webm"
              onChange={handleLocalVideoUpload}
              className="hidden"
            />
          </div>
        </div>

        <div className="mt-7 grid gap-3.5 sm:grid-cols-3">
          {[
            'Random hole pop-outs keep indoor cats engaged without boredom',
            'Hands-free automatic play while you work or unwind at night',
            'Class 1 pet-safe red optical lenses · 5V USB plug-and-play',
          ].map((point) => (
            <div
              key={point}
              className="flex items-center gap-2.5 rounded-full border border-white/18 bg-white/[0.12] px-5 py-3 text-xs font-light text-white/90 backdrop-blur-sm"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
              <span>{point}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
