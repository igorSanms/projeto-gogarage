import type { BodyStyle, PopularModelGroup } from '../types/listing';

const IMG_1 =
  'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1000&q=85';
const IMG_2 =
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85';
const IMG_3 =
  'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1000&q=85';

export const POPULAR_MODELS_BY_BODY: Record<BodyStyle, PopularModelGroup> = {
  Hatch: {
    ctaText: 'Ver todos os Hatches',
    searchQuery: 'Hatch',
    models: [
      { brand: 'Volkswagen', model: 'Golf GTI', count: 24, image: IMG_1 },
      { brand: 'Chevrolet', model: 'Corsa GSi', count: 9, image: IMG_2 },
      { brand: 'Renault', model: 'Sandero R.S.', count: 15, image: IMG_3 },
      { brand: 'Honda', model: 'Civic Si Hatch', count: 6, image: IMG_1 },
    ],
  },
  'Sedã': {
    ctaText: 'Ver todos os Sedãs',
    searchQuery: 'Sedã',
    models: [
      { brand: 'Volkswagen', model: 'Jetta GLI', count: 19, image: IMG_3 },
      { brand: 'BMW', model: '328i', count: 14, image: IMG_2 },
      { brand: 'Honda', model: 'Civic Touring', count: 11, image: IMG_1 },
      { brand: 'Audi', model: 'A3 Sedan', count: 13, image: IMG_3 },
    ],
  },
  SUV: {
    ctaText: 'Ver todos os SUVs',
    searchQuery: 'SUV',
    models: [
      { brand: 'Subaru', model: 'Forester XT', count: 8, image: IMG_3 },
      { brand: 'Jeep', model: 'Compass', count: 17, image: IMG_1 },
      { brand: 'BMW', model: 'X1', count: 10, image: IMG_2 },
      { brand: 'Volkswagen', model: 'Tiguan R-Line', count: 12, image: IMG_3 },
    ],
  },
  'Perua/SW': {
    ctaText: 'Ver todas as Perua/SW',
    searchQuery: 'Perua/SW',
    models: [
      { brand: 'Volkswagen', model: 'Passat Variant', count: 7, image: IMG_2 },
      { brand: 'Volvo', model: 'V60', count: 4, image: IMG_3 },
      { brand: 'Audi', model: 'A4 Avant', count: 5, image: IMG_1 },
      { brand: 'Volkswagen', model: 'Parati Turbo', count: 6, image: IMG_2 },
    ],
  },
  Picape: {
    ctaText: 'Ver todas as Picapes',
    searchQuery: 'Picape',
    models: [
      { brand: 'Toyota', model: 'Hilux SRV', count: 16, image: IMG_2 },
      { brand: 'Ford', model: 'Ranger', count: 14, image: IMG_3 },
      { brand: 'Volkswagen', model: 'Saveiro Cross', count: 11, image: IMG_1 },
      { brand: 'Chevrolet', model: 'S10', count: 9, image: IMG_2 },
    ],
  },
  'Cupê': {
    ctaText: 'Ver todos os Cupês',
    searchQuery: 'Cupê',
    models: [
      { brand: 'Honda', model: 'Civic Si', count: 12, image: IMG_2 },
      { brand: 'Ford', model: 'Mustang GT', count: 6, image: IMG_3 },
      { brand: 'BMW', model: 'M240i', count: 4, image: IMG_1 },
      { brand: 'Nissan', model: '350Z', count: 5, image: IMG_2 },
    ],
  },
  Minivan: {
    ctaText: 'Ver todas as Minivans',
    searchQuery: 'Minivan',
    models: [
      { brand: 'Chevrolet', model: 'Spin Activ', count: 8, image: IMG_1 },
      { brand: 'Honda', model: 'Fit', count: 15, image: IMG_3 },
      { brand: 'Chevrolet', model: 'Zafira', count: 5, image: IMG_2 },
      { brand: 'Fiat', model: 'Doblò', count: 6, image: IMG_1 },
    ],
  },
};