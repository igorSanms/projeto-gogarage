import { useEffect } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Flame,
  Play,
  X,
} from 'lucide-react';

export interface VideoItem {
  id: string;
  title: string;
  thumbnail: string;
  duration: string;
  viewsLabel: string;
  metaLabel: string;
  series: 'lista10' | 'channel';
  topBadge?: string;
  overlayTop?: string;
  overlayHighlight?: string;
  youtubeUrl?: string;
  description?: string;
}

interface VideoModalProps {
  video: VideoItem | null;
  onClose: () => void;
  onOpenLista10: () => void;
  onExploreCars: () => void;
}

export function VideoModal({
  video,
  onClose,
  onOpenLista10,
  onExploreCars,
}: VideoModalProps) {
  useEffect(() => {
    if (!video) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [video, onClose]);

  if (!video) return null;

  const isLista10 = video.series === 'lista10';
  const externalUrl =
    video.youtubeUrl || 'https://www.youtube.com/@AutoSuper';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Prévia visual do vídeo */}
        <div className="relative aspect-video bg-black overflow-hidden">
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/40" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar vídeo"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black text-white inline-flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>

          {isLista10 && video.overlayTop && (
            <div className="absolute top-4 left-4 right-14 flex flex-col items-start gap-1">
              <span className="text-white font-display font-extrabold text-xs sm:text-base uppercase tracking-tight drop-shadow">
                {video.overlayTop}
              </span>
              {video.overlayHighlight && (
                <span className="inline-block px-2 py-0.5 rounded bg-[#FFE600] text-black font-display font-black text-sm sm:text-lg uppercase tracking-tight">
                  {video.overlayHighlight}
                </span>
              )}
            </div>
          )}

          {!isLista10 && video.topBadge && (
            <span className="absolute top-4 left-4 px-2.5 py-1 rounded-md bg-[#F04438] text-white text-[11px] font-extrabold uppercase tracking-wide">
              {video.topBadge}
            </span>
          )}

          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-brand-orange hover:bg-brand-orangeHover text-white inline-flex items-center justify-center shadow-lg transition hover:scale-105"
            aria-label="Abrir vídeo no YouTube"
          >
            <Play className="w-7 h-7 fill-current ml-0.5" />
          </a>

          <span className="absolute bottom-4 right-4 px-2 py-0.5 rounded bg-black/85 text-white text-xs font-bold">
            {video.duration}
          </span>
        </div>

        {/* Informações e atalhos */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {isLista10 ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-500 text-white font-bold">
                  Lista 10
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-brand-orangeLight text-brand-orange font-bold">
                  <Flame className="w-3 h-3" />
                  Auto Super
                </span>
              )}
              <span className="text-slate-500 font-medium">
                {video.viewsLabel} • {video.metaLabel}
              </span>
            </div>

            <h3 className="font-display font-extrabold text-lg sm:text-xl text-brand-ink leading-snug">
              {video.title}
            </h3>

            {video.description && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {video.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition"
            >
              <span>Assistir no YouTube</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            {isLista10 ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLista10();
                }}
                className="h-10 px-4 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition"
              >
                <span>Conhecer o Lista 10</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExploreCars();
                }}
                className="h-10 px-4 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition"
              >
                <span>Explorar carros à venda</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}