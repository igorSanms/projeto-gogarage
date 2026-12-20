import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Car,
  ChevronDown,
  Flame,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  TrendingDown,
  X,
  Zap,
} from 'lucide-react';
import { ListingCard } from '../components/ListingCard';
import type { BodyStyle, Listing } from '../types/listing';
import {
  getDiscountPct,
  hasFactoryWarranty,
  isArmoredCar,
  matchesDocumentFilter,
  normalizeText,
  parseKm,
  parseLiters,
  parseNaturalQuery,
  parseYear,
} from '../utils/filters';
import { formatNumberInput, parseCurrency } from '../utils/formatters';

export interface CarsHandoffFilter {
  query?: string;
  body?: string;
  lista10Only?: boolean;
}

interface CarsPageProps {
  listings: Listing[];
  favorites: number[];
  initialFilter: CarsHandoffFilter | null;
  onClearHandoff: () => void;
  onToggleFavorite: (id: number) => void;
  onOpenDetail: (item: Listing) => void;
}

type CarSortOption =
  | 'destaque'
  | 'menor-preco'
  | 'maior-preco'
  | 'menor-km'
  | 'mais-novos'
  | 'maior-desconto';

const BODY_STYLES: BodyStyle[] = [
  'Hatch',
  'Sedã',
  'SUV',
  'Perua/SW',
  'Picape',
  'Cupê',
  'Minivan',
];

const REGIONS = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];

const DOC_LABELS: Record<string, string> = {
  'ipva-pago': 'IPVA pago',
  'sem-leilao': 'Sem leilão',
  quitado: 'Quitado',
};

export function CarsPage({
  listings,
  favorites,
  initialFilter,
  onClearHandoff,
  onToggleFavorite,
  onOpenDetail,
}: CarsPageProps) {
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [sortBy, setSortBy] = useState<CarSortOption>('destaque');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [extraFiltersOpen, setExtraFiltersOpen] = useState(false);

  // Filtros rápidos
  const [lista10Only, setLista10Only] = useState(false);
  const [belowFipeOnly, setBelowFipeOnly] = useState(false);
  const [boostedOnly, setBoostedOnly] = useState(false);
  const [turboOnly, setTurboOnly] = useState(false);

  // Filtros principais
  const [brand, setBrand] = useState('');
  const [body, setBody] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [yearMin, setYearMin] = useState('');
  const [yearMax, setYearMax] = useState('');
  const [kmMax, setKmMax] = useState('');
  const [gear, setGear] = useState('');
  const [fuel, setFuel] = useState('');
  const [region, setRegion] = useState('');
  const [stateUF, setStateUF] = useState('');

  // Filtros extras
  const [sellerType, setSellerType] = useState('');
  const [docFilter, setDocFilter] = useState('');
  const [warrantyOnly, setWarrantyOnly] = useState(false);
  const [armoredOnly, setArmoredOnly] = useState(false);
  const [litersMin, setLitersMin] = useState('');
  const [litersMax, setLitersMax] = useState('');

  // Sincroniza filtros vindos da Home (ex.: "Ver carros da Lista 10" ou carroceria)
  useEffect(() => {
    if (!initialFilter) return;

    const nextBody = initialFilter.body ?? '';
    const nextQuery = initialFilter.query ?? '';
    const sameAsBody =
      nextBody !== '' &&
      nextQuery !== '' &&
      normalizeText(nextQuery) === normalizeText(nextBody);

    setLista10Only(Boolean(initialFilter.lista10Only));
    setBody(nextBody);
    setSearchInput(sameAsBody ? '' : nextQuery);
    setAppliedQuery(sameAsBody ? '' : nextQuery);
  }, [initialFilter]);

  const carListings = useMemo(
    () => listings.filter((item) => item.category === 'carros'),
    [listings]
  );

  const availableBrands = useMemo(
    () => Array.from(new Set(carListings.map((c) => c.brand))).sort(),
    [carListings]
  );

  const availableUFs = useMemo(
    () =>
      Array.from(
        new Set(
          carListings
            .map((c) => c.stateUF)
            .filter((uf): uf is string => Boolean(uf))
        )
      ).sort(),
    [carListings]
  );

  const filteredCars = useMemo(() => {
    const { tokens, maxPrice: parsedMax } = parseNaturalQuery(appliedQuery);
    const minP = parseCurrency(priceMin);
    const maxP = parseCurrency(priceMax) || parsedMax || 0;
    const minY = parseInt(yearMin, 10) || 0;
    const maxY = parseInt(yearMax, 10) || 0;
    const maxKmVal = parseInt(kmMax, 10) || 0;
    const minL = litersMin ? parseFloat(litersMin) : null;
    const maxL = litersMax ? parseFloat(litersMax) : null;

    const matched = carListings.filter((car) => {
      if (lista10Only && !car.tags.includes('lista10')) return false;
      if (belowFipeOnly && !(car.fipe > car.price)) return false;
      if (boostedOnly && !car.boosted) return false;
      if (turboOnly && !car.tags.includes('turbo')) return false;

      if (brand && car.brand !== brand) return false;
      if (body && normalizeText(car.body) !== normalizeText(body)) return false;
      if (minP > 0 && car.price < minP) return false;
      if (maxP > 0 && car.price > maxP) return false;

      const carYear = parseYear(car.year);
      if (minY > 0 && carYear < minY) return false;
      if (maxY > 0 && carYear > maxY) return false;

      if (maxKmVal > 0 && parseKm(car.km) > maxKmVal) return false;
      if (gear && !normalizeText(car.gear).includes(normalizeText(gear))) {
        return false;
      }
      if (fuel && !normalizeText(car.fuel).includes(normalizeText(fuel))) {
        return false;
      }
      if (region && car.region !== region) return false;
      if (stateUF && car.stateUF !== stateUF) return false;

      // Filtros extras
      if (sellerType && car.sellerType !== sellerType) return false;
      if (docFilter && !matchesDocumentFilter(car, docFilter)) return false;
      if (warrantyOnly && !hasFactoryWarranty(car)) return false;
      if (armoredOnly && !isArmoredCar(car)) return false;

      if (minL !== null || maxL !== null) {
        const carLiters = parseLiters(car.engine);
        if (carLiters === null) return false;
        if (minL !== null && carLiters < minL) return false;
        if (maxL !== null && carLiters > maxL) return false;
      }

      if (tokens.length > 0) {
        const haystack = normalizeText(
          [
            car.title,
            car.brand,
            car.model,
            car.subtitle,
            car.body,
            car.gear,
            car.fuel,
            car.color,
            car.engine,
            car.location,
            car.stateName,
            car.description,
            car.options.join(' '),
          ].join(' ')
        );
        return tokens.every((token) => haystack.includes(token));
      }

      return true;
    });

    const sorted = [...matched];
    sorted.sort((a, b) => {
      if (sortBy === 'menor-preco') return a.price - b.price;
      if (sortBy === 'maior-preco') return b.price - a.price;
      if (sortBy === 'menor-km') return parseKm(a.km) - parseKm(b.km);
      if (sortBy === 'mais-novos') return parseYear(b.year) - parseYear(a.year);
      if (sortBy === 'maior-desconto') {
        return getDiscountPct(b) - getDiscountPct(a);
      }
      // destaque: impulsionados primeiro, depois mais vistos
      if (a.boosted !== b.boosted) return a.boosted ? -1 : 1;
      return b.viewsToday - a.viewsToday;
    });

    return sorted;
  }, [
    appliedQuery,
    armoredOnly,
    belowFipeOnly,
    body,
    boostedOnly,
    brand,
    carListings,
    docFilter,
    fuel,
    gear,
    kmMax,
    lista10Only,
    litersMax,
    litersMin,
    priceMax,
    priceMin,
    region,
    sellerType,
    sortBy,
    stateUF,
    turboOnly,
    warrantyOnly,
    yearMax,
    yearMin,
  ]);

  const activeChips: Array<{ id: string; label: string; onRemove: () => void }> =
    [];
  if (appliedQuery) {
    activeChips.push({
      id: 'query',
      label: `"${appliedQuery}"`,
      onRemove: () => {
        setSearchInput('');
        setAppliedQuery('');
      },
    });
  }
  if (lista10Only) {
    activeChips.push({
      id: 'lista10',
      label: 'Lista 10',
      onRemove: () => setLista10Only(false),
    });
  }
  if (belowFipeOnly) {
    activeChips.push({
      id: 'fipe',
      label: 'Abaixo da FIPE',
      onRemove: () => setBelowFipeOnly(false),
    });
  }
  if (boostedOnly) {
    activeChips.push({
      id: 'booster',
      label: 'Booster',
      onRemove: () => setBoostedOnly(false),
    });
  }
  if (turboOnly) {
    activeChips.push({
      id: 'turbo',
      label: 'Turbo / Projetos',
      onRemove: () => setTurboOnly(false),
    });
  }
  if (brand) {
    activeChips.push({
      id: 'brand',
      label: brand,
      onRemove: () => setBrand(''),
    });
  }
  if (body) {
    activeChips.push({
      id: 'body',
      label: body,
      onRemove: () => setBody(''),
    });
  }
  if (priceMin) {
    activeChips.push({
      id: 'pmin',
      label: `De R$ ${priceMin}`,
      onRemove: () => setPriceMin(''),
    });
  }
  if (priceMax) {
    activeChips.push({
      id: 'pmax',
      label: `Até R$ ${priceMax}`,
      onRemove: () => setPriceMax(''),
    });
  }
  if (yearMin || yearMax) {
    activeChips.push({
      id: 'year',
      label: `Ano ${yearMin || '...'}–${yearMax || '...'}`,
      onRemove: () => {
        setYearMin('');
        setYearMax('');
      },
    });
  }
  if (kmMax) {
    activeChips.push({
      id: 'km',
      label: `Até ${Number(kmMax).toLocaleString('pt-BR')} km`,
      onRemove: () => setKmMax(''),
    });
  }
  if (gear) {
    activeChips.push({
      id: 'gear',
      label: `Câmbio: ${gear}`,
      onRemove: () => setGear(''),
    });
  }
  if (fuel) {
    activeChips.push({
      id: 'fuel',
      label: fuel,
      onRemove: () => setFuel(''),
    });
  }
  if (region) {
    activeChips.push({
      id: 'region',
      label: region,
      onRemove: () => setRegion(''),
    });
  }
  if (stateUF) {
    activeChips.push({
      id: 'uf',
      label: `UF: ${stateUF}`,
      onRemove: () => setStateUF(''),
    });
  }
  if (sellerType) {
    activeChips.push({
      id: 'seller',
      label: sellerType,
      onRemove: () => setSellerType(''),
    });
  }
  if (docFilter) {
    activeChips.push({
      id: 'doc',
      label: DOC_LABELS[docFilter] ?? docFilter,
      onRemove: () => setDocFilter(''),
    });
  }
  if (warrantyOnly) {
    activeChips.push({
      id: 'warranty',
      label: 'Com garantia',
      onRemove: () => setWarrantyOnly(false),
    });
  }
  if (armoredOnly) {
    activeChips.push({
      id: 'armored',
      label: 'Blindado',
      onRemove: () => setArmoredOnly(false),
    });
  }
  if (litersMin || litersMax) {
    activeChips.push({
      id: 'liters',
      label: `Motor ${litersMin || '1.0'}L–${litersMax || '6.0+'}L`,
      onRemove: () => {
        setLitersMin('');
        setLitersMax('');
      },
    });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedQuery(searchInput.trim());
  }

  function resetAllFilters() {
    setSearchInput('');
    setAppliedQuery('');
    setLista10Only(false);
    setBelowFipeOnly(false);
    setBoostedOnly(false);
    setTurboOnly(false);
    setBrand('');
    setBody('');
    setPriceMin('');
    setPriceMax('');
    setYearMin('');
    setYearMax('');
    setKmMax('');
    setGear('');
    setFuel('');
    setRegion('');
    setStateUF('');
    setSellerType('');
    setDocFilter('');
    setWarrantyOnly(false);
    setArmoredOnly(false);
    setLitersMin('');
    setLitersMax('');
    onClearHandoff();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Cabeçalho da página */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-brand-orangeLight text-brand-orange">
            <Car className="w-3.5 h-3.5" />
            Catálogo de veículos
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-ink mt-2.5">
            Carros à venda
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {filteredCars.length}{' '}
            {filteredCars.length === 1
              ? 'veículo encontrado'
              : 'veículos encontrados'}{' '}
            em todo o Brasil.
          </p>
        </div>

        {/* Busca rápida + Ordenação */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
          <form
            onSubmit={handleSearchSubmit}
            className="relative flex-1 sm:w-80"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Ex.: golf gti, civic até 120 mil"
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-orange transition"
            />
          </form>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="lg:hidden flex-1 h-11 px-4 rounded-xl bg-white border border-slate-200 hover:border-brand-orange text-sm font-bold text-brand-ink inline-flex items-center justify-center gap-2 transition"
            >
              <SlidersHorizontal className="w-4 h-4 text-brand-orange" />
              <span>
                Filtros{activeChips.length > 0 ? ` (${activeChips.length})` : ''}
              </span>
            </button>

            <select
              aria-label="Ordenar carros"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as CarSortOption)}
              className="h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-brand-ink focus:outline-none focus:border-brand-orange transition"
            >
              <option value="destaque">Mais relevantes</option>
              <option value="menor-preco">Menor preço</option>
              <option value="maior-preco">Maior preço</option>
              <option value="menor-km">Menor km</option>
              <option value="mais-novos">Mais novos</option>
              <option value="maior-desconto">Maior desconto FIPE</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chips rápidos no topo */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setLista10Only((prev) => !prev)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition inline-flex items-center gap-1.5 ${
            lista10Only
              ? 'bg-brand-orange border-brand-orange text-white'
              : 'bg-brand-orangeLight border-orange-200 text-brand-orange hover:border-orange-300'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Lista 10</span>
        </button>

        <button
          type="button"
          onClick={() => setBelowFipeOnly((prev) => !prev)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition inline-flex items-center gap-1.5 ${
            belowFipeOnly
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : 'bg-emerald-50 border-emerald-200/80 text-emerald-700 hover:border-emerald-300'
          }`}
        >
          <TrendingDown className="w-3.5 h-3.5" />
          <span>Abaixo da FIPE</span>
        </button>

        <button
          type="button"
          onClick={() => setBoostedOnly((prev) => !prev)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition inline-flex items-center gap-1.5 ${
            boostedOnly
              ? 'bg-brand-ink border-brand-ink text-white'
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Booster</span>
        </button>

        <button
          type="button"
          onClick={() => setTurboOnly((prev) => !prev)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition inline-flex items-center gap-1.5 ${
            turboOnly
              ? 'bg-brand-ink border-brand-ink text-white'
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Turbo / Projetos</span>
        </button>
      </div>

      {/* Grid principal: Sidebar + Resultados */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar de filtros */}
        <aside
          aria-label="Filtros de carros"
          className={`lg:col-span-3 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          } bg-white border border-slate-200/90 rounded-3xl p-5 clean-shadow space-y-5 lg:sticky lg:top-24`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-display font-bold text-sm text-brand-ink flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-brand-orange" />
              <span>Filtros</span>
            </h2>
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-bold text-brand-orange hover:text-brand-orangeHover transition"
              >
                Limpar
              </button>
            )}
          </div>

          <div className="space-y-4">
            {/* Marca */}
            <label className="block space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Marca
              </span>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
              >
                <option value="">Todas as marcas</option>
                {availableBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>

            {/* Carroceria */}
            <label className="block space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Carroceria
              </span>
              <select
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
              >
                <option value="">Todas</option>
                {BODY_STYLES.map((style) => (
                  <option key={style} value={style}>
                    {style}
                  </option>
                ))}
              </select>
            </label>

            {/* Preço */}
            <div className="space-y-1.5">
              <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Faixa de preço (R$)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={priceMin}
                  onChange={(e) =>
                    setPriceMin(formatNumberInput(e.target.value))
                  }
                  placeholder="Mín."
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={priceMax}
                  onChange={(e) =>
                    setPriceMax(formatNumberInput(e.target.value))
                  }
                  placeholder="Máx."
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                />
              </div>
            </div>

            {/* Ano */}
            <div className="space-y-1.5">
              <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Ano
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1960}
                  max={2027}
                  value={yearMin}
                  onChange={(e) => setYearMin(e.target.value)}
                  placeholder="De"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                />
                <input
                  type="number"
                  min={1960}
                  max={2027}
                  value={yearMax}
                  onChange={(e) => setYearMax(e.target.value)}
                  placeholder="Até"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                />
              </div>
            </div>

            {/* Quilometragem */}
            <label className="block space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Quilometragem máxima
              </span>
              <select
                value={kmMax}
                onChange={(e) => setKmMax(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
              >
                <option value="">Qualquer km</option>
                <option value="50000">Até 50.000 km</option>
                <option value="80000">Até 80.000 km</option>
                <option value="100000">Até 100.000 km</option>
                <option value="150000">Até 150.000 km</option>
              </select>
            </label>

            {/* Câmbio */}
            <label className="block space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Câmbio
              </span>
              <select
                value={gear}
                onChange={(e) => setGear(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
              >
                <option value="">Todos</option>
                <option value="Manual">Manual</option>
                <option value="Automático">Automático</option>
                <option value="DSG">DSG</option>
                <option value="CVT">CVT</option>
              </select>
            </label>

            {/* Combustível */}
            <label className="block space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Combustível
              </span>
              <select
                value={fuel}
                onChange={(e) => setFuel(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
              >
                <option value="">Todos</option>
                <option value="Gasolina">Gasolina</option>
                <option value="Flex">Flex</option>
                <option value="Diesel">Diesel</option>
              </select>
            </label>

            {/* Região e UF */}
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Região
                </span>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                >
                  <option value="">Todas</option>
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Estado
                </span>
                <select
                  value={stateUF}
                  onChange={(e) => setStateUF(e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                >
                  <option value="">Todos</option>
                  {availableUFs.map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Botão expandir filtros extras */}
            <button
              type="button"
              onClick={() => setExtraFiltersOpen((prev) => !prev)}
              className="w-full pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-brand-orange hover:text-brand-orangeHover transition"
            >
              <span>
                {extraFiltersOpen ? 'Ver menos filtros' : 'Ver mais filtros'}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  extraFiltersOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Painel de filtros extras */}
            {extraFiltersOpen && (
              <div className="space-y-4 pt-1">
                <label className="block space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Anunciante
                  </span>
                  <select
                    value={sellerType}
                    onChange={(e) => setSellerType(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                  >
                    <option value="">Todos</option>
                    <option value="Particular">Particular</option>
                    <option value="Loja">Loja</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Documentação
                  </span>
                  <select
                    value={docFilter}
                    onChange={(e) => setDocFilter(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                  >
                    <option value="">Qualquer situação</option>
                    <option value="ipva-pago">IPVA pago</option>
                    <option value="sem-leilao">Sem passagem por leilão</option>
                    <option value="quitado">Quitado</option>
                  </select>
                </label>

                <div className="space-y-1.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Litragem do motor
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={litersMin}
                      onChange={(e) => setLitersMin(e.target.value)}
                      className="w-full h-10 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                    >
                      <option value="">Mín.</option>
                      <option value="1.0">1.0</option>
                      <option value="1.6">1.6</option>
                      <option value="1.8">1.8</option>
                      <option value="2.0">2.0</option>
                      <option value="2.5">2.5</option>
                      <option value="3.0">3.0</option>
                    </select>

                    <select
                      value={litersMax}
                      onChange={(e) => setLitersMax(e.target.value)}
                      className="w-full h-10 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                    >
                      <option value="">Máx.</option>
                      <option value="1.6">1.6</option>
                      <option value="1.8">1.8</option>
                      <option value="2.0">2.0</option>
                      <option value="2.8">2.8</option>
                      <option value="3.0">3.0</option>
                      <option value="6.0">6.0+</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={warrantyOnly}
                      onChange={(e) => setWarrantyOnly(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 accent-orange-500"
                    />
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Garantia de fábrica
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={armoredOnly}
                      onChange={(e) => setArmoredOnly(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 accent-orange-500"
                    />
                    <span>Apenas blindados</span>
                  </label>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={resetAllFilters}
              className="w-full h-10 rounded-xl border border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-600 inline-flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar todos os filtros</span>
            </button>
          </div>
        </aside>

        {/* Resultados */}
        <div className="lg:col-span-9 space-y-4">
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={chip.onRemove}
                  className="px-3 py-1 rounded-full bg-white border border-slate-200 hover:border-brand-orange text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 transition"
                >
                  <span>{chip.label}</span>
                  <X className="w-3 h-3 text-slate-400" />
                </button>
              ))}
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-bold text-brand-orange hover:text-brand-orangeHover px-2 py-1"
              >
                Limpar tudo
              </button>
            </div>
          )}

          {filteredCars.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredCars.map((car) => (
                <ListingCard
                  key={car.id}
                  item={car}
                  isFavorite={favorites.includes(car.id)}
                  onToggleFavorite={onToggleFavorite}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center space-y-3">
              <Search className="w-8 h-8 text-slate-300 mx-auto" />
              <h3 className="font-display font-bold text-base text-brand-ink">
                Nenhum carro encontrado com essa combinação
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                Tente remover um filtro específico (como blindagem, garantia ou
                teto de preço) para ampliar os resultados.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-1 px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold transition"
              >
                Ver todos os carros
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}