'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { CardPhoto } from '@/lib/types';

interface PolaroidCarouselProps {
  photos: CardPhoto[];
}

export function PolaroidCarousel({ photos }: PolaroidCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [zoomedPhoto, setZoomedPhoto] = useState<CardPhoto | null>(null);

  if (!photos || photos.length === 0) {
    return null;
  }

  const total = photos.length;
  const safeIndex = currentIndex % total;
  const activePhoto = photos[safeIndex];

  const goTo = (nextIndex: number, dir: number) => {
    setDirection(dir);
    setCurrentIndex((nextIndex + total) % total);
  };

  const handleNext = () => goTo(safeIndex + 1, 1);
  const handlePrev = () => goTo(safeIndex - 1, -1);

  const tiltDeg = safeIndex % 2 === 0 ? -1.4 : 1.4;

  return (
    <div className="my-7">
      <div className="mb-3 flex items-center justify-center gap-2">
        <span className="h-px w-8 bg-[#D4AF37]/60" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B91C1C]">
          Nuestros Recuerdos
        </span>
        <span className="h-px w-8 bg-[#D4AF37]/60" />
      </div>

      <div className="relative mx-auto max-w-sm">
        <div className="overflow-hidden py-3">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activePhoto.id ?? `${activePhoto.storage_path}-${safeIndex}`}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 48 : -48, rotate: tiltDeg * 1.4 }}
              animate={{ opacity: 1, x: 0, rotate: tiltDeg }}
              exit={{ opacity: 0, x: direction > 0 ? -48 : 48, rotate: -tiltDeg }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              drag={total > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (total <= 1) return;
                if (info.offset.x < -55) handleNext();
                if (info.offset.x > 55) handlePrev();
              }}
              className="mx-auto w-[88%] max-w-[310px] cursor-grab active:cursor-grabbing"
            >
              <div className="rounded-sm border border-[#E5DCCB] bg-white p-3 pb-5 shadow-[0_14px_30px_rgba(11,25,44,0.16)]">
                <div className="group relative aspect-square w-full overflow-hidden bg-[#F4EFE6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activePhoto.public_url}
                    alt={activePhoto.caption || `Recuerdo navideño ${safeIndex + 1}`}
                    className="h-full w-full object-cover select-none"
                    draggable={false}
                  />
                  <button
                    type="button"
                    onClick={() => setZoomedPhoto(activePhoto)}
                    aria-label="Ampliar fotografía"
                    className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#0B192C]/75 text-[#FDF8F0] opacity-85 transition hover:bg-[#0B192C] sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Expand className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 min-h-[2.25rem] px-1 text-center">
                  {activePhoto.caption ? (
                    <p className="font-handwriting text-xl leading-snug text-[#1E2421]">
                      {activePhoto.caption}
                    </p>
                  ) : (
                    <p className="font-handwriting text-lg text-[#1E2421]/45">
                      Recuerdo {safeIndex + 1} de {total}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Foto anterior"
              className="absolute left-0 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#FDF8F0]/95 text-[#0B192C] shadow-md transition hover:bg-[#D4AF37] hover:text-[#0B192C] active:scale-95"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Siguiente foto"
              className="absolute right-0 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#FDF8F0]/95 text-[#0B192C] shadow-md transition hover:bg-[#D4AF37] hover:text-[#0B192C] active:scale-95"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="mt-2 flex items-center justify-center gap-2">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id ?? idx}
                  type="button"
                  onClick={() => goTo(idx, idx > safeIndex ? 1 : -1)}
                  aria-label={`Ir a foto ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeIndex
                      ? 'w-6 bg-[#B91C1C]'
                      : 'w-2 bg-[#D4AF37]/45 hover:bg-[#D4AF37]'
                  }`}
                />
              ))}
            </div>
            <p className="mt-1.5 text-center text-[11px] text-[#1E2421]/55">
              Desliza o usa las flechas ({safeIndex + 1} / {total})
            </p>
          </>
        )}
      </div>

      {/* Lightbox para ver la foto completa */}
      <AnimatePresence>
        {zoomedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedPhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/90 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-lg rounded-sm bg-white p-3 pb-5 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setZoomedPhoto(null)}
                aria-label="Cerrar vista ampliada"
                className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#B91C1C] text-white shadow-lg"
              >
                <X className="h-4 w-4" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={zoomedPhoto.public_url}
                alt={zoomedPhoto.caption || 'Recuerdo navideño ampliado'}
                className="max-h-[70vh] w-full object-contain bg-[#F4EFE6]"
              />
              {zoomedPhoto.caption && (
                <p className="mt-3 text-center font-handwriting text-2xl text-[#1E2421]">
                  {zoomedPhoto.caption}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
