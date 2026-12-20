import {
  type MouseEvent,
  type TouchEvent,
  type WheelEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface ImageLightboxProps {
  isOpen: boolean;
  images: string[];
  initialIndex: number;
  title: string;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function ImageLightbox({
  isOpen,
  images,
  initialIndex,
  title,
  onClose,
}: ImageLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    originX: number;
    originY: number;
  } | null>(null);
  const swipeStartXRef = useRef<number | null>(null);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const clampOffset = useCallback(
    (nextX: number, nextY: number, targetZoom: number) => {
      if (targetZoom <= 1 || !stageRef.current) {
        return { x: 0, y: 0 };
      }
      const rect = stageRef.current.getBoundingClientRect();
      const maxX = Math.max(0, (rect.width * (targetZoom - 1)) / 2);
      const maxY = Math.max(0, (rect.height * (targetZoom - 1)) / 2);
      return {
        x: clamp(nextX, -maxX, maxX),
        y: clamp(nextY, -maxY, maxY),
      };
    },
    []
  );

  const resetZoom = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const applyZoom = useCallback(
    (targetZoom: number, pivotX = 0, pivotY = 0) => {
      const clampedZoom = clamp(Number(targetZoom.toFixed(2)), MIN_ZOOM, MAX_ZOOM);
      setZoom((prevZoom) => {
        if (clampedZoom <= 1) {
          setOffset({ x: 0, y: 0 });
          return 1;
        }
        const ratio = clampedZoom / prevZoom;
        setOffset((prevOffset) =>
          clampOffset(
            (prevOffset.x - pivotX) * ratio + pivotX,
            (prevOffset.y - pivotY) * ratio + pivotY,
            clampedZoom
          )
        );
        return clampedZoom;
      });
    },
    [clampOffset]
  );

  const goPrev = useCallback(() => {
    if (images.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    resetZoom();
  }, [images.length, resetZoom]);

  const goNext = useCallback(() => {
    if (images.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % images.length);
    resetZoom();
  }, [images.length, resetZoom]);

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(clamp(initialIndex, 0, Math.max(0, images.length - 1)));
      resetZoom();
    }
  }, [images.length, initialIndex, isOpen, resetZoom]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        goPrev();
      } else if (event.key === 'ArrowRight') {
        goNext();
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        applyZoom(zoom + 0.5);
      } else if (event.key === '-') {
        event.preventDefault();
        applyZoom(zoom - 0.5);
      } else if (event.key === '0') {
        event.preventDefault();
        resetZoom();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [applyZoom, goNext, goPrev, isOpen, onClose, resetZoom, zoom]);

  if (!isOpen || images.length === 0) return null;

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.35 : -0.35;
    if (!stageRef.current) {
      applyZoom(zoom + delta);
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const pivotX = event.clientX - (rect.left + rect.width / 2);
    const pivotY = event.clientY - (rect.top + rect.height / 2);
    applyZoom(zoom + delta, pivotX * 0.4, pivotY * 0.4);
  }

  function handleDoubleClick(event: MouseEvent<HTMLDivElement>) {
    event.stopPropagation();
    if (zoom > 1) {
      resetZoom();
      return;
    }
    if (!stageRef.current) {
      applyZoom(2.2);
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const pivotX = event.clientX - (rect.left + rect.width / 2);
    const pivotY = event.clientY - (rect.top + rect.height / 2);
    applyZoom(2.2, pivotX * 0.5, pivotY * 0.5);
  }

  function handleMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (zoom <= 1) return;
    event.preventDefault();
    setIsDragging(true);
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  }

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (!isDragging || !dragStartRef.current) return;
    const dx = event.clientX - dragStartRef.current.x;
    const dy = event.clientY - dragStartRef.current.y;
    setOffset(
      clampOffset(
        dragStartRef.current.originX + dx,
        dragStartRef.current.originY + dy,
        zoom
      )
    );
  }

  function endMouseDrag() {
    setIsDragging(false);
    dragStartRef.current = null;
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (event.touches.length === 2) {
      const [t1, t2] = [event.touches[0], event.touches[1]];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      pinchStartRef.current = { dist, zoom };
      dragStartRef.current = null;
      swipeStartXRef.current = null;
      return;
    }

    if (event.touches.length === 1) {
      const touch = event.touches[0];
      if (zoom > 1) {
        setIsDragging(true);
        dragStartRef.current = {
          x: touch.clientX,
          y: touch.clientY,
          originX: offset.x,
          originY: offset.y,
        };
      } else {
        swipeStartXRef.current = touch.clientX;
      }
    }
  }

  function handleTouchMove(event: TouchEvent<HTMLDivElement>) {
    if (event.touches.length === 2 && pinchStartRef.current) {
      const [t1, t2] = [event.touches[0], event.touches[1]];
      const newDist = Math.hypot(
        t2.clientX - t1.clientX,
        t2.clientY - t1.clientY
      );
      const nextZoom =
        pinchStartRef.current.zoom * (newDist / pinchStartRef.current.dist);
      applyZoom(nextZoom);
      return;
    }

    if (event.touches.length === 1 && dragStartRef.current && zoom > 1) {
      const touch = event.touches[0];
      const dx = touch.clientX - dragStartRef.current.x;
      const dy = touch.clientY - dragStartRef.current.y;
      setOffset(
        clampOffset(
          dragStartRef.current.originX + dx,
          dragStartRef.current.originY + dy,
          zoom
        )
      );
    }
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (pinchStartRef.current && event.touches.length < 2) {
      pinchStartRef.current = null;
    }

    if (dragStartRef.current) {
      setIsDragging(false);
      dragStartRef.current = null;
    }

    if (
      swipeStartXRef.current !== null &&
      event.changedTouches.length === 1 &&
      zoom <= 1
    ) {
      const endX = event.changedTouches[0].clientX;
      const deltaX = endX - swipeStartXRef.current;
      swipeStartXRef.current = null;

      if (Math.abs(deltaX) > 60) {
        if (deltaX < 0) goNext();
        else goPrev();
        return;
      }

      // Detecção de duplo toque para alternar zoom no mobile
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        if (zoom > 1) resetZoom();
        else applyZoom(2.2);
        lastTapRef.current = 0;
      } else {
        lastTapRef.current = now;
      }
    }
  }

  const currentImage = images[currentIndex] ?? images[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Galeria ampliada de ${title}`}
      className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-sm flex flex-col select-none"
      onClick={onClose}
    >
      {/* Barra superior */}
      <div
        className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-sm font-bold text-white truncate">{title}</p>
          <p className="text-[11px] text-slate-400">
            Foto {currentIndex + 1} de {images.length} •{' '}
            {Math.round(zoom * 100)}%
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => applyZoom(zoom - 0.5)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Diminuir zoom"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white inline-flex items-center justify-center transition"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={resetZoom}
            disabled={zoom === 1}
            aria-label="Resetar zoom"
            className="h-9 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">1x</span>
          </button>

          <button
            type="button"
            onClick={() => applyZoom(zoom + 0.5)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Aumentar zoom"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white inline-flex items-center justify-center transition"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar galeria"
            className="ml-1 w-9 h-9 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white inline-flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Área principal da foto */}
      <div
        ref={stageRef}
        className={`relative flex-1 overflow-hidden flex items-center justify-center touch-none ${
          zoom > 1
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-zoom-in'
        }`}
        onClick={(e) => e.stopPropagation()}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={endMouseDrag}
        onMouseLeave={endMouseDrag}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={currentImage}
          alt={`${title} — imagem ${currentIndex + 1}`}
          draggable={false}
          className={`max-h-[74vh] max-w-[92vw] object-contain rounded-lg ${
            isDragging ? '' : 'transition-transform duration-150 ease-out'
          }`}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
          }}
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Foto anterior"
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/15 text-white inline-flex items-center justify-center transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Próxima foto"
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/15 text-white inline-flex items-center justify-center transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Miniaturas e dica de atalhos */}
      <div
        className="px-4 sm:px-6 py-3 border-t border-white/10 space-y-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        {images.length > 1 && (
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
            {images.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => {
                  setCurrentIndex(idx);
                  resetZoom();
                }}
                aria-label={`Ver foto ${idx + 1}`}
                className={`relative w-16 h-11 rounded-lg overflow-hidden shrink-0 border-2 transition ${
                  idx === currentIndex
                    ? 'border-brand-orange scale-105'
                    : 'border-white/15 opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={src}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
        <p className="text-center text-[11px] text-slate-400">
          Scroll, duplo clique ou pinça para zoom • Arraste para mover • Setas
          para navegar • Esc para fechar
        </p>
      </div>
    </div>
  );
}