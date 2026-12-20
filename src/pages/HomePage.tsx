import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Bookmark,
  Car,
  ChevronLeft,
  ChevronRight,
  Flame,
  Megaphone,
  Play,
  Rocket,
  Search,
  TrendingDown,
  Wrench,
  Zap,
} from 'lucide-react';
import { HeroCarousel } from '../components/HeroCarousel';
import { ListingCard } from '../components/ListingCard';
import type { VideoItem } from '../components/VideoModal';
import type { AppView, Listing } from '../types/listing';

interface HomePageProps {
  listings: Listing[];
  favorites: number[];
  showFavoritesOnly: boolean;
  onExitFavorites: () => void;
  onToggleFavorite: (id: number) => void;
  onOpenDetail: (item: Listing) => void;
  onNavigate: (view: AppView) => void;
  onOpenLista10Cars: () => void;
  onOpenCarsWithSearch: (query: string, body?: string) => void;
  onOpenVideo: (video: VideoItem) => void;
}

type BodyFilterKey =
  | 'hatch'
  | 'seda'
  | 'suv'
  | 'perua'
  | 'picape'
  | 'cupe'
  | 'minivan';

interface BodyFilterItem {
  id: BodyFilterKey;
  label: string;
  buttonLabel: string;
  bodyValue: string;
}

interface PopularModelItem {
  brand: string;
  name: string;
  query: string;
  tag: string;
  image: string;
}

const BODY_FILTERS: BodyFilterItem[] = [
  { id: 'hatch', label: 'Hatch', buttonLabel: 'Ver todos os hatches', bodyValue: 'Hatch' },
  { id: 'seda', label: 'Sedã', buttonLabel: 'Ver todos os sedãs', bodyValue: 'Sedã' },
  { id: 'suv', label: 'SUV', buttonLabel: 'Ver todos os SUVs', bodyValue: 'SUV' },
  { id: 'perua', label: 'Perua/SW', buttonLabel: 'Ver todas as peruas', bodyValue: 'Perua/SW' },
  { id: 'picape', label: 'Picape', buttonLabel: 'Ver todas as picapes', bodyValue: 'Picape' },
  { id: 'cupe', label: 'Cupê', buttonLabel: 'Ver todos os cupês', bodyValue: 'Cupê' },
  { id: 'minivan', label: 'Minivan', buttonLabel: 'Ver todas as minivans', bodyValue: 'Minivan' },
];

const POPULAR_MODELS_BY_BODY: Record<BodyFilterKey, PopularModelItem[]> = {
  hatch: [
    {
      brand: 'Volkswagen',
      name: 'Golf GTI',
      query: 'Golf GTI',
      tag: 'Hot Hatch • Turbo',
      image:
        'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Audi',
      name: 'A3 / S3',
      query: 'Audi',
      tag: 'Hatch • Turbo',
      image:
        'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Chevrolet',
      name: 'Astra',
      query: 'Astra',
      tag: 'Aspirado • Manual',
      image:
        'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'Volkswagen',
      name: 'Gol',
      query: 'Gol',
      tag: 'Clássico • Projeto',
      image:
        'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'Volkswagen',
      name: 'Polo',
      query: 'Polo',
      tag: 'Compacto • TSI',
      image:
        'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80',
    },
  ],
  seda: [
    {
      brand: 'Honda',
      name: 'Civic Si',
      query: 'Civic',
      tag: 'Aspirado • Manual',
      image:
        'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'BMW',
      name: '320i',
      query: '320i',
      tag: 'Sedã • Tração Traseira',
      image:
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Volkswagen',
      name: 'Jetta GLI',
      query: 'Jetta',
      tag: 'Sedã • EA888',
      image:
        'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Subaru',
      name: 'WRX',
      query: 'Subaru',
      tag: 'AWD • Boxer Turbo',
      image:
        'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Mitsubishi',
      name: 'Lancer',
      query: 'Lancer',
      tag: 'JDM • Sedã',
      image:
        'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=600&q=80',
    },
  ],
  suv: [
    {
      brand: 'Jeep',
      name: 'Compass',
      query: 'Compass',
      tag: 'SUV • Turbo',
      image:
        'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'Volkswagen',
      name: 'Tiguan',
      query: 'Tiguan',
      tag: 'SUV • R-Line',
      image:
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'BMW',
      name: 'X1',
      query: 'X1',
      tag: 'SUV • Premium',
      image:
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Audi',
      name: 'Q3',
      query: 'Q3',
      tag: 'SUV • Quattro',
      image:
        'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Porsche',
      name: 'Macan',
      query: 'Macan',
      tag: 'SUV • Esportivo',
      image:
        'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=600&q=80',
    },
  ],
  perua: [
    {
      brand: 'Audi',
      name: 'A4 Avant',
      query: 'Avant',
      tag: 'Wagon • Turbo',
      image:
        'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Volkswagen',
      name: 'Golf Variant',
      query: 'Variant',
      tag: 'Wagon • TSI',
      image:
        'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Volkswagen',
      name: 'Parati',
      query: 'Parati',
      tag: 'Clássica • Projeto',
      image:
        'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'BMW',
      name: '320i Touring',
      query: 'Touring',
      tag: 'Wagon • Traseira',
      image:
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Subaru',
      name: 'Legacy Wagon',
      query: 'Subaru',
      tag: 'AWD • Boxer',
      image:
        'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80',
    },
  ],
  picape: [
    {
      brand: 'Volkswagen',
      name: 'Saveiro',
      query: 'Saveiro',
      tag: 'Leve • Projeto',
      image:
        'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'Fiat',
      name: 'Strada',
      query: 'Strada',
      tag: 'Compacta • Turbo',
      image:
        'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'Toyota',
      name: 'Hilux',
      query: 'Hilux',
      tag: '4x4 • Diesel',
      image:
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'Ford',
      name: 'Ranger',
      query: 'Ranger',
      tag: '4x4 • V6 / Diesel',
      image:
        'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'RAM',
      name: '1500',
      query: 'RAM',
      tag: 'Full-size • V8',
      image:
        'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=900&q=80',
    },
  ],
  cupe: [
    {
      brand: 'Porsche',
      name: '911',
      query: 'Porsche',
      tag: 'Clássico / Esportivo',
      image:
        'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Audi',
      name: 'TT',
      query: 'TT',
      tag: 'Cupê • Turbo',
      image:
        'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'BMW',
      name: 'M2 / M240i',
      query: 'BMW',
      tag: 'Cupê • Traseira',
      image:
        'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'Ford',
      name: 'Mustang',
      query: 'Mustang',
      tag: 'V8 • Muscle',
      image:
        'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'Nissan',
      name: '350Z / 370Z',
      query: '350Z',
      tag: 'JDM • V6',
      image:
        'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=600&q=80',
    },
  ],
  minivan: [
    {
      brand: 'Honda',
      name: 'Fit',
      query: 'Fit',
      tag: 'Urbano • Confiável',
      image:
        'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=600&q=80',
    },
    {
      brand: 'Chevrolet',
      name: 'Zafira',
      query: 'Zafira',
      tag: '7 lugares • Família',
      image:
        'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'Chevrolet',
      name: 'Spin',
      query: 'Spin',
      tag: 'Espaço • Família',
      image:
        'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'Kia',
      name: 'Carnival',
      query: 'Carnival',
      tag: 'V6 • Executivo',
      image:
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=80',
    },
    {
      brand: 'Fiat',
      name: 'Idea',
      query: 'Idea',
      tag: 'Compacta • Prática',
      image:
        'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=600&q=80',
    },
  ],
};

const LISTA10_VIDEOS: VideoItem[] = [
  {
    id: 'l10-viatura',
    series: 'lista10',
    title: '10 Carros Usados como Viatura Descaracterizada!',
    overlayTop: '10 CARROS USADOS COMO',
    overlayHighlight: 'VIATURA DESCARACTERIZADA!',
    duration: '20:24',
    viewsLabel: '248 mil views',
    metaLabel: '10 carros anunciados',
    thumbnail:
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80',
    youtubeUrl: 'https://www.youtube.com/@AutoSuper',
    description:
      'Seleção da Lista 10 com carros discretos, mecânica confiável e presença nas ruas.',
  },
  {
    id: 'l10-0km',
    series: 'lista10',
    title: '10 Carros Usados que Humilham 0km!',
    overlayTop: '10 CARROS USADOS QUE',
    overlayHighlight: 'HUMILHAM 0KM!',
    duration: '20:33',
    viewsLabel: '412 mil views',
    metaLabel: '10 carros anunciados',
    thumbnail:
      'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=900&q=80',
    youtubeUrl: 'https://www.youtube.com/@AutoSuper',
    description:
      'Dez exemplares usados anunciados na plataforma que entregam muito mais carro pelo mesmo valor de um popular zero km.',
  },
  {
    id: 'l10-mais-caros',
    series: 'lista10',
    title: '10 Carros Cada Vez Mais Caros! (Clássicos em alta)',
    overlayTop: '10 CARROS CADA VEZ',
    overlayHighlight: 'MAIS CAROS!',
    duration: '28:10',
    viewsLabel: '389 mil views',
    metaLabel: '10 carros anunciados',
    thumbnail:
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=900&q=80',
    youtubeUrl: 'https://www.youtube.com/@AutoSuper',
    description:
      'Modelos desejados que estão em forte valorização no mercado brasileiro e chamam atenção de colecionadores.',
  },
  {
    id: 'l10-turbo',
    series: 'lista10',
    title: '10 Projetos Turbo Prontos para Acelerar!',
    overlayTop: '10 PROJETOS TURBO',
    overlayHighlight: 'PRONTOS PRA PISTA!',
    duration: '24:05',
    viewsLabel: '315 mil views',
    metaLabel: '10 carros anunciados',
    thumbnail:
      'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80',
    youtubeUrl: 'https://www.youtube.com/@AutoSuper',
    description:
      'Anúncios com upgrades de bom gosto, lista de peças transparente e acerto em dia.',
  },
];

const CHANNEL_MOST_VIEWED: VideoItem[] = [
  {
    id: 'mv-esportivos',
    series: 'channel',
    topBadge: '1,8M VIEWS',
    title:
      'Comparamos 5 Esportivos Usados na Pista até R$ 80 Mil! Qual virou mais rápido?',
    duration: '34:15',
    viewsLabel: '1,8 mi de visualizações',
    metaLabel: 'Desafio na Pista',
    thumbnail:
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80',
    youtubeUrl: 'https://www.youtube.com/@AutoSuper',
    description:
      'Cinco opções de esportivos usados colocados lado a lado no cronômetro para descobrir o melhor custo por tempo de volta.',
  },
  {
    id: 'mv-turbo-barato',
    series: 'channel',
    topBadge: '2,3M VIEWS',
    title:
      'Compramos o Projeto Turbo Mais Barato do Brasil e Aceleramos Tudo!',
    duration: '26:48',
    viewsLabel: '2,3 mi de visualizações',
    metaLabel: 'Projetos da Oficina',
    thumbnail:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
    youtubeUrl: 'https://www.youtube.com/@AutoSuper',
    description:
      'Acompanhe a saga completa de compra, revisão e acerto do projeto turbo mais acessível já montado na garagem.',
  },
  {
    id: 'mv-guia-compra',
    series: 'channel',
    topBadge: '1,4M VIEWS',
    title:
      'Guia Definitivo: O que olhar antes de fechar negócio em um carro usado',
    duration: '19:52',
    viewsLabel: '1,4 mi de visualizações',
    metaLabel: 'Dicas de Compra',
    thumbnail:
      'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=900&q=80',
    youtubeUrl: 'https://www.youtube.com/@AutoSuper',
    description:
      'Checklist direto ao ponto de documentação, pintura, mecânica e histórico para fazer uma compra segura.',
  },
  {
    id: 'mv-classicos',
    series: 'channel',
    topBadge: '980K VIEWS',
    title:
      'Quanto custa manter um esportivo alemão dos anos 2000 hoje no Brasil?',
    duration: '22:18',
    viewsLabel: '980 mil visualizações',
    metaLabel: 'Custos Reais',
    thumbnail:
      'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=80',
    youtubeUrl: 'https://www.youtube.com/@AutoSuper',
    description:
      'Planilha aberta com revisão preventiva, pneus, seguro e peças para não ter surpresa depois da compra.',
  },
];

export function HomePage({
  listings,
  favorites,
  showFavoritesOnly,
  onExitFavorites,
  onToggleFavorite,
  onOpenDetail,
  onNavigate,
  onOpenLista10Cars,
  onOpenCarsWithSearch,
  onOpenVideo,
}: HomePageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchCategory, setSearchCategory] = useState<
    'carros' | 'motos' | 'pecas'
  >('carros');
  const [quickFilter, setQuickFilter] = useState<string>('todos');

  const [selectedBody, setSelectedBody] = useState<BodyFilterKey>('hatch');

  const activeBodyFilter = useMemo(
    () =>
      BODY_FILTERS.find((item) => item.id === selectedBody) ?? BODY_FILTERS[0],
    [selectedBody]
  );

  const visiblePopularModels = useMemo(
    () => POPULAR_MODELS_BY_BODY[selectedBody].slice(0, 5),
    [selectedBody]
  );

  const carsCount = useMemo(
    () => listings.filter((item) => item.category === 'carros').length,
    [listings]
  );
  const motosCount = useMemo(
    () => listings.filter((item) => (item.category as string) === 'motos').length,
    [listings]
  );
  const partsCount = useMemo(
    () => listings.filter((item) => item.category === 'pecas').length,
    [listings]
  );

  const lista10TrackRef = useRef<HTMLDivElement | null>(null);
  const channelTrackRef = useRef<HTMLDivElement | null>(null);

  const favoriteListings = useMemo(
    () => listings.filter((item) => favorites.includes(item.id)),
    [listings, favorites]
  );

  const latestCars = useMemo(
    () => listings.filter((item) => item.category === 'carros').slice(0, 4),
    [listings]
  );

  const boostedCars = useMemo(
    () =>
      listings
        .filter((item) => item.category === 'carros' && item.boosted)
        .slice(0, 4),
    [listings]
  );

  const marketplaceParts = useMemo(
    () => listings.filter((item) => item.category === 'pecas').slice(0, 4),
    [listings]
  );

  function scrollTrack(
    ref: React.RefObject<HTMLDivElement | null>,
    direction: 'prev' | 'next'
  ) {
    if (!ref.current) return;
    const distance = direction === 'next' ? 380 : -380;
    ref.current.scrollBy({ left: distance, behavior: 'smooth' });
  }

  if (showFavoritesOnly) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-brand-orangeLight text-brand-orange">
              <Bookmark className="w-3.5 h-3.5 fill-current" />
              Sua garagem salva
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-ink mt-2">
              Anúncios favoritos ({favoriteListings.length})
            </h1>
          </div>

          <button
            type="button"
            onClick={onExitFavorites}
            className="h-10 px-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs sm:text-sm font-bold text-slate-700 inline-flex items-center gap-2 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para a página inicial</span>
          </button>
        </div>

        {favoriteListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favoriteListings.map((item) => (
              <ListingCard
                key={item.id}
                item={item}
                isFavorite
                onToggleFavorite={onToggleFavorite}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-10 text-center space-y-3">
            <Bookmark className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="font-display font-bold text-base text-brand-ink">
              Você ainda não favoritou nenhum anúncio
            </p>
            <button
              type="button"
              onClick={() => onNavigate('cars')}
              className="h-10 px-5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold transition"
            >
              Explorar carros
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <HeroCarousel
        onOpenLista10={() => onNavigate('lista10')}
        onFilterLista10Cars={onOpenLista10Cars}
        onFilterBelowFipe={() => onOpenCarsWithSearch('')}
        onNavigate={onNavigate}
      />

      {/* Card de pesquisa sobreposto ao rodapé do hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 sm:-mt-10 relative z-20">
        <div className="max-w-5xl mx-auto bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-5 clean-shadow space-y-4">
          {/* Linha superior: Abas Carros / Motos / Peças + contador */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1.5 bg-slate-100/80 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setSearchCategory('carros');
                  setQuickFilter('todos');
                }}
                className={`h-9 px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition ${
                  searchCategory === 'carros'
                    ? 'bg-white text-brand-ink shadow-sm border border-slate-200/80'
                    : 'text-slate-500 hover:text-brand-ink'
                }`}
              >
                <Car
                  className={`w-4 h-4 ${
                    searchCategory === 'carros'
                      ? 'text-brand-orange'
                      : 'text-slate-400'
                  }`}
                />
                <span>Carros</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    searchCategory === 'carros'
                      ? 'bg-brand-orangeLight text-brand-orange'
                      : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {carsCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearchCategory('motos');
                  setQuickFilter('todos');
                }}
                className={`h-9 px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition ${
                  searchCategory === 'motos'
                    ? 'bg-white text-brand-ink shadow-sm border border-slate-200/80'
                    : 'text-slate-500 hover:text-brand-ink'
                }`}
              >
                <Bike
                  className={`w-4 h-4 ${
                    searchCategory === 'motos'
                      ? 'text-brand-orange'
                      : 'text-slate-400'
                  }`}
                />
                <span>Motos</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    searchCategory === 'motos'
                      ? 'bg-brand-orangeLight text-brand-orange'
                      : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {motosCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearchCategory('pecas');
                  setQuickFilter('todos');
                }}
                className={`h-9 px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition ${
                  searchCategory === 'pecas'
                    ? 'bg-white text-brand-ink shadow-sm border border-slate-200/80'
                    : 'text-slate-500 hover:text-brand-ink'
                }`}
              >
                <Wrench
                  className={`w-4 h-4 ${
                    searchCategory === 'pecas'
                      ? 'text-brand-orange'
                      : 'text-slate-400'
                  }`}
                />
                <span>Peças</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    searchCategory === 'pecas'
                      ? 'bg-brand-orangeLight text-brand-orange'
                      : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {partsCount}
                </span>
              </button>
            </div>

            <span className="text-xs font-semibold text-slate-500">
              {searchCategory === 'carros'
                ? `${carsCount} carros à venda`
                : searchCategory === 'motos'
                  ? `${motosCount} motos à venda`
                  : `${partsCount} peças à venda`}
            </span>
          </div>

          {/* Linha central: Input + Buscar */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (searchCategory === 'motos') {
                onNavigate('motos');
                return;
              }
              if (searchCategory === 'pecas') {
                onNavigate('parts');
                return;
              }
              if (quickFilter === 'lista10' && !searchTerm.trim()) {
                onOpenLista10Cars();
                return;
              }
              onOpenCarsWithSearch(searchTerm.trim());
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  searchCategory === 'carros'
                    ? 'Busque pelo modelo (ex.: civic si automático até 80 mil)'
                    : searchCategory === 'motos'
                      ? 'Busque por moto, marca ou cilindrada (ex.: hornet, mt-07)...'
                      : 'Busque por peça, marca ou compatibilidade...'
                }
                className="w-full h-11 pl-11 pr-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange transition"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                className="flex-1 sm:flex-none h-11 px-6 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold shadow-sm transition"
              >
                Buscar
              </button>
            </div>
          </form>

          {/* Linha inferior: Chips rápidos */}
          {searchCategory === 'carros' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setQuickFilter('todos');
                  onNavigate('cars');
                }}
                className={`h-8 px-3.5 rounded-full text-xs font-bold transition ${
                  quickFilter === 'todos'
                    ? 'bg-brand-ink text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Todos
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickFilter('fipe');
                  onOpenCarsWithSearch('');
                }}
                className={`h-8 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition ${
                  quickFilter === 'fipe'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                    : 'bg-emerald-50/60 border-emerald-200/80 text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                <TrendingDown className="w-3.5 h-3.5" />
                <span>Abaixo da FIPE</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickFilter('lista10');
                  onOpenLista10Cars();
                }}
                className={`h-8 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition ${
                  quickFilter === 'lista10'
                    ? 'bg-brand-orangeLight border-orange-300 text-brand-orange'
                    : 'bg-orange-50/70 border-orange-200/80 text-brand-orange hover:bg-brand-orangeLight'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Lista 10</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickFilter('booster');
                  onNavigate('cars');
                }}
                className={`h-8 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition ${
                  quickFilter === 'booster'
                    ? 'bg-slate-200 border-slate-300 text-brand-ink'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-slate-400" />
                <span>Booster</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickFilter('turbo');
                  onOpenCarsWithSearch('turbo');
                }}
                className={`h-8 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition ${
                  quickFilter === 'turbo'
                    ? 'bg-orange-50 border-orange-300 text-brand-orange'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-brand-orange" />
                <span>Turbo / Projetos</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickFilter('50k');
                  onOpenCarsWithSearch('50 mil');
                }}
                className={`h-8 px-3.5 rounded-full text-xs font-bold border transition ${
                  quickFilter === '50k'
                    ? 'bg-slate-200 border-slate-300 text-brand-ink'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Até R$ 50 mil
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-10 space-y-14">
        {/* 1. Últimos anúncios */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                Acabaram de chegar
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-[26px] text-brand-ink mt-1">
                Últimos anúncios
              </h2>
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
            {latestCars.map((item) => (
              <ListingCard
                key={item.id}
                item={item}
                isFavorite={favorites.includes(item.id)}
                onToggleFavorite={onToggleFavorite}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        </section>

        {/* 2. Booster */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                <Rocket className="w-3.5 h-3.5" />
                Impulsionados
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-[26px] text-brand-ink mt-1 flex items-center gap-2">
                <span>Booster</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-ink text-white text-[10px] font-bold uppercase tracking-wide">
                  <Zap className="w-3 h-3 text-amber-400" />
                  Destaque
                </span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('cars')}
              className="text-xs sm:text-sm font-bold text-brand-orange hover:text-brand-orangeHover inline-flex items-center gap-1 transition"
            >
              <span>Ver todos os boosts</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {boostedCars.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {boostedCars.map((item) => (
                <ListingCard
                  key={item.id}
                  item={item}
                  isFavorite={favorites.includes(item.id)}
                  onToggleFavorite={onToggleFavorite}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-8 text-center space-y-2">
              <Rocket className="w-7 h-7 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-brand-ink">
                Nenhum anúncio com Booster ativo agora
              </p>
              <button
                type="button"
                onClick={() => onNavigate('sell')}
                className="text-xs font-bold text-brand-orange hover:underline"
              >
                Impulsionar um carro ao anunciar →
              </button>
            </div>
          )}
        </section>

        {/* 3. Peças do marketplace */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                <Wrench className="w-3.5 h-3.5" />
                Performance e originais
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-[26px] text-brand-ink mt-1">
                Peças do marketplace
              </h2>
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
            {marketplaceParts.map((item) => (
              <ListingCard
                key={item.id}
                item={item}
                isFavorite={favorites.includes(item.id)}
                onToggleFavorite={onToggleFavorite}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        </section>

        {/* 4. Modelos mais buscados */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                Tendências da garagem
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-[26px] text-brand-ink mt-1">
                Modelos mais buscados
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('cars')}
              className="text-xs sm:text-sm font-bold text-brand-orange hover:text-brand-orangeHover inline-flex items-center gap-1 transition"
            >
              <span>Explorar catálogo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Filtros de carroceria */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0">
            {BODY_FILTERS.map((filter) => {
              const isActive = filter.id === selectedBody;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setSelectedBody(filter.id)}
                  className={`shrink-0 h-9 px-4 rounded-full text-xs sm:text-sm font-bold border transition ${
                    isActive
                      ? 'bg-brand-ink text-white border-brand-ink shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-brand-ink'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {/* 1 linha com 5 cards (rolagem horizontal no mobile/tablet) */}
          <div className="flex gap-3.5 overflow-x-auto pb-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible lg:pb-0">
            {visiblePopularModels.map((model) => (
              <button
                key={`${selectedBody}-${model.name}`}
                type="button"
                onClick={() => onOpenCarsWithSearch(model.query)}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-brand-ink aspect-[4/3] w-[62%] sm:w-[36%] lg:w-auto shrink-0 snap-start text-left clean-shadow transition hover:-translate-y-0.5 hover:border-brand-orange/60"
              >
                <img
                  src={model.image}
                  alt={`${model.brand} ${model.name}`}
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-75 transition duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                  <span className="block text-[11px] font-bold text-white/90 leading-tight">
                    {model.brand}
                  </span>
                  <p className="font-display font-extrabold text-base sm:text-lg text-white leading-tight mt-0.5">
                    {model.name}
                  </p>
                  <p className="text-[11px] font-medium text-white/85 mt-0.5">
                    {model.tag}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Botão Ver mais / Ver todos da categoria */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() =>
                onOpenCarsWithSearch('', activeBodyFilter.bodyValue)
              }
              className="h-10 px-4 rounded-xl bg-white border border-slate-200 hover:border-brand-orange/60 text-xs sm:text-sm font-bold text-brand-ink inline-flex items-center gap-2 shadow-xs transition"
            >
              <span>{activeBodyFilter.buttonLabel}</span>
              <ArrowRight className="w-4 h-4 text-brand-orange" />
            </button>
          </div>
        </section>

        {/* 5. Parte dedicada Auto Super: Episódios do Lista 10 + Os mais vistos do canal */}
        <section className="bg-white/60 border border-slate-200/80 rounded-[2rem] p-5 sm:p-8 lg:p-10 space-y-10">
          {/* Cabeçalho Auto Super */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-slate-200/80">
            <div className="flex items-start gap-4">
              {/* Emblema Auto Super */}
              <img
                src="/images/logo_autoSuper.jpg"
                alt="Logo Auto Super"
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover shrink-0 shadow-sm"
              />

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px]">
                  <span className="font-bold uppercase tracking-wider text-brand-orange">
                    AUTO SUPER • + 1,6M INSCRITOS
                  </span>
                  <span className="text-slate-400 font-medium">
                    Canal Oficial no YouTube
                  </span>
                </div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl lg:text-[26px] text-brand-ink tracking-tight uppercase leading-tight">
                  Acelerando sonhos dentro e fora das pistas
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed">
                  Conheça o canal por trás da{' '}
                  <strong className="font-bold text-slate-700">gogarage</strong>.
                  Assista aos episódios da{' '}
                  <strong className="font-bold text-slate-700">Lista 10</strong>{' '}
                  — onde o seu carro pode aparecer para milhões de pessoas — e
                  confira os vídeos mais assistidos da nossa história.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('lista10')}
              className="h-10 px-4 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition shrink-0 self-start md:self-center"
            >
              <Megaphone className="w-4 h-4" />
              <span>Anunciar no Lista 10</span>
            </button>
          </div>

          {/* Subseção A: Episódios do Lista 10 */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display font-extrabold text-base sm:text-lg text-brand-ink flex flex-wrap items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-orange shrink-0" />
                <span>Episódios do Lista 10</span>
                <span className="text-xs font-medium text-slate-400">
                  (Seu carro pode estar aqui)
                </span>
              </h3>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollTrack(lista10TrackRef, 'prev')}
                  aria-label="Episódios anteriores"
                  className="w-8 h-8 rounded-full bg-white border border-slate-200 hover:border-slate-300 text-slate-600 inline-flex items-center justify-center transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack(lista10TrackRef, 'next')}
                  aria-label="Próximos episódios"
                  className="w-8 h-8 rounded-full bg-white border border-slate-200 hover:border-slate-300 text-slate-600 inline-flex items-center justify-center transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={lista10TrackRef}
              className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {LISTA10_VIDEOS.map((video) => (
                <article
                  key={video.id}
                  onClick={() => onOpenVideo(video)}
                  className="group cursor-pointer snap-start shrink-0 w-[85%] sm:w-[46%] lg:w-[calc((100%-2.5rem)/3)] space-y-2.5"
                >
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-slate-900 clean-shadow">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/15 to-black/45" />

                    {/* Texto estilo thumbnail Lista 10 */}
                    <div className="absolute top-3 left-3 right-20 flex flex-col items-start gap-1">
                      <span className="font-display font-extrabold text-[11px] sm:text-xs text-white uppercase leading-tight tracking-tight drop-shadow">
                        {video.overlayTop}
                      </span>
                      <span className="inline-block px-2 py-0.5 rounded bg-[#FFE600] text-black font-display font-black text-xs sm:text-[13px] uppercase leading-tight tracking-tight">
                        {video.overlayHighlight}
                      </span>
                    </div>

                    {/* Selo LISTA 10 no canto superior direito */}
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/70 border border-white/15 text-[9px] font-bold uppercase tracking-wider text-white">
                      LISTA 10
                    </span>

                    {/* Botão Play laranja central */}
                    <span className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-brand-orange group-hover:bg-brand-orangeHover text-white inline-flex items-center justify-center shadow-md transition group-hover:scale-110">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>

                    {/* Duração */}
                    <span className="absolute bottom-2.5 right-2.5 px-1.5 py-0.5 rounded bg-black/85 text-white text-[10px] font-bold">
                      {video.duration}
                    </span>
                  </div>

                  <div className="space-y-1.5 px-0.5">
                    <h4 className="font-display font-bold text-sm text-brand-ink leading-snug line-clamp-2 group-hover:text-brand-orange transition">
                      {video.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-500 text-white text-[10px] font-bold leading-none">
                        Lista 10
                      </span>
                      <span>
                        {video.viewsLabel} • {video.metaLabel}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('lista10')}
                className="h-10 px-4 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs font-bold transition"
              >
                Colocar meu carro no próximo Lista 10
              </button>
              <button
                type="button"
                onClick={onOpenLista10Cars}
                className="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-brand-ink text-xs font-bold transition"
              >
                Ver anúncios participantes
              </button>
            </div>
          </div>

          {/* Subseção B: Os mais vistos do canal */}
          <div className="space-y-4 pt-6 border-t border-slate-200/80">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display font-extrabold text-base sm:text-lg text-brand-ink flex flex-wrap items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                <span>Os mais vistos do canal</span>
                <span className="text-xs font-medium text-slate-400">
                  (Comece pelos melhores)
                </span>
              </h3>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollTrack(channelTrackRef, 'prev')}
                  aria-label="Vídeos anteriores"
                  className="w-8 h-8 rounded-full bg-white border border-slate-200 hover:border-slate-300 text-slate-600 inline-flex items-center justify-center transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack(channelTrackRef, 'next')}
                  aria-label="Próximos vídeos"
                  className="w-8 h-8 rounded-full bg-white border border-slate-200 hover:border-slate-300 text-slate-600 inline-flex items-center justify-center transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={channelTrackRef}
              className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {CHANNEL_MOST_VIEWED.map((video) => (
                <article
                  key={video.id}
                  onClick={() => onOpenVideo(video)}
                  className="group cursor-pointer snap-start shrink-0 w-[85%] sm:w-[46%] lg:w-[calc((100%-2.5rem)/3)] space-y-2.5"
                >
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-slate-900 clean-shadow">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/25" />

                    {video.topBadge && (
                      <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-[#F04438] text-white text-[10px] font-extrabold uppercase tracking-wide shadow-sm">
                        {video.topBadge}
                      </span>
                    )}

                    {/* Botão Play branco central */}
                    <span className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-white/95 group-hover:bg-white text-brand-ink inline-flex items-center justify-center shadow-md transition group-hover:scale-110">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>

                    {/* Duração */}
                    <span className="absolute bottom-2.5 right-2.5 px-1.5 py-0.5 rounded bg-black/85 text-white text-[10px] font-bold">
                      {video.duration}
                    </span>
                  </div>

                  <div className="space-y-1 px-0.5">
                    <h4 className="font-display font-bold text-sm text-brand-ink leading-snug line-clamp-2 group-hover:text-brand-orange transition">
                      {video.title}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {video.viewsLabel} • {video.metaLabel}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <div className="pt-1">
              <a
                href="https://www.youtube.com/@AutoSuper"
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-brand-ink inline-flex items-center justify-center transition"
              >
                Ver mais vídeos no canal
              </a>
            </div>
          </div>
        </section>

        {/* 6. Card para publicar carro / entrar na Lista 10 */}
        <section className="max-w-5xl mx-auto">
          <div className="bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-10 clean-shadow flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-10">
            <div className="space-y-2.5 max-w-xl">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                Venda sem dor de cabeça
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-ink leading-tight tracking-tight">
                Tem um carro legal na garagem? Anuncie na plataforma ou entre na
                Lista 10.
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Aqui você fala direto com entusiastas e compradores reais, com
                comparação automática da Tabela FIPE e opção de divulgação nos
                maiores canais automotivos do Brasil.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 w-full md:w-[270px] shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('lista10')}
                className="w-full h-11 px-5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold shadow-sm transition"
              >
                Colocar meu carro na Lista 10
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sell')}
                className="w-full h-11 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-brand-ink text-xs sm:text-sm font-bold transition"
              >
                Anuncie seu carro
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}