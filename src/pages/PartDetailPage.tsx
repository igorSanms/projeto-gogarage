import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  FileText,
  Flag,
  Flame,
  ImageOff,
  Info,
  ListChecks,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Wrench,
} from 'lucide-react';
import { CommentsSection } from '../components/CommentsSection';
import { ImageLightbox } from '../components/ImageLightbox';
import { ListingCard } from '../components/ListingCard';
import type { AppView, Listing } from '../types/listing';
import { getDiscountPct } from '../utils/filters';
import {
  buildShareUrl,
  buildWhatsAppUrl,
  formatBRL,
  getGalleryImages,
  getItemCode,
} from '../utils/listingMeta';

interface PartDetailPageProps {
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

export function PartDetailPage({
  item,
  allListings,
  isFavorite,
  favorites,
  onToggleFavorite,
  onOpenDetail,
  onNavigate,
  onBack,
  onNotify,
}: PartDetailPageProps) {
  const images = useMemo(() => getGalleryImages(item), [item]);
  const partCode = useMemo(() => getItemCode(item), [item]);

  const partCategories = useMemo(
    () =>
      item.categories?.length ? item.categories : item.body ? [item.body] : [],
    [item.body, item.categories]
  );

  const [activePhoto, setActivePhoto] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [priceAlertOn, setPriceAlertOn] = useState(false);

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
  const sellerTypeLabel = item.sellerType || 'Particular';
  const sellerPhone = item.seller?.phone || '';
  const sellerInstagram = item.seller?.instagram || '';
  const cleanInstagram = sellerInstagram.replace(/^@/, '');
  const phoneDigits = sellerPhone.replace(/\D/g, '');

  const discountPct = getDiscountPct(item);
  const belowRef = item.fipe > 0 && item.price < item.fipe;
  const priceValueOnly = formatBRL(item.price).replace(/^R\$\s*/u, '');
  const publishedLabel = item.publishedText || 'Publicado hoje';
  const primaryCategory = partCategories[0] || item.body || 'Peças';
  const summaryLine = [item.year, item.location, primaryCategory]
    .filter(Boolean)
    .join(' • ')
    .toUpperCase();
  const savesDisplay = Math.max(
    0,
    (item.savesCount ?? 0) + (isFavorite ? 1 : 0)
  );

  const visibleGallery = useMemo(() => {
    if (images.length === 0) return [];
    const count = Math.min(3, images.length);
    return Array.from({ length: count }, (_, offset) => {
      const idx = (activePhoto + offset) % images.length;
      return { src: images[idx], idx };
    });
  }, [activePhoto, images]);

  const relatedParts = useMemo(() => {
    return allListings
      .filter((l) => l.category === 'pecas' && l.id !== item.id)
      .map((candidate) => {
        let score = 0;
        const candCats = candidate.categories?.length
          ? candidate.categories
          : [candidate.body];
        if (candCats.some((cat) => partCategories.includes(cat))) score += 3;
        if (candidate.brand === item.brand) score += 2;
        if (candidate.year === item.year) score += 1;
        return { candidate, score };
      })
      .sort(
        (a, b) =>
          b.score - a.score || b.candidate.viewsToday - a.candidate.viewsToday
      )
      .slice(0, 4)
      .map((entry) => entry.candidate);
  }, [allListings, item.brand, item.id, item.year, partCategories]);

  const whatsappHref = buildWhatsAppUrl(
    phoneDigits || sellerPhone,
    `Olá! Tenho interesse na peça "${item.title}" (${partCode}). Confirma compatibilidade e disponibilidade?`
  );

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
      onNotify(
        'Link copiado!',
        'Pronto para enviar para o seu mecânico ou amigo.'
      );
    } catch {
      onNotify('Código da peça', partCode);
    }
  }

  function handleCopyCode() {
    navigator.clipboard
      ?.writeText(partCode)
      .then(() =>
        onNotify(
          'Código copiado!',
          `${partCode} copiado para a área de transferência.`
        )
      )
      .catch(() => onNotify('Código da peça', partCode));
  }

  function handleTogglePriceAlert() {
    setPriceAlertOn((prev) => {
      const next = !prev;
      onNotify(
        next ? 'Alerta ativado!' : 'Alerta desativado',
        next
          ? `Avisaremos se o preço de "${item.title}" baixar.`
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

  const heroSpecs = [
    { label: 'Condição', value: item.year },
    { label: 'Categoria', value: primaryCategory },
    { label: 'Cidade', value: item.location },
    { label: 'Marca', value: item.brand },
    { label: 'Modelo', value: item.model },
    { label: 'Aplicação', value: item.engine || item.compatibility || '—' },
    { label: 'Acabamento', value: item.color || '—' },
    { label: 'Frete / Retirada', value: item.shipping || 'Combinar envio / retirada' },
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
              <span>Voltar para peças</span>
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
                onClick={() => onNavigate('parts')}
                className="hover:text-brand-orange transition"
              >
                Peças
              </button>
              <ChevronRight className="w-3 h-3 shrink-0" />
              <span className="truncate">{item.stateName || item.location}</span>
              <ChevronRight className="w-3 h-3 shrink-0" />
              <span className="text-brand-ink font-semibold truncate">
                {primaryCategory}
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
                Impulsionado • Booster
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-sm text-white text-[11px] font-bold uppercase tracking-wide">
              <Eye className="w-3.5 h-3.5" />
              {item.viewsToday} views
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-sm text-white text-[11px] font-bold uppercase tracking-wide">
              <Bookmark className="w-3.5 h-3.5" />
              {savesDisplay} salvos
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
            {/* Card 1 — Cabeçalho + resumo 4x2 + aviso */}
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
                      isFavorite ? 'Remover dos salvos' : 'Salvar peça'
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
                    onClick={handleCopyCode}
                    title={`Copiar código ${partCode}`}
                    aria-label="Copiar código da peça"
                    className="h-10 w-10 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-600 inline-flex items-center justify-center transition"
                  >
                    <Copy className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Compartilhar peça"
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
                    <p className="text-sm font-bold text-brand-ink leading-snug">
                      {value || '—'}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200/70 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <p>
                  A Go Garage não intermedia a negociação, pagamento, envio ou
                  entrega. Confirme compatibilidade, estado e medidas diretamente
                  com o anunciante antes de fechar negócio.
                </p>
              </div>
            </section>

            {/* Card 2 — Sobre esta peça */}
            <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 clean-shadow space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-bold text-base sm:text-lg text-brand-ink flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </span>
                  <span>Sobre esta peça</span>
                </h2>
                <span className="text-xs font-medium text-slate-400">
                  Texto do anunciante
                </span>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {item.description}
              </p>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-slate-400" />
                  Anúncio publicado na comunidade gogarage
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

            {/* Card 3 — Categorias, Itens inclusos e Procedência */}
            <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 clean-shadow space-y-7">
              {/* Categorias */}
              {partCategories.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display font-bold text-base sm:text-lg text-brand-ink flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                        <Tag className="w-4 h-4" />
                      </span>
                      <span>Categorias</span>
                    </h2>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-[11px] font-bold text-slate-600 shrink-0">
                      Total: {partCategories.length}{' '}
                      {partCategories.length === 1 ? 'item' : 'itens'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {partCategories.map((cat) => (
                      <span
                        key={cat}
                        className="px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-bold text-brand-ink"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Itens inclusos e detalhes */}
              {item.options.length > 0 && (
                <div className="space-y-4 pt-6 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display font-bold text-base sm:text-lg text-brand-ink flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                        <ListChecks className="w-4 h-4" />
                      </span>
                      <span>Itens inclusos e detalhes</span>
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

              {/* Procedência e condições */}
              {item.provenance.length > 0 && (
                <div className="space-y-4 pt-6 border-t border-slate-100">
                  <h2 className="font-display font-bold text-base sm:text-lg text-brand-ink flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 inline-flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </span>
                    <span>Procedência e condições</span>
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

            {/* Comentários */}
            <CommentsSection
              listingId={item.id}
              sellerName={sellerName}
              category="pecas"
              onNotify={onNotify}
            />
          </div>

          {/* Sidebar direita */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
            {/* Card principal: Preço, Vendedor, Contatos, Localização e Dica */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-5">
              {/* Bloco de preço */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {item.boosted ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200/80 text-brand-orange text-[11px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                      Booster ativo
                    </span>
                  ) : belowRef ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Oportunidade
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Valor anunciado
                    </span>
                  )}

                  {item.fipe > 0 && (
                    <div className="flex items-center gap-1.5">
                      {belowRef && (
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
                    {sellerTypeLabel} • Membro desde {sellerSince}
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
                  <span>
                    {showPhone ? sellerPhone || 'Indisponível' : 'Ligar'}
                  </span>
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
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-brand-ink flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                    <span>Localização</span>
                  </p>
                  <div className="flex items-center gap-1.5">
                    {item.region && (
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                        {item.region}
                      </span>
                    )}
                    {item.stateUF && (
                      <span className="px-2 py-0.5 rounded-full bg-brand-orangeLight text-[10px] font-bold text-brand-orange">
                        {item.stateUF}
                      </span>
                    )}
                  </div>
                </div>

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
                    <span>Peça em {item.location}</span>
                  </span>
                </div>
              </div>

              {/* Dica de segurança */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-start gap-2.5 text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                <ShieldAlert className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                <p>
                  Dica: confira fotos reais, medidas e reputação do vendedor
                  antes de pagar. Para retiradas presenciais, prefira locais
                  públicos.
                </p>
              </div>
            </div>

            {/* Card Patrocinador — The Boost Lab */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-5 clean-shadow space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-orange shrink-0" />
                  <span className="text-sm font-extrabold text-brand-ink truncate">
                    Patrocinador
                  </span>
                  <span className="text-xs text-slate-400 truncate">
                    marca parceira
                  </span>
                </div>

                <span className="px-3 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-brand-orange shrink-0">
                  The Boost Lab
                </span>
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-black border border-slate-900 px-6 py-9 flex flex-col items-center justify-center">
                <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-56 h-32 rounded-full bg-brand-orange/20 blur-2xl" />
                <img
                  src="/images/patrocionador.png"
                  alt="The Boost Lab"
                  className="relative z-10 h-11 sm:h-12 w-auto max-w-full object-contain"
                />
              </div>
            </div>

            {/* Card Marketplace de Peças */}
            <div className="relative overflow-hidden rounded-3xl bg-[#0F172A] text-white p-6 shadow-md space-y-3.5">
              <div className="pointer-events-none absolute -top-14 -right-12 w-44 h-44 rounded-full bg-brand-orange/20 blur-2xl" />

              <span className="relative z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-bold uppercase tracking-wider text-orange-300">
                <Wrench className="w-3 h-3" />
                Marketplace de peças
              </span>

              <h3 className="relative z-10 font-display font-extrabold text-lg sm:text-xl leading-snug">
                Tem peças paradas na garagem?
              </h3>

              <p className="relative z-10 text-xs text-slate-300 leading-relaxed">
                Anuncie diretamente para milhares de entusiastas que estão
                montando projetos.
              </p>

              <button
                type="button"
                onClick={() => onNavigate('sell')}
                className="relative z-10 w-full h-11 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
              >
                <span>Anunciar minha peça</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>

        {/* Outras peças em destaque */}
        {relatedParts.length > 0 && (
          <section className="space-y-5 pt-10 mt-10 border-t border-slate-200/80">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display font-extrabold text-xl text-brand-ink">
                  Outras peças em destaque
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Mais acessórios e componentes anunciados na gogarage
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('parts')}
                className="text-xs sm:text-sm font-bold text-brand-orange hover:text-brand-orangeHover inline-flex items-center gap-1 transition"
              >
                <span>Ver todas as peças</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedParts.map((part) => (
                <ListingCard
                  key={part.id}
                  item={part}
                  isFavorite={favorites.includes(part.id)}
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