export type ListingCategory = 'carros' | 'pecas';

export type BadgeStyle = 'orange' | 'emerald' | 'amber' | 'neutral';

export type SellerType = 'Particular' | 'Loja';

export type SellPlan = 'padrao' | 'booster' | 'lista10';

export type Lista10Plan = 'essencial' | 'booster' | 'completo';

export type BodyStyle =
  | 'Hatch'
  | 'Sedã'
  | 'SUV'
  | 'Perua/SW'
  | 'Picape'
  | 'Cupê'
  | 'Minivan';

export interface SellerInfo {
  name: string;
  initials: string;
  since: string;
  phone: string;
  instagram: string;
}

export interface ProvenanceItem {
  label: string;
  value: string;
  ok: boolean;
}

export interface ListingQuestion {
  author: string;
  time: string;
  text: string;
  reply: string | null;
}

export interface Listing {
  id: number;
  category: ListingCategory;
  brand: string;
  model: string;
  title: string;
  subtitle: string;
  price: number;
  fipe: number;
  marketAvg: number;
  year: string;
  km: string;
  gear: string;
  body: string;
  fuel: string;
  plateEnd: string;
  color: string;
  doors: string;
  steering: string;
  engine: string;
  power: string;
  torque: string;
  traction: string;
  location: string;
  stateName: string;
  stateUF?: string;
  region?: string;
  publishedText?: string;
  photos: number;
  viewsToday: number;
  savesCount: number;
  boosted: boolean;
  badgeText: string;
  badgeStyle: BadgeStyle;
  tags: string[];
  seller: SellerInfo;
  sellerType?: SellerType;
  compatibility?: string;
  shipping?: string;
  categories?: string[];
  options: string[];
  provenance: ProvenanceItem[];
  questions: ListingQuestion[];
  image: string;
  gallery: string[];
  description: string;
}

export interface PopularModelItem {
  brand: string;
  model: string;
  count: number;
  image: string;
}

export interface PopularModelGroup {
  ctaText: string;
  searchQuery: string;
  models: PopularModelItem[];
}

export type AppView =
  | 'home'
  | 'cars'
  | 'motos'
  | 'parts'
  | 'car-detail'
  | 'part-detail'
  | 'sell'
  | 'lista10'
  | 'profile'
  | 'auth';