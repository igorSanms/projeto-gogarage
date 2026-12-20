import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowRight,
  AtSign,
  Bell,
  Bookmark,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Flag,
  Globe,
  Hash,
  Info,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { ListingCard } from '../components/ListingCard';
import type { AppView, Listing } from '../types/listing';
import {
  getUserInitials,
  type NotificationPreferences,
  type ProfileTab,
  type UserProfile,
} from '../types/user';
import { formatPhoneMask } from '../utils/listingMeta';

interface ProfilePageProps {
  profile: UserProfile;
  notificationPrefs: NotificationPreferences;
  favoriteListings: Listing[];
  favorites: number[];
  initialTab?: ProfileTab;
  onSaveProfile: (next: UserProfile) => void;
  onSaveNotifications: (next: NotificationPreferences) => void;
  onToggleFavorite: (id: number) => void;
  onOpenDetail: (item: Listing) => void;
  onNavigate: (view: AppView) => void;
  onNotify: (title: string, desc: string) => void;
}

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

function formatCPFMask(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

function formatCEPMask(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

const NOTIFICATION_ITEMS: {
  key: keyof NotificationPreferences;
  title: string;
  desc: string;
}[] = [
  {
    key: 'commentsAndReplies',
    title: 'Comentários e respostas',
    desc: 'Perguntas nos seus anúncios e respostas aos seus comentários.',
  },
  {
    key: 'lista10',
    title: 'Lista 10',
    desc: 'Posição, data e vídeo das suas inserções, e valores devolvidos.',
  },
  {
    key: 'instagram',
    title: 'Instagram',
    desc: 'Quando o seu anúncio é publicado no Instagram da Go Garage.',
  },
  {
    key: 'savedCars',
    title: 'Carros salvos',
    desc: 'Quando um carro que você salvou baixa de preço.',
  },
  {
    key: 'otherAccountNotices',
    title: 'Outros avisos da conta',
    desc: 'Demais avisos sobre os seus anúncios.',
  },
];

export function ProfilePage({
  profile,
  notificationPrefs,
  favoriteListings,
  favorites,
  initialTab = 'dados',
  onSaveProfile,
  onSaveNotifications,
  onToggleFavorite,
  onOpenDetail,
  onNavigate,
  onNotify,
}: ProfilePageProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [notifDraft, setNotifDraft] =
    useState<NotificationPreferences>(notificationPrefs);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  useEffect(() => {
    setNotifDraft(notificationPrefs);
  }, [notificationPrefs]);

  const fullName = [profile.firstName, profile.lastName]
    .map((p) => p.trim())
    .filter(Boolean)
    .join(' ');
  const initials = getUserInitials(profile);

  const accountSteps = useMemo(() => {
    const hasEmail = profile.email.trim().length > 0;
    const hasWhatsApp = profile.whatsapp.replace(/\D/g, '').length >= 10;
    const hasInstagram = profile.instagram.replace(/^@/, '').trim().length > 0;
    const hasAddress =
      profile.cep.replace(/\D/g, '').length === 8 &&
      profile.street.trim().length > 0 &&
      profile.city.trim().length > 0 &&
      profile.uf.trim().length === 2;

    return [
      { id: 'email', label: 'E-mail', done: hasEmail, fieldId: 'dados-do-perfil' },
      { id: 'whatsapp', label: 'WhatsApp', done: hasWhatsApp, fieldId: 'field-whatsapp' },
      { id: 'instagram', label: 'Instagram', done: hasInstagram, fieldId: 'field-instagram' },
      { id: 'address', label: 'Endereço', done: hasAddress, fieldId: 'field-cep' },
    ];
  }, [profile]);

  const completionPct = useMemo(
    () => accountSteps.filter((s) => s.done).length * 25,
    [accountSteps]
  );

  const completionLabel = useMemo(() => {
    if (completionPct === 100) return 'Conta completa';
    if (completionPct >= 75) return 'Quase pronta';
    if (completionPct >= 50) return 'Em progresso';
    return 'Começando';
  }, [completionPct]);

  function handleStartEditAndFocus(fieldId?: string) {
    setActiveTab('dados');
    setDraft(profile);
    setIsEditing(true);
    window.setTimeout(() => {
      const target = fieldId
        ? document.getElementById(fieldId)
        : document.getElementById('dados-do-perfil');
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (target instanceof HTMLInputElement) {
        target.focus();
      }
    }, 60);
  }

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      onNotify(
        'Formato inválido',
        'Envie uma imagem JPG, PNG ou WEBP para a foto do perfil.'
      );
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      onNotify('Arquivo muito grande', 'A foto do perfil deve ter até 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      onSaveProfile({ ...profile, avatarUrl: dataUrl });
      onNotify(
        'Avatar atualizado!',
        'Sua nova foto já aparece no topo da plataforma.'
      );
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveAvatar() {
    onSaveProfile({ ...profile, avatarUrl: '' });
    onNotify('Foto removida', 'Voltamos a exibir suas iniciais no avatar.');
  }

  function handleSaveProfileForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.firstName.trim().length < 2) {
      onNotify(
        'Informe seu nome',
        'O nome precisa ter pelo menos 2 caracteres.'
      );
      return;
    }
    const cpfDigits = draft.cpf.replace(/\D/g, '');
    if (cpfDigits.length > 0 && cpfDigits.length !== 11) {
      onNotify(
        'CPF incompleto',
        'Informe os 11 dígitos do CPF ou deixe o campo em branco.'
      );
      return;
    }

    onSaveProfile({
      ...draft,
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim(),
      uf: draft.uf.toUpperCase().slice(0, 2),
      instagram: draft.instagram.trim(),
      facebook: draft.facebook.trim(),
    });
    setIsEditing(false);
    onNotify(
      'Perfil atualizado!',
      'Suas informações foram salvas neste navegador.'
    );
  }

  function handleCancelEdit() {
    setDraft(profile);
    setIsEditing(false);
  }

  function handleSaveNotificationsClick() {
    onSaveNotifications(notifDraft);
    onNotify(
      'Preferências salvas!',
      'Suas escolhas de notificação foram atualizadas localmente.'
    );
  }

  const inputBaseClass = isEditing
    ? 'bg-white border-slate-200 text-brand-ink focus:border-brand-orange'
    : 'bg-slate-50/80 border-slate-200/80 text-slate-600 cursor-default';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Cabeçalho da conta — visual limpo e horizontal */}
      <section className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden clean-shadow">
        {/* Faixa escura superior no padrão do site */}
        <div className="relative h-24 sm:h-28 bg-[#0F172A] overflow-hidden">
          <div className="pointer-events-none absolute -top-16 -right-12 w-72 h-72 rounded-full bg-brand-orange/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-10 w-56 h-56 rounded-full bg-white/5 blur-2xl" />
          <div className="relative z-10 h-full px-6 pt-4 sm:pt-5 flex items-start justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-wider text-slate-200">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-orange" />
              Minha conta
            </span>

            <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-white">
              <span className="text-brand-orange tabular-nums">
                {completionPct}%
              </span>
              <span className="text-slate-300 font-medium">
                {completionLabel}
              </span>
            </span>
          </div>
        </div>

        {/* Identidade + ações */}
        <div className="px-6 sm:px-8 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-12 relative z-10">
            <div className="flex items-end gap-4 min-w-0">
              <div className="relative shrink-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-brand-orange text-white font-display font-extrabold text-3xl flex items-center justify-center overflow-hidden border-4 border-white shadow-md">
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={fullName || 'Avatar do perfil'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  aria-label="Alterar foto do perfil"
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-xl bg-brand-ink hover:bg-slate-800 text-white border-2 border-white flex items-center justify-center shadow-sm transition"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>

                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>

              <div className="min-w-0 bg-white border border-slate-200/80 rounded-2xl px-4 py-2 sm:py-2.5 shadow-sm">
                <h1 className="font-display font-extrabold text-xl sm:text-2xl text-brand-ink truncate">
                  {fullName || 'Visitante'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 truncate">
                  {profile.email}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  <span className="text-[11px] text-slate-400">
                    JPG/PNG/WEBP · até 2MB
                  </span>
                  {profile.avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-rose-600 transition"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remover foto</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {activeTab === 'dados' && (
              <button
                type="button"
                onClick={() => {
                  if (isEditing) handleCancelEdit();
                  else handleStartEditAndFocus('dados-do-perfil');
                }}
                className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 border transition self-start sm:self-end shrink-0 ${
                  isEditing
                    ? 'bg-slate-100 border-slate-200 text-brand-ink hover:bg-slate-200'
                    : 'bg-brand-orange hover:bg-brand-orangeHover border-brand-orange text-white shadow-sm'
                }`}
              >
                {isEditing ? (
                  <>
                    <X className="w-4 h-4" />
                    <span>Cancelar edição</span>
                  </>
                ) : (
                  <>
                    <Pencil className="w-4 h-4" />
                    <span>Editar dados</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Abas horizontais — SOMENTE Dados & Segurança e Salvos */}
          <div className="mt-6 pt-1 border-t border-slate-100 flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setActiveTab('dados')}
              aria-current={activeTab === 'dados' ? 'page' : undefined}
              className={`relative h-12 px-4 text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap transition ${
                activeTab === 'dados'
                  ? 'text-brand-orange'
                  : 'text-slate-500 hover:text-brand-ink'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Dados &amp; Segurança</span>
              {activeTab === 'dados' && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-orange" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('salvos')}
              aria-current={activeTab === 'salvos' ? 'page' : undefined}
              className={`relative h-12 px-4 text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap transition ${
                activeTab === 'salvos'
                  ? 'text-brand-orange'
                  : 'text-slate-500 hover:text-brand-ink'
              }`}
            >
              <Bookmark className="w-4 h-4 shrink-0" />
              <span>Salvos</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                  activeTab === 'salvos'
                    ? 'bg-brand-orangeLight text-brand-orange'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {favoriteListings.length}
              </span>
              {activeTab === 'salvos' && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-orange" />
              )}
            </button>
          </div>
        </div>
      </section>

      {/* ABA: Dados & Segurança */}
      {activeTab === 'dados' && (
        <div className="space-y-6">
          {/* Faixa compacta de progresso + aviso local */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-5 clean-shadow space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-sm sm:text-base text-brand-ink">
                  Progresso da conta ({completionPct}%)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Clique em qualquer item pendente para preencher rapidamente.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 bg-slate-50 border border-slate-200/80 rounded-full px-3 py-1 self-start sm:self-center">
                <Info className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                Salvo apenas neste navegador (modo demo)
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-brand-orange transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {accountSteps.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleStartEditAndFocus(step.fieldId)}
                  className={`h-8 px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition ${
                    step.done
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-brand-orange/60 hover:text-brand-ink'
                  }`}
                >
                  {step.done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-slate-300 shrink-0" />
                  )}
                  <span>{step.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Grade assimétrica 7 / 5 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Esquerda (7 cols): Dados do perfil */}
            <section
              id="dados-do-perfil"
              className="lg:col-span-7 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 clean-shadow space-y-5 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-brand-ink flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </span>
                    <span>Dados do perfil</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Atualize quando precisar. Quanto mais completo, melhor a
                    experiência.
                  </p>
                </div>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(profile);
                      setIsEditing(true);
                    }}
                    className="h-9 px-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 text-xs font-bold text-brand-ink inline-flex items-center gap-1.5 transition"
                  >
                    <Pencil className="w-3.5 h-3.5 text-slate-500" />
                    <span>Editar</span>
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveProfileForm} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-brand-ink">
                      Nome
                    </span>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        disabled={!isEditing}
                        value={draft.firstName}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            firstName: e.target.value,
                          }))
                        }
                        placeholder="Seu nome"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                      />
                    </div>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-brand-ink">
                      Sobrenome
                    </span>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        disabled={!isEditing}
                        value={draft.lastName}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            lastName: e.target.value,
                          }))
                        }
                        placeholder="Seu sobrenome"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                      />
                    </div>
                  </label>

                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-xs font-bold text-brand-ink">
                      CPF
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      disabled={!isEditing}
                      value={draft.cpf}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          cpf: formatCPFMask(e.target.value),
                        }))
                      }
                      placeholder="Somente números"
                      className={`w-full h-11 px-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                    />
                  </label>
                </div>

                {/* Endereço */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Endereço
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="field-cep"
                        type="text"
                        inputMode="numeric"
                        disabled={!isEditing}
                        value={draft.cep}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            cep: formatCEPMask(e.target.value),
                          }))
                        }
                        placeholder="CEP"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      Informe seu CEP e complete rua, bairro e cidade.
                    </p>
                  </div>

                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={draft.street}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          street: e.target.value,
                        }))
                      }
                      placeholder="Rua / Avenida"
                      className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="relative">
                      <Hash className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        disabled={!isEditing}
                        value={draft.number}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            number: e.target.value,
                          }))
                        }
                        placeholder="Número"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                      />
                    </div>

                    <input
                      type="text"
                      disabled={!isEditing}
                      value={draft.complement}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          complement: e.target.value,
                        }))
                      }
                      placeholder="Complemento"
                      className={`w-full h-11 px-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                    />
                  </div>

                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={draft.neighborhood}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          neighborhood: e.target.value,
                        }))
                      }
                      placeholder="Bairro"
                      className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3.5">
                    <div className="relative col-span-2">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        disabled={!isEditing}
                        value={draft.city}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            city: e.target.value,
                          }))
                        }
                        placeholder="Cidade"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                      />
                    </div>

                    <div className="relative">
                      <Flag className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        maxLength={2}
                        disabled={!isEditing}
                        value={draft.uf}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            uf: e.target.value.toUpperCase(),
                          }))
                        }
                        placeholder="UF"
                        className={`w-full h-11 pl-9 pr-2 rounded-xl border text-sm font-bold uppercase focus:outline-none transition ${inputBaseClass}`}
                      />
                    </div>
                  </div>
                </div>

                {/* Contatos */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Contatos
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="relative">
                      <AtSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="field-instagram"
                        type="text"
                        disabled={!isEditing}
                        value={draft.instagram}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            instagram: e.target.value,
                          }))
                        }
                        placeholder="@seuusuario"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                      />
                    </div>

                    <div className="relative">
                      <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        disabled={!isEditing}
                        value={draft.facebook}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            facebook: e.target.value,
                          }))
                        }
                        placeholder="facebook.com/seuperfil"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                      />
                    </div>

                    <div className="relative sm:col-span-2">
                      <MessageCircle className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="field-whatsapp"
                        type="tel"
                        disabled={!isEditing}
                        value={draft.whatsapp}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            whatsapp: formatPhoneMask(e.target.value),
                          }))
                        }
                        placeholder="DDD + número"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm focus:outline-none transition ${inputBaseClass}`}
                      />
                    </div>
                  </div>
                </div>

                {isEditing && (
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <button
                      type="submit"
                      className="flex-1 h-11 px-5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
                    >
                      <Check className="w-4 h-4" />
                      <span>Salvar alterações</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </form>
            </section>

            {/* Direita (5 cols): Notificações + Acesso & Senha */}
            <div className="lg:col-span-5 space-y-5">
              {/* E-mails de notificação */}
              <section className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-base text-brand-ink flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-brand-orangeLight text-brand-orange inline-flex items-center justify-center shrink-0">
                        <Bell className="w-3.5 h-3.5" />
                      </span>
                      <span>E-mails de notificação</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Escolha quais avisos também chegam no seu e-mail.
                    </p>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {NOTIFICATION_ITEMS.map(({ key, title, desc }) => {
                    const enabled = notifDraft[key];
                    return (
                      <div
                        key={key}
                        className="flex items-start gap-3 text-xs"
                      >
                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          aria-label={title}
                          onClick={() =>
                            setNotifDraft((prev) => ({
                              ...prev,
                              [key]: !prev[key],
                            }))
                          }
                          className={`relative mt-0.5 w-10 h-5.5 rounded-full shrink-0 transition-colors ${
                            enabled ? 'bg-brand-orange' : 'bg-slate-200'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform ${
                              enabled ? 'translate-x-4.5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                        <p className="text-slate-600 leading-snug">
                          <strong className="text-brand-ink">{title}</strong> —{' '}
                          {desc}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleSaveNotificationsClick}
                  className="w-full h-10 px-4 rounded-xl bg-brand-ink hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition"
                >
                  <Check className="w-4 h-4 text-brand-orange" />
                  <span>Salvar preferências</span>
                </button>
              </section>

              {/* E-mail de acesso (bloqueado até login real) */}
              <section className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display font-bold text-base text-brand-ink flex items-center gap-2">
                      <Mail className="w-4 h-4 text-brand-orange" />
                      <span>E-mail de acesso</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Para trocar, confirmamos o novo endereço com um código.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-500 shrink-0">
                    <Lock className="w-3 h-3" />
                    Login
                  </span>
                </div>

                <div className="space-y-2.5 opacity-75">
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-600 cursor-not-allowed"
                  />
                  <input
                    type="email"
                    disabled
                    placeholder="Novo e-mail"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-400 cursor-not-allowed"
                  />
                </div>

                <button
                  type="button"
                  disabled
                  className="w-full h-10 px-4 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Enviar código (login em breve)</span>
                </button>
              </section>

              {/* Trocar senha (bloqueado até login real) */}
              <section className="bg-white border border-slate-200/90 rounded-3xl p-6 clean-shadow space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display font-bold text-base text-brand-ink flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-brand-orange" />
                      <span>Trocar senha</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Misture letras, números e um símbolo (mín. 8 caracteres).
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-500 shrink-0">
                    <Lock className="w-3 h-3" />
                    Segurança
                  </span>
                </div>

                <div className="space-y-2.5 opacity-75">
                  <input
                    type="password"
                    disabled
                    placeholder="Senha atual"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-400 cursor-not-allowed"
                  />
                  <input
                    type="password"
                    disabled
                    placeholder="Nova senha"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-400 cursor-not-allowed"
                  />
                </div>

                <button
                  type="button"
                  disabled
                  className="w-full h-10 px-4 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Atualizar (não salvamos senha local)</span>
                </button>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* ABA: Salvos */}
      {activeTab === 'salvos' && (
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 clean-shadow space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display font-extrabold text-xl text-brand-ink">
                Anúncios salvos ({favoriteListings.length})
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Carros e peças que você favoritou para acompanhar de perto.
              </p>
            </div>

            {favoriteListings.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('cars')}
                className="text-xs sm:text-sm font-bold text-brand-orange hover:text-brand-orangeHover inline-flex items-center gap-1 transition"
              >
                <span>Explorar mais carros</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {favoriteListings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {favoriteListings.map((item) => (
                <ListingCard
                  key={item.id}
                  item={item}
                  isFavorite={favorites.includes(item.id)}
                  onToggleFavorite={onToggleFavorite}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center space-y-3">
              <Bookmark className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="font-display font-bold text-base text-brand-ink">
                Nenhum anúncio salvo ainda
              </p>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                Clique no ícone de salvar nos carros ou peças que interessarem
                para acompanhar preços e novidades aqui.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('cars')}
                  className="h-10 px-5 rounded-xl bg-brand-orange hover:bg-brand-orangeHover text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition"
                >
                  <span>Explorar carros</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('parts')}
                  className="h-10 px-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-brand-ink text-xs sm:text-sm font-bold transition"
                >
                  Ver peças
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}