import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Camera,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Flame,
  Info,
  Play,
  QrCode,
  ShieldCheck,
  Video,
  Wallet,
} from 'lucide-react';
import { ListingCard } from '../components/ListingCard';
import type { Listing } from '../types/listing';
import { formatNumberInput } from '../utils/formatters';
import { formatPhoneMask } from '../utils/listingMeta';
import type { SellPreset } from './SellPage';

interface Lista10PageProps {
  listings: Listing[];
  favorites: number[];
  onToggleFavorite: (id: number) => void;
  onOpenDetail: (item: Listing) => void;
  onOpenLista10Cars: () => void;
  onStartSellWithPreset: (preset: SellPreset) => void;
  onNotify: (title: string, desc: string) => void;
}

type FormatId = 'premium' | 'pos1' | 'pos2' | 'pos3' | 'pos5a10';

interface Lista10Format {
  id: FormatId;
  positionLabel: string;
  name: string;
  price: string;
  badge?: string;
  badgeVariant?: 'amber' | 'orange' | 'emerald' | 'slate';
  isFeatured?: boolean;
  summary: string;
  features: string[];
  restriction: string;
  cta: string;
}

/**
 * Controle do teste A/B de ordem dos preços:
 * 'desc' = R$ 249,90 -> R$ 49,90 (hipótese de ancoragem decrescente)
 * 'asc'  = R$ 49,90  -> R$ 249,90 (ordem crescente original)
 * A Posição #2 (R$ 99,90) permanece no centro em ambas as ordens.
 */
const DEFAULT_PRICE_ORDER: 'desc' | 'asc' = 'desc';

const FORMATS_DESC: Lista10Format[] = [
  {
    id: 'premium',
    positionLabel: '#1',
    name: 'Lista Premium #1',
    price: 'R$ 249,90',
    badge: 'Tema + Thumbnail*',
    badgeVariant: 'amber',
    summary:
      'Seu carro abre a lista com tema compatível ou inspirado no seu anúncio e pode ilustrar a thumbnail.',
    features: [
      'Abre o episódio na posição #1',
      'Tema compatível ou inspirado no anúncio',
      'Destaque na thumbnail sujeito à produção*',
    ],
    restriction:
      '*Tema definido pela produção no dia da gravação; uso da foto depende da qualidade das imagens.',
    cta: 'Quero o Premium',
  },
  {
    id: 'pos1',
    positionLabel: '#1',
    name: 'Posição #1',
    price: 'R$ 149,90',
    badge: 'Exclusiva',
    badgeVariant: 'slate',
    summary:
      'Seu carro abre a lista, independentemente do tema definido para o episódio.',
    features: [
      'Primeira posição do episódio (#1)',
      'Independe do tema da lista',
      'Comentado em vídeo + QR Code no anúncio',
    ],
    restriction:
      'Concorre com as demais exclusivas na mesma lista (sem definição de tema/thumbnail).',
    cta: 'Quero a posição #1',
  },
  {
    id: 'pos2',
    positionLabel: '#2',
    name: 'Posição #2',
    price: 'R$ 99,90',
    badge: 'Opção equilibrada',
    badgeVariant: 'orange',
    isFeatured: true,
    summary:
      'Seu carro na segunda posição da lista, com equilíbrio entre ordem de entrada e valor.',
    features: [
      'Segunda posição do episódio (#2)',
      'Independe do tema da lista',
      'Comentado em vídeo + QR Code no anúncio',
    ],
    restriction:
      'Concorre com as demais exclusivas na mesma lista (vendida uma, as outras saem).',
    cta: 'Quero a posição #2',
  },
  {
    id: 'pos3',
    positionLabel: '#3',
    name: 'Posição #3',
    price: 'R$ 74,90',
    badge: 'Exclusiva',
    badgeVariant: 'slate',
    summary:
      'Seu carro na terceira posição da lista, ainda no início do episódio.',
    features: [
      'Terceira posição do episódio (#3)',
      'Independe do tema da lista',
      'Comentado em vídeo + QR Code no anúncio',
    ],
    restriction:
      'Concorre com as demais exclusivas na mesma lista (vendida uma, as outras saem).',
    cta: 'Quero a posição #3',
  },
  {
    id: 'pos5a10',
    positionLabel: '#5–10',
    name: 'Posições 5 a 10',
    price: 'R$ 49,90',
    badge: 'Opção econômica',
    badgeVariant: 'emerald',
    summary:
      'Participação garantida entre as posições 5 e 10, independentemente do tema do episódio.',
    features: [
      'Posição entre #5 e #10 na lista',
      'Independe do tema da lista',
      'Notificação quando o lugar for definido',
    ],
    restriction:
      'Lugar exato escolhido pela produção na montagem da lista.',
    cta: 'Quero a posição 5 a 10',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Recarregue a carteira',
    desc: 'Adicione saldo por PIX na Carteira. A compra da inserção só debita o saldo disponível.',
    icon: Wallet,
  },
  {
    step: '02',
    title: 'Escolha anúncio, lista e formato',
    desc: 'O calendário mostra as listas das gravações já abertas. Cada lista aceita 1 posição exclusiva e 1 posição de 5 a 10.',
    icon: Calendar,
  },
  {
    step: '03',
    title: 'Seu carro no vídeo',
    desc: 'Os apresentadores comentam seu carro. O vídeo entra no seu anúncio, no minuto exato, e você acompanha leituras do QR Code e contatos.',
    icon: Video,
  },
];

// Exemplos exibidos como referência de participações anteriores.
// Troque as imagens e adicione os links reais dos anúncios/episódios ao conectar ao backend.
const PREVIOUS_APPEARANCES = [
  {
    id: 'prev-golf',
    position: '#1',
    title: 'Golf GTI MK4.5 2.0 Stroker Turbo FT550 Manual',
    episode: 'Episódio Lista 10',
    soldAfter: false,
    image:
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prev-306',
    position: '#3',
    title: 'Peugeot 306 Break 1.8 16V 1999',
    episode: '10 carros baratinhos até 17K',
    soldAfter: false,
    image:
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prev-gol',
    position: '#2',
    title: 'Gol Quadrado Turbo',
    episode: 'Dá pra comprar? 10 carros com mais...',
    soldAfter: false,
    image:
      'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prev-civic',
    position: '#3',
    title: 'Honda Civic Si 2.0 16v 2008',
    episode: '10 carros que você deveria comprar',
    soldAfter: true,
    image:
      'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=800&q=80',
  },
];

const RULES_LIST = [
  <>
    <strong className="text-brand-ink">7 listas por semana</strong>, uma por
    dia, sempre às 12h. Cada lista tem{' '}
    <strong className="text-brand-ink">1 posição exclusiva</strong> (as
    exclusivas são concorrentes: vendida uma, as outras saem) e{' '}
    <strong className="text-brand-ink">1 posição de 5 a 10</strong>. A Posição
    #4 não é vendida.
  </>,
  <>
    Na <strong className="text-brand-ink">posição de 5 a 10</strong>, o lugar
    exato na lista é escolhido pela produção na montagem da lista, e você recebe
    uma notificação assim que ela é definida.
  </>,
  <>
    As compras de cada gravação fecham na{' '}
    <strong className="text-brand-ink">véspera da gravação, às 23:59</strong>{' '}
    (confira a data no calendário).
  </>,
  <>
    No <strong className="text-brand-ink">Premium</strong>, o tema é definido
    pela produção no dia da gravação e seu carro entra dentro dele. O uso da
    imagem do carro na thumbnail está sujeito ao critério da produção, que pode
    usar uma imagem ilustrativa ou de outro carro da lista se as fotos do
    anúncio não tiverem qualidade adequada, sem compensação.
  </>,
  <>
    Pagamento <strong className="text-brand-ink">com saldo da carteira</strong>{' '}
    (recarga via PIX).
  </>,
  <>
    Você pode <strong className="text-brand-ink">cancelar até a gravação</strong>{' '}
    e recebe o valor de volta em saldo. Depois de gravada, não há devolução.
  </>,
  <>
    Se o episódio for cancelado ou a inserção não for veiculada por decisão da
    GoGarage, o valor volta em saldo.
  </>,
  <>
    Anúncio vendido ou pausado depois da compra aparece normalmente, sem
    reembolso.
  </>,
];

const CRITERIA_LIST = [
  'Fotos nítidas, bem iluminadas e sem filtros exagerados (essencial no Premium)',
  'Documentação em dia ou pendências claramente informadas',
  'Histórico transparente de manutenção, revisões e upgrades',
  'Preço coerente com o estado do carro e referência de mercado',
];

const FAQ_ITEMS = [
  {
    q: 'Como funcionam as posições exclusivas e por que a #4 não aparece?',
    a: 'Cada lista aceita apenas 1 posição exclusiva (Premium #1, #1, #2 ou #3) e 1 posição de #5 a #10. As exclusivas são concorrentes: assim que uma é vendida naquela gravação, as outras saem da disponibilidade. A Posição #4 não é comercializada.',
  },
  {
    q: 'Participar do Lista 10 garante venda ou número mínimo de visualizações?',
    a: 'Não. O serviço contrata a exibição comentada do seu anúncio no episódio escolhido (com vínculo do vídeo no minuto exato e leitura de QR Code). Alcance e resultado comercial dependem do interesse do público, do carro e do preço anunciado.',
  },
  {
    q: 'No Premium #1, meu carro vai obrigatoriamente para a thumbnail?',
    a: 'O uso da foto na thumbnail fica a critério da produção: caso as fotos do anúncio não tenham qualidade adequada, a produção pode utilizar uma imagem ilustrativa ou de outro carro da lista, sem compensação. O tema também é definido no dia da gravação.',
  },
  {
    q: 'Como funcionam o pagamento e o cancelamento?',
    a: 'O pagamento é feito com saldo da carteira (recarga por PIX). Você pode cancelar até a gravação e recebe o valor de volta em saldo; depois de gravada, não há devolução. Se o episódio for cancelado pela GoGarage, o valor volta em saldo.',
  },
  {
    q: 'E se eu vender ou pausar o anúncio depois de comprar?',
    a: 'O anúncio vendido ou pausado depois da compra aparece normalmente no episódio gravado, sem reembolso.',
  },
  {
    q: 'Vocês cobram comissão quando o carro é vendido?',
    a: 'Não. A negociação é feita diretamente entre comprador e vendedor. Você paga apenas o formato escolhido na lista.',
  },
];

function getNextClosingInfo(now: Date) {
  const target = new Date(now);
  target.setHours(23, 59, 0, 0);
  if (now.getTime() >= target.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  const weekday = target
    .toLocaleDateString('pt-BR', { weekday: 'short' })
    .replace('.', '');
  const dayMonth = target.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  });

  return {
    days,
    hours,
    minutes,
    seconds,
    label: `${weekday} ${dayMonth} às 23:59`,
  };
}

function pad2(value: number) {
  return String(value).padStart(2, '0');
}

function YouTubeIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}

function getBadgeClasses(variant?: Lista10Format['badgeVariant']) {
  switch (variant) {
    case 'orange':
      return 'bg-brand-orange text-white';
    case 'emerald':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'amber':
      return 'bg-amber-50 text-amber-800 border border-amber-200';
    default:
      return 'bg-slate-100 text-slate-600 border border-slate-200';
  }
}

export function Lista10Page({
  listings,
  favorites,
  onToggleFavorite,
  onOpenDetail,
  onOpenLista10Cars,
  onStartSellWithPreset,
  onNotify,
}: Lista10PageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedFormatId, setSelectedFormatId] = useState<FormatId>('pos2');
  const [closingInfo, setClosingInfo] = useState(() =>
    getNextClosingInfo(new Date())
  );

  // Inscrição guiada rápida
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('');
  const [uf, setUf] = useState('SP');
  const [phone, setPhone] = useState('');
  const [highlight, setHighlight] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClosingInfo(getNextClosingInfo(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const orderedFormats = useMemo(
    () =>
      DEFAULT_PRICE_ORDER === 'desc'
        ? FORMATS_DESC
        : [...FORMATS_DESC].reverse(),
    []
  );

  const selectedFormat = useMemo(
    () =>
      FORMATS_DESC.find((format) => format.id === selectedFormatId) ??
      FORMATS_DESC[2],
    [selectedFormatId]
  );

  const lista10Cars = useMemo(
    () =>
      listings.filter(
        (item) => item.category === 'carros' && item.tags.includes('lista10')
      ),
    [listings]
  );

  function scrollToSection(id: string) {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleSelectFormat(format: Lista10Format) {
    setSelectedFormatId(format.id);
    setSubmitted(false);
    onNotify(
      `${format.name} selecionado (${format.price})`,
      'Preencha os dados básicos abaixo para continuar com a sua inscrição.'
    );
    scrollToSection('inscricao-lista10');
  }

  function handleGuidedSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (brand.trim().length < 2 || model.trim().length < 1) {
      onNotify(
        'Faltam dados do carro',
        'Informe pelo menos marca e modelo para avançar.'
      );
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      onNotify(
        'WhatsApp inválido',
        'Informe um telefone com DDD para contato.'
      );
      return;
    }
    setSubmitted(true);
    onNotify(
      'Pré-inscrição registrada!',
      `${brand.trim()} ${model.trim()} (${selectedFormat.name}) pronto para completar as fotos.`
    );
  }

  function handleContinueToFullForm() {
    const formatNote = `Formato desejado: ${selectedFormat.name} (${selectedFormat.price}).`;
    const mergedHighlight = highlight.trim()
      ? `${formatNote} ${highlight.trim()}`
      : formatNote;

    onStartSellWithPreset({
      category: 'carros',
      plan: 'lista10',
      prefillBrand: brand.trim(),
      prefillModel: model.trim(),
      prefillYear: year.trim(),
      prefillPrice: price.trim(),
      prefillCity: city.trim(),
      prefillUF: uf,
      prefillPhone: phone.trim(),
      prefillHighlight: mergedHighlight,
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
      {/* 1. Hero — Enquadramento + prazo real da próxima gravação */}
      <section className="relative overflow-hidden rounded-[2rem] bg-brand-ink text-white p-6 sm:p-10 lg:p-12">
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-brand-orange/20 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full bg-brand-orange/20 border border-brand-orange/40 text-orange-300 text-xs font-bold uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5" />
              <span>Lista 10 by gogarage</span>
              <span className="text-orange-400/70">•</span>
              <span className="text-white/90 normal-case font-semibold tracking-normal">
                Todo dia às 12h
              </span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-[1.08] tracking-tight">
              Seu carro à venda merece{' '}
              <span className="text-brand-orange">ser visto.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Apresente seu anúncio em um episódio do Lista 10, para uma
              audiência apaixonada por carros nos canais{' '}
              <strong className="text-white">Auto Super</strong> e{' '}
              <strong className="text-white">Lucas Fontana</strong> — com
              exposição comentada em vídeo, sem promessa de venda garantida.
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <Video className="w-4 h-4 text-brand-orange" />
                Comentado no episódio
              </span>
              <span className="inline-flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-brand-orange" />
                Leituras do QR Code e contatos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                0% de comissão na venda
              </span>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection('formatos-lista10')}
                className="h-12 px-6 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center gap-2 transition shadow-sm"
              >
                <Flame className="w-4 h-4" />
                <span>Colocar meu carro no Lista 10</span>
              </button>

              <a
                href="https://www.youtube.com/@AutoSuper"
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-bold inline-flex items-center gap-2 transition"
              >
                <YouTubeIcon className="w-4 h-4 text-red-400" />
                <span>Assistir no YouTube</span>
              </a>
            </div>
          </div>

          {/* Cronômetro real até às 23:59 da véspera */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/5 border border-white/15 p-5 sm:p-6 space-y-5 backdrop-blur-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-300">
                  <Clock className="w-3.5 h-3.5" />
                  Gravação fecha em
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] font-semibold text-white">
                  {closingInfo.label}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {[
                  { value: pad2(closingInfo.days), label: 'dias' },
                  { value: pad2(closingInfo.hours), label: 'horas' },
                  { value: pad2(closingInfo.minutes), label: 'min' },
                  { value: pad2(closingInfo.seconds), label: 'seg' },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-2xl bg-slate-950/60 border border-white/10 py-3 px-2 text-center"
                  >
                    <p className="font-display font-extrabold text-2xl sm:text-3xl text-brand-orange tabular-nums leading-none">
                      {unit.value}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1.5">
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-white/10 space-y-2 text-xs text-slate-300 leading-relaxed">
                <div className="flex items-center justify-between gap-2">
                  <span>Capacidade por episódio</span>
                  <strong className="text-white">
                    1 exclusiva + 1 (#5–10)
                  </strong>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Frequência</span>
                  <strong className="text-white">7 listas por semana</strong>
                </div>
                <p className="text-[11px] text-slate-400 pt-1">
                  As posições exclusivas (Premium, #1, #2 e #3) são
                  concorrentes: vendida uma na gravação, as demais saem da
                  agenda daquele episódio.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Barra de Autoridade (canais com contexto e data de referência) */}
      <section className="bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-6 clean-shadow space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-6">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Apresentado nos canais
            </span>

            <div className="flex items-center gap-3">
              <img
                src="/images/logo_autoSuper.jpg"
                alt="Auto Super"
                className="w-11 h-11 rounded-xl object-cover shrink-0 shadow-xs"
              />
              <div>
                <p className="font-display font-extrabold text-sm text-brand-ink leading-tight">
                  Auto Super
                </p>
                <p className="text-xs text-slate-500">1,61 mi de inscritos</p>
              </div>
            </div>

            <div className="hidden sm:block h-8 w-px bg-slate-200" />

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-brand-ink text-white flex items-center justify-center font-display font-black text-sm shrink-0">
                LF
              </div>
              <div>
                <p className="font-display font-extrabold text-sm text-brand-ink leading-tight">
                  Lucas Fontana
                </p>
                <p className="text-xs text-slate-500">443 mil inscritos</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-brand-orangeLight/70 border border-orange-200/80 self-start lg:self-center">
            <Flame className="w-4 h-4 text-brand-orange shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-brand-ink">
              +2 milhões de inscritos somados
            </span>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
          Referência de inscritos verificada em dezembro de 2026. A base total
          dos canais não representa previsão ou garantia de visualizações de uma
          participação específica.
        </p>
      </section>

      {/* 3. Demonstração real — reduzir incerteza */}
      <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 clean-shadow grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
        <div className="lg:col-span-5">
          <a
            href="https://www.youtube.com/@AutoSuper"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block aspect-[16/10] rounded-2xl overflow-hidden bg-slate-900 clean-shadow"
          >
            <img
              src="https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=900&q=80"
              alt="Exemplo de participação no episódio do Lista 10"
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/30" />

            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-brand-orange text-white text-[10px] font-bold uppercase tracking-wider">
              Exemplo de participação
            </span>

            <span className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-white/95 group-hover:bg-white text-brand-ink flex items-center justify-center shadow-md transition group-hover:scale-110">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </span>

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white text-xs font-semibold">
              <span className="truncate">
                Ver trecho real de um episódio no YouTube
              </span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-85" />
            </div>
          </a>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
              <Video className="w-3.5 h-3.5" />
              O que você recebe na prática
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-[26px] text-brand-ink mt-1">
              Veja como seu carro aparece no Lista 10
            </h2>
            <p className="text-sm text-slate-500 mt-1 leading-relaxed">
              Sem letras miúdas: você contrata a exibição comentada do seu
              anúncio dentro da lista escolhida.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                icon: Video,
                title: 'Comentado no vídeo',
                desc: 'Os apresentadores analisam seu carro e os destaques do anúncio.',
              },
              {
                icon: BadgeCheck,
                title: 'Vídeo no minuto exato',
                desc: 'O episódio entra no seu anúncio já posicionado no seu carro.',
              },
              {
                icon: QrCode,
                title: 'QR Code e contatos',
                desc: 'Acompanhe as leituras do QR Code e os contatos recebidos.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-1.5"
              >
                <Icon className="w-4 h-4 text-brand-orange" />
                <p className="font-display font-bold text-sm text-brand-ink">
                  {title}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href="https://www.youtube.com/@AutoSuper"
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition"
            >
              <YouTubeIcon className="w-4 h-4 text-red-400" />
              <span>Assistir episódios</span>
            </a>
            <button
              type="button"
              onClick={onOpenLista10Cars}
              className="h-10 px-4 rounded-xl bg-white border border-slate-200 hover:border-brand-orange/60 text-xs sm:text-sm font-bold text-brand-ink inline-flex items-center gap-1.5 transition"
            >
              <span>Ver carros participantes</span>
              <ArrowRight className="w-4 h-4 text-brand-orange" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Escolha o formato (5 pacotes em ordem decrescente por padrão) */}
      <section id="formatos-lista10" className="space-y-5 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
              <Flame className="w-3.5 h-3.5" />
              Formatos disponíveis
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-[26px] text-brand-ink mt-1">
              Escolha o formato
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Mesmo preço para pessoa física e lojista. Pagamento com saldo da
              carteira (PIX).
            </p>
          </div>

          <div className="inline-flex items-start gap-2 max-w-md rounded-2xl bg-orange-50/80 border border-orange-200/80 px-3.5 py-2.5 text-xs text-slate-700 leading-snug">
            <Info className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
            <span>
              Cada lista tem <strong>1 posição exclusiva</strong> (concorrentes
              entre si) e <strong>1 posição de 5 a 10</strong>. A Posição #4 não
              é vendida.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch">
          {orderedFormats.map((format) => {
            const isSelected = selectedFormatId === format.id;
            return (
              <div
                key={format.id}
                className={`relative bg-white rounded-3xl p-5 flex flex-col gap-4 transition ${
                  format.isFeatured
                    ? 'border-2 border-brand-orange ring-4 ring-orange-100/80 shadow-md'
                    : isSelected
                      ? 'border-2 border-brand-ink clean-shadow'
                      : 'border border-slate-200/90 clean-shadow hover:border-slate-300'
                }`}
              >
                {format.badge && (
                  <span
                    className={`self-start px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider leading-none ${getBadgeClasses(
                      format.badgeVariant
                    )}`}
                  >
                    {format.badge}
                  </span>
                )}

                <div>
                  <p className="font-display font-black italic text-3xl text-brand-orange leading-none">
                    {format.positionLabel}
                  </p>
                  <h3 className="font-display font-bold text-base text-brand-ink mt-1.5">
                    {format.name}
                  </h3>
                  <p className="font-display font-extrabold text-2xl sm:text-[26px] text-brand-ink mt-1">
                    {format.price}
                  </p>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {format.summary}
                </p>

                <ul className="space-y-2 text-xs text-slate-700 flex-1">
                  {format.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <p className="text-[11px] text-slate-500 leading-snug pt-3 border-t border-slate-100">
                  {format.restriction}
                </p>

                <button
                  type="button"
                  onClick={() => handleSelectFormat(format)}
                  className={`w-full h-11 rounded-xl text-xs font-bold transition ${
                    format.isFeatured
                      ? 'bg-brand-orange hover:bg-brand-orangeHover text-white shadow-sm'
                      : 'bg-brand-ink hover:bg-slate-800 text-white'
                  }`}
                >
                  {format.cta}
                </button>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-slate-500">
          O valor refere-se à exibição comentada no episódio selecionado; não
          há garantia de venda, número de contatos ou visualizações.
        </p>
      </section>

      {/* 5. Como funciona (3 etapas do fluxo real com carteira PIX) */}
      <section className="space-y-5">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-brand-ink">
            Como funciona
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Tudo pela sua conta, com o saldo da carteira.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_IT_WORKS.map(({ step, title, desc, icon: Icon }) => (
            <div
              key={step}
              className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-brand-orangeLight text-brand-orange flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-display font-black italic text-xl text-brand-orange/80">
                  {step}
                </span>
              </div>
              <h3 className="font-display font-bold text-base text-brand-ink">
                {title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Prova social verificável: participações anteriores + catálogo ativo */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
              <BadgeCheck className="w-3.5 h-3.5" />
              Histórico real
            </span>
            <h2 className="font-display font-extrabold text-2xl text-brand-ink mt-1">
              Já apareceram no Lista 10
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Exemplos de carros exibidos em edições anteriores (descrição
              temporal, sem promessa de resultado igual).
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenLista10Cars}
            className="text-xs sm:text-sm font-bold text-brand-orange hover:text-brand-orangeHover inline-flex items-center gap-1 transition"
          >
            <span>Ver anúncios ativos</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PREVIOUS_APPEARANCES.map((car) => (
            <article
              key={car.id}
              onClick={onOpenLista10Cars}
              className="group cursor-pointer bg-white border border-slate-200/90 rounded-3xl overflow-hidden clean-shadow transition hover:-translate-y-0.5 hover:border-brand-orange/60"
            >
              <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
                <img
                  src={car.image}
                  alt={car.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-brand-ink/90 text-brand-orange font-display font-black italic text-xs leading-none">
                  {car.position}
                </span>

                {car.soldAfter && (
                  <span className="absolute bottom-3 left-3 right-3 px-2.5 py-1.5 rounded-xl bg-slate-950/85 text-white text-[11px] font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">
                      Vendido após aparecer no Lista 10
                    </span>
                  </span>
                )}
              </div>

              <div className="p-4 space-y-1">
                <h3 className="font-display font-bold text-sm text-brand-ink leading-snug line-clamp-2 group-hover:text-brand-orange transition">
                  {car.title}
                </h3>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 truncate">
                  {car.episode}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Carros marcados com selo Lista 10 no catálogo atual */}
        {lista10Cars.length > 0 && (
          <div className="space-y-4 pt-2">
            <h3 className="font-display font-bold text-lg text-brand-ink">
              Ativos no catálogo com selo Lista 10 ({lista10Cars.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {lista10Cars.map((car) => (
                <ListingCard
                  key={car.id}
                  item={car}
                  isFavorite={favorites.includes(car.id)}
                  onToggleFavorite={onToggleFavorite}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 7. Regras e transparência */}
      <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 clean-shadow space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-brand-ink flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-brand-ink">
                Regras
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Condições essenciais antes de reservar sua participação.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onNotify(
                'Termos de uso do Lista 10',
                'Exiba aqui o link ou modal oficial dos Termos de Uso do Lista 10.'
              )
            }
            className="text-xs font-bold text-brand-orange hover:underline"
          >
            Termos de uso do Lista 10
          </button>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
          {RULES_LIST.map((rule, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-orange shrink-0 mt-2" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 8. Critérios + Inscrição guiada */}
      <section
        id="inscricao-lista10"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
      >
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 clean-shadow space-y-4">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Camera className="w-5 h-5" />
          </div>
          <h2 className="font-display font-extrabold text-xl text-brand-ink">
            Capriche no anúncio antes de gravar
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Como os apresentadores avaliam e mostram o anúncio no vídeo, dados
            claros e boas fotos tornam a apresentação mais forte.
          </p>
          <ul className="space-y-2.5 text-sm text-slate-700 pt-1">
            {CRITERIA_LIST.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-500">
            <Car className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>
              Já tem o carro anunciado? No painel da sua conta você recarrega a
              carteira por PIX e escolhe diretamente a lista no calendário.
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 clean-shadow space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display font-extrabold text-xl text-brand-ink">
                Inscrição guiada para o Lista 10
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Envie os dados iniciais aqui e complete as fotos com o plano{' '}
                <strong>Lista 10</strong> já selecionado.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-brand-orangeLight text-brand-orange text-xs font-bold">
              {selectedFormat.name} • {selectedFormat.price}
            </span>
          </div>

          {/* Seletor rápido de formato dentro do formulário */}
          <div className="flex flex-wrap gap-1.5">
            {orderedFormats.map((format) => {
              const active = format.id === selectedFormatId;
              return (
                <button
                  key={format.id}
                  type="button"
                  onClick={() => setSelectedFormatId(format.id)}
                  className={`h-8 px-3 rounded-full text-xs font-bold border transition ${
                    active
                      ? 'bg-brand-ink text-white border-brand-ink'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {format.positionLabel} • {format.price}
                </button>
              );
            })}
          </div>

          {submitted ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-base text-emerald-950">
                    Pré-inscrição pronta para {brand} {model}!
                  </h3>
                  <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed">
                    Formato escolhido:{' '}
                    <strong>
                      {selectedFormat.name} ({selectedFormat.price})
                    </strong>
                    . Clique abaixo para continuar no formulário completo e
                    adicionar as fotos.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleContinueToFullForm}
                  className="h-11 px-5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center gap-2 transition"
                >
                  <span>Continuar e adicionar fotos</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="h-11 px-4 rounded-xl bg-white border border-emerald-300 text-emerald-900 text-sm font-bold transition"
                >
                  Editar dados
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleGuidedSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-600">
                    Marca *
                  </span>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Ex.: Subaru"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-600">
                    Modelo e versão *
                  </span>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Ex.: Impreza WRX"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-600">Ano</span>
                  <input
                    type="text"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="Ex.: 2015/2016"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-600">
                    Valor pretendido (R$)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={price}
                    onChange={(e) =>
                      setPrice(formatNumberInput(e.target.value))
                    }
                    placeholder="Ex.: 138.000"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-600">
                    Cidade
                  </span>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex.: Campinas"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                  />
                </label>

                <div className="grid grid-cols-3 gap-2">
                  <label className="block space-y-1 col-span-1">
                    <span className="text-xs font-bold text-slate-600">UF</span>
                    <input
                      type="text"
                      maxLength={2}
                      value={uf}
                      onChange={(e) => setUf(e.target.value.toUpperCase())}
                      className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-brand-ink uppercase text-center focus:outline-none focus:bg-white focus:border-brand-orange"
                    />
                  </label>
                  <label className="block space-y-1 col-span-2">
                    <span className="text-xs font-bold text-slate-600">
                      WhatsApp *
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) =>
                        setPhone(formatPhoneMask(e.target.value))
                      }
                      placeholder="(00) 00000-0000"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange"
                    />
                  </label>
                </div>

                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-bold text-slate-600">
                    Diferenciais do carro (histórico, upgrades, estado)
                  </span>
                  <textarea
                    rows={3}
                    value={highlight}
                    onChange={(e) => setHighlight(e.target.value)}
                    placeholder="Ex.: Único dono, manual, histórico completo em nota, pintura original..."
                    className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-brand-ink focus:outline-none focus:bg-white focus:border-brand-orange resize-none"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto h-11 px-6 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition"
              >
                <Flame className="w-4 h-4" />
                <span>Enviar pré-inscrição</span>
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 9. FAQ */}
      <section className="space-y-4">
        <h2 className="font-display font-extrabold text-2xl text-brand-ink">
          Perguntas frequentes
        </h2>
        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left"
                >
                  <span className="font-display font-bold text-sm sm:text-base text-brand-ink">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-brand-orange' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. CTA Final */}
      <section className="max-w-5xl mx-auto">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-10 clean-shadow text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
            <Flame className="w-3.5 h-3.5" />
            Lista 10 • by gogarage
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-ink tracking-tight">
            Seu carro na tela dos entusiastas
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
            Apareça em um dos programas mais assistidos por quem gosta de carros
            no Brasil, com regras claras e contato direto com compradores.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => scrollToSection('formatos-lista10')}
              className="h-11 px-6 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center gap-2 shadow-sm transition"
            >
              <Flame className="w-4 h-4" />
              <span>Colocar meu carro no Lista 10</span>
            </button>
            <a
              href="https://www.youtube.com/@AutoSuper"
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-brand-ink text-sm font-bold inline-flex items-center gap-2 transition"
            >
              <YouTubeIcon className="w-4 h-4 text-red-600" />
              <span>Assistir no YouTube</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}