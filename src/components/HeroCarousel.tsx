import {
  type MouseEvent,
  type TouchEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  PlusCircle,
  Search,
  ShieldCheck,
  Tv,
  Zap,
} from 'lucide-react';
import type { AppView } from '../types/listing';

interface HeroCarouselProps {
  onOpenLista10: () => void;
  onFilterLista10Cars: () => void;
  onFilterBelowFipe?: () => void;
  onNavigate: (view: AppView) => void;
}

const SLIDE_COUNT = 2;

export function HeroCarousel({
  onOpenLista10,
  onFilterLista10Cars,
  onNavigate,
}: HeroCarouselProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredSide, setHoveredSide] = useState<'left' | 'right' | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDE_COUNT);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, activeSlide]);

  function nextSlide() {
    setActiveSlide((prev) => (prev + 1) % SLIDE_COUNT);
  }

  function prevSlide() {
    setActiveSlide((prev) => (prev - 1 + SLIDE_COUNT) % SLIDE_COUNT);
  }

  function handleMouseMove(event: MouseEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const edgeZone = Math.min(180, rect.width * 0.15);

    if (x <= edgeZone) {
      setHoveredSide('left');
    } else if (x >= rect.width - edgeZone) {
      setHoveredSide('right');
    } else {
      setHoveredSide(null);
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLElement>) {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    const startX = touchStartXRef.current;
    const endX = event.changedTouches[0]?.clientX ?? null;
    touchStartXRef.current = null;
    if (startX === null || endX === null) return;
    const delta = startX - endX;
    if (Math.abs(delta) > 45) {
      if (delta > 0) nextSlide();
      else prevSlide();
    }
  }

  return (
    <section
      aria-label="Destaques gogarage"
      onMouseEnter={() => setIsPaused(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setIsPaused(false);
        setHoveredSide(null);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden border-b border-slate-200/70 bg-[#FFF9F2]"
    >
      {/* Setas laterais (Desktop — visíveis ao aproximar o mouse das bordas) */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Slide anterior"
        className={`hidden lg:flex absolute left-1.5 xl:left-5 top-1/2 -translate-y-1/2 z-20 p-2 items-center justify-center bg-transparent transition-all duration-300 ${
          activeSlide === 1
            ? 'text-white/75 hover:text-white drop-shadow-sm'
            : 'text-slate-600/75 hover:text-brand-orange'
        } ${
          hoveredSide === 'left'
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none focus-visible:opacity-100 focus-visible:pointer-events-auto'
        }`}
      >
        <ChevronLeft className="w-10 h-10" strokeWidth={1.75} />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Próximo slide"
        className={`hidden lg:flex absolute right-1.5 xl:right-5 top-1/2 -translate-y-1/2 z-20 p-2 items-center justify-center bg-transparent transition-all duration-300 ${
          activeSlide === 1
            ? 'text-white/75 hover:text-white drop-shadow-sm'
            : 'text-slate-600/75 hover:text-brand-orange'
        } ${
          hoveredSide === 'right'
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none focus-visible:opacity-100 focus-visible:pointer-events-auto'
        }`}
      >
        <ChevronRight className="w-10 h-10" strokeWidth={1.75} />
      </button>

      {/* Faixa deslizante dos slides */}
      <div
        className="flex transition-transform duration-700 ease-in-out will-change-transform"
        style={{ transform: `translateX(-${activeSlide * 100}%)` }}
      >
        {/* SLIDE 1 — Lista 10 */}
        <div className="relative w-full shrink-0 overflow-hidden bg-[#FFF9F2] flex items-end">
          <img
            src="/images/banner1.png"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
          />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 xl:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-4 items-end lg:min-h-[453px]">
            <div className="lg:col-span-7 space-y-5 pt-8 pb-4 sm:pt-12 lg:py-14 self-center">
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-orange-200/80 shadow-xs text-xs font-semibold">
                <span className="text-brand-orange font-bold">
                  Auto Super + Lucas Fontana
                </span>
                <span className="w-1 h-1 rounded-full bg-slate-300" />
                <span className="text-brand-ink">
                  Alcance de +2 milhões de inscritos
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-2.5">
                <h1 className="font-display font-black italic text-4xl sm:text-6xl tracking-tight leading-none text-brand-ink">
                  LISTA <span className="text-brand-orange">10</span>
                </h1>
                <span className="text-xs sm:text-sm font-bold text-brand-orange">
                  by gogarage
                </span>
              </div>

              <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                Seu carro nos vídeos da{' '}
                <strong className="text-brand-ink">Auto Super</strong> e do{' '}
                <strong className="text-brand-ink">Lucas Fontana</strong>, para
                mais de{' '}
                <strong className="text-brand-ink">2 milhões de inscritos</strong>{' '}
                apaixonados por carros.
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Tv className="w-4 h-4 text-brand-orange" />
                  Exposição nacional no YouTube
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-brand-orange" />
                  Venda muito mais rápida
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-brand-orange" />
                  Direto com o comprador
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenLista10}
                  className="px-6 py-3.5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white font-display font-extrabold text-xs sm:text-sm uppercase tracking-wide shadow-sm transition inline-flex items-center gap-2"
                >
                  <Flame className="w-4 h-4" />
                  <span>Colocar meu carro no Lista 10</span>
                </button>

                <button
                  type="button"
                  onClick={onFilterLista10Cars}
                  className="px-5 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-brand-orange text-brand-ink font-semibold text-xs sm:text-sm transition inline-flex items-center gap-2"
                >
                  <span>Ver carros da Lista 10</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex items-end justify-center lg:justify-end self-end">
              <picture className="flex items-end justify-center lg:justify-end max-w-full">
                <source
                  media="(min-width: 1024px)"
                  srcSet="/images/homemApontando.png"
                />
                <img
                  src="/images/apontandoPraCima.png"
                  alt="Apresentador apontando para o Lista 10"
                  className="w-auto h-[300px] sm:h-[360px] lg:h-[435px] max-w-full object-contain object-bottom lg:-translate-x-[70px] pointer-events-none select-none"
                />
              </picture>
            </div>
          </div>
        </div>

        {/* SLIDE 2 — Peças na gogarage */}
        <div className="relative w-full shrink-0 overflow-hidden bg-[#2A0E00] flex items-end">
          <img
            src="/images/banner2.png"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
          />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 xl:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-4 items-end lg:min-h-[453px]">
            <div className="lg:col-span-7 space-y-5 pt-8 pb-4 sm:pt-12 lg:py-14 self-center">
              <div className="space-y-1">
                <p className="font-display font-black uppercase text-2xl sm:text-3xl lg:text-4xl tracking-tight leading-none text-white">
                  PEÇAS NA
                </p>
                <h1 className="font-display font-black text-5xl sm:text-6xl tracking-tight leading-[0.95] text-white">
                  <span className="text-brand-orange">
                    g
                    <span className="relative inline-block">
                      o
                      <span
                        aria-hidden="true"
                        className="absolute left-0.5 right-0.5 -bottom-1 h-[4px] sm:h-[5px] rounded-full bg-brand-orange"
                      />
                    </span>
                  </span>
                  garage
                </h1>
              </div>

              <p className="text-base sm:text-lg text-white/85 max-w-md leading-relaxed">
                <strong className="text-white font-bold">839 peças</strong> e
                acessórios à venda, de particulares e lojas, 2 novas nesta
                semana.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('parts')}
                  className="px-6 py-3.5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white font-display font-extrabold text-xs sm:text-sm uppercase tracking-wide shadow-sm transition inline-flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Ver as peças</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('sell')}
                  className="px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/35 hover:border-white/70 text-white font-semibold text-xs sm:text-sm transition inline-flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Anunciar peça por R$ 4,90</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex items-end justify-center lg:justify-end self-end">
              <img
                src="/images/mulherRock.png"
                alt="Entusiasta apresentando peças na gogarage"
                className="w-auto h-[300px] sm:h-[360px] lg:h-[435px] max-w-full object-contain object-bottom lg:-translate-x-[30px] pointer-events-none select-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Indicadores de slide */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {Array.from({ length: SLIDE_COUNT }).map((_, index) => {
          const active = index === activeSlide;
          return (
            <button
              key={index}
              type="button"
              onClick={() => setActiveSlide(index)}
              aria-label={`Ir para o slide ${index + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                active
                  ? 'w-7 bg-brand-orange'
                  : activeSlide === 1
                    ? 'w-2 bg-white/45 hover:bg-white/75'
                    : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}