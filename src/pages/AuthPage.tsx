import { type FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Car,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Heart,
  Home,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Zap,
} from 'lucide-react';
import type { AppView } from '../types/listing';
import { formatPhoneMask } from '../utils/listingMeta';

export interface AuthUser {
  name: string;
  email: string;
  accountType: 'Particular' | 'Loja';
  phone?: string;
  provider: 'email' | 'google';
}

type AuthMode = 'login' | 'register' | 'forgot';

interface AuthPageProps {
  currentUser: AuthUser | null;
  rememberedEmail: string;
  favoritesCount: number;
  publishedCount: number;
  onRememberEmail: (email: string) => void;
  onAuthSuccess: (
    user: AuthUser,
    messageTitle: string,
    messageDesc: string
  ) => void;
  onLogout: () => void;
  onBack: () => void;
  onNavigate: (view: AppView) => void;
  onOpenFavorites: () => void;
  onNotify: (title: string, desc: string) => void;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function deriveNameFromEmail(email: string): string {
  const prefix = email.split('@')[0] ?? 'Entusiasta';
  const cleaned = prefix
    .replace(/[._-]+/g, ' ')
    .replace(/\d+/g, '')
    .trim();
  if (!cleaned) return 'Entusiasta';
  return cleaned
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GG';
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function AuthPage({
  currentUser,
  rememberedEmail,
  favoritesCount,
  publishedCount,
  onRememberEmail,
  onAuthSuccess,
  onLogout,
  onBack,
  onNavigate,
  onOpenFavorites,
  onNotify,
}: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [formError, setFormError] = useState<string | null>(null);

  // Login
  const [loginEmail, setLoginEmail] = useState(rememberedEmail);
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(Boolean(rememberedEmail));

  // Cadastro
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Recuperação de senha
  const [forgotEmail, setForgotEmail] = useState(rememberedEmail);
  const [resetSent, setResetSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setFormError(null);
    if (nextMode !== 'forgot') {
      setResetSent(false);
    }
    if (nextMode === 'forgot' && !forgotEmail && loginEmail) {
      setForgotEmail(loginEmail);
    }
  }

  function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedEmail = loginEmail.trim().toLowerCase();

    if (!isValidEmail(cleanedEmail)) {
      setFormError('Informe um e-mail válido para entrar.');
      return;
    }
    if (loginPassword.length < 6) {
      setFormError('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }

    setFormError(null);
    onRememberEmail(rememberEmail ? cleanedEmail : '');

    const displayName = deriveNameFromEmail(cleanedEmail);
    onAuthSuccess(
      {
        name: displayName,
        email: cleanedEmail,
        accountType: 'Particular',
        provider: 'email',
      },
      `Bem-vindo, ${displayName}!`,
      'Sessão iniciada com sucesso.'
    );
  }

  function handleGoogleDemo() {
    setFormError(null);
    onAuthSuccess(
      {
        name: 'Entusiasta Demo',
        email: 'conta.demo@gogarage.exemplo',
        accountType: 'Particular',
        provider: 'google',
      },
      'Acesso rápido concluído!',
      'Você entrou com a conta de demonstração Google.'
    );
  }

  function handleRegisterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedName = regName.trim();
    const cleanedEmail = regEmail.trim().toLowerCase();
    const phoneDigits = regPhone.replace(/\D/g, '');

    if (cleanedName.length < 2) {
      setFormError('Informe seu nome completo.');
      return;
    }
    if (phoneDigits.length > 0 && phoneDigits.length < 10) {
      setFormError('Se informar WhatsApp, digite o número completo com DDD.');
      return;
    }
    if (!isValidEmail(cleanedEmail)) {
      setFormError('Informe um e-mail válido para criar a conta.');
      return;
    }
    if (regPassword.length < 6) {
      setFormError('Escolha uma senha com pelo menos 6 caracteres.');
      return;
    }

    setFormError(null);
    onRememberEmail(cleanedEmail);

    onAuthSuccess(
      {
        name: cleanedName,
        email: cleanedEmail,
        accountType: 'Particular',
        phone: regPhone.trim() || undefined,
        provider: 'email',
      },
      'Conta criada com sucesso!',
      `Olá, ${cleanedName}! Sua conta já está ativa nesta sessão.`
    );
  }

  function handleForgotSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedEmail = forgotEmail.trim().toLowerCase();

    if (!isValidEmail(cleanedEmail)) {
      setFormError('Informe o e-mail válido cadastrado na sua conta.');
      return;
    }

    setFormError(null);
    setResetSent(true);
    setResendCooldown(30);
    onNotify(
      'Link enviado!',
      `Instruções de recuperação enviadas para ${cleanedEmail}.`
    );
  }

  function handleResendReset() {
    if (resendCooldown > 0) return;
    setResendCooldown(30);
    onNotify(
      'Link reenviado',
      `Um novo link foi gerado para ${forgotEmail.trim().toLowerCase()}.`
    );
  }

  const leftSubtitle =
    mode === 'register'
      ? 'Crie sua conta gratuita em menos de 1 minuto.'
      : mode === 'forgot'
        ? 'Recupere o acesso à sua conta gogarage com segurança.'
        : 'Entre para anunciar, salvar favoritos e gerenciar seus anúncios.';

  const rightTitle = currentUser
    ? 'Sua conta está ativa'
    : mode === 'register'
      ? 'Junte-se à comunidade'
      : mode === 'forgot'
        ? 'Acesso protegido'
        : 'Bem-vindo de volta';

  const rightDesc = currentUser
    ? 'Acompanhe seus favoritos e anúncios publicados em um só lugar.'
    : mode === 'register'
      ? 'Anuncie carros e peças direto para entusiastas, salve oportunidades e ative alertas de preço.'
      : mode === 'forgot'
        ? 'Enviaremos um link temporário para o seu e-mail cadastrado redefinir a senha rapidamente.'
        : 'Centralize seus anúncios, favoritos e mensagens. Uma experiência fluida no celular e no desktop.';

  const benefits = [
    {
      icon: Zap,
      title: 'Anuncie em minutos',
      desc: 'Fluxo guiado, fotos organizadas e publicação simples.',
    },
    {
      icon: Heart,
      title: 'Salve e acompanhe',
      desc: 'Favoritos e alertas para você não perder boas oportunidades.',
    },
    {
      icon: Sparkles,
      title: 'Destaques inteligentes',
      desc: 'Booster e Lista 10 com visibilidade real para entusiastas.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[1040px] bg-white rounded-[28px] border border-slate-200/80 shadow-[0_20px_60px_-20px_rgba(15,23,42,0.12)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Coluna esquerda — Formulário */}
        <section className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            {/* Logo gogarage */}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display font-extrabold text-[28px] sm:text-[32px] tracking-tight text-brand-ink leading-none"
              aria-label="Ir para a página inicial"
            >
              go<span className="text-brand-orange">garage</span>
            </button>

            {currentUser ? (
              <div className="mt-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-12 h-12 rounded-2xl bg-brand-orange text-white font-display font-extrabold text-base inline-flex items-center justify-center shrink-0">
                      {getInitials(currentUser.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="font-display font-extrabold text-lg text-brand-ink truncate">
                          {currentUser.name}
                        </h1>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                          <BadgeCheck className="w-3 h-3" />
                          {currentUser.accountType}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {currentUser.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onLogout}
                    className="h-9 px-3.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 transition shrink-0 self-start sm:self-auto"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sair</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={onOpenFavorites}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-brand-orange/50 text-left transition flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        Favoritos salvos
                      </p>
                      <p className="font-display font-extrabold text-2xl text-brand-ink mt-1">
                        {favoritesCount}
                      </p>
                    </div>
                    <span className="w-10 h-10 rounded-xl bg-brand-orangeLight text-brand-orange flex items-center justify-center shrink-0">
                      <Heart className="w-5 h-5" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('cars')}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-brand-orange/50 text-left transition flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        Anúncios na sessão
                      </p>
                      <p className="font-display font-extrabold text-2xl text-brand-ink mt-1">
                        {publishedCount}
                      </p>
                    </div>
                    <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Car className="w-5 h-5" />
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('sell')}
                    className="h-11 px-4 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold inline-flex items-center justify-between transition"
                  >
                    <span>Publicar anúncio</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('lista10')}
                    className="h-11 px-4 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-between transition"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-brand-orange" />
                      Ver Lista 10
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-xs sm:text-sm text-slate-500 mt-2">
                  {leftSubtitle}
                </p>

                {/* Abas Entrar / Criar conta / Recuperar */}
                <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#F1F5F9] mt-6 gap-1">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className={`h-10 rounded-xl text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition ${
                      mode === 'login'
                        ? 'bg-white text-brand-ink border border-brand-ink shadow-sm'
                        : 'text-slate-600 hover:text-brand-ink border border-transparent'
                    }`}
                  >
                    <LogIn
                      className={`w-3.5 h-3.5 ${
                        mode === 'login'
                          ? 'text-brand-orange'
                          : 'text-slate-500'
                      }`}
                    />
                    <span>Entrar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className={`h-10 rounded-xl text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition ${
                      mode === 'register'
                        ? 'bg-white text-brand-ink border border-brand-ink shadow-sm'
                        : 'text-slate-600 hover:text-brand-ink border border-transparent'
                    }`}
                  >
                    <UserPlus
                      className={`w-3.5 h-3.5 ${
                        mode === 'register'
                          ? 'text-brand-orange'
                          : 'text-slate-500'
                      }`}
                    />
                    <span>Criar conta</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className={`h-10 rounded-xl text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition ${
                      mode === 'forgot'
                        ? 'bg-white text-brand-ink border border-brand-ink shadow-sm'
                        : 'text-slate-600 hover:text-brand-ink border border-transparent'
                    }`}
                  >
                    <ShieldCheck
                      className={`w-3.5 h-3.5 ${
                        mode === 'forgot'
                          ? 'text-brand-orange'
                          : 'text-slate-500'
                      }`}
                    />
                    <span>Recuperar</span>
                  </button>
                </div>

                {/* Alerta de erro */}
                {formError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex items-start gap-2 text-xs font-semibold text-rose-800"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* LOGIN */}
                {mode === 'login' && (
                  <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-bold text-brand-ink">
                        E-mail
                      </span>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          autoComplete="email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="voce@exemplo.com"
                          className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange transition"
                        />
                      </div>
                    </label>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="login-password"
                          className="text-xs font-bold text-brand-ink"
                        >
                          Senha
                        </label>
                        <button
                          type="button"
                          onClick={() => switchMode('forgot')}
                          className="text-xs font-medium text-slate-500 underline underline-offset-2 hover:text-brand-ink transition"
                        >
                          Esqueci a senha
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="login-password"
                          type={showLoginPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPassword((prev) => !prev)}
                          aria-label={
                            showLoginPassword
                              ? 'Ocultar senha'
                              : 'Mostrar senha'
                          }
                          className="w-9 h-9 rounded-lg text-slate-400 hover:text-brand-ink inline-flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 transition"
                        >
                          {showLoginPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
                      <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rememberEmail}
                          onChange={(e) => setRememberEmail(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-300 accent-blue-600"
                        />
                        <span>Lembrar de mim</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => switchMode('register')}
                        className="font-bold text-brand-ink hover:text-brand-orange transition"
                      >
                        Criar conta gratuita
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="w-full h-12 rounded-xl bg-[#0B1221] hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                    >
                      <span className="w-2 h-2 rounded-full bg-brand-orange" />
                      <span>Entrar na minha conta</span>
                    </button>

                    <div className="flex items-center gap-3 py-1">
                      <span className="flex-1 h-px bg-slate-200/80" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        ou
                      </span>
                      <span className="flex-1 h-px bg-slate-200/80" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleDemo}
                      className="w-full h-11 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-sm font-bold text-brand-ink inline-flex items-center justify-center gap-2.5 transition"
                    >
                      <GoogleIcon />
                      <span>Continuar com Google</span>
                    </button>
                  </form>
                )}

                {/* CADASTRO */}
                {mode === 'register' && (
                  <form
                    onSubmit={handleRegisterSubmit}
                    className="mt-5 space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-brand-ink">
                          Nome completo
                        </span>
                        <input
                          type="text"
                          autoComplete="name"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Ex: Lucas Silva"
                          className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange transition"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-brand-ink">
                          WhatsApp
                        </span>
                        <input
                          type="tel"
                          autoComplete="tel"
                          value={regPhone}
                          onChange={(e) =>
                            setRegPhone(formatPhoneMask(e.target.value))
                          }
                          placeholder="(11) 99999-9999"
                          className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange transition"
                        />
                      </label>
                    </div>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-bold text-brand-ink">
                        E-mail
                      </span>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          autoComplete="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="voce@exemplo.com"
                          className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange transition"
                        />
                      </div>
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-bold text-brand-ink">
                        Crie uma senha
                      </span>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type={showRegPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Mínimo de 6 caracteres"
                          className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword((prev) => !prev)}
                          aria-label={
                            showRegPassword
                              ? 'Ocultar senha'
                              : 'Mostrar senha'
                          }
                          className="w-9 h-9 rounded-lg text-slate-400 hover:text-brand-ink inline-flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 transition"
                        >
                          {showRegPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </label>

                    <button
                      type="submit"
                      className="w-full h-12 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                    >
                      <span>Criar minha conta</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}

                {/* RECUPERAR */}
                {mode === 'forgot' && (
                  <div className="mt-5 space-y-4">
                    <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 px-4 py-3.5 text-xs text-slate-600 leading-relaxed">
                      Informe o e-mail cadastrado na sua conta{' '}
                      <strong className="text-brand-ink">gogarage</strong>.
                      Enviaremos um link seguro para você redefinir sua senha em
                      instantes.
                    </div>

                    {resetSent ? (
                      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
                        <div className="flex items-start gap-2.5 text-xs text-emerald-900">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <p className="leading-relaxed">
                            Enviamos instruções para{' '}
                            <strong>
                              {forgotEmail.trim().toLowerCase()}
                            </strong>
                            . Verifique também a pasta de spam.
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => switchMode('login')}
                            className="h-9 px-4 rounded-xl bg-[#0B1221] hover:bg-slate-800 text-white text-xs font-bold transition"
                          >
                            Voltar para o login
                          </button>

                          <button
                            type="button"
                            onClick={handleResendReset}
                            disabled={resendCooldown > 0}
                            className={`h-9 px-4 rounded-xl border text-xs font-bold transition ${
                              resendCooldown > 0
                                ? 'border-emerald-200 bg-white/60 text-emerald-700/60 cursor-not-allowed'
                                : 'border-emerald-300 bg-white hover:bg-emerald-100/50 text-emerald-900'
                            }`}
                          >
                            {resendCooldown > 0
                              ? `Reenviar em ${resendCooldown}s`
                              : 'Reenviar link'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleForgotSubmit} className="space-y-4">
                        <label className="block space-y-1.5">
                          <span className="text-xs font-bold text-brand-ink">
                            E-mail cadastrado
                          </span>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="email"
                              autoComplete="email"
                              value={forgotEmail}
                              onChange={(e) => setForgotEmail(e.target.value)}
                              placeholder="voce@exemplo.com"
                              className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-brand-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-orange transition"
                            />
                          </div>
                        </label>

                        <button
                          type="submit"
                          className="w-full h-12 rounded-xl bg-[#0B1221] hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                        >
                          <Send className="w-4 h-4 text-brand-orange" />
                          <span>Enviar link de recuperação</span>
                        </button>
                      </form>
                    )}

                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="text-xs font-semibold text-slate-500 hover:text-brand-ink transition"
                      >
                        Lembrou a senha? Voltar para o login
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Rodapé legal */}
          <p className="mt-8 pt-4 border-t border-slate-100 text-[11px] text-slate-400 leading-relaxed">
            Ao continuar, você concorda com as{' '}
            <button
              type="button"
              onClick={() =>
                onNotify(
                  'Regras de uso',
                  'Em breve você poderá consultar os termos completos da plataforma.'
                )
              }
              className="underline underline-offset-2 hover:text-slate-600 transition"
            >
              regras de uso
            </button>{' '}
            e{' '}
            <button
              type="button"
              onClick={() =>
                onNotify(
                  'Política de privacidade',
                  'Em breve você poderá consultar nossa política de privacidade completa.'
                )
              }
              className="underline underline-offset-2 hover:text-slate-600 transition"
            >
              política de privacidade
            </button>{' '}
            do Go Garage.
          </p>
        </section>

        {/* Coluna direita — Painel informativo claro */}
        <aside className="lg:col-span-5 bg-gradient-to-b from-[#FFFBF7] to-[#F8FAFC] border-t lg:border-t-0 lg:border-l border-slate-200/80 p-6 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            {/* Topo: selo + voltar */}
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/80 text-[11px] font-bold text-slate-600 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-brand-orange" />
                Seguro e rápido
              </span>

              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-brand-ink transition"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Voltar ao site</span>
              </button>
            </div>

            {/* Título dinâmico */}
            <div className="space-y-2">
              <h2 className="font-display font-extrabold text-2xl sm:text-[26px] text-brand-ink leading-tight">
                {rightTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                {rightDesc}
              </p>
            </div>

            {/* 3 cards de benefício */}
            <div className="space-y-3">
              {benefits.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-2xl bg-white border border-slate-200/70 p-4 flex items-start gap-3.5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]"
                >
                  <span className="w-10 h-10 rounded-xl bg-brand-orangeLight text-brand-orange flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-brand-ink">{title}</p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="pt-4 border-t border-slate-200/70 text-[11px] sm:text-xs text-slate-500 leading-relaxed">
            <strong className="text-brand-ink">Dica:</strong> em celulares, você
            pode navegar pelos anúncios e fotos com fluidez — do jeito que a
            plataforma foi desenhada.
          </p>
        </aside>
      </div>
    </div>
  );
}