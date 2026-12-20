import type { Listing } from '../types/listing';

export function normalizeText(value: string): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function parseNaturalQuery(rawQuery: string): {
  tokens: string[];
  maxPrice: number | null;
} {
  let working = normalizeText(rawQuery.trim());
  let maxPrice: number | null = null;

  const priceMatch = working.match(
    /(?:ate|max|maximo|no maximo)\s*(?:r\$\s*)?(\d+(?:[.,]\d+)?)\s*(mil|k)?/
  );

  if (priceMatch) {
    const numeric = parseFloat(
      priceMatch[1].replace(/\./g, '').replace(',', '.')
    );
    const unit = priceMatch[2];
    if (!Number.isNaN(numeric)) {
      maxPrice = unit === 'mil' || unit === 'k' ? numeric * 1000 : numeric;
      working = working.replace(priceMatch[0], ' ');
    }
  }

  const tokens = working
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  return { tokens, maxPrice };
}

export function parseYear(yearStr: string): number {
  const num = parseInt(String(yearStr || '').split('/')[0], 10);
  return Number.isNaN(num) ? 0 : num;
}

export function parseKm(kmStr: string): number {
  const num = parseInt(String(kmStr || '').replace(/\D/g, ''), 10);
  return Number.isNaN(num) ? 0 : num;
}

export function parseLiters(engineStr: string): number | null {
  const match = String(engineStr || '').match(/(\d+[.,]\d+)/);
  if (!match) return null;
  const val = parseFloat(match[1].replace(',', '.'));
  return Number.isNaN(val) ? null : val;
}

export function getDiscountPct(item: Listing): number {
  if (!item.fipe || item.fipe <= item.price) return 0;
  return ((item.fipe - item.price) / item.fipe) * 100;
}

export function matchesDocumentFilter(
  item: Listing,
  docFilter: string
): boolean {
  if (!docFilter) return true;

  const textPool = normalizeText(
    [
      item.options.join(' '),
      item.provenance.map((p) => `${p.label} ${p.value}`).join(' '),
      item.description,
      item.subtitle,
    ].join(' ')
  );

  if (docFilter === 'ipva-pago') {
    const ipvaProv = item.provenance.find((p) =>
      normalizeText(p.label).includes('ipva')
    );
    const provOk = ipvaProv
      ? /pago|isento/.test(normalizeText(ipvaProv.value))
      : false;
    return provOk || textPool.includes('ipva pago');
  }

  if (docFilter === 'sem-leilao') {
    const leilaoProv = item.provenance.find((p) =>
      normalizeText(p.label).includes('leilao')
    );
    const provOk = leilaoProv
      ? normalizeText(leilaoProv.value).includes('sem passagem')
      : false;
    return provOk || textPool.includes('sem passagem por leilao');
  }

  if (docFilter === 'quitado') {
    return textPool.includes('quitado');
  }

  return true;
}

export function hasFactoryWarranty(item: Listing): boolean {
  const pool = normalizeText(
    [
      item.options.join(' '),
      item.provenance.map((p) => `${p.label} ${p.value}`).join(' '),
      item.description,
      item.subtitle,
    ].join(' ')
  );
  return pool.includes('garantia');
}

export function isArmoredCar(item: Listing): boolean {
  const pool = normalizeText(
    [
      item.options.join(' '),
      item.tags.join(' '),
      item.description,
      item.subtitle,
    ].join(' ')
  );
  return pool.includes('blindad');
}