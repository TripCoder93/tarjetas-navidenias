'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { FIXED_SIGNATURE, getMusicTrack } from '@/lib/constants';
import type { ChristmasCard } from '@/lib/types';
import { ChristmasLights } from './ChristmasLights';
import { MusicPlayer } from './MusicPlayer';
import { PolaroidCarousel } from './PolaroidCarousel';
import { SnowfallCanvas } from './SnowfallCanvas';

interface ChristmasCardExperienceProps {
  card: ChristmasCard;
  isDemo?: boolean;
}

type Stage = 'closed' | 'opening' | 'revealed';

const SPARKLES = [
  { x: -110, y: -90, delay: 0.05 },
  { x: 115, y: -80, delay: 0.1 },
  { x: -135, y: 15, delay: 0.14 },
  { x: 135, y: 20, delay: 0.08 },
  { x: -85, y: 110, delay: 0.18 },
  { x: 95, y: 105, delay: 0.12 },
  { x: 0, y: -135, delay: 0.04 },
  { x: 0, y: 130, delay: 0.16 },
];

export function ChristmasCardExperience({
  card,
  isDemo = false,
}: ChristmasCardExperienceProps) {
  const [stage, setStage] = useState<Stage>('closed');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const track = getMusicTrack(card.music_track);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  const startMusicFromGesture = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.55;
    audio.muted = isMuted;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleOpenCard = () => {
    if (stage !== 'closed') return;
    startMusicFromGesture();
    setStage('opening');
    openTimerRef.current = window.setTimeout(() => {
      setStage('revealed');
    }, 1050);
  };

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const audio = audioRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audio) {
      audio.muted = nextMuted;
    }
  };

  const handleReplay = () => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
    }
    setStage('closed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-midnight-glow relative min-h-screen overflow-hidden px-4 py-12 sm:py-16">
      <SnowfallCanvas />
      <ChristmasLights />

      <audio ref={audioRef} src={track.src} loop preload="auto" />

      {isDemo && (
        <div className="relative z-20 mx-auto mb-5 max-w-md text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#0B192C]/80 px-3.5 py-1 text-xs font-medium text-[#D4AF37] backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Vista previa de demostración
          </span>
        </div>
      )}

      <main className="relative z-20 mx-auto flex min-h-[calc(100vh-8rem)] max-w-2xl flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {stage !== 'revealed' ? (
            <motion.div
              key="closed-card"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94, y: -16 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="relative flex w-full flex-col items-center"
            >
              {/* Destellos dorados al abrir */}
              {stage === 'opening' &&
                SPARKLES.map((spark, index) => (
                  <motion.span
                    key={index}
                    initial={{ opacity: 1, scale: 0.3, x: 0, y: 0 }}
                    animate={{
                      opacity: 0,
                      scale: 1.3,
                      x: spark.x,
                      y: spark.y,
                    }}
                    transition={{ duration: 0.9, delay: spark.delay, ease: 'easeOut' }}
                    className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4AF37] shadow-[0_0_12px_#D4AF37]"
                  />
                ))}

              <div
                style={{ perspective: '1400px' }}
                className="relative w-full max-w-[360px] sm:max-w-[400px]"
              >
                {/* Interior pergamino que se asoma al abrirse la tapa */}
                <div className="parchment-paper relative flex aspect-[3/4] w-full flex-col items-center justify-center rounded-xl border-2 border-[#D4AF37] p-8 text-center shadow-[0_25px_65px_rgba(0,0,0,0.55)]">
                  <div className="absolute inset-3 rounded-lg border border-[#D4AF37]/45" />
                  <Sparkles className="mb-3 h-7 w-7 text-[#D4AF37]" />
                  <p className="font-serif text-2xl font-semibold text-[#1E2421]">
                    {card.title}
                  </p>
                  <p className="mt-2 text-sm text-[#1E2421]/70">
                    Abriendo tu carta navideña...
                  </p>
                </div>

                {/* Portada frontal 3D de la tarjeta navideña */}
                <motion.button
                  type="button"
                  onClick={handleOpenCard}
                  disabled={stage === 'opening'}
                  style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
                  animate={
                    stage === 'opening'
                      ? { rotateY: -162, opacity: 0.15 }
                      : { rotateY: 0, opacity: 1 }
                  }
                  whileHover={stage === 'closed' ? { y: -4 } : undefined}
                  whileTap={stage === 'closed' ? { scale: 0.985 } : undefined}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 flex cursor-pointer flex-col items-center justify-between rounded-xl border-2 border-[#D4AF37] bg-gradient-to-br from-[#102642] via-[#0B192C] to-[#071120] p-7 text-center shadow-[0_25px_60px_rgba(0,0,0,0.65)] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                >
                  {/* Marco interior ornamental */}
                  <span className="pointer-events-none absolute inset-3 rounded-lg border border-[#D4AF37]/50" />
                  <span className="pointer-events-none absolute inset-4.5 rounded-md border border-[#D4AF37]/20" />

                  <div className="relative z-10 mt-3 flex flex-col items-center">
                    {/* Estrella navideña */}
                    <svg
                      viewBox="0 0 64 64"
                      className="mb-3 h-11 w-11 text-[#D4AF37] drop-shadow-[0_0_10px_rgba(212,175,55,0.45)]"
                      fill="currentColor"
                    >
                      <path d="M32 4l4.8 19.2L56 28l-19.2 4.8L32 52l-4.8-19.2L8 28l19.2-4.8L32 4z" />
                      <circle cx="32" cy="28" r="3" fill="#FDF8F0" />
                    </svg>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D4AF37]">
                      Feliz Navidad
                    </p>
                  </div>

                  <div className="relative z-10 my-auto px-2">
                    <p className="text-sm uppercase tracking-[0.2em] text-[#FDF8F0]/75">
                      Para
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-bold leading-tight text-[#FDF8F0] sm:text-4xl">
                      {card.recipient_name}
                    </h1>
                    <div className="mx-auto mt-4 h-px w-20 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
                  </div>

                  {/* Sello de lacre rojo carmesí */}
                  <div className="relative z-10 mb-2 flex flex-col items-center gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/70 bg-[#B91C1C] px-6 py-3 text-sm font-semibold text-[#FDF8F0] shadow-[0_8px_22px_rgba(185,28,28,0.45)] transition">
                      <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                      Toca para abrir tu regalo
                    </span>
                    <span className="text-[11px] text-[#FDF8F0]/55">
                      Con música y recuerdos especiales
                    </span>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.article
              key="revealed-sheet"
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="parchment-paper relative w-full rounded-2xl border-2 border-[#D4AF37] px-6 py-9 text-[#1E2421] shadow-[0_28px_70px_rgba(0,0,0,0.55)] sm:px-11 sm:py-12"
            >
              {/* Marcos decorativos internos */}
              <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#D4AF37]/45" />
              <div className="pointer-events-none absolute inset-4 rounded-lg border border-[#D4AF37]/20" />

              <div className="relative z-10">
                <header className="text-center">
                  <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#B91C1C]/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#B91C1C]">
                    <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Para {card.recipient_name}
                  </div>

                  <h1 className="font-serif text-3xl font-bold leading-tight text-[#0B192C] sm:text-4xl">
                    {card.title}
                  </h1>

                  <div className="mx-auto mt-4 flex items-center justify-center gap-3">
                    <span className="h-px w-14 bg-[#D4AF37]/60" />
                    <span className="h-2 w-2 rotate-45 bg-[#D4AF37]" />
                    <span className="h-px w-14 bg-[#D4AF37]/60" />
                  </div>
                </header>

                <section className="mx-auto mt-7 max-w-xl">
                  <p className="whitespace-pre-line text-center text-base leading-relaxed text-[#1E2421] sm:text-lg sm:leading-loose">
                    {card.message}
                  </p>
                </section>

                <PolaroidCarousel photos={card.photos} />

                <footer className="mt-8 border-t border-[#D4AF37]/35 pt-6 text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#1E2421]/60">
                    Con todo nuestro cariño
                  </p>
                  <p className="mt-1.5 font-handwriting text-3xl text-[#B91C1C]">
                    {FIXED_SIGNATURE}
                  </p>

                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0B192C]/15 px-4 py-1.5 text-xs font-medium text-[#0B192C]/70 transition hover:border-[#D4AF37] hover:bg-[#0B192C]/5 hover:text-[#0B192C]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Volver a ver la apertura
                    </button>
                  </div>
                </footer>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </main>

      {stage === 'revealed' && (
        <MusicPlayer
          track={track}
          isPlaying={isPlaying}
          isMuted={isMuted}
          onTogglePlay={handleTogglePlay}
          onToggleMute={handleToggleMute}
        />
      )}
    </div>
  );
}
