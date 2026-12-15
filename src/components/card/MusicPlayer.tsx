'use client';

import { Volume2, VolumeX, Play, Pause } from 'lucide-react';
import type { MusicTrackOption } from '@/lib/types';

interface MusicPlayerProps {
  track: MusicTrackOption;
  isPlaying: boolean;
  isMuted: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
}

export function MusicPlayer({
  track,
  isPlaying,
  isMuted,
  onTogglePlay,
  onToggleMute,
}: MusicPlayerProps) {
  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#0B192C]/90 px-3 py-2 text-xs text-[#FDF8F0] shadow-xl backdrop-blur-md">
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pausar música navideña' : 'Reproducir música navideña'}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#B91C1C] text-[#FDF8F0] transition hover:bg-[#991B1B] active:scale-95"
      >
        {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
      </button>

      <div className="hidden sm:flex flex-col pr-1 leading-tight">
        <span className="text-[10px] uppercase tracking-wider text-[#D4AF37]">
          Música navideña
        </span>
        <span className="max-w-[130px] truncate font-medium text-[#FDF8F0]">
          {track.name}
        </span>
      </div>

      <button
        type="button"
        onClick={onToggleMute}
        aria-label={isMuted ? 'Activar sonido' : 'Silenciar música'}
        title={isMuted ? 'Activar sonido' : 'Silenciar'}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#FDF8F0]/10 text-[#D4AF37] transition hover:bg-[#FDF8F0]/20 active:scale-95"
      >
        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>
    </div>
  );
}
