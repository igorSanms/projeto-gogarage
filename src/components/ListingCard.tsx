import { Camera, Bookmark, MapPin, Zap } from 'lucide-react';
import type { BadgeStyle, Listing } from '../types/listing';
import { formatBRL } from '../utils/formatters';

interface ListingCardProps {
  item: Listing;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  onOpenDetail: (item: Listing) => void;
  compact?: boolean;
  showBoostHighlight?: boolean;
}

const BADGE_CLASSES: Record<BadgeStyle, string> = {
  orange: 'bg-brand-orange text-white',
  emerald: 'bg-emerald-600 text-white',
  amber: 'bg-amber-500 text-white',
  neutral: 'bg-white/95 text-brand-ink border border-slate-200/80',
};

export function ListingCard({
  item,
  isFavorite,
  onToggleFavorite,
  onOpenDetail,
  compact = false,
  showBoostHighlight = true,
}: ListingCardProps) {
  const isCar = item.category === 'carros';
  const hasDiscount = item.fipe > 0 && item.fipe > item.price;
  const discountDiff = hasDiscount ? item.fipe - item.price : 0;
  const discountPct = hasDiscount
    ? Math.max(1, Math.round((discountDiff / item.fipe) * 100))
    : 0;

  const badgeClass = BADGE_CLASSES[item.badgeStyle] ?? BADGE_CLASSES.neutral;
  const showZapIcon =
    item.boosted && item.badgeText.toLowerCase().includes('boost');

  const metaRight = isCar
    ? `${item.year.split('/')[0]} • ${item.km}`
    : `${item.year} • ${item.body}`;

  const fallbackImg = isCar
    ? 'https://placehold.co/600x400/e2e8f0/64748b?text=Carro'
    : 'https://placehold.co/600x400/e2e8f0/64748b?text=Pe%C3%A7a';

  return (
    <article
      onClick={() => onOpenDetail(item)}
      className={`bg-white border ${
        showBoostHighlight && item.boosted
          ? 'border-orange-200/90 hover:border-brand-orange'
          : 'border-slate-200/90 hover:border-brand-orange'
      } rounded-2xl overflow-hidden clean-shadow card-hover cursor-pointer group flex flex-col justify-between h-full`}
    >
      <div>
        {/* Imagem */}
        <div
          className={`relative ${
            compact ? 'h-36' : 'h-44 sm:h-48'
          } bg-slate-100 overflow-hidden`}
        >
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            onError={(e) => {
              if (e.currentTarget.src !== fallbackImg) {
                e.currentTarget.src = fallbackImg;
              }
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Selo superior esquerdo */}
          <span
            className={`absolute top-3 left-3 ${badgeClass} text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-sm inline-flex items-center gap-1`}
          >
            {showZapIcon && <Zap className="w-3 h-3 fill-current" />}
            <span>{item.badgeText}</span>
          </span>

          {/* Botão favoritar */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(item.id);
            }}
            aria-label={
              isFavorite
                ? `Remover ${item.title} dos favoritos`
                : `Salvar ${item.title} nos favoritos`
            }
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition shadow-sm ${
              isFavorite
                ? 'bg-brand-orange text-white'
                : 'bg-white/90 hover:bg-white text-slate-600 hover:text-brand-orange'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          {/* Contador de fotos */}
          <div className="absolute bottom-2.5 right-3 bg-black/65 backdrop-blur-sm text-white text-[11px] font-semibold px-2 py-0.5 rounded-md inline-flex items-center gap-1">
            <Camera className="w-3 h-3" />
            <span>{item.photos || item.gallery.length || 1}</span>
          </div>
        </div>

        {/* Conteúdo */}
        <div className={`${compact ? 'p-3.5' : 'p-4'} space-y-2`}>
          <div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDetail(item);
              }}
              className="text-left w-full focus:outline-none"
            >
              <h3
                className={`font-display font-bold ${
                  compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
                } text-brand-ink group-hover:text-brand-orange transition line-clamp-1`}
              >
                {item.title}
              </h3>
            </button>
            <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
              {item.subtitle}
            </p>
          </div>

          <div className="pt-1">
            {hasDiscount ? (
              <div className="flex items-center flex-wrap gap-1.5 text-[11px]">
                <span className="text-slate-400">
                  {isCar ? 'FIPE' : 'Ref.'}:{' '}
                  <span className="line-through">{formatBRL(item.fipe)}</span>
                </span>
                <span className="text-emerald-700 bg-emerald-50 font-bold px-1.5 py-0.5 rounded-md">
                  -{discountPct}%
                </span>
              </div>
            ) : (
              <div className="h-[18px]" aria-hidden="true" />
            )}
            <span
              className={`font-display font-extrabold ${
                compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
              } text-brand-ink block mt-0.5`}
            >
              {formatBRL(item.price)}
            </span>
          </div>
        </div>
      </div>

      {/* Rodapé do card */}
      <div
        className={`${
          compact ? 'px-3.5 pb-3.5 pt-2' : 'px-4 pb-4 pt-2.5'
        } border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 gap-2`}
      >
        <span className="inline-flex items-center gap-1 truncate">
          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
          <span className="truncate">{item.location.replace(' - ', ' / ')}</span>
        </span>
        <span className="shrink-0 font-medium">{metaRight}</span>
      </div>
    </article>
  );
}