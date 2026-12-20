import { type FormEvent, useMemo, useState } from 'react';
import {
  RotateCcw,
  Search,
  SlidersHorizontal,
  TrendingDown,
  Truck,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { ListingCard } from '../components/ListingCard';
import type { Listing } from '../types/listing';
import {
  getDiscountPct,
  normalizeText,
  parseNaturalQuery,
} from '../utils/filters';
import { formatNumberInput, parseCurrency } from '../utils/formatters';

interface PartsPageProps {
  listings: Listing[];
  favorites: number[];
  onToggleFavorite: (id: number) => void;
  onOpenDetail: (item: Listing) => void;
}

type PartSortOption =
  | 'destaque'
  | 'menor-preco'
  | 'maior-preco'
  | 'maior-desconto';

const CONDITIONS = ['Todas', 'Novo', 'Seminovo', 'Usado'] as const;
const REGIONS = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];

export function PartsPage({
  listings,
  favorites,
  onToggleFavorite,
  onOpenDetail,
}: PartsPageProps) {
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [condition, setCondition] =
    useState<(typeof CONDITIONS)[number]>('Todas');
  const [sortBy, setSortBy] = useState<PartSortOption>('destaque');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [brand, setBrand] = useState('');
  const [sellerType, setSellerType] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [region, setRegion] = useState('');
  const [stateUF, setStateUF] = useState('');
  const [belowRefOnly, setBelowRefOnly] = useState(false);
  const [boostedOnly, setBoostedOnly] = useState(false);
  const [nationwideShippingOnly, setNationwideShippingOnly] = useState(false);

  const partListings = useMemo(
    () => listings.filter((item) => item.category === 'pecas'),
    [listings]
  );

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    partListings.forEach((p) => {
      const list = p.categories?.length ? p.categories : [p.body];
      list.forEach((cat) => {
        if (cat) set.add(cat);
      });
    });
    return Array.from(set).sort();
  }, [partListings]);

  const availableBrands = useMemo(
    () => Array.from(new Set(partListings.map((p) => p.brand))).sort(),
    [partListings]
  );

  const availableUFs = useMemo(
    () =>
      Array.from(
        new Set(
          partListings
            .map((p) => p.stateUF)
            .filter((uf): uf is string => Boolean(uf))
        )
      ).sort(),
    [partListings]
  );

  const filteredParts = useMemo(() => {
    const { tokens, maxPrice: parsedMax } = parseNaturalQuery(appliedQuery);
    const minP = parseCurrency(priceMin);
    const maxP = parseCurrency(priceMax) || parsedMax || 0;

    const matched = partListings.filter((part) => {
      if (
        condition !== 'Todas' &&
        normalizeText(part.year) !== normalizeText(condition)
      ) {
        return false;
      }

      if (selectedCategories.length > 0) {
        const partCats = part.categories?.length ? part.categories : [part.body];
        const hasMatch = selectedCategories.some((cat) =>
          partCats.includes(cat)
        );
        if (!hasMatch) return false;
      }

      if (brand && part.brand !== brand) return false;
      if (sellerType && part.sellerType !== sellerType) return false;
      if (minP > 0 && part.price < minP) return false;
      if (maxP > 0 && part.price > maxP) return false;
      if (region && part.region !== region) return false;
      if (stateUF && part.stateUF !== stateUF) return false;
      if (belowRefOnly && !(part.fipe > part.price)) return false;
      if (boostedOnly && !part.boosted) return false;

      if (nationwideShippingOnly) {
        const shipText = normalizeText(part.shipping ?? '');
        if (!shipText.includes('todo o brasil') && !shipText.includes('segurado')) {
          return false;
        }
      }

      if (tokens.length > 0) {
        const haystack = normalizeText(
          [
            part.title,
            part.brand,
            part.model,
            part.subtitle,
            part.body,
            part.compatibility ?? '',
            part.engine,
            part.location,
            part.description,
            (part.categories ?? []).join(' '),
            part.options.join(' '),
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
      if (sortBy === 'maior-desconto') {
        return getDiscountPct(b) - getDiscountPct(a);
      }
      if (a.boosted !== b.boosted) return a.boosted ? -1 : 1;
      return b.viewsToday - a.viewsToday;
    });

    return sorted;
  }, [
    appliedQuery,
    belowRefOnly,
    boostedOnly,
    brand,
    condition,
    nationwideShippingOnly,
    partListings,
    priceMax,
    priceMin,
    region,
    selectedCategories,
    sellerType,
    sortBy,
    stateUF,
  ]);

  function toggleCategory(cat: string) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedQuery(searchInput.trim());
  }

  function resetAllFilters() {
    setSearchInput('');
    setAppliedQuery('');
    setCondition('Todas');
    setSelectedCategories([]);
    setBrand('');
    setSellerType('');
    setPriceMin('');
    setPriceMax('');
    setRegion('');
    setStateUF('');
    setBelowRefOnly(false);
    setBoostedOnly(false);
    setNationwideShippingOnly(false);
  }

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
  if (condition !== 'Todas') {
    activeChips.push({
      id: 'condition',
      label: condition,
      onRemove: () => setCondition('Todas'),
    });
  }
  selectedCategories.forEach((cat) => {
    activeChips.push({
      id: `cat-${cat}`,
      label: cat,
      onRemove: () => toggleCategory(cat),
    });
  });
  if (brand) {
    activeChips.push({
      id: 'brand',
      label: brand,
      onRemove: () => setBrand(''),
    });
  }
  if (sellerType) {
    activeChips.push({
      id: 'seller',
      label: sellerType,
      onRemove: () => setSellerType(''),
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
  if (belowRefOnly) {
    activeChips.push({
      id: 'ref',
      label: 'Abaixo da referência',
      onRemove: () => setBelowRefOnly(false),
    });
  }
  if (boostedOnly) {
    activeChips.push({
      id: 'boost',
      label: 'Booster',
      onRemove: () => setBoostedOnly(false),
    });
  }
  if (nationwideShippingOnly) {
    activeChips.push({
      id: 'ship',
      label: 'Envio nacional',
      onRemove: () => setNationwideShippingOnly(false),
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Cabeçalho da página */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-brand-orangeLight text-brand-orange">
            <Wrench className="w-3.5 h-3.5" />
            Performance & Originais
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-ink mt-2.5">
            Peças e acessórios
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {filteredParts.length}{' '}
            {filteredParts.length === 1
              ? 'peça encontrada'
              : 'peças encontradas'}{' '}
            para o seu projeto.
          </p>
        </div>

        {/* Busca + Ordenação */}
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
              placeholder="Ex.: coilover mqb, fueltech até 5 mil"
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
              aria-label="Ordenar peças"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as PartSortOption)}
              className="h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-brand-ink focus:outline-none focus:border-brand-orange transition"
            >
              <option value="destaque">Mais relevantes</option>
              <option value="menor-preco">Menor preço</option>
              <option value="maior-preco">Maior preço</option>
              <option value="maior-desconto">Maior desconto</option>
            </select>
          </div>
        </div>
      </div>

      {/* Abas de condição + destaques rápidos */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 bg-white border border-slate-200/90 p-1 rounded-2xl">
          {CONDITIONS.map((item) => {
            const active = condition === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setCondition(item)}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                  active
                    ? 'bg-brand-ink text-white'
                    : 'text-slate-600 hover:text-brand-ink'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBelowRefOnly((prev) => !prev)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition inline-flex items-center gap-1.5 ${
              belowRefOnly
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-emerald-50 border-emerald-200/80 text-emerald-700 hover:border-emerald-300'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Abaixo da ref.</span>
          </button>

          <button
            type="button"
            onClick={() => setBoostedOnly((prev) => !prev)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition inline-flex items-center gap-1.5 ${
              boostedOnly
                ? 'bg-brand-orange border-brand-orange text-white'
                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Booster</span>
          </button>
        </div>
      </div>

      {/* Grid principal: Sidebar + Resultados */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside
          aria-label="Filtros de peças"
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
            {/* Categorias */}
            <div className="space-y-2">
              <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Categorias
              </span>
              <div className="space-y-2">
                {availableCategories.map((cat) => (
                  <label
                    key={cat}
                    className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat)}
                      onChange={() => toggleCategory(cat)}
                      className="w-4 h-4 rounded border-slate-300 accent-orange-500"
                    />
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            </div>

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

            {/* Anunciante */}
            <label className="block space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Vendedor
              </span>
              <select
                value={sellerType}
                onChange={(e) => setSellerType(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
              >
                <option value="">Todos</option>
                <option value="Loja">Loja</option>
                <option value="Particular">Particular</option>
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

            {/* Envio */}
            <label className="flex items-center gap-2.5 pt-2 border-t border-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={nationwideShippingOnly}
                onChange={(e) => setNationwideShippingOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 accent-orange-500"
              />
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-brand-orange" />
                Envio nacional / segurado
              </span>
            </label>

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

          {filteredParts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredParts.map((part) => (
                <ListingCard
                  key={part.id}
                  item={part}
                  isFavorite={favorites.includes(part.id)}
                  onToggleFavorite={onToggleFavorite}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center space-y-3">
              <Search className="w-8 h-8 text-slate-300 mx-auto" />
              <h3 className="font-display font-bold text-base text-brand-ink">
                Nenhuma peça encontrada com esses filtros
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                Experimente limpar a categoria, a condição ou a faixa de preço.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-1 px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold transition"
              >
                Ver todas as peças
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}