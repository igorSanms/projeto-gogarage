import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightCircle,
  AtSign,
  BadgeCheck,
  Bike,
  Bookmark,
  Camera,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Cog,
  Copy,
  ExternalLink,
  Eye,
  Flame,
  Globe,
  Heart,
  ImagePlus,
  Link2,
  MapPin,
  Megaphone,
  Package,
  Palette,
  Pencil,
  Phone,
  Play,
  Plus,
  PlusCircle,
  QrCode,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  TrendingDown,
  Truck,
  Video,
  Wallet,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { AppView, BodyStyle, Listing } from '../types/listing';
import {
  getUserInitials,
  type SellTab,
  type UserProfile,
  type WalletTransaction,
} from '../types/user';
import { normalizeText } from '../utils/filters';
import { formatNumberInput, parseCurrency } from '../utils/formatters';
import { formatBRL, formatPhoneMask } from '../utils/listingMeta';

export type PublishPlan = 'free' | 'booster' | 'lista10';
export type AdCategory = 'carros' | 'motos' | 'pecas';
type AdFilter = 'todos' | AdCategory;
type StoreType = 'carros' | 'motos' | 'pecas';
type StoreViewMode = 'select' | 'setup' | 'dashboard';

interface StoreMeta {
  types: StoreType[];
  whatsapp: string;
  instagram: string;
  website: string;
  accentColor: string;
  logoUrl: string;
  coverUrl: string;
}

interface PendingPixCharge {
  id: string;
  amount: number;
  code: string;
}

export interface SellPreset {
  category?: AdCategory;
  plan?: PublishPlan;
  prefillBrand?: string;
  prefillModel?: string;
  prefillYear?: string;
  prefillPrice?: string;
  prefillCity?: string;
  prefillUF?: string;
  prefillPhone?: string;
  prefillHighlight?: string;
}

interface SellPageProps {
  initialPreset: SellPreset | null;
  profile: UserProfile;
  walletBalance: number;
  walletTransactions: WalletTransaction[];
  publishedListings: Listing[];
  favoritesCount: number;
  favorites: number[];
  onClearPreset: () => void;
  onPublish: (listing: Listing, planLabel: string) => void;
  onSaveProfile: (next: UserProfile) => void;
  onAddWalletFunds: (amount: number) => void;
  onToggleFavorite: (id: number) => void;
  onOpenDetail: (item: Listing) => void;
  onOpenSalvos: () => void;
  onNavigate: (view: AppView) => void;
  onCancel: () => void;
  onNotify: (title: string, desc: string) => void;
}

interface StateOption {
  uf: string;
  name: string;
  region: 'Norte' | 'Nordeste' | 'Centro-Oeste' | 'Sudeste' | 'Sul';
}

const BRAZIL_STATES: StateOption[] = [
  { uf: 'AC', name: 'Acre', region: 'Norte' },
  { uf: 'AL', name: 'Alagoas', region: 'Nordeste' },
  { uf: 'AM', name: 'Amazonas', region: 'Norte' },
  { uf: 'AP', name: 'Amapá', region: 'Norte' },
  { uf: 'BA', name: 'Bahia', region: 'Nordeste' },
  { uf: 'CE', name: 'Ceará', region: 'Nordeste' },
  { uf: 'DF', name: 'Distrito Federal', region: 'Centro-Oeste' },
  { uf: 'ES', name: 'Espírito Santo', region: 'Sudeste' },
  { uf: 'GO', name: 'Goiás', region: 'Centro-Oeste' },
  { uf: 'MA', name: 'Maranhão', region: 'Nordeste' },
  { uf: 'MG', name: 'Minas Gerais', region: 'Sudeste' },
  { uf: 'MS', name: 'Mato Grosso do Sul', region: 'Centro-Oeste' },
  { uf: 'MT', name: 'Mato Grosso', region: 'Centro-Oeste' },
  { uf: 'PA', name: 'Pará', region: 'Norte' },
  { uf: 'PB', name: 'Paraíba', region: 'Nordeste' },
  { uf: 'PE', name: 'Pernambuco', region: 'Nordeste' },
  { uf: 'PI', name: 'Piauí', region: 'Nordeste' },
  { uf: 'PR', name: 'Paraná', region: 'Sul' },
  { uf: 'RJ', name: 'Rio de Janeiro', region: 'Sudeste' },
  { uf: 'RN', name: 'Rio Grande do Norte', region: 'Nordeste' },
  { uf: 'RO', name: 'Rondônia', region: 'Norte' },
  { uf: 'RR', name: 'Roraima', region: 'Norte' },
  { uf: 'RS', name: 'Rio Grande do Sul', region: 'Sul' },
  { uf: 'SC', name: 'Santa Catarina', region: 'Sul' },
  { uf: 'SE', name: 'Sergipe', region: 'Nordeste' },
  { uf: 'SP', name: 'São Paulo', region: 'Sudeste' },
  { uf: 'TO', name: 'Tocantins', region: 'Norte' },
];

const BODY_STYLES: BodyStyle[] = [
  'Hatch',
  'Sedã',
  'SUV',
  'Perua/SW',
  'Picape',
  'Cupê',
  'Minivan',
];

const MOTO_STYLES = [
  'Street',
  'Naked',
  'Esportiva',
  'Trail / Big Trail',
  'Custom',
  'Scooter',
  'Touring',
  'Off-road',
];

const PART_CATEGORIES = [
  'Motor e Preparação',
  'Suspensão e Freios',
  'Rodas e Pneus',
  'Escapamento',
  'Injeção e Eletrônica',
  'Interior e Bancos',
  'Lataria e Estética',
  'Iluminação',
];

const PART_CONDITIONS = ['Novo', 'Seminovo', 'Usado'] as const;

const CAR_OPTIONS_PRESETS = [
  'Manual e chave reserva',
  'Laudo cautelar aprovado',
  'IPVA pago',
  'Sem passagem por leilão',
  'Quitado',
  'Revisões em oficina especializada',
  'Garantia de fábrica',
  'Teto solar',
  'Interno em couro',
  'Multimídia CarPlay / Android Auto',
  'Turbocompressor / Stage',
  'Blindado',
];

const MOTO_OPTIONS_PRESETS = [
  'Manual e chave reserva',
  'IPVA pago',
  'Sem passagem por leilão',
  'Quitada',
  'Revisões em dia',
  'Freios ABS',
  'Escapamento esportivo',
  'Protetor de motor / slider',
  'Baú / suportes',
  'Garantia de fábrica',
];

const PART_OPTIONS_PRESETS = [
  'Pronta entrega',
  'Acompanha nota fiscal',
  'Embalagem original',
  'Plug & play',
  'Peça genuína',
  'Sem trincas ou soldas',
  'Com suportes de fixação',
  'Garantia de 90 dias',
];

const STEPS = [
  { id: 1, title: 'Tipo e dados' },
  { id: 2, title: 'Preço e detalhes' },
  { id: 3, title: 'Fotos e local' },
  { id: 4, title: 'Plano e publicar' },
] as const;

const MENU_ITEMS: {
  id: Exclude<SellTab, 'novo'>;
  label: string;
  icon: typeof Megaphone;
}[] = [
  { id: 'anuncios', label: 'Meus anúncios', icon: Megaphone },
  { id: 'loja', label: 'Minha loja', icon: Store },
  { id: 'carteira', label: 'Carteira', icon: Wallet },
  { id: 'lista10', label: 'Lista 10', icon: Flame },
];

const STORE_OPTIONS: {
  id: StoreType;
  title: string;
  shortLabel: string;
  subtitle: string;
  features: string[];
  iconBg: string;
  iconColor: string;
  selectedBorder: string;
  selectedBg: string;
  dotColor: string;
  badgeColor: string;
  enableBtnClass: string;
}[] = [
  {
    id: 'carros',
    title: 'Loja de Carros',
    shortLabel: 'Carros',
    subtitle: 'Revenda e venda de carros',
    features: [
      'Vitrine pública com seus carros',
      'Badge "Lojista · Carros" nos cards',
      'WhatsApp, Instagram e site',
      'Capa, logo e cor personalizada',
    ],
    iconBg: 'bg-brand-orangeLight',
    iconColor: 'text-brand-orange',
    selectedBorder: 'border-brand-orange',
    selectedBg: 'bg-brand-orangeLight/35',
    dotColor: 'bg-brand-orange',
    badgeColor: 'bg-brand-orange text-white',
    enableBtnClass: 'bg-brand-orange hover:bg-brand-orangeHover text-white',
  },
  {
    id: 'motos',
    title: 'Loja de Motos',
    shortLabel: 'Motos',
    subtitle: 'Revenda e venda de motos',
    features: [
      'Vitrine pública com suas motos',
      'Badge "Lojista · Motos" nos cards',
      'WhatsApp, Instagram e site',
      'Capa, logo e cor personalizada',
    ],
    iconBg: 'bg-slate-100',
    iconColor: 'text-brand-ink',
    selectedBorder: 'border-brand-ink',
    selectedBg: 'bg-slate-100/75',
    dotColor: 'bg-brand-ink',
    badgeColor: 'bg-brand-ink text-white',
    enableBtnClass: 'bg-brand-ink hover:bg-slate-800 text-white',
  },
  {
    id: 'pecas',
    title: 'Loja de Peças',
    shortLabel: 'Peças',
    subtitle: 'Autopeças novas e usadas',
    features: [
      'Badge "Lojista Verificado" em cada peça',
      'Destaque especial na listagem',
      'Catálogo público de peças',
      'Nome visível nas buscas',
    ],
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    selectedBorder: 'border-blue-500',
    selectedBg: 'bg-blue-50/45',
    dotColor: 'bg-blue-500',
    badgeColor: 'bg-blue-600 text-white',
    enableBtnClass: 'bg-blue-600 hover:bg-blue-700 text-white',
  },
];

const STORE_ACCENT_COLORS = [
  { id: 'orange', label: 'Laranja', hex: '#F97316' },
  { id: 'blue', label: 'Azul', hex: '#2563EB' },
  { id: 'ink', label: 'Grafite', hex: '#0F172A' },
  { id: 'emerald', label: 'Verde', hex: '#059669' },
  { id: 'red', label: 'Vermelho', hex: '#DC2626' },
] as const;

const WALLET_PRESETS = [
  { amount: 5, label: 'Beginner' },
  { amount: 15, label: 'Starter' },
  { amount: 35, label: 'Pro' },
  { amount: 50, label: 'Turbo' },
] as const;

const MIN_WALLET_AMOUNT = 1;
const MAX_PHOTOS = 8;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_STORE_IMAGE_BYTES = 1 * 1024 * 1024;

const MOTO_FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#0F172A"/>
      <circle cx="680" cy="90" r="190" fill="#F97316" fill-opacity="0.18"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#CBD5E1" font-family="system-ui, sans-serif" font-size="28" font-weight="700">Foto da moto</text>
    </svg>`
  );

function formatWalletBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatWalletInputNumber(value: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function parseWalletDecimalInput(raw: string): number {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/[^\d.,]/g, '');
  if (!cleaned) return 0;

  if (cleaned.includes(',')) {
    const normalized = cleaned.replace(/\./g, '').replace(',', '.');
    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  const parts = cleaned.split('.');
  if (parts.length > 2) {
    const normalized = parts.join('');
    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  if (parts.length === 2 && parts[1].length === 3) {
    const parsed = Number.parseFloat(`${parts[0]}${parts[1]}`);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function buildSimulatedPixCode(amount: number, seed: string): string {
  const formatted = amount.toFixed(2);
  const tail = seed.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(-12);
  return `00020126360014BR.GOV.BCB.PIX0114DEMO-GOGARAGE520400005303986540${formatted.length}${formatted}5802BR5908GOGARAGE6009SAOPAULO62150511${tail}6304DEMO`;
}

function isFinderCell(row: number, col: number, size: number): boolean {
  const inTopLeft = row < 5 && col < 5;
  const inTopRight = row < 5 && col >= size - 5;
  const inBottomLeft = row >= size - 5 && col < 5;
  if (!inTopLeft && !inTopRight && !inBottomLeft) return false;

  const r = inBottomLeft ? row - (size - 5) : row;
  const c = inTopRight ? col - (size - 5) : col;
  return r === 0 || r === 4 || c === 0 || c === 4 || (r === 2 && c === 2);
}

function SimulatedQrCode({ seed }: { seed: string }) {
  const size = 15;
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i += 1) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const result: { x: number; y: number }[] = [];
    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        const inFinderZone =
          (row < 6 && col < 6) ||
          (row < 6 && col >= size - 6) ||
          (row >= size - 6 && col < 6);
        if (inFinderZone) {
          if (isFinderCell(row, col, size)) {
            result.push({ x: col, y: row });
          }
        } else {
          hash ^= row * 31 + col * 17;
          hash = Math.imul(hash, 16777619);
          if ((hash >>> 0) % 2 === 0) {
            result.push({ x: col, y: row });
          }
        }
      }
    }
    return result;
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="QR Code PIX ilustrativo para demonstração"
      className="w-32 h-32 text-slate-900"
    >
      <rect width={size} height={size} fill="#FFFFFF" />
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width={1}
          height={1}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

function getStoreIcon(type: StoreType) {
  if (type === 'motos') return Bike;
  if (type === 'pecas') return Wrench;
  return Car;
}

function getStoreStorageKey(email: string): string {
  const safeEmail = (email || 'visitante').trim().toLowerCase();
  return `gogarage_store_meta_v1:${safeEmail}`;
}

function getDefaultStoreMeta(fallbackWhatsapp: string): StoreMeta {
  return {
    types: ['carros'],
    whatsapp: fallbackWhatsapp,
    instagram: '',
    website: '',
    accentColor: '#F97316',
    logoUrl: '',
    coverUrl: '',
  };
}

function loadStoreMeta(email: string, fallbackWhatsapp: string): StoreMeta {
  const fallback = getDefaultStoreMeta(fallbackWhatsapp);
  try {
    const raw = window.localStorage.getItem(getStoreStorageKey(email));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoreMeta>;
    const validTypes = Array.isArray(parsed.types)
      ? parsed.types.filter(
          (t): t is StoreType =>
            t === 'carros' || t === 'motos' || t === 'pecas'
        )
      : fallback.types;
    return {
      types: validTypes.length > 0 ? validTypes : fallback.types,
      whatsapp:
        typeof parsed.whatsapp === 'string'
          ? parsed.whatsapp
          : fallbackWhatsapp,
      instagram: typeof parsed.instagram === 'string' ? parsed.instagram : '',
      website: typeof parsed.website === 'string' ? parsed.website : '',
      accentColor:
        typeof parsed.accentColor === 'string' &&
        /^#[0-9a-fA-F]{6}$/.test(parsed.accentColor)
          ? parsed.accentColor
          : '#F97316',
      logoUrl:
        typeof parsed.logoUrl === 'string' && isSafeImageUrl(parsed.logoUrl)
          ? parsed.logoUrl
          : '',
      coverUrl:
        typeof parsed.coverUrl === 'string' && isSafeImageUrl(parsed.coverUrl)
          ? parsed.coverUrl
          : '',
    };
  } catch {
    return fallback;
  }
}

function persistStoreMeta(email: string, meta: StoreMeta): boolean {
  try {
    window.localStorage.setItem(
      getStoreStorageKey(email),
      JSON.stringify(meta)
    );
    return true;
  } catch {
    return false;
  }
}

function normalizeInstagramHandle(raw: string): string {
  return raw.trim().replace(/^@+/, '').replace(/[^a-zA-Z0-9._]/g, '');
}

function normalizeWebsiteUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

function getListingCategory(item: Listing): AdCategory {
  const raw = item.category as string;
  if (raw === 'motos') return 'motos';
  if (raw === 'pecas') return 'pecas';
  return 'carros';
}

function getCategoryLabel(cat: AdCategory): string {
  if (cat === 'motos') return 'Moto';
  if (cat === 'pecas') return 'Peça';
  return 'Carro';
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getNextLista10Closing(now: Date) {
  const target = new Date(now);
  target.setHours(23, 59, 0, 0);
  if (now.getTime() >= target.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const weekday = target.toLocaleDateString('pt-BR', { weekday: 'long' });
  const dayMonth = target.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  });

  return {
    label: `${weekday}, ${dayMonth} às 23:59`,
    remaining: `faltam ${hours}h ${String(minutes).padStart(2, '0')}min`,
  };
}

export function SellPage({
  initialPreset,
  profile,
  walletBalance,
  walletTransactions,
  publishedListings,
  favoritesCount,
  onClearPreset,
  onPublish,
  onSaveProfile,
  onAddWalletFunds,
  onOpenDetail,
  onOpenSalvos,
  onNavigate,
  onCancel,
  onNotify,
}: SellPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const storeLogoInputRef = useRef<HTMLInputElement | null>(null);
  const storeCoverInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<SellTab>('novo');
  const [adFilter, setAdFilter] = useState<AdFilter>('todos');
  const [step, setStep] = useState<number>(1);
  const [category, setCategory] = useState<AdCategory>('carros');

  // Contador real do Lista 10
  const [closingInfo, setClosingInfo] = useState(() =>
    getNextLista10Closing(new Date())
  );

  // Estado da aba Carteira
  const [walletInput, setWalletInput] = useState('');
  const [pendingPix, setPendingPix] = useState<PendingPixCharge | null>(null);
  const [walletError, setWalletError] = useState('');

  // Estado da aba Minha loja
  const [storeMeta, setStoreMeta] = useState<StoreMeta>(() =>
    loadStoreMeta(profile.email, profile.whatsapp)
  );
  const [storeViewMode, setStoreViewMode] = useState<StoreViewMode>(() =>
    profile.isStore ? 'dashboard' : 'select'
  );
  const [selectedInitialStoreType, setSelectedInitialStoreType] =
    useState<StoreType | null>(null);
  const [storeForm, setStoreForm] = useState(() => {
    const meta = loadStoreMeta(profile.email, profile.whatsapp);
    return {
      storeName: profile.storeName,
      storeBio: profile.storeBio,
      types: meta.types,
      whatsapp: meta.whatsapp,
      instagram: meta.instagram,
      website: meta.website,
      accentColor: meta.accentColor,
      logoUrl: meta.logoUrl,
      coverUrl: meta.coverUrl,
    };
  });

  // Passo 1 — Carros / Motos
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [body, setBody] = useState<BodyStyle>('Hatch');
  const [motoStyle, setMotoStyle] = useState<string>('Street');
  const [carYear, setCarYear] = useState('2022/2023');
  const [km, setKm] = useState('');
  const [gear, setGear] = useState('Automático');
  const [fuel, setFuel] = useState('Flex');
  const [engine, setEngine] = useState('');
  const [color, setColor] = useState('');

  // Passo 1 — Peças
  const [partTitle, setPartTitle] = useState('');
  const [partBrand, setPartBrand] = useState('');
  const [partCondition, setPartCondition] =
    useState<(typeof PART_CONDITIONS)[number]>('Novo');
  const [partCategories, setPartCategories] = useState<string[]>([
    'Motor e Preparação',
  ]);
  const [compatibility, setCompatibility] = useState('');
  const [partNumber, setPartNumber] = useState('');
  const [partApplication, setPartApplication] = useState('');

  // Passo 2 — Preço, descrição e itens
  const [priceInput, setPriceInput] = useState('');
  const [refPriceInput, setRefPriceInput] = useState('');
  const [description, setDescription] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [customOptionInput, setCustomOptionInput] = useState('');

  // Passo 3 — Fotos, localização e vendedor
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [city, setCity] = useState(profile.city);
  const [stateUF, setStateUF] = useState(
    profile.uf && BRAZIL_STATES.some((s) => s.uf === profile.uf)
      ? profile.uf
      : 'SP'
  );
  const [sellerType, setSellerType] = useState<'Particular' | 'Loja'>(
    profile.isStore ? 'Loja' : 'Particular'
  );
  const [sellerName, setSellerName] = useState(() => {
    if (profile.isStore && profile.storeName.trim()) return profile.storeName;
    const joined = [profile.firstName, profile.lastName]
      .map((p) => p.trim())
      .filter(Boolean)
      .join(' ');
    return joined === 'Visitante' ? '' : joined;
  });
  const [sellerPhone, setSellerPhone] = useState(profile.whatsapp);
  const [shippingMethod, setShippingMethod] = useState(
    'Envio para todo o Brasil (segurado)'
  );

  // Passo 4 — Plano e confirmação
  const [plan, setPlan] = useState<PublishPlan>('free');
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  const isVehicle = category === 'carros' || category === 'motos';
  const selectedWalletAmount = parseWalletDecimalInput(walletInput);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClosingInfo(getNextLista10Closing(new Date()));
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // Recarrega metadados da loja quando o e-mail da conta muda
  useEffect(() => {
    const loaded = loadStoreMeta(profile.email, profile.whatsapp);
    setStoreMeta(loaded);
    setStoreForm({
      storeName: profile.storeName,
      storeBio: profile.storeBio,
      types: loaded.types,
      whatsapp: loaded.whatsapp,
      instagram: loaded.instagram,
      website: loaded.website,
      accentColor: loaded.accentColor,
      logoUrl: loaded.logoUrl,
      coverUrl: loaded.coverUrl,
    });
    setStoreViewMode(profile.isStore ? 'dashboard' : 'select');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.email]);

  // Aplica preset vindo da página Lista 10 ou outros atalhos
  useEffect(() => {
    if (!initialPreset) return;
    setActiveTab('novo');
    setStep(1);
    if (initialPreset.category) setCategory(initialPreset.category);
    if (initialPreset.plan) setPlan(initialPreset.plan);
    if (initialPreset.prefillBrand) setBrand(initialPreset.prefillBrand);
    if (initialPreset.prefillModel) setModel(initialPreset.prefillModel);
    if (initialPreset.prefillYear) setCarYear(initialPreset.prefillYear);
    if (initialPreset.prefillPrice) {
      setPriceInput(formatNumberInput(initialPreset.prefillPrice));
    }
    if (initialPreset.prefillCity) setCity(initialPreset.prefillCity);
    if (initialPreset.prefillUF) setStateUF(initialPreset.prefillUF);
    if (initialPreset.prefillPhone) {
      setSellerPhone(formatPhoneMask(initialPreset.prefillPhone));
    }
    if (initialPreset.prefillHighlight) {
      setDescription(initialPreset.prefillHighlight);
    }
    onClearPreset();
  }, [initialPreset, onClearPreset]);

  // Lista 10 é exclusivo para carros
  useEffect(() => {
    if (category !== 'carros' && plan === 'lista10') {
      setPlan('free');
    }
  }, [category, plan]);

  const displayName = useMemo(() => {
    if (profile.isStore && profile.storeName.trim()) {
      return profile.storeName.trim();
    }
    return (
      [profile.firstName, profile.lastName]
        .map((p) => p.trim())
        .filter(Boolean)
        .join(' ') || 'Visitante'
    );
  }, [profile]);

  const avatarInitials = getUserInitials(profile);

  const categoryCounts = useMemo(() => {
    const counts = {
      todos: publishedListings.length,
      carros: 0,
      motos: 0,
      pecas: 0,
    };
    publishedListings.forEach((item) => {
      counts[getListingCategory(item)] += 1;
    });
    return counts;
  }, [publishedListings]);

  const filteredPublishedListings = useMemo(() => {
    if (adFilter === 'todos') return publishedListings;
    return publishedListings.filter(
      (item) => getListingCategory(item) === adFilter
    );
  }, [publishedListings, adFilter]);

  const publishedCarListings = useMemo(
    () =>
      publishedListings.filter(
        (item) => getListingCategory(item) === 'carros'
      ),
    [publishedListings]
  );

  const lista10Insertions = useMemo(
    () => publishedCarListings.filter((item) => item.tags.includes('lista10')),
    [publishedCarListings]
  );

  const selectedState = useMemo(
    () =>
      BRAZIL_STATES.find((s) => s.uf === stateUF) ?? {
        uf: 'SP',
        name: 'São Paulo',
        region: 'Sudeste' as const,
      },
    [stateUF]
  );

  const numericPrice = parseCurrency(priceInput);
  const numericRefPrice = parseCurrency(refPriceInput);
  const belowRef = numericRefPrice > numericPrice && numericPrice > 0;
  const discountPct = belowRef
    ? ((numericRefPrice - numericPrice) / numericRefPrice) * 100
    : 0;

  const computedTitle = isVehicle
    ? [brand.trim(), model.trim()].filter(Boolean).join(' ') ||
      (category === 'motos' ? 'Título da sua moto' : 'Título do seu carro')
    : partTitle.trim() || 'Título da sua peça';

  const computedSubtitle = isVehicle
    ? subtitle.trim() ||
      [engine.trim(), gear, fuel].filter(Boolean).join(' • ')
    : subtitle.trim() ||
      compatibility.trim() ||
      partCategories.join(', ') ||
      'Compatibilidade e detalhes';

  const locationLabel = city.trim()
    ? `${city.trim()}, ${stateUF}`
    : `Cidade, ${stateUF}`;

  const optionPresets =
    category === 'pecas'
      ? PART_OPTIONS_PRESETS
      : category === 'motos'
        ? MOTO_OPTIONS_PRESETS
        : CAR_OPTIONS_PRESETS;

  const planLabelMap: Record<PublishPlan, string> = {
    free: 'Grátis',
    booster: 'Booster 30 dias',
    lista10: 'Lista 10',
  };

  const activeTabTitle: Record<SellTab, string> = {
    novo: 'Novo anúncio',
    anuncios: 'Meus anúncios',
    loja: 'Minha loja',
    carteira: 'Carteira',
    lista10: 'Lista 10',
  };

  const missingStoreTypes = useMemo(
    () => STORE_OPTIONS.filter((opt) => !storeMeta.types.includes(opt.id)),
    [storeMeta.types]
  );

  const cleanStoreInstagram = normalizeInstagramHandle(storeMeta.instagram);
  const cleanStoreWebsite = normalizeWebsiteUrl(storeMeta.website);
  const storeWhatsappDigits = storeMeta.whatsapp.replace(/\D/g, '');
  const storeLogoInitials = useMemo(() => {
    const words = (profile.storeName || displayName)
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    return (words[0] ?? 'GG').slice(0, 2).toUpperCase();
  }, [profile.storeName, displayName]);

  const storeNamePlaceholder = useMemo(() => {
    if (storeForm.types.length === 1 && storeForm.types[0] === 'pecas') {
      return 'Ex.: Torque Autopeças Performance';
    }
    if (storeForm.types.length === 1 && storeForm.types[0] === 'motos') {
      return 'Ex.: Moto Prime Multimarcas';
    }
    return 'Ex.: Garagem Prime Multimarcas';
  }, [storeForm.types]);

  function handleStartNewAd(targetCategory?: AdCategory) {
    if (targetCategory) {
      setCategory(targetCategory);
      if (targetCategory === 'motos') setGear('Manual');
    }
    setStep(1);
    setActiveTab('novo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Ações da Carteira (PIX simulado localmente)
  function handleSelectWalletPreset(amount: number) {
    setWalletInput(formatWalletInputNumber(amount));
    setWalletError('');
  }

  function handleWalletInputChange(event: ChangeEvent<HTMLInputElement>) {
    const sanitized = event.target.value.replace(/[^\d.,]/g, '');
    setWalletInput(sanitized);
    if (walletError) setWalletError('');
  }

  function handleGeneratePix() {
    const amount = Math.round(selectedWalletAmount * 100) / 100;
    if (!Number.isFinite(amount) || amount < MIN_WALLET_AMOUNT) {
      setWalletError('Informe um valor mínimo de R$ 1,00.');
      onNotify(
        'Valor inválido',
        'Escolha um pacote ou digite ao menos R$ 1,00 para gerar o PIX.'
      );
      return;
    }

    const id = `PIX-${Date.now()}`;
    const code = buildSimulatedPixCode(amount, id);
    setPendingPix({ id, amount, code });
    setWalletError('');
    setWalletInput(formatWalletInputNumber(amount));
    onNotify(
      'Cobrança PIX gerada (demo)',
      `QR Code ilustrativo criado para ${formatWalletBRL(amount)}.`
    );
  }

  async function handleCopyPixCode() {
    if (!pendingPix) return;
    try {
      await navigator.clipboard.writeText(pendingPix.code);
      onNotify('Código copiado!', 'Cole no aplicativo para testar o fluxo.');
    } catch {
      onNotify(
        'Não foi possível copiar',
        'Selecione e copie o código manualmente.'
      );
    }
  }

  function handleConfirmSimulatedPix() {
    if (!pendingPix) return;
    const paidAmount = pendingPix.amount;
    onAddWalletFunds(paidAmount);
    setPendingPix(null);
    onNotify(
      'Saldo creditado (simulação)',
      `${formatWalletBRL(paidAmount)} adicionados ao extrato local.`
    );
  }

  // Ações da Loja
  function handleContinueStoreSelection() {
    if (!selectedInitialStoreType) {
      onNotify(
        'Escolha o tipo da loja',
        'Selecione Loja de Carros, Loja de Motos ou Loja de Peças para continuar.'
      );
      return;
    }

    const defaultColor =
      selectedInitialStoreType === 'pecas'
        ? '#2563EB'
        : selectedInitialStoreType === 'motos'
          ? '#0F172A'
          : '#F97316';

    setStoreForm({
      storeName: profile.storeName,
      storeBio: profile.storeBio,
      types: [selectedInitialStoreType],
      whatsapp: storeMeta.whatsapp || profile.whatsapp,
      instagram: storeMeta.instagram,
      website: storeMeta.website,
      accentColor: defaultColor,
      logoUrl: storeMeta.logoUrl,
      coverUrl: storeMeta.coverUrl,
    });
    setStoreViewMode('setup');
  }

  function handleOpenStoreEdit() {
    setStoreForm({
      storeName: profile.storeName,
      storeBio: profile.storeBio,
      types: storeMeta.types,
      whatsapp: storeMeta.whatsapp || profile.whatsapp,
      instagram: storeMeta.instagram,
      website: storeMeta.website,
      accentColor: storeMeta.accentColor,
      logoUrl: storeMeta.logoUrl,
      coverUrl: storeMeta.coverUrl,
    });
    setStoreViewMode('setup');
  }

  function handleToggleStoreFormType(type: StoreType) {
    setStoreForm((prev) => {
      const exists = prev.types.includes(type);
      if (exists) {
        if (prev.types.length === 1) return prev;
        return { ...prev, types: prev.types.filter((t) => t !== type) };
      }
      return { ...prev, types: [...prev.types, type] };
    });
  }

  function handleEnableStoreType(type: StoreType) {
    if (storeMeta.types.includes(type)) return;
    const nextMeta: StoreMeta = {
      ...storeMeta,
      types: [...storeMeta.types, type],
    };
    setStoreMeta(nextMeta);
    persistStoreMeta(profile.email, nextMeta);

    const descMap: Record<StoreType, string> = {
      carros: 'Sua conta agora também conta com a Loja de Carros.',
      motos: 'Sua conta agora também conta com a Loja de Motos.',
      pecas: 'Sua conta agora também conta com a Loja de Peças.',
    };
    onNotify('Tipo de loja habilitado!', descMap[type]);
  }

  function handleStoreImageUpload(
    event: ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'coverUrl'
  ) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onNotify('Formato inválido', 'Envie uma imagem JPG, PNG ou WEBP.');
      return;
    }
    if (file.size > MAX_STORE_IMAGE_BYTES) {
      onNotify(
        'Imagem muito grande',
        'Para capa e logo da loja, use uma imagem de até 1 MB.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const result = reader.result;
        setStoreForm((prev) => ({ ...prev, [field]: result }));
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSaveStoreForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = storeForm.storeName.trim();
    if (trimmedName.length < 2) {
      onNotify(
        'Informe o nome da loja',
        'Digite o nome da sua revenda, oficina ou autopeças.'
      );
      return;
    }

    if (storeForm.website.trim() && !normalizeWebsiteUrl(storeForm.website)) {
      onNotify(
        'Site inválido',
        'Informe um endereço válido (ex.: https://sualoja.com.br).'
      );
      return;
    }

    const nextMeta: StoreMeta = {
      types: storeForm.types.length > 0 ? storeForm.types : ['carros'],
      whatsapp: storeForm.whatsapp.trim(),
      instagram: normalizeInstagramHandle(storeForm.instagram),
      website: storeForm.website.trim(),
      accentColor: storeForm.accentColor,
      logoUrl: storeForm.logoUrl,
      coverUrl: storeForm.coverUrl,
    };

    const savedMeta = persistStoreMeta(profile.email, nextMeta);
    if (!savedMeta) {
      const lighterMeta: StoreMeta = { ...nextMeta, logoUrl: '', coverUrl: '' };
      persistStoreMeta(profile.email, lighterMeta);
      setStoreMeta(lighterMeta);
      onNotify(
        'Loja salva sem imagens pesadas',
        'O espaço local do navegador estava cheio; salve imagens menores para capa e logo.'
      );
    } else {
      setStoreMeta(nextMeta);
      onNotify(
        profile.isStore ? 'Loja atualizada!' : 'Minha loja ativada!',
        'Os dados da sua vitrine foram salvos localmente.'
      );
    }

    onSaveProfile({
      ...profile,
      isStore: true,
      storeName: trimmedName,
      storeBio: storeForm.storeBio.trim(),
    });
    setStoreViewMode('dashboard');
  }

  function handleDeactivateStore() {
    onSaveProfile({
      ...profile,
      isStore: false,
    });
    setSelectedInitialStoreType(storeMeta.types[0] ?? null);
    setStoreViewMode('select');
    onNotify(
      'Perfil de loja desativado',
      'Sua conta voltou para o modo particular.'
    );
  }

  function toggleOption(option: string) {
    setSelectedOptions((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option]
    );
  }

  function handleAddCustomOption() {
    const cleaned = customOptionInput.trim();
    if (cleaned.length < 2) return;
    if (
      selectedOptions.some(
        (opt) => normalizeText(opt) === normalizeText(cleaned)
      )
    ) {
      setCustomOptionInput('');
      return;
    }
    setSelectedOptions((prev) => [...prev, cleaned]);
    setCustomOptionInput('');
  }

  function togglePartCategory(cat: string) {
    setPartCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  }

  function handleFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      onNotify('Limite atingido', `Você já adicionou ${MAX_PHOTOS} fotos.`);
      event.target.value = '';
      return;
    }

    const toProcess = files.slice(0, remaining);
    toProcess.forEach((file) => {
      if (!file.type.startsWith('image/')) {
        onNotify('Formato inválido', `"${file.name}" não é uma imagem.`);
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        onNotify(
          'Arquivo grande demais',
          `"${file.name}" passa de 5 MB. Reduza a imagem e tente de novo.`
        );
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) =>
            prev.length < MAX_PHOTOS ? [...prev, reader.result as string] : prev
          );
        }
      };
      reader.readAsDataURL(file);
    });

    event.target.value = '';
  }

  function handleAddPhotoUrl() {
    const cleaned = photoUrlInput.trim();
    if (!cleaned) return;
    if (!isSafeImageUrl(cleaned)) {
      onNotify(
        'URL inválida',
        'Informe um link de imagem válido começando com https:// ou http://.'
      );
      return;
    }
    if (photos.length >= MAX_PHOTOS) {
      onNotify('Limite atingido', `Máximo de ${MAX_PHOTOS} fotos por anúncio.`);
      return;
    }
    if (photos.includes(cleaned)) {
      setPhotoUrlInput('');
      return;
    }
    setPhotos((prev) => [...prev, cleaned]);
    setPhotoUrlInput('');
  }

  function handleSetCover(index: number) {
    if (index === 0) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const [chosen] = copy.splice(index, 1);
      return [chosen, ...copy];
    });
  }

  function handleRemovePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  }

  function validateStep(targetStep: number): string | null {
    if (targetStep === 1) {
      if (isVehicle) {
        const subject = category === 'motos' ? 'da moto' : 'do veículo';
        if (brand.trim().length < 2) return `Informe a marca ${subject}.`;
        if (model.trim().length < 1) return `Informe o modelo ${subject}.`;
        if (carYear.trim().length < 4) return `Informe o ano ${subject}.`;
      } else {
        if (partTitle.trim().length < 3) {
          return 'Informe um título claro para a peça (mín. 3 caracteres).';
        }
        if (partBrand.trim().length < 2) {
          return 'Informe a marca ou fabricante da peça.';
        }
        if (partCategories.length === 0) {
          return 'Selecione ao menos uma categoria para a peça.';
        }
      }
      return null;
    }

    if (targetStep === 2) {
      if (numericPrice <= 0) {
        return 'Informe um preço de venda maior que zero.';
      }
      if (description.trim().length < 15) {
        return 'Escreva uma descrição com pelo menos 15 caracteres.';
      }
      return null;
    }

    if (targetStep === 3) {
      if (city.trim().length < 2) {
        return 'Informe a cidade onde o anúncio está localizado.';
      }
      if (sellerName.trim().length < 2) {
        return 'Informe seu nome ou nome da loja.';
      }
      if (sellerPhone.replace(/\D/g, '').length < 10) {
        return 'Informe um telefone/WhatsApp válido com DDD.';
      }
      return null;
    }

    if (targetStep === 4 && !acceptedTerms) {
      return 'Confirme que as informações do anúncio são verdadeiras.';
    }

    return null;
  }

  function handleNextStep() {
    const error = validateStep(step);
    if (error) {
      onNotify('Revise este passo', error);
      return;
    }
    setStep((prev) => Math.min(4, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handlePrevStep() {
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleStepClick(target: number) {
    if (target <= step) {
      setStep(target);
      return;
    }
    for (let s = step; s < target; s += 1) {
      const error = validateStep(s);
      if (error) {
        setStep(s);
        onNotify(`Complete o passo ${s}`, error);
        return;
      }
    }
    setStep(target);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    for (const s of [1, 2, 3, 4]) {
      const error = validateStep(s);
      if (error) {
        setStep(s);
        onNotify(`Revise o passo ${s}`, error);
        return;
      }
    }

    const coverImage =
      photos[0] ||
      (category === 'carros'
        ? 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80'
        : category === 'motos'
          ? MOTO_FALLBACK_IMAGE
          : 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1200&q=80');

    const gallery = photos.length > 0 ? photos : [coverImage];

    const tags: string[] = [];
    if (plan === 'lista10' && category === 'carros') tags.push('lista10');
    const optionsPool = normalizeText(
      `${selectedOptions.join(' ')} ${subtitle} ${description}`
    );
    if (
      isVehicle &&
      /turbo|stage|remap|downpipe|projeto|forjad/.test(optionsPool)
    ) {
      tags.push('turbo');
    }

    const provenance: Array<{ label: string; value: string }> = isVehicle
      ? [
          {
            label: 'IPVA',
            value: optionsPool.includes('ipva pago')
              ? 'Pago'
              : 'Consultar anunciante',
          },
          {
            label: 'Leilão',
            value: optionsPool.includes('sem passagem por leilao')
              ? 'Sem passagem por leilão'
              : 'Não informado',
          },
          {
            label: 'Laudo cautelar',
            value: optionsPool.includes('laudo cautelar')
              ? 'Aprovado'
              : 'Disponível sob consulta',
          },
          {
            label: 'Garantia',
            value: optionsPool.includes('garantia de fabrica')
              ? 'Garantia de fábrica'
              : 'Consulte condições',
          },
        ]
      : [
          {
            label: 'Condição',
            value: partCondition,
          },
          {
            label: 'Nota fiscal',
            value: optionsPool.includes('nota fiscal')
              ? 'Acompanha nota fiscal'
              : 'Consultar vendedor',
          },
          {
            label: 'Disponibilidade',
            value: optionsPool.includes('pronta entrega')
              ? 'Pronta entrega'
              : 'Sob confirmação',
          },
          {
            label: 'Envio',
            value: shippingMethod,
          },
        ];

    const formattedKm = isVehicle
      ? km.trim()
        ? `${parseCurrency(km).toLocaleString('pt-BR')} km`
        : 'Não informado'
      : partCondition;

    const newListing = {
      id: Date.now(),
      category,
      title: computedTitle,
      subtitle: computedSubtitle,
      brand: isVehicle ? brand.trim() : partBrand.trim(),
      model: isVehicle ? model.trim() : partTitle.trim(),
      price: numericPrice,
      fipe: numericRefPrice > 0 ? numericRefPrice : 0,
      year: isVehicle ? carYear.trim() : partCondition,
      km: formattedKm,
      gear: isVehicle ? gear : '',
      fuel: isVehicle ? fuel : '',
      engine: isVehicle
        ? engine.trim() || 'Consultar'
        : partApplication.trim() || compatibility.trim() || 'Universal',
      color: isVehicle ? color.trim() || 'Não informada' : partCondition,
      body:
        category === 'carros'
          ? body
          : category === 'motos'
            ? motoStyle
            : (partCategories[0] ?? 'Peças'),
      categories: category === 'pecas' ? partCategories : undefined,
      compatibility: category === 'pecas' ? compatibility.trim() : undefined,
      shipping: category === 'pecas' ? shippingMethod : undefined,
      partNumber:
        category === 'pecas' && partNumber.trim()
          ? partNumber.trim()
          : undefined,
      location: locationLabel,
      region: selectedState.region,
      stateUF: selectedState.uf,
      stateName: selectedState.name,
      sellerType,
      sellerName: sellerName.trim(),
      sellerPhone: sellerPhone.trim(),
      viewsToday: 1,
      boosted: plan === 'booster' || plan === 'lista10',
      tags,
      options: selectedOptions,
      provenance,
      description: description.trim(),
      img: coverImage,
      image: coverImage,
      images: gallery,
    } as unknown as Listing;

    onPublish(newListing, planLabelMap[plan]);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Coluna esquerda — Painel de Vendas */}
        <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-20">
          <div className="bg-white border border-slate-200/90 rounded-3xl p-5 clean-shadow space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full bg-brand-orange text-white font-display font-extrabold text-xl flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{avatarInitials}</span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="font-display font-extrabold text-base text-brand-ink truncate">
                  {displayName}
                </h2>
                <p className="text-xs text-slate-500 break-all leading-snug mt-0.5">
                  {profile.email}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleStartNewAd()}
                className="w-full h-11 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Novo anúncio</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('carteira')}
                className="w-full h-10 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-brand-ink text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition"
              >
                <Wallet className="w-4 h-4 text-slate-500" />
                <span>Adicionar saldo</span>
              </button>
            </div>
          </div>

          <nav
            aria-label="Menu de vendas"
            className="bg-white border border-slate-200/90 rounded-3xl p-2.5 clean-shadow flex lg:flex-col gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {MENU_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 lg:w-full h-11 px-3.5 rounded-2xl text-sm font-bold inline-flex items-center gap-2.5 whitespace-nowrap transition ${
                    active
                      ? 'bg-brand-orangeLight text-brand-orange'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-brand-ink'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-brand-orange' : 'text-slate-400'
                    }`}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Coluna central */}
        <div className="lg:col-span-6 space-y-5 min-w-0">
          {/* Barra superior da aba */}
          <div className="bg-white border border-slate-200/90 rounded-3xl px-5 py-4 clean-shadow flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Vender
              </p>
              <h1 className="font-display font-extrabold text-lg sm:text-xl text-brand-ink leading-tight">
                {activeTabTitle[activeTab]}
              </h1>
            </div>

            {activeTab === 'novo' && (
              <button
                type="button"
                onClick={onCancel}
                className="h-9 px-3.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-600 inline-flex items-center gap-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar</span>
              </button>
            )}

            {activeTab === 'anuncios' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-[11px] font-bold text-slate-600 tabular-nums">
                <Megaphone className="w-3.5 h-3.5 text-brand-orange" />
                {publishedListings.length}{' '}
                {publishedListings.length === 1 ? 'ativo' : 'ativos'}
              </span>
            )}

            {activeTab === 'loja' && profile.isStore && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Loja ativa
              </span>
            )}

            {activeTab === 'lista10' && (
              <button
                type="button"
                onClick={() => onNavigate('lista10')}
                className="h-9 px-3.5 rounded-xl bg-brand-orangeLight border border-orange-200 hover:bg-orange-100 text-xs font-bold text-brand-orange inline-flex items-center gap-1.5 transition"
              >
                <span>Como funciona</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* ABA: Novo anúncio (4 passos) */}
          {activeTab === 'novo' && (
            <>
              <div className="bg-white border border-slate-200/90 rounded-3xl p-4 clean-shadow">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {STEPS.map((item) => {
                    const isActive = step === item.id;
                    const isDone = step > item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleStepClick(item.id)}
                        className={`flex items-center gap-2 p-2.5 rounded-2xl border text-left transition ${
                          isActive
                            ? 'bg-brand-orangeLight border-orange-200 text-brand-ink'
                            : isDone
                              ? 'bg-emerald-50/70 border-emerald-200/80 text-emerald-900'
                              : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-slate-200'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center shrink-0 ${
                            isActive
                              ? 'bg-brand-orange text-white'
                              : isDone
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white border border-slate-200 text-slate-500'
                          }`}
                        >
                          {isDone ? <Check className="w-3 h-3" /> : item.id}
                        </span>
                        <div className="min-w-0">
                          <span className="block text-[9px] font-bold uppercase tracking-wide opacity-75">
                            Passo {item.id}
                          </span>
                          <span className="block text-[11px] font-bold truncate">
                            {item.title}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form
                onSubmit={handleSubmit}
                className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-6"
              >
                {/* PASSO 1 */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                        <Sparkles className="w-3.5 h-3.5" />
                        Publicar anúncio
                      </span>
                      <h2 className="font-display font-bold text-lg text-brand-ink mt-1">
                        O que você quer anunciar?
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Escolha a categoria e preencha os dados principais.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setCategory('carros')}
                        className={`p-4 rounded-2xl border-2 text-left transition flex sm:flex-col items-start gap-2.5 ${
                          category === 'carros'
                            ? 'border-brand-orange bg-brand-orangeLight/70'
                            : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            category === 'carros'
                              ? 'bg-brand-orange text-white'
                              : 'bg-white text-slate-500 border border-slate-200'
                          }`}
                        >
                          <Car className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-display font-bold text-sm text-brand-ink">
                            Carro
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Originais, turbos e projetos.
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setCategory('motos');
                          setGear('Manual');
                        }}
                        className={`p-4 rounded-2xl border-2 text-left transition flex sm:flex-col items-start gap-2.5 ${
                          category === 'motos'
                            ? 'border-brand-orange bg-brand-orangeLight/70'
                            : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            category === 'motos'
                              ? 'bg-brand-orange text-white'
                              : 'bg-white text-slate-500 border border-slate-200'
                          }`}
                        >
                          <Bike className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-display font-bold text-sm text-brand-ink">
                            Moto
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Street, naked, esportiva e trail.
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCategory('pecas')}
                        className={`p-4 rounded-2xl border-2 text-left transition flex sm:flex-col items-start gap-2.5 ${
                          category === 'pecas'
                            ? 'border-brand-orange bg-brand-orangeLight/70'
                            : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            category === 'pecas'
                              ? 'bg-brand-orange text-white'
                              : 'bg-white text-slate-500 border border-slate-200'
                          }`}
                        >
                          <Wrench className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-display font-bold text-sm text-brand-ink">
                            Peça
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Performance, rodas e originais.
                          </p>
                        </div>
                      </button>
                    </div>

                    {isVehicle ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-1.5">
                          <span className="text-xs font-bold text-slate-600">
                            Marca *
                          </span>
                          <input
                            type="text"
                            value={brand}
                            onChange={(e) => setBrand(e.target.value)}
                            placeholder={
                              category === 'motos'
                                ? 'Ex.: Honda, Yamaha, BMW Motorrad'
                                : 'Ex.: Volkswagen, Honda, BMW'
                            }
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-bold text-slate-600">
                            Modelo *
                          </span>
                          <input
                            type="text"
                            value={model}
                            onChange={(e) => setModel(e.target.value)}
                            placeholder={
                              category === 'motos'
                                ? 'Ex.: MT-07, CB 650R, R 1250 GS'
                                : 'Ex.: Golf GTI MK7, Civic Si'
                            }
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                          />
                        </label>

                        <label className="block space-y-1.5 sm:col-span-2">
                          <span className="text-xs font-bold text-slate-600">
                            Versão / destaque curto
                          </span>
                          <input
                            type="text"
                            value={subtitle}
                            onChange={(e) => setSubtitle(e.target.value)}
                            placeholder={
                              category === 'motos'
                                ? 'Ex.: ABS • Escapamento full • Único dono'
                                : 'Ex.: 2.0 TSI DSG • Pacote Exclusive • Stage 2'
                            }
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-bold text-slate-600">
                            {category === 'motos' ? 'Estilo' : 'Carroceria'}
                          </span>
                          {category === 'motos' ? (
                            <select
                              value={motoStyle}
                              onChange={(e) => setMotoStyle(e.target.value)}
                              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                            >
                              {MOTO_STYLES.map((style) => (
                                <option key={style} value={style}>
                                  {style}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <select
                              value={body}
                              onChange={(e) =>
                                setBody(e.target.value as BodyStyle)
                              }
                              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                            >
                              {BODY_STYLES.map((style) => (
                                <option key={style} value={style}>
                                  {style}
                                </option>
                              ))}
                            </select>
                          )}
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-bold text-slate-600">
                            Ano (fab./modelo) *
                          </span>
                          <input
                            type="text"
                            value={carYear}
                            onChange={(e) => setCarYear(e.target.value)}
                            placeholder="Ex.: 2022/2023"
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-bold text-slate-600">
                            Quilometragem (km)
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={km}
                            onChange={(e) =>
                              setKm(formatNumberInput(e.target.value))
                            }
                            placeholder={
                              category === 'motos' ? 'Ex.: 14.500' : 'Ex.: 62.000'
                            }
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-bold text-slate-600">
                            Câmbio
                          </span>
                          <select
                            value={gear}
                            onChange={(e) => setGear(e.target.value)}
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                          >
                            <option value="Manual">Manual</option>
                            <option value="Automático">Automático</option>
                            {category === 'motos' ? (
                              <option value="DCT">DCT</option>
                            ) : (
                              <option value="DSG">DSG</option>
                            )}
                            <option value="CVT">CVT</option>
                          </select>
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-bold text-slate-600">
                            Combustível
                          </span>
                          <select
                            value={fuel}
                            onChange={(e) => setFuel(e.target.value)}
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                          >
                            <option value="Flex">Flex</option>
                            <option value="Gasolina">Gasolina</option>
                            {category === 'carros' && (
                              <option value="Diesel">Diesel</option>
                            )}
                          </select>
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-bold text-slate-600">
                            {category === 'motos'
                              ? 'Cilindrada / Motor'
                              : 'Motorização'}
                          </span>
                          <input
                            type="text"
                            value={engine}
                            onChange={(e) => setEngine(e.target.value)}
                            placeholder={
                              category === 'motos'
                                ? 'Ex.: 689 cc Bicilíndrica'
                                : 'Ex.: 2.0 Turbo (EA888)'
                            }
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                          />
                        </label>

                        <label className="block space-y-1.5 sm:col-span-2">
                          <span className="text-xs font-bold text-slate-600">
                            Cor predominante
                          </span>
                          <input
                            type="text"
                            value={color}
                            onChange={(e) => setColor(e.target.value)}
                            placeholder={
                              category === 'motos'
                                ? 'Ex.: Azul Racing, Preto Fosco'
                                : 'Ex.: Cinza Carbono, Vermelho Tornado'
                            }
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                          />
                        </label>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <label className="block space-y-1.5 sm:col-span-2">
                            <span className="text-xs font-bold text-slate-600">
                              Título da peça ou kit *
                            </span>
                            <input
                              type="text"
                              value={partTitle}
                              onChange={(e) => setPartTitle(e.target.value)}
                              placeholder="Ex.: Kit Coilover KW V3 para plataforma MQB"
                              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                            />
                          </label>

                          <label className="block space-y-1.5">
                            <span className="text-xs font-bold text-slate-600">
                              Marca / Fabricante *
                            </span>
                            <input
                              type="text"
                              value={partBrand}
                              onChange={(e) => setPartBrand(e.target.value)}
                              placeholder="Ex.: FuelTech, KW, Brembo, BBS"
                              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                            />
                          </label>

                          <label className="block space-y-1.5">
                            <span className="text-xs font-bold text-slate-600">
                              Condição
                            </span>
                            <select
                              value={partCondition}
                              onChange={(e) =>
                                setPartCondition(
                                  e.target
                                    .value as (typeof PART_CONDITIONS)[number]
                                )
                              }
                              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                            >
                              {PART_CONDITIONS.map((cond) => (
                                <option key={cond} value={cond}>
                                  {cond}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block space-y-1.5 sm:col-span-2">
                            <span className="text-xs font-bold text-slate-600">
                              Compatibilidade (carros/motos/anos)
                            </span>
                            <input
                              type="text"
                              value={compatibility}
                              onChange={(e) => setCompatibility(e.target.value)}
                              placeholder="Ex.: Golf GTI MK7/MK7.5, Jetta GLI, Audi A3 8V"
                              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                            />
                          </label>

                          <label className="block space-y-1.5">
                            <span className="text-xs font-bold text-slate-600">
                              Código / Part Number (opcional)
                            </span>
                            <input
                              type="text"
                              value={partNumber}
                              onChange={(e) => setPartNumber(e.target.value)}
                              placeholder="Ex.: 3528000N"
                              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                            />
                          </label>

                          <label className="block space-y-1.5">
                            <span className="text-xs font-bold text-slate-600">
                              Aplicação / Linha
                            </span>
                            <input
                              type="text"
                              value={partApplication}
                              onChange={(e) =>
                                setPartApplication(e.target.value)
                              }
                              placeholder="Ex.: Rua / Track day"
                              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                            />
                          </label>
                        </div>

                        <div className="space-y-2">
                          <span className="block text-xs font-bold text-slate-600">
                            Categorias da peça *
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {PART_CATEGORIES.map((cat) => {
                              const active = partCategories.includes(cat);
                              return (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() => togglePartCategory(cat)}
                                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                                    active
                                      ? 'bg-brand-ink border-brand-ink text-white'
                                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                                  }`}
                                >
                                  {cat}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* PASSO 2 */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-display font-bold text-lg text-brand-ink">
                        Preço, história e diferenciais
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Anúncios com preço realista e detalhes claros recebem
                        muito mais propostas.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-slate-600">
                          Preço de venda (R$) *
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={priceInput}
                          onChange={(e) =>
                            setPriceInput(formatNumberInput(e.target.value))
                          }
                          placeholder={
                            category === 'carros'
                              ? '149.900'
                              : category === 'motos'
                                ? '42.900'
                                : '4.500'
                          }
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-slate-600">
                          {isVehicle
                            ? 'Valor FIPE (opcional)'
                            : 'Preço de referência novo (opcional)'}
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={refPriceInput}
                          onChange={(e) =>
                            setRefPriceInput(formatNumberInput(e.target.value))
                          }
                          placeholder={
                            category === 'carros'
                              ? '159.000'
                              : category === 'motos'
                                ? '46.500'
                                : '5.400'
                          }
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                        />
                      </label>
                    </div>

                    {belowRef && (
                      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-800">
                        <TrendingDown className="w-4 h-4 shrink-0" />
                        <span>
                          Seu anúncio vai ganhar o selo de{' '}
                          {discountPct.toFixed(0)}% abaixo{' '}
                          {isVehicle ? 'da FIPE' : 'da referência'}!
                        </span>
                      </div>
                    )}

                    <label className="block space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-600">
                          Descrição detalhada *
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {description.length} caracteres
                        </span>
                      </div>
                      <textarea
                        rows={5}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder={
                          isVehicle
                            ? 'Conte o histórico de manutenção, upgrades, estado de pneus, documentação e motivo da venda...'
                            : 'Explique tempo de uso, estado de conservação, o que acompanha na caixa e detalhes de instalação...'
                        }
                        className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange resize-y"
                      />
                    </label>

                    <div className="space-y-3">
                      <span className="block text-xs font-bold text-slate-600">
                        {isVehicle
                          ? 'Opcionais e documentação'
                          : 'Destaques e garantias'}
                      </span>

                      <div className="flex flex-wrap gap-2">
                        {optionPresets.map((opt) => {
                          const active = selectedOptions.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleOption(opt)}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1 ${
                                active
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                              }`}
                            >
                              {active && <Check className="w-3 h-3" />}
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={customOptionInput}
                          onChange={(e) => setCustomOptionInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddCustomOption();
                            }
                          }}
                          placeholder="Adicionar outro item (ex.: Downpipe inox 3 pol.)"
                          className="flex-1 h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomOption}
                          className="h-10 px-4 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1 transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Incluir</span>
                        </button>
                      </div>

                      {selectedOptions.some(
                        (o) => !optionPresets.includes(o)
                      ) && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {selectedOptions
                            .filter((o) => !optionPresets.includes(o))
                            .map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => toggleOption(opt)}
                                className="px-3 py-1 rounded-full bg-brand-orangeLight border border-orange-200 text-brand-orange text-xs font-bold inline-flex items-center gap-1"
                              >
                                <span>{opt}</span>
                                <X className="w-3 h-3" />
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* PASSO 3 */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-display font-bold text-lg text-brand-ink">
                        Fotos, localização e contato
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Envie até {MAX_PHOTOS} fotos do seu aparelho ou cole
                        links de imagens (máx. 5 MB por arquivo).
                      </p>
                    </div>

                    <div className="space-y-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFilesSelected}
                        className="hidden"
                      />

                      <div className="flex flex-col gap-2.5">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="h-11 px-4 rounded-xl bg-brand-orangeLight border border-orange-200 hover:border-brand-orange text-brand-orange text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition"
                        >
                          <ImagePlus className="w-4 h-4" />
                          <span>Escolher fotos do dispositivo</span>
                        </button>

                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="url"
                              value={photoUrlInput}
                              onChange={(e) => setPhotoUrlInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddPhotoUrl();
                                }
                              }}
                              placeholder="Ou cole URL https://..."
                              className="w-full h-11 pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleAddPhotoUrl}
                            className="h-11 px-4 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs font-bold transition shrink-0"
                          >
                            Adicionar
                          </button>
                        </div>
                      </div>

                      {photos.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {photos.map((src, idx) => (
                            <div
                              key={`${src.slice(0, 32)}-${idx}`}
                              className="relative group aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200"
                            >
                              <img
                                src={src}
                                alt={`Foto ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              {idx === 0 && (
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-brand-orange text-white text-[10px] font-bold">
                                  Capa
                                </span>
                              )}
                              <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/70 to-transparent flex items-center justify-between gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition">
                                {idx > 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => handleSetCover(idx)}
                                    className="px-2 py-1 rounded-lg bg-white/95 text-[10px] font-bold text-brand-ink"
                                  >
                                    Usar capa
                                  </button>
                                ) : (
                                  <span />
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemovePhoto(idx)}
                                  aria-label="Remover foto"
                                  className="w-7 h-7 rounded-lg bg-rose-600 text-white inline-flex items-center justify-center"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center space-y-1.5">
                          <Camera className="w-7 h-7 text-slate-400 mx-auto" />
                          <p className="text-xs font-bold text-slate-600">
                            Nenhuma foto enviada ainda
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Sem fotos, usaremos uma imagem ilustrativa
                            temporária para a prévia.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-slate-600">
                          Cidade *
                        </span>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Ex.: São Paulo, Curitiba, Fortaleza"
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-slate-600">
                          Estado (UF) *
                        </span>
                        <select
                          value={stateUF}
                          onChange={(e) => setStateUF(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                        >
                          {BRAZIL_STATES.map((st) => (
                            <option key={st.uf} value={st.uf}>
                              {st.uf} — {st.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-slate-600">
                          Tipo de anunciante
                        </span>
                        <select
                          value={sellerType}
                          onChange={(e) =>
                            setSellerType(
                              e.target.value as 'Particular' | 'Loja'
                            )
                          }
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                        >
                          <option value="Particular">Particular</option>
                          <option value="Loja">Loja / Oficina</option>
                        </select>
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-slate-600">
                          Seu nome ou loja *
                        </span>
                        <input
                          type="text"
                          value={sellerName}
                          onChange={(e) => setSellerName(e.target.value)}
                          placeholder="Ex.: Gabriel Santos ou Torque Garage"
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                        />
                      </label>

                      <label className="block space-y-1.5 sm:col-span-2">
                        <span className="text-xs font-bold text-slate-600">
                          WhatsApp / Telefone *
                        </span>
                        <input
                          type="tel"
                          value={sellerPhone}
                          onChange={(e) =>
                            setSellerPhone(formatPhoneMask(e.target.value))
                          }
                          placeholder="(00) 00000-0000"
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                        />
                      </label>

                      {category === 'pecas' && (
                        <label className="block space-y-1.5 sm:col-span-2">
                          <span className="text-xs font-bold text-slate-600">
                            Modalidade de envio
                          </span>
                          <select
                            value={shippingMethod}
                            onChange={(e) => setShippingMethod(e.target.value)}
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                          >
                            <option value="Envio para todo o Brasil (segurado)">
                              Envio para todo o Brasil (segurado)
                            </option>
                            <option value="Transportadora sob cotação">
                              Transportadora sob cotação
                            </option>
                            <option value="Apenas retirada no local">
                              Apenas retirada no local
                            </option>
                          </select>
                        </label>
                      )}
                    </div>
                  </div>
                )}

                {/* PASSO 4 */}
                {step === 4 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-display font-bold text-lg text-brand-ink">
                        Escolha a visibilidade do anúncio
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Valores ilustrativos para demonstração — nenhum
                        pagamento é cobrado ao publicar.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <button
                        type="button"
                        onClick={() => setPlan('free')}
                        className={`p-4 rounded-2xl border-2 text-left flex flex-wrap items-center justify-between gap-3 transition ${
                          plan === 'free'
                            ? 'border-brand-ink bg-slate-50'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <span className="text-[11px] font-bold uppercase text-slate-500">
                            Padrão
                          </span>
                          <p className="font-display font-extrabold text-lg text-brand-ink">
                            Grátis
                          </p>
                        </div>
                        <ul className="space-y-1 text-xs text-slate-600">
                          <li className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Publicado no catálogo</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Até {MAX_PHOTOS} fotos e perguntas</span>
                          </li>
                        </ul>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPlan('booster')}
                        className={`p-4 rounded-2xl border-2 text-left flex flex-wrap items-center justify-between gap-3 transition ${
                          plan === 'booster'
                            ? 'border-brand-orange bg-brand-orangeLight/70'
                            : 'border-slate-200 bg-white hover:border-orange-200'
                        }`}
                      >
                        <div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-brand-orange">
                            <Zap className="w-3.5 h-3.5" />
                            Booster
                          </span>
                          <p className="font-display font-extrabold text-lg text-brand-ink">
                            R$ 79
                            <span className="text-xs font-medium text-slate-500">
                              {' '}
                              / 30 dias
                            </span>
                          </p>
                        </div>
                        <ul className="space-y-1 text-xs text-slate-600">
                          <li className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Topo dos resultados</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Selo de destaque Booster</span>
                          </li>
                        </ul>
                      </button>

                      {category === 'carros' && (
                        <button
                          type="button"
                          onClick={() => setPlan('lista10')}
                          className={`p-4 rounded-2xl border-2 text-left flex flex-wrap items-center justify-between gap-3 transition ${
                            plan === 'lista10'
                              ? 'border-brand-orange bg-brand-ink text-white'
                              : 'border-slate-200 bg-white hover:border-orange-300'
                          }`}
                        >
                          <div>
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-brand-orange">
                              <Flame className="w-3.5 h-3.5" />
                              Lista 10
                            </span>
                            <p
                              className={`font-display font-extrabold text-lg ${
                                plan === 'lista10'
                                  ? 'text-white'
                                  : 'text-brand-ink'
                              }`}
                            >
                              R$ 199
                              <span
                                className={`text-xs font-medium ${
                                  plan === 'lista10'
                                    ? 'text-slate-300'
                                    : 'text-slate-500'
                                }`}
                              >
                                {' '}
                                / edição
                              </span>
                            </p>
                          </div>
                          <ul
                            className={`space-y-1 text-xs ${
                              plan === 'lista10'
                                ? 'text-slate-200'
                                : 'text-slate-600'
                            }`}
                          >
                            <li className="flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                              <span>Selo Lista 10 + Booster</span>
                            </li>
                            <li className="flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                              <span>Elegível à curadoria editorial</span>
                            </li>
                          </ul>
                        </button>
                      )}
                    </div>

                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2 text-xs sm:text-sm">
                      <p className="font-bold text-brand-ink flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Resumo pronto para publicação</span>
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-slate-600">
                        <p>
                          <strong className="text-brand-ink">Anúncio:</strong>{' '}
                          {computedTitle}
                        </p>
                        <p>
                          <strong className="text-brand-ink">Valor:</strong>{' '}
                          {numericPrice > 0 ? formatBRL(numericPrice) : '—'}
                        </p>
                        <p>
                          <strong className="text-brand-ink">Local:</strong>{' '}
                          {locationLabel}
                        </p>
                        <p>
                          <strong className="text-brand-ink">Plano:</strong>{' '}
                          {planLabelMap[plan]}
                        </p>
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="w-4 h-4 mt-0.5 rounded border-slate-300 accent-orange-500"
                      />
                      <span>
                        Confirmo que as informações e fotos são verdadeiras e
                        autorizo a exibição pública deste anúncio no catálogo.
                      </span>
                    </label>
                  </div>
                )}

                {/* Navegação inferior do formulário */}
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="h-11 px-5 rounded-xl border border-slate-200 hover:border-slate-300 text-sm font-bold text-slate-700 inline-flex items-center gap-2 transition"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Voltar</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="h-11 px-6 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center gap-2 transition"
                    >
                      <span>Próximo passo</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="h-11 px-6 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center gap-2 shadow-sm transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Publicar anúncio</span>
                    </button>
                  )}
                </div>
              </form>
            </>
          )}

          {/* ABA: Meus anúncios */}
          {activeTab === 'anuncios' && (
            <section className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-5">
              <div className="space-y-4">
                <div>
                  <h2 className="font-display font-extrabold text-lg sm:text-xl text-brand-ink flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                      <Megaphone className="w-4 h-4" />
                    </span>
                    <span>Meus anúncios</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Gerencie seus anúncios, Boost e publicação no Instagram.
                  </p>
                </div>

                {/* Botões rápidos de criação */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStartNewAd('carros')}
                    className="h-11 px-4 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <Car className="w-4 h-4 shrink-0" />
                    <span>Vender carro</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartNewAd('motos')}
                    className="h-11 px-4 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <Bike className="w-4 h-4 text-brand-orange shrink-0" />
                    <span>Vender moto</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartNewAd('pecas')}
                    className="h-11 px-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-brand-ink text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition"
                  >
                    <PlusCircle className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>Vender peça</span>
                  </button>
                </div>

                {/* Aviso de bloqueador de anúncios */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-3 flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200/80 text-amber-600 inline-flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldAlert className="w-4 h-4" />
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Se você usa bloqueador de anúncios, ele pode esconder alguns
                    cartões. Se algo sumir, desative o bloqueador para o Go
                    Garage.
                  </p>
                </div>
              </div>

              {publishedListings.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-11 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex items-center justify-center mx-auto text-brand-orange">
                    <Megaphone className="w-6 h-6" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-display font-extrabold text-base sm:text-lg text-brand-ink">
                      Você ainda não tem anúncios
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
                      Crie seu primeiro anúncio e comece a divulgar.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStartNewAd()}
                    className="h-11 px-6 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Criar anúncio</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: 'todos', label: 'Todos' },
                        { id: 'carros', label: 'Carros' },
                        { id: 'motos', label: 'Motos' },
                        { id: 'pecas', label: 'Peças' },
                      ] as const
                    ).map((chip) => {
                      const active = adFilter === chip.id;
                      const count = categoryCounts[chip.id];
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setAdFilter(chip.id)}
                          className={`h-8 px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition ${
                            active
                              ? 'bg-brand-ink border-brand-ink text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300 hover:text-brand-ink'
                          }`}
                        >
                          <span>{chip.label}</span>
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                              active
                                ? 'bg-white/15 text-white'
                                : 'bg-slate-200/80 text-slate-600'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {filteredPublishedListings.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center space-y-2.5">
                      <p className="text-xs sm:text-sm font-semibold text-slate-600">
                        Nenhum anúncio publicado em{' '}
                        {adFilter === 'todos'
                          ? 'todas as categorias'
                          : adFilter}
                        .
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAdFilter('todos')}
                          className="h-9 px-3.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-brand-ink hover:border-slate-300 transition"
                        >
                          Ver todos
                        </button>
                        {adFilter !== 'todos' && (
                          <button
                            type="button"
                            onClick={() => handleStartNewAd(adFilter)}
                            className="h-9 px-3.5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-bold transition"
                          >
                            Anunciar {getCategoryLabel(adFilter).toLowerCase()}
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredPublishedListings.map((item) => {
                        const itemCat = getListingCategory(item);
                        const inLista10 = item.tags.includes('lista10');

                        return (
                          <article
                            key={item.id}
                            className="rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 p-4 space-y-3.5 transition"
                          >
                            <div className="flex flex-col sm:flex-row gap-3.5">
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-full sm:w-32 aspect-[16/10] sm:aspect-[4/3] rounded-xl object-cover shrink-0 bg-slate-100"
                              />

                              <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    Ativo
                                  </span>

                                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                                    {getCategoryLabel(itemCat)}
                                  </span>

                                  {item.boosted && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-ink text-white text-[10px] font-bold">
                                      <Zap className="w-2.5 h-2.5 text-amber-400" />
                                      Booster
                                    </span>
                                  )}

                                  {inLista10 && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-orangeLight border border-orange-200 text-brand-orange text-[10px] font-bold">
                                      <Flame className="w-2.5 h-2.5" />
                                      Lista 10
                                    </span>
                                  )}
                                </div>

                                <h3 className="font-display font-bold text-sm sm:text-base text-brand-ink truncate">
                                  {item.title}
                                </h3>

                                <p className="font-display font-extrabold text-base text-brand-ink tabular-nums">
                                  {formatBRL(item.price)}
                                </p>

                                <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                                  <MapPin className="w-3 h-3 shrink-0" />
                                  <span>{item.location}</span>
                                </p>
                              </div>
                            </div>

                            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onOpenDetail(item)}
                                className="h-9 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-brand-ink text-xs font-bold inline-flex items-center gap-1.5 transition"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-500" />
                                <span>Ver anúncio</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  item.boosted
                                    ? onNotify(
                                        'Booster já ativo',
                                        `"${item.title}" já está destacado no topo dos resultados.`
                                      )
                                    : onNotify(
                                        'Boost (modo demo)',
                                        `A ativação de destaque com saldo da carteira para "${item.title}" estará disponível em breve.`
                                      )
                                }
                                className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition ${
                                  item.boosted
                                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                                    : 'bg-brand-orangeLight border-orange-200 text-brand-orange hover:bg-orange-100'
                                }`}
                              >
                                <Zap className="w-3.5 h-3.5" />
                                <span>
                                  {item.boosted
                                    ? 'Booster ativo'
                                    : 'Ativar Boost'}
                                </span>
                              </button>

                              {itemCat === 'carros' && !inLista10 && (
                                <button
                                  type="button"
                                  onClick={() => setActiveTab('lista10')}
                                  className="h-9 px-3.5 rounded-xl bg-white border border-slate-200 hover:border-orange-300 text-brand-ink text-xs font-bold inline-flex items-center gap-1.5 transition"
                                >
                                  <Flame className="w-3.5 h-3.5 text-brand-orange" />
                                  <span>Lista 10</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  onNotify(
                                    'Publicação no Instagram',
                                    `O envio de "${item.title}" para a fila editorial do Instagram será ativado na versão conectada.`
                                  )
                                }
                                className="h-9 px-3.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition"
                              >
                                <Share2 className="w-3.5 h-3.5 text-slate-500" />
                                <span>Instagram</span>
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* ABA: Minha loja */}
          {activeTab === 'loja' && (
            <section className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-5">
              {/* Cabeçalho do Painel da Loja */}
              <div>
                <h2 className="font-display font-extrabold text-lg sm:text-xl text-brand-ink flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                    <Store className="w-4 h-4" />
                  </span>
                  <span>Painel da Loja</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Gerencie o perfil público da sua revenda e seus anúncios.
                </p>
              </div>

              {/* Estado 1: Escolher tipo de loja (Carros, Motos e Peças) */}
              {storeViewMode === 'select' && (
                <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-slate-700 shrink-0" />
                    <h3 className="font-display font-extrabold text-sm sm:text-base text-brand-ink">
                      Criar minha loja
                    </h3>
                  </div>

                  <div className="p-5 space-y-4">
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      Escolha o tipo de loja que melhor representa seu negócio.
                      Você pode habilitar os outros tipos depois.
                    </p>

                    <div className="space-y-3">
                      {STORE_OPTIONS.map((option) => {
                        const isSelected =
                          selectedInitialStoreType === option.id;
                        const Icon = getStoreIcon(option.id);

                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() =>
                              setSelectedInitialStoreType(option.id)
                            }
                            aria-pressed={isSelected}
                            className={`relative w-full rounded-2xl border-2 p-4 sm:p-5 text-left transition flex flex-col gap-3.5 ${
                              isSelected
                                ? `${option.selectedBorder} ${option.selectedBg} shadow-sm`
                                : 'border-slate-200/90 bg-white hover:border-slate-300'
                            }`}
                          >
                            {isSelected && (
                              <span
                                className={`absolute top-4 right-4 w-6 h-6 rounded-full inline-flex items-center justify-center ${option.badgeColor}`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            )}

                            <div className="flex items-center gap-3.5 pr-8">
                              <span
                                className={`w-11 h-11 rounded-2xl inline-flex items-center justify-center shrink-0 ${option.iconBg} ${option.iconColor}`}
                              >
                                <Icon className="w-5 h-5" />
                              </span>

                              <div className="min-w-0">
                                <p className="font-display font-extrabold text-base text-brand-ink">
                                  {option.title}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {option.subtitle}
                                </p>
                              </div>
                            </div>

                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-600">
                              {option.features.map((feat) => (
                                <li
                                  key={feat}
                                  className="flex items-start gap-2 leading-snug"
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${option.dotColor}`}
                                  />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={handleContinueStoreSelection}
                        className="h-11 px-6 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                      >
                        <ArrowRightCircle className="w-4 h-4" />
                        <span>Continuar</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Estado 2: Configurar / Editar dados da loja */}
              {storeViewMode === 'setup' && (
                <form
                  onSubmit={handleSaveStoreForm}
                  className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-brand-orange shrink-0" />
                      <h3 className="font-display font-extrabold text-sm sm:text-base text-brand-ink">
                        {profile.isStore
                          ? 'Editar minha loja'
                          : 'Configurar minha loja'}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setStoreViewMode(
                          profile.isStore ? 'dashboard' : 'select'
                        )
                      }
                      className="text-xs font-bold text-slate-500 hover:text-brand-ink inline-flex items-center gap-1 transition"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Voltar</span>
                    </button>
                  </div>

                  <div className="p-5 space-y-5">
                    {/* Prévia rápida da vitrine (nome em fundo branco de alto contraste) */}
                    <div className="rounded-2xl border border-slate-200/90 overflow-hidden bg-slate-50/70">
                      <div
                        className="h-24 relative"
                        style={{
                          backgroundColor: storeForm.accentColor,
                          backgroundImage: storeForm.coverUrl
                            ? `url(${storeForm.coverUrl})`
                            : undefined,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

                        <div className="absolute inset-x-3.5 bottom-3 flex items-end gap-2.5">
                          <div
                            className="w-12 h-12 rounded-2xl border-2 border-white shadow-sm overflow-hidden flex items-center justify-center font-display font-extrabold text-sm text-white shrink-0"
                            style={{ backgroundColor: storeForm.accentColor }}
                          >
                            {storeForm.logoUrl ? (
                              <img
                                src={storeForm.logoUrl}
                                alt="Logo da loja"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span>
                                {(storeForm.storeName.trim() || 'GG')
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 max-w-full bg-white/95 backdrop-blur-sm border border-slate-200/80 shadow-sm rounded-xl px-3 py-1.5">
                            <p className="font-display font-extrabold text-sm text-slate-950 leading-tight truncate">
                              {storeForm.storeName.trim() || 'Nome da sua loja'}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="px-4 py-3 flex flex-wrap gap-1.5">
                        {storeForm.types.includes('carros') && (
                          <span className="px-2 py-0.5 rounded-full bg-brand-orangeLight text-brand-orange text-[10px] font-bold">
                            Lojista · Carros
                          </span>
                        )}
                        {storeForm.types.includes('motos') && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-200/80 text-brand-ink text-[10px] font-bold">
                            Lojista · Motos
                          </span>
                        )}
                        {storeForm.types.includes('pecas') && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold inline-flex items-center gap-0.5">
                            <BadgeCheck className="w-3 h-3" />
                            Lojista Verificado
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Tipos habilitados */}
                    <div className="space-y-2">
                      <span className="block text-xs font-bold text-slate-600">
                        Tipos habilitados (você pode usar um ou mais)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {STORE_OPTIONS.map((option) => {
                          const active = storeForm.types.includes(option.id);
                          const Icon = getStoreIcon(option.id);
                          return (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() =>
                                handleToggleStoreFormType(option.id)
                              }
                              className={`h-11 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center justify-between gap-2 transition ${
                                active
                                  ? `${option.selectedBorder} ${option.selectedBg} text-brand-ink`
                                  : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300'
                              }`}
                            >
                              <span className="inline-flex items-center gap-2">
                                <Icon
                                  className={`w-4 h-4 ${
                                    active
                                      ? option.iconColor
                                      : 'text-slate-400'
                                  }`}
                                />
                                <span>{option.shortLabel}</span>
                              </span>
                              {active && (
                                <Check
                                  className={`w-4 h-4 shrink-0 ${option.iconColor}`}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Nome e apresentação */}
                    <div className="space-y-3.5">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-slate-600">
                          Nome da loja ou oficina *
                        </span>
                        <input
                          type="text"
                          value={storeForm.storeName}
                          onChange={(e) =>
                            setStoreForm((prev) => ({
                              ...prev,
                              storeName: e.target.value,
                            }))
                          }
                          placeholder={storeNamePlaceholder}
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-slate-600">
                          Apresentação curta
                        </span>
                        <textarea
                          rows={3}
                          value={storeForm.storeBio}
                          onChange={(e) =>
                            setStoreForm((prev) => ({
                              ...prev,
                              storeBio: e.target.value,
                            }))
                          }
                          placeholder="Conte rapidamente o foco da sua revenda, oficina ou autopeças..."
                          className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange resize-none"
                        />
                      </label>
                    </div>

                    {/* Contato da loja */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-slate-600 inline-flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          WhatsApp da loja
                        </span>
                        <input
                          type="tel"
                          value={storeForm.whatsapp}
                          onChange={(e) =>
                            setStoreForm((prev) => ({
                              ...prev,
                              whatsapp: formatPhoneMask(e.target.value),
                            }))
                          }
                          placeholder="(00) 00000-0000"
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-slate-600 inline-flex items-center gap-1">
                          <AtSign className="w-3.5 h-3.5 text-slate-400" />
                          Instagram
                        </span>
                        <input
                          type="text"
                          value={storeForm.instagram}
                          onChange={(e) =>
                            setStoreForm((prev) => ({
                              ...prev,
                              instagram: e.target.value,
                            }))
                          }
                          placeholder="@sualoja"
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                        />
                      </label>

                      <label className="block space-y-1.5 sm:col-span-2">
                        <span className="text-xs font-bold text-slate-600 inline-flex items-center gap-1">
                          <Globe className="w-3.5 h-3.5 text-slate-400" />
                          Site (opcional)
                        </span>
                        <input
                          type="text"
                          value={storeForm.website}
                          onChange={(e) =>
                            setStoreForm((prev) => ({
                              ...prev,
                              website: e.target.value,
                            }))
                          }
                          placeholder="https://sualoja.com.br"
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange"
                        />
                      </label>
                    </div>

                    {/* Cor, logo e capa */}
                    <div className="space-y-3 pt-1 border-t border-slate-100">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-600 inline-flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5 text-slate-400" />
                          Cor personalizada
                        </span>
                        <div className="flex items-center gap-2">
                          {STORE_ACCENT_COLORS.map((swatch) => {
                            const selected =
                              storeForm.accentColor === swatch.hex;
                            return (
                              <button
                                key={swatch.id}
                                type="button"
                                onClick={() =>
                                  setStoreForm((prev) => ({
                                    ...prev,
                                    accentColor: swatch.hex,
                                  }))
                                }
                                title={swatch.label}
                                aria-label={`Cor ${swatch.label}`}
                                className={`w-7 h-7 rounded-full inline-flex items-center justify-center transition ${
                                  selected
                                    ? 'ring-2 ring-offset-2 ring-slate-400 scale-105'
                                    : 'hover:scale-105'
                                }`}
                                style={{ backgroundColor: swatch.hex }}
                              >
                                {selected && (
                                  <Check className="w-3.5 h-3.5 text-white" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <input
                        ref={storeLogoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleStoreImageUpload(e, 'logoUrl')}
                        className="hidden"
                      />
                      <input
                        ref={storeCoverInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleStoreImageUpload(e, 'coverUrl')}
                        className="hidden"
                      />

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => storeLogoInputRef.current?.click()}
                          className="h-9 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-brand-ink inline-flex items-center gap-1.5 transition"
                        >
                          <ImagePlus className="w-3.5 h-3.5 text-slate-500" />
                          <span>
                            {storeForm.logoUrl ? 'Trocar logo' : 'Enviar logo'}
                          </span>
                        </button>

                        {storeForm.logoUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setStoreForm((prev) => ({ ...prev, logoUrl: '' }))
                            }
                            className="h-9 px-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-600 inline-flex items-center gap-1 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remover</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => storeCoverInputRef.current?.click()}
                          className="h-9 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-brand-ink inline-flex items-center gap-1.5 transition"
                        >
                          <ImagePlus className="w-3.5 h-3.5 text-slate-500" />
                          <span>
                            {storeForm.coverUrl ? 'Trocar capa' : 'Enviar capa'}
                          </span>
                        </button>

                        {storeForm.coverUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setStoreForm((prev) => ({
                                ...prev,
                                coverUrl: '',
                              }))
                            }
                            className="h-9 px-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-600 inline-flex items-center gap-1 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remover</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() =>
                          setStoreViewMode(
                            profile.isStore ? 'dashboard' : 'select'
                          )
                        }
                        className="h-11 px-4 rounded-xl border border-slate-200 hover:border-slate-300 text-xs sm:text-sm font-bold text-slate-700 inline-flex items-center gap-2 transition"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Voltar</span>
                      </button>

                      <button
                        type="submit"
                        className="h-11 px-6 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center gap-2 shadow-sm transition"
                      >
                        <Check className="w-4 h-4" />
                        <span>
                          {profile.isStore
                            ? 'Salvar alterações'
                            : 'Ativar minha loja'}
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Estado 3: Painel da loja ativa */}
              {storeViewMode === 'dashboard' && (
                <div className="space-y-4">
                  {/* Card vitrine da loja (nome em fundo branco de alto contraste) */}
                  <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
                    <div
                      className="h-32 relative"
                      style={{
                        backgroundColor: storeMeta.accentColor,
                        backgroundImage: storeMeta.coverUrl
                          ? `url(${storeMeta.coverUrl})`
                          : undefined,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
                      <button
                        type="button"
                        onClick={handleOpenStoreEdit}
                        className="absolute top-3 right-3 h-8 px-3 rounded-xl bg-white/95 hover:bg-white text-xs font-bold text-brand-ink inline-flex items-center gap-1.5 shadow-sm transition"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>

                      <div className="absolute inset-x-4 bottom-3 flex items-end gap-3">
                        <div
                          className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-white shadow-sm overflow-hidden flex items-center justify-center font-display font-extrabold text-xl text-white shrink-0"
                          style={{ backgroundColor: storeMeta.accentColor }}
                        >
                          {storeMeta.logoUrl ? (
                            <img
                              src={storeMeta.logoUrl}
                              alt={profile.storeName || displayName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span>{storeLogoInitials}</span>
                          )}
                        </div>

                        <div className="min-w-0 max-w-full bg-white/95 backdrop-blur-sm border border-slate-200/80 shadow-sm rounded-xl px-3.5 py-1.5">
                          <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-950 leading-tight truncate">
                            {profile.storeName || displayName}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 py-4 space-y-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {storeMeta.types.includes('carros') && (
                          <span className="px-2.5 py-0.5 rounded-full bg-brand-orangeLight text-brand-orange text-[11px] font-bold">
                            Lojista · Carros
                          </span>
                        )}
                        {storeMeta.types.includes('motos') && (
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-brand-ink text-[11px] font-bold">
                            Lojista · Motos
                          </span>
                        )}
                        {storeMeta.types.includes('pecas') && (
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold inline-flex items-center gap-1">
                            <BadgeCheck className="w-3.5 h-3.5" />
                            Lojista Verificado · Peças
                          </span>
                        )}
                      </div>

                      {profile.storeBio && (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {profile.storeBio}
                        </p>
                      )}

                      {(storeWhatsappDigits.length >= 10 ||
                        cleanStoreInstagram ||
                        cleanStoreWebsite) && (
                        <div className="flex flex-wrap gap-2">
                          {storeWhatsappDigits.length >= 10 && (
                            <a
                              href={`https://wa.me/55${storeWhatsappDigits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-8 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-1.5 transition"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              <span>{storeMeta.whatsapp}</span>
                            </a>
                          )}

                          {cleanStoreInstagram && (
                            <a
                              href={`https://instagram.com/${cleanStoreInstagram}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-8 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-brand-ink text-xs font-bold inline-flex items-center gap-1.5 transition"
                            >
                              <AtSign className="w-3.5 h-3.5 text-slate-500" />
                              <span>@{cleanStoreInstagram}</span>
                            </a>
                          )}

                          {cleanStoreWebsite && (
                            <a
                              href={cleanStoreWebsite}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-8 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-brand-ink text-xs font-bold inline-flex items-center gap-1.5 transition"
                            >
                              <Globe className="w-3.5 h-3.5 text-slate-500" />
                              <span>Site</span>
                              <ExternalLink className="w-3 h-3 text-slate-400" />
                            </a>
                          )}
                        </div>
                      )}

                      {/* Contadores rápidos da vitrine (Carros, Motos e Peças) */}
                      <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
                        <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2.5">
                          <p className="text-[11px] font-semibold text-slate-500">
                            Carros
                          </p>
                          <p className="font-display font-extrabold text-lg text-brand-ink tabular-nums">
                            {categoryCounts.carros}
                          </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2.5">
                          <p className="text-[11px] font-semibold text-slate-500">
                            Motos
                          </p>
                          <p className="font-display font-extrabold text-lg text-brand-ink tabular-nums">
                            {categoryCounts.motos}
                          </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2.5">
                          <p className="text-[11px] font-semibold text-slate-500">
                            Peças
                          </p>
                          <p className="font-display font-extrabold text-lg text-brand-ink tabular-nums">
                            {categoryCounts.pecas}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Habilitar demais tipos ainda não ativos */}
                  {missingStoreTypes.length > 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4 space-y-3">
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-brand-ink">
                          Quer expandir sua vitrine?
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Habilite os outros tipos de loja para exibir os selos
                          e categorias correspondentes.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {missingStoreTypes.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleEnableStoreType(opt.id)}
                            className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${opt.enableBtnClass}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Habilitar {opt.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Ações finais */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartNewAd('carros')}
                        className="h-9 px-3.5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                      >
                        <Car className="w-3.5 h-3.5" />
                        <span>Vender carro</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartNewAd('motos')}
                        className="h-9 px-3.5 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                      >
                        <Bike className="w-3.5 h-3.5 text-brand-orange" />
                        <span>Vender moto</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartNewAd('pecas')}
                        className="h-9 px-3.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-brand-ink text-xs font-bold inline-flex items-center gap-1.5 transition"
                      >
                        <PlusCircle className="w-3.5 h-3.5 text-slate-500" />
                        <span>Vender peça</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleDeactivateStore}
                      className="text-xs font-bold text-slate-400 hover:text-rose-600 inline-flex items-center gap-1.5 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Voltar para particular</span>
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ABA: Carteira */}
          {activeTab === 'carteira' && (
            <section className="space-y-4">
              {/* Card principal de saldo */}
              <div className="relative overflow-hidden rounded-3xl bg-brand-ink text-white p-6 border border-slate-800/80 shadow-lg shadow-slate-900/10">
                {/* Brilhos sutis para profundidade sem pesar */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full bg-orange-500/20 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -left-12 w-44 h-44 rounded-full bg-white/5 blur-2xl"
                />

                <div className="relative z-10 space-y-5">
                  {/* Topo */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-2xl bg-orange-500/15 border border-orange-400/25 text-brand-orange inline-flex items-center justify-center shrink-0">
                        <Wallet className="w-5 h-5" />
                      </span>
                      <div>
                        <p className="font-display font-extrabold text-sm text-white leading-tight">
                          Carteira
                        </p>
                        <p className="text-[11px] font-medium text-slate-400 leading-tight mt-0.5">
                          Saldo disponível
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] font-bold text-slate-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Não expira
                    </span>
                  </div>

                  {/* Corpo: saldo à esquerda + selos organizados à direita */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-1">
                    <div className="min-w-0 space-y-1.5">
                      <p className="font-display font-extrabold text-4xl sm:text-[42px] text-white tracking-tight tabular-nums leading-none">
                        {formatWalletBRL(walletBalance)}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed max-w-sm">
                        Use para anúncios, Boost, Instagram e Lista 10.
                      </p>
                    </div>

                    <div className="flex flex-wrap sm:flex-col gap-2 sm:shrink-0 sm:items-stretch">
                      <span className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 whitespace-nowrap">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>PIX pelo Mercado Pago</span>
                      </span>

                      <span className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 whitespace-nowrap">
                        <Zap className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                        <span>Crédito automático</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Duas colunas: Adicionar saldo + Pagamento PIX */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                {/* Esquerda — Adicionar saldo */}
                <div className="bg-white border border-slate-200/90 rounded-3xl p-5 clean-shadow flex flex-col gap-4">
                  <div className="space-y-1">
                    <h2 className="font-display font-extrabold text-base text-brand-ink">
                      Adicionar saldo
                    </h2>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Escolha um valor. O código PIX aparece na hora e o saldo
                      entra assim que o pagamento é confirmado.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {WALLET_PRESETS.map((preset) => {
                      const isActive =
                        Math.abs(selectedWalletAmount - preset.amount) < 0.005;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => handleSelectWalletPreset(preset.amount)}
                          className={`rounded-2xl border px-3 py-3 text-left transition ${
                            isActive
                              ? 'border-brand-orange bg-brand-orangeLight/50 shadow-sm'
                              : 'border-slate-200/90 bg-white hover:border-slate-300'
                          }`}
                        >
                          <p className="font-display font-extrabold text-sm text-brand-ink tabular-nums">
                            {formatWalletBRL(preset.amount)}
                          </p>
                          <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                            {preset.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1.5 mt-auto">
                    <label
                      htmlFor="wallet-custom-amount"
                      className="block text-xs font-bold text-brand-ink"
                    >
                      Ou digite outro valor
                    </label>
                    <div
                      className={`h-11 rounded-xl border bg-slate-50 focus-within:bg-white px-3 flex items-center gap-2 transition ${
                        walletError
                          ? 'border-rose-400 focus-within:border-rose-500'
                          : 'border-slate-200 focus-within:border-brand-orange'
                      }`}
                    >
                      <span className="text-xs font-bold text-slate-400 select-none">
                        R$
                      </span>
                      <input
                        id="wallet-custom-amount"
                        type="text"
                        inputMode="decimal"
                        value={walletInput}
                        onChange={handleWalletInputChange}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleGeneratePix();
                          }
                        }}
                        placeholder="0,00"
                        className="w-full bg-transparent text-base font-extrabold text-brand-ink placeholder:text-slate-400 focus:outline-none tabular-nums"
                      />
                    </div>
                    <p
                      className={`text-[11px] ${
                        walletError
                          ? 'text-rose-600 font-semibold'
                          : 'text-slate-500'
                      }`}
                    >
                      {walletError || 'Mínimo de R$ 1,00.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleGeneratePix}
                    className="w-full h-11 rounded-xl bg-gradient-to-r from-rose-500 to-brand-orange hover:from-rose-600 hover:to-brand-orangeHover text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Gerar PIX</span>
                  </button>
                </div>

                {/* Direita — Pagamento PIX */}
                <div className="bg-white border border-slate-200/90 rounded-3xl p-5 clean-shadow flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display font-extrabold text-base text-brand-ink">
                      Pagamento PIX
                    </h2>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                        pendingPix
                          ? 'bg-amber-50 border border-amber-200 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {pendingPix ? 'Aguardando PIX' : 'Nenhuma cobrança'}
                    </span>
                  </div>

                  {!pendingPix ? (
                    <div className="flex-1 min-h-[210px] flex flex-col items-center justify-center text-center gap-3 px-4">
                      <span className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200/70 inline-flex items-center justify-center text-slate-300">
                        <QrCode className="w-7 h-7" />
                      </span>
                      <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-[200px]">
                        Escolha um valor para gerar o código PIX.
                      </p>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-between gap-3">
                      <div className="text-center space-y-0.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Valor da recarga (simulação local)
                        </p>
                        <p className="font-display font-extrabold text-2xl text-brand-ink tabular-nums">
                          {formatWalletBRL(pendingPix.amount)}
                        </p>
                      </div>

                      <div className="p-2.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                        <SimulatedQrCode seed={pendingPix.code} />
                      </div>

                      <div className="w-full space-y-2">
                        <div className="flex items-center gap-1.5 rounded-xl bg-slate-50 border border-slate-200 p-1.5">
                          <code className="flex-1 min-w-0 text-[10px] font-mono text-slate-600 truncate px-1.5">
                            {pendingPix.code}
                          </code>
                          <button
                            type="button"
                            onClick={handleCopyPixCode}
                            className="h-8 px-2.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-[11px] font-bold text-brand-ink inline-flex items-center gap-1 shrink-0 transition"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Copiar</span>
                          </button>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={handleConfirmSimulatedPix}
                            className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Confirmar pagamento (simular)</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPendingPix(null)}
                            className="w-full h-8 rounded-xl text-xs font-bold text-slate-400 hover:text-rose-600 transition"
                          >
                            Cancelar cobrança
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Onde usar o saldo */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-5 clean-shadow space-y-3.5">
                <h2 className="font-display font-extrabold text-base text-brand-ink">
                  Onde usar o saldo
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStartNewAd('carros')}
                    className="rounded-2xl border border-slate-200/90 hover:border-slate-300 bg-white px-3 py-2.5 flex items-center gap-2.5 text-left transition"
                  >
                    <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 inline-flex items-center justify-center shrink-0">
                      <Car className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-brand-ink leading-tight">
                        Anunciar veículo
                      </p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                        R$ 9,90 por anúncio
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartNewAd('pecas')}
                    className="rounded-2xl border border-slate-200/90 hover:border-slate-300 bg-white px-3 py-2.5 flex items-center gap-2.5 text-left transition"
                  >
                    <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 inline-flex items-center justify-center shrink-0">
                      <Cog className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-brand-ink leading-tight">
                        Anunciar peça
                      </p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                        R$ 4,90 por anúncio
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('anuncios')}
                    className="rounded-2xl border border-slate-200/90 hover:border-slate-300 bg-white px-3 py-2.5 flex items-center gap-2.5 text-left transition"
                  >
                    <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 inline-flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-brand-ink leading-tight">
                        Boost
                      </p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                        R$ 0,99 por ponto
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('anuncios')}
                    className="rounded-2xl border border-slate-200/90 hover:border-slate-300 bg-white px-3 py-2.5 flex items-center gap-2.5 text-left transition"
                  >
                    <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 inline-flex items-center justify-center shrink-0">
                      <InstagramGlyph className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-brand-ink leading-tight">
                        Post no Instagram
                      </p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                        R$ 4,90 por post
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('anuncios')}
                    className="rounded-2xl border border-slate-200/90 hover:border-slate-300 bg-white px-3 py-2.5 flex items-center gap-2.5 text-left transition"
                  >
                    <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 inline-flex items-center justify-center shrink-0">
                      <RefreshCw className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-brand-ink leading-tight">
                        Republicar no Instagram
                      </p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                        R$ 9,90 por post
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('lista10')}
                    className="rounded-2xl border border-slate-200/90 hover:border-slate-300 bg-white px-3 py-2.5 flex items-center gap-2.5 text-left transition"
                  >
                    <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 inline-flex items-center justify-center shrink-0">
                      <Play className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-brand-ink leading-tight">
                        Lista 10
                      </p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                        a partir de R$ 49,90
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Extrato */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-6 clean-shadow space-y-4">
                <h2 className="font-display font-extrabold text-base text-brand-ink">
                  Extrato
                </h2>

                {walletTransactions.length > 0 ? (
                  <ul className="divide-y divide-slate-100">
                    {walletTransactions.map((tx) => (
                      <li
                        key={tx.id}
                        className="py-3 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-brand-ink truncate">
                            {tx.label}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {tx.dateText}
                          </p>
                        </div>
                        <span className="font-display font-extrabold text-emerald-700 shrink-0 tabular-nums">
                          + {formatWalletBRL(tx.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs sm:text-sm text-slate-500 text-center py-4">
                    Nenhuma movimentação ainda.
                  </p>
                )}
              </div>
            </section>
          )}

          {/* ABA: Lista 10 */}
          {activeTab === 'lista10' && (
            <section className="space-y-5">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-4">
                <div className="space-y-1.5">
                  <h2 className="font-display font-extrabold text-lg sm:text-xl text-brand-ink flex items-center gap-2">
                    <span className="w-7 h-5 rounded-md bg-brand-orange text-white inline-flex items-center justify-center shrink-0">
                      <Play className="w-3 h-3 fill-current ml-0.5" />
                    </span>
                    <span>Seu carro no Lista 10</span>
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Por lista: 1 posição exclusiva + 1 inserção adicional. 7
                    listas por semana às 12h, nos canais Auto Super e Lucas
                    Fontana.{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('lista10')}
                      className="font-bold text-brand-ink hover:text-brand-orange underline underline-offset-2 transition"
                    >
                      Como funciona
                    </button>
                  </p>
                </div>

                <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-600">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <p>
                    Próximo limite de compra:{' '}
                    <strong className="text-brand-ink">
                      {closingInfo.label}
                    </strong>{' '}
                    <span className="text-slate-500">
                      ({closingInfo.remaining})
                    </span>
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-col items-start gap-2">
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-slate-500">
                      Saldo da carteira
                    </p>
                    <p className="font-display font-extrabold text-2xl sm:text-[28px] text-brand-ink tabular-nums leading-tight">
                      {formatWalletBRL(walletBalance)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('carteira')}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-brand-orange hover:text-brand-orangeHover transition"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Adicionar saldo</span>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-4">
                {publishedCarListings.length === 0 ? (
                  <>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      <strong className="text-brand-ink">
                        Você ainda não tem anúncio de carro ativo.
                      </strong>{' '}
                      Anuncie primeiro e depois coloque ele no Lista 10.
                    </p>

                    <button
                      type="button"
                      onClick={() => handleStartNewAd('carros')}
                      className="h-11 px-5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Anunciar meu carro</span>
                    </button>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display font-bold text-base text-brand-ink">
                          Seus carros ativos ({publishedCarListings.length})
                        </h3>
                        <p className="text-xs text-slate-500">
                          Escolha um carro para conferir os formatos disponíveis
                          do Lista 10.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStartNewAd('carros')}
                        className="h-9 px-3.5 rounded-xl bg-brand-orangeLight text-brand-orange text-xs font-bold inline-flex items-center gap-1.5 hover:bg-orange-100 transition"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Anunciar outro</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {publishedCarListings.map((car) => {
                        const alreadyInLista10 = car.tags.includes('lista10');
                        return (
                          <div
                            key={car.id}
                            className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={car.image}
                                alt={car.title}
                                className="w-16 h-12 rounded-xl object-cover shrink-0 bg-slate-200"
                              />
                              <div className="min-w-0">
                                <p className="font-display font-bold text-sm text-brand-ink truncate">
                                  {car.title}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {formatBRL(car.price)}
                                </p>
                              </div>
                            </div>

                            {alreadyInLista10 ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-orangeLight border border-orange-200 text-brand-orange text-[11px] font-bold shrink-0">
                                <Flame className="w-3 h-3" />
                                No Lista 10
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onNavigate('lista10')}
                                className="h-9 px-3.5 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs font-bold transition shrink-0"
                              >
                                Ver formatos
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-3">
                <h3 className="font-display font-bold text-base text-brand-ink flex items-center gap-2">
                  <Video className="w-4 h-4 text-slate-700" />
                  <span>Minhas inserções</span>
                </h3>

                {lista10Insertions.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-500">
                    Nenhuma inserção ainda.
                  </p>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    {lista10Insertions.map((car) => (
                      <button
                        key={car.id}
                        type="button"
                        onClick={() => onOpenDetail(car)}
                        className="w-full text-left rounded-2xl bg-slate-50 hover:bg-orange-50/50 border border-slate-200/80 hover:border-orange-200 p-3 flex items-center justify-between gap-3 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={car.image}
                            alt={car.title}
                            className="w-14 h-11 rounded-xl object-cover shrink-0 bg-slate-200"
                          />
                          <div className="min-w-0">
                            <p className="font-display font-bold text-sm text-brand-ink truncate">
                              {car.title}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {formatBRL(car.price)} · Plano Lista 10
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Coluna direita — Prévia (Novo anúncio) OU Resumo + Atalhos */}
        <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-20">
          {activeTab === 'novo' ? (
            <>
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Prévia em tempo real
                </span>
                <span className="text-[11px] font-semibold text-brand-orange">
                  Passo {step} de 4
                </span>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden clean-shadow">
                <div className="relative aspect-[16/10] bg-slate-100">
                  {photos.length > 0 ? (
                    <img
                      src={photos[0]}
                      alt="Prévia da capa"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1.5">
                      <Camera className="w-7 h-7" />
                      <span className="text-[11px] font-semibold">
                        Foto de capa aparece aqui
                      </span>
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                    {plan === 'lista10' && category === 'carros' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-orange text-white text-[10px] font-bold">
                        <Flame className="w-3 h-3" />
                        Lista 10
                      </span>
                    )}
                    {(plan === 'booster' || plan === 'lista10') && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-ink/90 text-white text-[10px] font-bold">
                        <Zap className="w-3 h-3 text-amber-400" />
                        Booster
                      </span>
                    )}
                    {belowRef && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                        <TrendingDown className="w-3 h-3" />-
                        {discountPct.toFixed(0)}%
                      </span>
                    )}
                  </div>

                  <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 text-slate-400 inline-flex items-center justify-center">
                    <Heart className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="p-4 space-y-2.5">
                  <div>
                    <h3 className="font-display font-bold text-sm text-brand-ink line-clamp-1">
                      {computedTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                      {computedSubtitle}
                    </p>
                  </div>

                  <div>
                    <p className="font-display font-extrabold text-lg text-brand-ink">
                      {numericPrice > 0 ? formatBRL(numericPrice) : 'R$ 0'}
                    </p>
                    {belowRef && (
                      <p className="text-[11px] font-semibold text-emerald-700">
                        {isVehicle ? 'FIPE' : 'Ref.'}:{' '}
                        {formatBRL(numericRefPrice)}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1 text-[10px] text-slate-600">
                    {isVehicle ? (
                      <>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 font-semibold">
                          {carYear || 'Ano'}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 font-semibold">
                          {km ? `${km} km` : 'km'}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 font-semibold">
                          {category === 'motos' ? motoStyle : gear}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 font-semibold inline-flex items-center gap-1">
                          <Package className="w-3 h-3" />
                          {partCondition}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 font-semibold inline-flex items-center gap-1">
                          <Truck className="w-3 h-3" />
                          {shippingMethod.includes('todo o Brasil')
                            ? 'Envio BR'
                            : 'Retirada'}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {locationLabel}
                    </span>
                    <span className="font-semibold text-slate-600 shrink-0">
                      {sellerType}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200/90 clean-shadow p-4 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Checklist de qualidade
                </p>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {[
                    {
                      ok: isVehicle
                        ? brand.trim().length >= 2 && model.trim().length >= 1
                        : partTitle.trim().length >= 3,
                      label: 'Título e marca preenchidos',
                    },
                    {
                      ok: numericPrice > 0 && description.trim().length >= 15,
                      label: 'Preço e descrição completa',
                    },
                    {
                      ok: photos.length >= 1,
                      label: `Fotos (${photos.length}/${MAX_PHOTOS})`,
                    },
                    {
                      ok:
                        city.trim().length >= 2 &&
                        sellerPhone.replace(/\D/g, '').length >= 10,
                      label: 'Cidade e WhatsApp',
                    },
                  ].map((check) => (
                    <li key={check.label} className="flex items-center gap-2">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          check.ok ? 'text-emerald-600' : 'text-slate-300'
                        }`}
                      />
                      <span
                        className={check.ok ? 'text-brand-ink font-medium' : ''}
                      >
                        {check.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <>
              <div className="bg-white border border-slate-200/90 rounded-3xl p-5 clean-shadow space-y-4">
                <div>
                  <h2 className="font-display font-extrabold text-base text-brand-ink">
                    Resumo
                  </h2>
                  <p className="text-xs text-slate-500">
                    Informações rápidas da sua conta
                  </p>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('carteira')}
                    className="w-full rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 px-3.5 py-3 flex items-center justify-between gap-2 transition"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                      <Wallet className="w-4 h-4 text-slate-400" />
                      Saldo
                    </span>
                    <strong className="font-display font-extrabold text-sm text-brand-ink tabular-nums">
                      {formatWalletBRL(walletBalance)}
                    </strong>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('anuncios')}
                    className="w-full rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 px-3.5 py-3 flex items-center justify-between gap-2 transition"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                      <Megaphone className="w-4 h-4 text-slate-400" />
                      Anúncios
                    </span>
                    <strong className="font-display font-extrabold text-sm text-brand-ink tabular-nums">
                      {publishedListings.length}
                    </strong>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenSalvos}
                    className="w-full rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 px-3.5 py-3 flex items-center justify-between gap-2 transition"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                      <Bookmark className="w-4 h-4 text-slate-400" />
                      Salvos
                    </span>
                    <strong className="font-display font-extrabold text-sm text-brand-ink tabular-nums">
                      {favoritesCount}
                    </strong>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-3xl p-5 clean-shadow space-y-4">
                <div>
                  <h2 className="font-display font-extrabold text-base text-brand-ink">
                    Atalhos
                  </h2>
                  <p className="text-xs text-slate-500">Ações rápidas</p>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleStartNewAd('carros')}
                    className="w-full h-11 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <Car className="w-4 h-4" />
                    <span>Vender carro</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartNewAd('motos')}
                    className="w-full h-10 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <Bike className="w-4 h-4 text-brand-orange" />
                    <span>Vender moto</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartNewAd('pecas')}
                    className="w-full h-10 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-brand-ink text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition"
                  >
                    <PlusCircle className="w-4 h-4 text-slate-500" />
                    <span>Vender peça</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('parts')}
                    className="w-full h-10 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-brand-ink text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition"
                  >
                    <ExternalLink className="w-4 h-4 text-slate-500" />
                    <span>Ir para Peças</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}