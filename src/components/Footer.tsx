import { type FormEvent, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  Camera,
  Car,
  CheckCircle2,
  FileText,
  Headphones,
  HelpCircle,
  Lightbulb,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  PlusCircle,
  Rocket,
  ShieldCheck,
  Store,
  User,
  UserCheck,
  Wrench,
} from 'lucide-react';
import type { AppView } from '../types/listing';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onNewsletterSubmit: (email: string) => void;
}

const TRUST_CARDS = [
  {
    icon: ShieldCheck,
    title: 'Compre com mais tranquilidade',
    desc: 'Dicas práticas e atalhos inteligentes para evitar golpes e negociar com total segurança.',
  },
  {
    icon: UserCheck,
    title: 'Veja quem está anunciando',
    desc: 'Acesse o perfil do anunciante, tire dúvidas diretamente e conheça o histórico antes de fechar.',
  },
  {
    icon: Camera,
    title: 'Fotos e informações claras',
    desc: 'Compare detalhes técnicos e referência FIPE lado a lado para tomar a melhor decisão.',
  },
  {
    icon: Headphones,
    title: 'Ajuda quando você precisar',
    desc: 'Suporte próximo e orientação dedicada para você comprar ou anunciar seu carro melhor.',
  },
];

export function Footer({ onNavigate, onNewsletterSubmit }: FooterProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
      setError('Digite um e-mail válido para receber os alertas.');
      return;
    }
    setError(null);
    onNewsletterSubmit(cleaned);
    setEmail('');
  }

  return (
    <footer className="w-full mt-10">
      {/* Segurança e transparência — Por que anunciar na Go Garage */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-12 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
              Segurança e transparência
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-[26px] text-brand-ink mt-1">
              Por que anunciar na Go Garage
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm leading-relaxed">
            Ambiente pensado de entusiasta para entusiasta, com clareza em cada
            etapa da negociação.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {TRUST_CARDS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 clean-shadow space-y-3"
            >
              <span className="w-10 h-10 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </span>
              <h3 className="font-display font-bold text-sm sm:text-[15px] text-brand-ink leading-snug">
                {title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Newsletter — Radar de Garagem */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 clean-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-orange">
              <Bell className="w-3.5 h-3.5" />
              Radar de Garagem
            </span>
            <h3 className="font-display font-extrabold text-xl sm:text-2xl text-brand-ink leading-tight">
              Receba primeiro os carros abaixo da FIPE e destaques da Lista 10
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Um resumo semanal limpo, sem spam, com as melhores oportunidades
              selecionadas.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="w-full lg:w-auto flex flex-col gap-1.5 shrink-0"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Seu melhor e-mail"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-orange"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-5 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition shrink-0"
              >
                <span>Quero receber</span>
                <ArrowRight className="w-4 h-4 text-brand-orange" />
              </button>
            </div>
            {error && (
              <span className="text-[11px] font-semibold text-rose-600 pl-1">
                {error}
              </span>
            )}
          </form>
        </div>
      </div>

      {/* Área principal do Footer */}
      <div className="bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6 pb-10">
            {/* Coluna 1: Marca gogarage */}
            <div className="lg:col-span-4 space-y-4">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-2"
              >
                <span className="w-8 h-8 rounded-lg bg-brand-orange text-white font-display font-extrabold text-sm inline-flex items-center justify-center shadow-sm">
                  go
                </span>
                <span className="font-display font-extrabold text-xl tracking-tight text-brand-ink">
                  go<span className="text-brand-orange">garage</span>
                </span>
              </button>

              <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
                Aqui você encontra carros e projetos com anúncios bem
                apresentados. Compare opções, veja detalhes e negocie com mais
                clareza — do jeito que um portal automotivo tem que ser.
              </p>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-[11px] font-semibold text-slate-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>
                  <strong className="text-brand-ink">2.572+</strong> veículos
                  ativos • Comunidade Auto Super
                </span>
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Acompanhe nas redes
                </p>
                <div className="flex items-center gap-2">
                  {/* Instagram */}
                  <a
                    href="https://www.instagram.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/90 hover:border-brand-orange/60 text-slate-500 hover:text-brand-orange inline-flex items-center justify-center transition"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 fill-none stroke-current"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <circle cx="12" cy="12" r="4" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </a>

                  {/* Comunidade / Chat */}
                  <a
                    href="https://www.youtube.com/@AutoSuper"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Comunidade Auto Super"
                    className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/90 hover:border-brand-orange/60 text-slate-500 hover:text-brand-orange inline-flex items-center justify-center transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>

                  {/* YouTube */}
                  <a
                    href="https://www.youtube.com/@AutoSuper"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/90 hover:border-brand-orange/60 text-slate-500 hover:text-brand-orange inline-flex items-center justify-center transition"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 fill-none stroke-current"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                      <path d="m10 15 5-3-5-3z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            {/* Coluna 2: Dicas de segurança */}
            <div className="lg:col-span-3 space-y-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Dicas de segurança
              </p>
              <ul className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>Prefira encontrar em local público.</span>
                </li>
                <li className="flex items-start gap-2">
                  <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>Confira documentos e procedência.</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>Desconfie de &quot;bom demais pra ser verdade&quot;.</span>
                </li>
                <li className="flex items-start gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>Converse, peça fotos e tire dúvidas antes.</span>
                </li>
              </ul>

              <button
                type="button"
                onClick={() => onNavigate('lista10')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-brand-orangeLight hover:bg-orange-100 text-brand-orange text-xs font-bold transition mt-1"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Ver central de ajuda</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Coluna 3: Acesso rápido */}
            <div className="lg:col-span-3 space-y-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Acesso rápido
              </p>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('cars')}
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <Car className="w-3.5 h-3.5 text-slate-400" />
                    <span>Carros à venda</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('cars')}
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <Rocket className="w-3.5 h-3.5 text-slate-400" />
                    <span>Boosts</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('cars')}
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <Store className="w-3.5 h-3.5 text-slate-400" />
                    <span>Lojistas</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('parts')}
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <Wrench className="w-3.5 h-3.5 text-slate-400" />
                    <span>Peças e acessórios</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('lista10')}
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <span className="font-semibold text-brand-ink">
                      Lista 10
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-brand-orangeLight text-brand-orange text-[9px] font-extrabold uppercase tracking-wider">
                      Destaque
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('cars')}
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Vendidos</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('sell')}
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-slate-400" />
                    <span>Anunciar carro</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('auth')}
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Minha conta</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Coluna 4: Fale com a gente */}
            <div className="lg:col-span-2 space-y-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Fale com a gente
              </p>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('lista10')}
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-slate-400" />
                    <span>Suporte</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('lista10')}
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-slate-400" />
                    <span>Sugestões</span>
                  </button>
                </li>
                <li>
                  <a
                    href="https://wa.me/5511999999999"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>WhatsApp</span>
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:contato@gogarage.com.br"
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition"
                  >
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>E-mail</span>
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('sell')}
                    className="inline-flex items-center gap-2 hover:text-brand-orange transition text-left"
                  >
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Anunciar como empresa</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Barra inferior */}
          <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-slate-500">
            <div className="flex flex-wrap items-center gap-2.5">
              <span>
                <strong className="text-brand-ink">Go Garage</strong> © 2026 •
                Todos os direitos reservados.
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Brasil • Compra e venda segura
              </span>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('lista10')}
                className="hover:text-brand-ink transition"
              >
                Termos
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lista10')}
                className="hover:text-brand-ink transition"
              >
                Privacidade
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lista10')}
                className="hover:text-brand-ink transition"
              >
                Cookies
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}