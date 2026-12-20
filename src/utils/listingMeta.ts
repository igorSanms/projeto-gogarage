import type { Listing } from '../types/listing';

type SellerObject = {
  name?: string;
  type?: string;
  rating?: number;
  reviewCount?: number;
  memberSince?: string;
  responseTime?: string;
  phone?: string;
  whatsapp?: string;
  verified?: boolean;
  location?: string;
};

type ExtendedListing = Listing & {
  img?: string;
  image?: string;
  images?: string[];
  gallery?: string[];
  photos?: string[];
  seller?: string | SellerObject;
  sellerName?: string;
  sellerRating?: number;
  sellerReviews?: number;
  sellerSince?: string;
  sellerResponseTime?: string;
  sellerPhone?: string;
  sellerVerified?: boolean;
  phone?: string;
  whatsapp?: string;
  partNumber?: string;
  warranty?: string;
};

export interface SellerProfile {
  name: string;
  type: 'Loja' | 'Particular';
  location: string;
  rating: number;
  reviewCount: number;
  memberSince: string;
  responseTime: string;
  phone: string;
  whatsapp: string;
  verified: boolean;
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatBRLDecimals(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatCepMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function getGalleryImages(item: Listing): string[] {
  const ext = item as ExtendedListing;
  const candidates: string[] = [];

  const pushArray = (arr?: string[]) => {
    if (!Array.isArray(arr)) return;
    arr.forEach((url) => {
      if (typeof url === 'string' && url.trim().length > 0) {
        candidates.push(url.trim());
      }
    });
  };

  pushArray(ext.images);
  pushArray(ext.gallery);
  pushArray(ext.photos);

  if (typeof ext.image === 'string' && ext.image.trim()) {
    candidates.unshift(ext.image.trim());
  }
  if (typeof ext.img === 'string' && ext.img.trim()) {
    candidates.unshift(ext.img.trim());
  }

  return Array.from(new Set(candidates));
}

export function getSellerProfile(item: Listing): SellerProfile {
  const ext = item as ExtendedListing;
  const isStore = ext.sellerType === 'Loja';
  const sellerObj =
    typeof ext.seller === 'object' && ext.seller !== null ? ext.seller : null;
  const sellerStr = typeof ext.seller === 'string' ? ext.seller : '';

  const fallbackPhone = `(11) 9${String(8000 + (item.id * 137) % 1999).padStart(
    4,
    '0'
  )}-${String(1000 + (item.id * 313) % 8999).padStart(4, '0')}`;

  const rawPhone =
    sellerObj?.phone ??
    ext.sellerPhone ??
    ext.phone ??
    fallbackPhone;

  const rawWhatsapp =
    sellerObj?.whatsapp ??
    ext.whatsapp ??
    rawPhone;

  const name =
    sellerObj?.name ??
    ext.sellerName ??
    (sellerStr || (isStore ? `${item.brand} Specialist Garage` : `Proprietário em ${item.location}`));

  const ratingBase = 4.6 + ((item.id * 7) % 4) * 0.1;

  return {
    name,
    type: isStore ? 'Loja' : 'Particular',
    location: sellerObj?.location ?? item.location,
    rating: sellerObj?.rating ?? ext.sellerRating ?? Number(ratingBase.toFixed(1)),
    reviewCount: sellerObj?.reviewCount ?? ext.sellerReviews ?? 8 + ((item.id * 5) % 42),
    memberSince: sellerObj?.memberSince ?? ext.sellerSince ?? (isStore ? '2021' : '2023'),
    responseTime:
      sellerObj?.responseTime ??
      ext.sellerResponseTime ??
      (isStore ? 'Responde em até 15 min' : 'Responde em até 1 hora'),
    phone: rawPhone,
    whatsapp: rawWhatsapp,
    verified: sellerObj?.verified ?? ext.sellerVerified ?? (isStore || item.tags.includes('lista10')),
  };
}

export function getItemCode(item: Listing): string {
  const ext = item as ExtendedListing;
  if (ext.partNumber && ext.partNumber.trim()) {
    return ext.partNumber.trim();
  }
  const prefix = item.category === 'carros' ? 'AS-C' : 'AS-P';
  return `${prefix}-${String(item.id).padStart(4, '0')}`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  const fullNumber = digits.startsWith('55') ? digits : `55${digits}`;
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
}

export function buildShareUrl(item: Listing): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.searchParams.set('anuncio', String(item.id));
  url.searchParams.set('tipo', item.category);
  return url.toString();
}