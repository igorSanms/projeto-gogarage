import { type FormEvent, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  Phone,
  Play,
  Send,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Eye,
  FileText,
  Flag,
  Flame,
  Gauge,
  ImageOff,
  Info,
  ListChecks,
  MapPin,
  MessageCircle,
  MessageSquare,
  Share2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ImageLightbox } from '../components/ImageLightbox';
import { ListingCard } from '../components/ListingCard';
import type { AppView, Listing, ListingQuestion } from '../types/listing';
import { getDiscountPct } from '../utils/filters';
import {
  buildShareUrl,
  buildWhatsAppUrl,
  formatBRL,
  getGalleryImages,
  getItemCode,
} from '../utils/listingMeta';

interface CarDetailPageProps {
  item: Listing;
  allListings: Listing[];
  isFavorite: boolean;
  favorites: number[];
  onToggleFavorite: (id: number) => void;
  onOpenDetail: (item: Listing) => void;
  onNavigate: (view: AppView) => void;
  onBack: () => void;
  onNotify: (title: string, desc: string) => void;
}

export function CarDetailPage({
  item,
  allListings,
  isFavorite,
  favorites,
  onToggleFavorite,
  onOpenDetail,
  onNavigate,
  onBack,
  onNotify,
}: CarDetailPageProps) {
  const images = useMemo(() => getGalleryImages(item), [item]);
  const itemCode = useMemo(() => getItemCode(item), [item]);

  const [activePhoto, setActivePhoto] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [priceAlertOn, setPriceAlertOn] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [questions, setQuestions] = useState<ListingQuestion[]>(
    item.questions ?? []
  );
  const [questionText, setQuestionText] = useState('');

  const sellerName = item.seller?.name || 'Vendedor gogarage';
  const sellerInitials =
    item.seller?.initials ||
    sellerName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  const sellerSince = item.seller?.since || '2024';
  const sellerPhone = item.seller?.phone || '';
  const sellerInstagram = item.seller?.instagram || '';
  const cleanInstagram = sellerInstagram.replace(/^@/, '');
  const phoneDigits = sellerPhone.replace(/\D/g, '');

  const discountPct = getDiscountPct(item);
  const belowFipe = item.fipe > 0 && item.price < item.fipe;
  const fipeDiff = item.fipe > 0 ? Math.abs(item.fipe - item.price) : 0;
  const aboveFipePct =
    item.fipe > 0 && item.price > item.fipe
      ? ((item.price - item.fipe) / item.fipe) * 100
      : 0;
  const marketAvgValue =
    item.marketAvg > 0
      ? item.marketAvg
      : item.fipe > 0
        ? Math.round((item.price + item.fipe) / 2)
        : item.price;

  const isLista10 = item.tags.includes('lista10');
  const savesDisplay = Math.max(
    0,
    (item.savesCount ?? 0) + (isFavorite ? 1 : 0)
  );
  const priceValueOnly = formatBRL(item.price).replace(/^R\$\s*/u, '');
  const publishedLabel = item.publishedText || 'Publicado hoje';
  const yearShort = item.year.split('/')[0] || item.year;
  const summaryLine = [item.location, yearShort, item.km]
    .filter(Boolean)
    .join(' • ')
    .toUpperCase();
  const isLongDescription = (item.description ?? '').length > 200;

  const visibleGallery = useMemo(() => {
    if (images.length === 0) return [];
    const count = Math.min(3, images.length);
    return Array.from({ length: count }, (_, offset) => {
      const idx = (activePhoto + offset) % images.length;
      return { src: images[idx], idx };
    });
  }, [activePhoto, images]);

  const relatedCars = useMemo(() => {
    return allListings
      .filter((l) => l.category === 'carros' && l.id !== item.id)
      .map((candidate) => {
        let score = 0;
        if (candidate.brand === item.brand) score += 3;
        if (candidate.body === item.body) score += 2;
        if (Math.abs(candidate.price - item.price) <= item.price * 0.35) {
          score += 2;
        }
        if (candidate.tags.includes('lista10') && isLista10) score += 1;
        return { candidate, score };
      })
      .sort(
        (a, b) =>
          b.score - a.score || b.candidate.viewsToday - a.candidate.viewsToday
      )
      .slice(0, 4)
      .map((entry) => entry.candidate);
  }, [allListings, isLista10, item.body, item.brand, item.id, item.price]);

  const whatsappHref = buildWhatsAppUrl(
    phoneDigits || sellerPhone,
    `Olá! Tenho interesse no ${item.title} (${itemCode}). Ainda está disponível?`
  );

  const lista10WhatsappHref = buildWhatsAppUrl(
    phoneDigits || sellerPhone,
    `Olá! Vi o ${item.title} (${itemCode}) no Lista 10 e tenho interesse. Ainda está disponível?`
  );
  const lista10VideoUrl = 'https://www.youtube.com/@AutoSuper';
  const lista10Thumb = images[0] || '';

  function handlePrevPhoto() {
    if (images.length <= 1) return;
    setActivePhoto((prev) => (prev - 1 + images.length) % images.length);
  }

  function handleNextPhoto() {
    if (images.length <= 1) return;
    setActivePhoto((prev) => (prev + 1) % images.length);
  }

  function handleOpenLightboxAt(index: number) {
    setActivePhoto(index);
    setLightboxOpen(true);
  }

  async function handleShare() {
    const shareUrl = buildShareUrl(item);
    try {
      await navigator.clipboard.writeText(shareUrl);
      onNotify('Link copiado!', 'Pronto para compartilhar este veículo.');
    } catch {
      onNotify('Compartilhar anúncio', `Código do anúncio: ${itemCode}`);
    }
  }

  function handleTogglePriceAlert() {
    setPriceAlertOn((prev) => {
      const next = !prev;
      onNotify(
        next ? 'Alerta ativado!' : 'Alerta desativado',
        next
          ? `Avisaremos se o preço do ${item.title} baixar.`
          : 'Você não receberá mais alertas deste anúncio.'
      );
      return next;
    });
  }

  function handleReportAd() {
    onNotify(
      'Denúncia registrada',
      'Nossa equipe irá revisar este anúncio em breve.'
    );
  }

  function handleQuestionSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = questionText.trim();
    if (text.length < 5) {
      onNotify(
        'Pergunta muito curta',
        'Escreva sua dúvida com um pouco mais de detalhe.'
      );
      return;
    }

    setQuestions((prev) => [
      { author: 'Você', time: 'Agora', text, reply: null },
      ...prev,
    ]);
    setQuestionText('');
    onNotify(
      'Pergunta enviada!',
      `Sua dúvida foi publicada para ${sellerName} responder.`
    );
  }

  const heroSpecs = [
    { label: 'Cidade', value: item.location },
    { label: 'Ano', value: item.year },
    { label: 'KM', value: item.km },
    { label: 'Câmbio', value: item.gear },
    { label: 'Carroceria', value: item.body },
    { label: 'Combustível', value: item.fuel },
    { label: 'Final da placa', value: item.plateEnd },
    { label: 'Cor', value: item.color },
  ];

  const engineSpecs = [
    { label: 'Motor', value: item.engine },
    { label: 'Potência', value: item.power },
    { label: 'Torque', value: item.torque },
    { label: 'Tração', value: item.traction },
  ];

  const techSpecs = [
    { label: 'Marca', value: item.brand },
    { label: 'Modelo', value: item.model },
    { label: 'Portas', value: item.doors },
    { label: 'Direção', value: item.steering },
  ];

  const galleryColsClass =
    visibleGallery.length >= 3
      ? 'md:grid-cols-3'
      : visibleGallery.length === 2
        ? 'md:grid-cols-2'
        : 'grid-cols-1';

  return (
    <div className="w-full pb-14">
      {/* Barra superior / Breadcrumb */}
      <div className="w-full bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="h-8 px-3.5 rounded-full bg-slate-100 hover:bg-slate-200/80 text-xs font-bold text-brand-ink inline-flex items-center gap-1.5 transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar para anúncios</span>
            </button>

            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 truncate"
            >
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:text-brand-orange transition"
              >
                Início
              </button>
              <ChevronRight className="w-3 h-3 shrink-0" />
              <button
                type="button"
                onClick={() => onNavigate('cars')}
                className="hover:text-brand-orange transition"
              >
                Carros
              </button>
              <ChevronRight className="w-3 h-3 shrink-0" />
              <span className="truncate">{item.stateName || item.location}</span>
              <ChevronRight className="w-3 h-3 shrink-0" />
              <span className="text-brand-ink font-semibold truncate">
                {item.brand}
              </span>
            </nav>
          </div>

          <span className="text-xs text-slate-400 font-medium shrink-0">
            {publishedLabel}
          </span>
        </div>
      </div>

      {/* Galeria tripla de ponta a ponta */}
      <section className="relative w-full bg-slate-900 overflow-hidden">
        {visibleGallery.length > 0 ? (
          <div
            className={`grid grid-cols-1 ${galleryColsClass} h-[280px] sm:h-[340px] lg:h-[390px] w-full`}
          >
            {visibleGallery.map(({ src, idx }, pos) => (
              <button
                key={`${src}-${idx}-${pos}`}
                type="button"
                onClick={() => handleOpenLightboxAt(idx)}
                aria-label={`Ampliar foto ${idx + 1} de ${item.title}`}
                className={`relative h-full w-full overflow-hidden group cursor-zoom-in ${
                  pos > 0 ? 'hidden md:block' : 'block'
                }`}
              >
                <img
                  src={src}
                  alt={`${item.title} — foto ${idx + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35 pointer-events-none" />
              </button>
            ))}
          </div>
        ) : (
          <div className="h-[280px] sm:h-[340px] flex flex-col items-center justify-center text-slate-400 gap-2 bg-slate-100">
            <ImageOff className="w-10 h-10" />
            <span className="text-xs font-semibold">
              Imagem não disponível
            </span>
          </div>
        )}

        {/* Badges superiores alinhados ao container */}
        <div className="pointer-events-none absolute top-4 inset-x-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center gap-2">
            {item.boosted && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-orange text-white text-[11px] font-extrabold uppercase tracking-wide shadow-sm">
                <Flame className="w-3.5 h-3.5" />
                Impulsionado • 10 pts
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-sm text-white text-[11px] font-bold uppercase tracking-wide">
              <Eye className="w-3.5 h-3.5" />
              {item.viewsToday} views
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-sm text-white text-[11px] font-bold uppercase tracking-wide">
              <Bookmark className="w-3.5 h-3.5" />
              {savesDisplay} saves
            </span>
          </div>
        </div>

        {/* Setas laterais da galeria */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevPhoto}
              aria-label="Foto anterior"
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-brand-ink inline-flex items-center justify-center shadow-md transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNextPhoto}
              aria-label="Próxima foto"
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-brand-ink inline-flex items-center justify-center shadow-md transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </section>

      {/* Conteúdo principal sobreposto ao rodapé da galeria */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-12 sm:-mt-16 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Coluna principal */}
          <div className="lg:col-span-8 space-y-6">
            {/* Card 1 — Cabeçalho do anúncio + resumo 4x2 + aviso */}
            <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 clean-shadow">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  {summaryLine && (
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {summaryLine}
                    </p>
                  )}
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-ink leading-tight">
                    {item.title}
                  </h1>
                  {item.subtitle && (
                    <p className="text-sm text-slate-500">{item.subtitle}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 px-4 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm transition whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Falar com o vendedor</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    aria-label={
                      isFavorite
                        ? 'Remover dos salvos'
                        : 'Salvar anúncio'
                    }
                    className={`h-10 px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition ${
                      isFavorite
                        ? 'bg-brand-orange border-brand-orange text-white shadow-sm'
                        : 'bg-white border-slate-200 hover:border-brand-orange text-brand-ink hover:text-brand-orange'
                    }`}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`}
                    />
                    <span>{isFavorite ? 'Salvo' : 'Salvar'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Compartilhar anúncio"
                    className="h-10 w-10 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-600 inline-flex items-center justify-center transition"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-5 pt-6 mt-6 border-t border-slate-100">
                {heroSpecs.map(({ label, value }) => (
                  <div key={label} className="space-y-0.5 min-w-0">
                    <p className="text-[11px] font-medium text-slate-400">
                      {label}
                    </p>
                    <p className="text-sm font-bold text-brand-ink truncate">
                      {value || '—'}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200/70 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <p>
                  A Go Garage não intermedia a negociação, pagamento ou entrega.
                  A responsabilidade por informações, condições, documentação e
                  transação é exclusivamente das partes.
                </p>
              </div>
            </section>

            {/* Card 2 — Sobre este veículo */}
            <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 clean-shadow space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-bold text-base sm:text-lg text-brand-ink flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </span>
                  <span>Sobre este veículo</span>
                </h2>
                <span className="text-xs font-medium text-slate-400">
                  Texto do anunciante
                </span>
              </div>

              <div className="space-y-2">
                <p
                  className={`text-sm text-slate-600 leading-relaxed whitespace-pre-line ${
                    !descExpanded && isLongDescription ? 'line-clamp-3' : ''
                  }`}
                >
                  {item.description}
                </p>

                {isLongDescription && (
                  <button
                    type="button"
                    onClick={() => setDescExpanded((prev) => !prev)}
                    className="text-xs font-bold text-brand-orange hover:text-brand-orangeHover inline-flex items-center gap-1 transition"
                  >
                    <span>
                      {descExpanded
                        ? 'Mostrar menos'
                        : 'Ver descrição completa'}
                    </span>
                    {descExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-slate-400" />
                  Anúncio verificado na comunidade gogarage
                </span>

                <button
                  type="button"
                  onClick={handleReportAd}
                  className="inline-flex items-center gap-1.5 hover:text-slate-600 transition"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Denunciar anúncio</span>
                </button>
              </div>
            </section>

            {/* Card 2.5 — Vídeo do Lista 10 (exibido apenas em anúncios da Lista 10) */}
            {isLista10 && (
              <section className="relative overflow-hidden rounded-3xl bg-[#0F172A] text-white p-5 sm:p-6 shadow-lg">
                <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-brand-orange/25 blur-3xl" />

                <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-center">
                  {/* Thumbnail clicável do episódio */}
                  <a
                    href={lista10VideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Assistir ${item.title} no Lista 10`}
                    className="md:col-span-6 group relative block aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-white/15 shadow-md"
                  >
                    {lista10Thumb ? (
                      <img
                        src={lista10Thumb}
                        alt={`Episódio do Lista 10 com ${item.title}`}
                        className="w-full h-full object-cover opacity-90 group-hover:scale-105 group-hover:opacity-100 transition duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-900">
                        <Flame className="w-10 h-10 text-brand-orange/70" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-slate-950/15" />

                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-sm border border-white/15 text-[10px] font-bold uppercase tracking-wider text-white">
                      <Flame className="w-3 h-3 text-brand-orange" />
                      Episódio no YouTube
                    </span>

                    <span className="absolute inset-0 m-auto w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-brand-orange group-hover:bg-brand-orangeHover text-white inline-flex items-center justify-center shadow-lg transition group-hover:scale-110">
                      <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5" />
                    </span>
                  </a>

                  {/* Marca Lista 10 + CTAs */}
                  <div className="md:col-span-6 space-y-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <p className="font-display font-black italic text-3xl sm:text-4xl tracking-tight leading-none text-white">
                          LISTA <span className="text-brand-orange">10</span>
                        </p>
                        <span className="text-xs font-bold text-slate-400">
                          by <span className="text-white">gogarage</span>
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        Este carro apareceu comentado em vídeo no programa.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <a
                        href={lista10WhatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 text-center shadow-sm transition"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Vi no Lista 10 — Falar no WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setShowPhone((prev) => !prev)}
                        className="w-full h-10 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-white/30 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition"
                      >
                        <Phone className="w-4 h-4 shrink-0" />
                        <span>
                          {showPhone ? sellerPhone || 'Indisponível' : 'Ligar'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Card 3 — Motorização, Ficha técnica, Opcionais e Procedência */}
            <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 clean-shadow space-y-7">
              {/* Motorização & Desempenho */}
              <div className="space-y-4">
                <h2 className="font-display font-bold text-base sm:text-lg text-brand-ink flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                    <Gauge className="w-4 h-4" />
                  </span>
                  <span>Motorização & Desempenho</span>
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {engineSpecs.map(({ label, value }) => (
                    <div
                      key={label}
                      className="rounded-2xl bg-slate-50/80 border border-slate-200/70 px-4 py-3 space-y-0.5"
                    >
                      <p className="text-[11px] font-medium text-slate-400">
                        {label}
                      </p>
                      <p className="text-sm font-bold text-brand-ink truncate">
                        {value || '—'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ficha técnica */}
              <div className="space-y-4 pt-6 border-t border-slate-100">
                <h2 className="font-display font-bold text-base sm:text-lg text-brand-ink flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                    <ClipboardList className="w-4 h-4" />
                  </span>
                  <span>Ficha técnica</span>
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {techSpecs.map(({ label, value }) => (
                    <div
                      key={label}
                      className="rounded-2xl bg-slate-50/80 border border-slate-200/70 px-4 py-3 space-y-0.5"
                    >
                      <p className="text-[11px] font-medium text-slate-400">
                        {label}
                      </p>
                      <p className="text-sm font-bold text-brand-ink truncate">
                        {value || '—'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Opcionais e recursos */}
              {item.options.length > 0 && (
                <div className="space-y-4 pt-6 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display font-bold text-base sm:text-lg text-brand-ink flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                        <ListChecks className="w-4 h-4" />
                      </span>
                      <span>Opcionais e recursos</span>
                    </h2>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-[11px] font-bold text-slate-600 shrink-0">
                      {item.options.length}{' '}
                      {item.options.length === 1 ? 'item' : 'itens'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                    {item.options.map((opt) => (
                      <div
                        key={opt}
                        className="rounded-xl bg-slate-50/70 border border-slate-200/70 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-slate-700"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{opt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Procedência e histórico */}
              {item.provenance.length > 0 && (
                <div className="space-y-4 pt-6 border-t border-slate-100">
                  <h2 className="font-display font-bold text-base sm:text-lg text-brand-ink flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 inline-flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </span>
                    <span>Procedência e histórico</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {item.provenance.map((entry) => (
                      <div
                        key={`${entry.label}-${entry.value}`}
                        className="rounded-2xl bg-slate-50/70 border border-slate-200/70 px-4 py-3 flex items-start gap-2.5"
                      >
                        {entry.ok ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-400 leading-tight">
                            {entry.label}
                          </p>
                          <p className="text-xs sm:text-sm font-bold text-brand-ink mt-0.5">
                            {entry.value}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Card 4 — Comparação de mercado */}
            {(item.fipe > 0 || item.marketAvg > 0) && (
              <section className="relative overflow-hidden rounded-3xl bg-[#0F172A] text-white p-6 sm:p-7 shadow-lg">
                <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-brand-orange/25 blur-3xl" />

                <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                      Comparação de mercado
                    </p>
                    <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white mt-0.5">
                      Como este preço se compara
                    </h2>
                  </div>

                  {item.fipe > 0 && belowFipe && (
                    <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                      Você economiza {formatBRL(fipeDiff)} (
                      {discountPct.toFixed(0)}% abaixo)
                    </span>
                  )}
                  {item.fipe > 0 && item.price > item.fipe && (
                    <span className="px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold">
                      {aboveFipePct.toFixed(0)}% acima da FIPE
                    </span>
                  )}
                  {item.fipe > 0 && item.price === item.fipe && (
                    <span className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-slate-200 text-xs font-bold">
                      Exatamente na FIPE
                    </span>
                  )}
                </div>

                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-6">
                  <div className="rounded-2xl bg-white/5 border border-brand-orange/70 px-4 py-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand-orange">
                      Valor anunciado
                    </p>
                    <p className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
                      {formatBRL(item.price)}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Média gogarage
                    </p>
                    <p className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
                      {formatBRL(marketAvgValue)}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Tabela FIPE
                    </p>
                    <p className="font-display font-extrabold text-xl sm:text-2xl text-white mt-1">
                      {item.fipe > 0 ? formatBRL(item.fipe) : '—'}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Card 5 — Perguntas */}
            <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 clean-shadow space-y-5">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-base sm:text-lg text-brand-ink flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </span>
                  <span>Perguntas ({questions.length})</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Tire dúvidas diretamente com o proprietário antes de agendar
                  uma visita.
                </p>
              </div>

              <form onSubmit={handleQuestionSubmit} className="space-y-3">
                <textarea
                  rows={3}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Escreva sua pergunta sobre manutenção, documentação ou estado do carro..."
                  className="w-full rounded-2xl bg-white border border-slate-200 px-4 py-3 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-orange resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition"
                  >
                    <Send className="w-3.5 h-3.5 text-brand-orange" />
                    <span>Enviar pergunta</span>
                  </button>
                </div>
              </form>

              {questions.length > 0 ? (
                <div className="space-y-3 pt-2">
                  {questions.map((q, idx) => (
                    <div
                      key={`${q.author}-${q.time}-${idx}`}
                      className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-brand-ink">
                          {q.author}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {q.time}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {q.text}
                      </p>

                      {q.reply && (
                        <div className="rounded-xl bg-orange-50/70 border border-orange-100 p-3 space-y-0.5">
                          <p className="text-[11px] font-bold text-brand-orange">
                            Resposta do vendedor
                          </p>
                          <p className="text-xs text-slate-700 leading-relaxed">
                            {q.reply}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 pt-1">
                  Nenhuma pergunta ainda. Seja o primeiro a perguntar ao
                  vendedor.
                </p>
              )}
            </section>
          </div>

          {/* Sidebar direita */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
            {/* Card principal: Preço, Vendedor, Contatos, Localização e Dica */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-5">
              {/* Bloco de preço */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {belowFipe ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Abaixo da FIPE
                    </span>
                  ) : item.fipe > 0 && item.price > item.fipe ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-[11px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Acima da FIPE
                    </span>
                  ) : item.fipe > 0 ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                      Na FIPE
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Preço pedido
                    </span>
                  )}

                  {item.fipe > 0 && (
                    <div className="flex items-center gap-1.5">
                      {belowFipe && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold">
                          -{discountPct.toFixed(0)}%
                        </span>
                      )}
                      <span className="text-xs text-slate-400 line-through">
                        {formatBRL(item.fipe)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-sm font-bold text-slate-500">R$</span>
                  <span className="font-display font-extrabold text-3xl sm:text-4xl text-brand-ink tracking-tight">
                    {priceValueOnly}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleTogglePriceAlert}
                  className={`w-full mt-3 h-10 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                    priceAlertOn
                      ? 'bg-brand-orangeLight border-orange-200 text-brand-orange'
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <Bell
                    className={`w-3.5 h-3.5 ${
                      priceAlertOn ? 'fill-current' : ''
                    }`}
                  />
                  <span>
                    {priceAlertOn
                      ? 'Alerta de preço ativado'
                      : 'Avisar se o preço baixar'}
                  </span>
                </button>
              </div>

              {/* Perfil do vendedor */}
              <div className="pt-5 border-t border-slate-100 flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-brand-orangeLight text-brand-orange font-display font-extrabold text-sm flex items-center justify-center shrink-0">
                  {sellerInitials}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display font-bold text-sm text-brand-ink truncate">
                      {sellerName}
                    </h3>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-400">
                    Membro desde {sellerSince}
                  </p>
                </div>
              </div>

              {/* Ações de contato */}
              <div className="space-y-2.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Falar no WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => setShowPhone((prev) => !prev)}
                  className="w-full h-10 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-sm font-bold text-brand-ink inline-flex items-center justify-center gap-2 transition"
                >
                  <Phone className="w-4 h-4" />
                  <span>{showPhone ? sellerPhone || 'Indisponível' : 'Ligar'}</span>
                </button>

                {cleanInstagram && (
                  <a
                    href={`https://instagram.com/${cleanInstagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-10 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-sm font-bold text-brand-ink inline-flex items-center justify-center gap-2 transition"
                  >
                    <span>@{cleanInstagram}</span>
                  </a>
                )}
              </div>

              {/* Localização */}
              <div className="pt-5 border-t border-slate-100 space-y-2.5">
                <p className="text-xs font-bold text-brand-ink flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                  <span>Localização</span>
                </p>

                <div
                  className="h-28 rounded-2xl border border-slate-200/80 bg-[#F1F5F9] relative overflow-hidden flex items-center justify-center"
                  style={{
                    backgroundImage:
                      'radial-gradient(#cbd5e1 1.25px, transparent 1.25px)',
                    backgroundSize: '18px 18px',
                  }}
                >
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-sm text-xs font-bold text-brand-ink">
                    <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                    <span>Veículo em {item.location}</span>
                  </span>
                </div>
              </div>

              {/* Dica de segurança */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-start gap-2.5 text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                <ShieldAlert className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                <p>
                  Dica: negocie com segurança, confira documentos e faça
                  vistorias em local público antes de efetuar qualquer
                  pagamento.
                </p>
              </div>
            </div>

            {/* Card golock Seguros */}
            <div className="relative overflow-hidden rounded-3xl bg-[#071530] text-white p-6 shadow-md space-y-4">
              <div className="pointer-events-none absolute -top-14 -right-12 w-44 h-44 rounded-full bg-blue-500/20 blur-2xl" />

              <img
                src="/images/golockSeguros.png"
                alt="golock Seguros"
                className="relative z-10 h-10 w-auto max-w-full object-contain object-left"
              />

              <p className="relative z-10 font-display font-bold text-base sm:text-lg leading-snug">
                Proteção a partir de{' '}
                <span className="text-[#3B82F6]">R$ 129,90</span>
              </p>

              <button
                type="button"
                onClick={() =>
                  onNotify(
                    'Cotação golock Seguros',
                    `Em breve abriremos a cotação direta para o ${item.title}.`
                  )
                }
                className="relative z-10 w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition"
              >
                <span>Cotar meu seguro</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="relative z-10 text-[11px] text-slate-400 leading-relaxed">
                O valor final pode variar de acordo com o modelo do carro e as
                proteções escolhidas.
              </p>
            </div>

            {/* Card Lista 10 */}
            <div className="rounded-3xl bg-gradient-to-br from-[#FF6B00] to-[#EA580C] text-white p-6 shadow-md space-y-3.5">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider">
                Lista 10
              </span>

              <h3 className="font-display font-extrabold text-lg sm:text-xl leading-snug">
                Quer vender o seu carro mais rápido?
              </h3>

              <p className="text-xs text-orange-50 leading-relaxed">
                Anuncie seu carro e participe da Lista 10 nos vídeos da Auto
                Super e Lucas Fontana.
              </p>

              <button
                type="button"
                onClick={() => onNavigate('lista10')}
                className="w-full h-11 rounded-xl bg-white hover:bg-orange-50 text-brand-orange text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
              >
                <span>Anunciar na Lista 10</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>

        {/* Você também pode gostar */}
        {relatedCars.length > 0 && (
          <section className="space-y-5 pt-10 mt-10 border-t border-slate-200/80">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display font-extrabold text-xl text-brand-ink">
                  Você também pode gostar
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Outros veículos selecionados na plataforma gogarage
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('cars')}
                className="text-xs sm:text-sm font-bold text-brand-orange hover:text-brand-orangeHover inline-flex items-center gap-1 transition"
              >
                <span>Ver todos os carros</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedCars.map((car) => (
                <ListingCard
                  key={car.id}
                  item={car}
                  isFavorite={favorites.includes(car.id)}
                  onToggleFavorite={onToggleFavorite}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox compartilhado */}
      <ImageLightbox
        isOpen={lightboxOpen}
        images={images}
        initialIndex={activePhoto}
        title={item.title}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}