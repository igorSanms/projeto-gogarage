import type { Listing } from '../types/listing';

export function formatBRL(value: number): string {
  return `R$ ${Number(value || 0).toLocaleString('pt-BR')}`;
}

export function parseCurrency(raw: string): number {
  const digits = String(raw || '').replace(/\D/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

export function formatNumberInput(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  return digits ? parseInt(digits, 10).toLocaleString('pt-BR') : '';
}

export function formatPhoneInput(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 11);
  if (digits.length > 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, digits.length - 4)}-${digits.slice(-4)}`;
  }
  if (digits.length > 2) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length > 0) {
    return `(${digits}`;
  }
  return '';
}

export function calcMonthlyEstimate(price: number): number {
  return Math.round((price * 0.7 * 0.0159) / (1 - Math.pow(1.0159, -48)));
}

const PUBLISHED_BY_ID: Record<number, string> = {
  1: 'Publicado hoje',
  2: 'Publicado há 2 dias',
  3: 'Publicado há 3 dias',
  4: 'Publicado ontem',
  5: 'Publicado há 4 dias',
  6: 'Publicado hoje',
  7: 'Publicado há 5 dias',
  8: 'Publicado há 2 dias',
  101: 'Publicado hoje',
  102: 'Publicado há 2 dias',
  103: 'Publicado ontem',
  104: 'Publicado há 3 dias',
  105: 'Publicado há 5 dias',
};

export function getPublishedLabel(item: Partial<Listing> | null | undefined): string {
  if (item?.publishedText) return item.publishedText;
  if (item?.id && PUBLISHED_BY_ID[item.id]) return PUBLISHED_BY_ID[item.id];
  return 'Publicado hoje';
}