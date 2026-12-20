import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Toast, type ToastData } from './components/Toast';
import { VideoModal, type VideoItem } from './components/VideoModal';
import { INITIAL_LISTINGS } from './data/listings';
import { AuthPage, type AuthUser } from './pages/AuthPage';
import { CarDetailPage } from './pages/CarDetailPage';
import { CarsPage, type CarsHandoffFilter } from './pages/CarsPage';
import { HomePage } from './pages/HomePage';
import { Lista10Page } from './pages/Lista10Page';
import { PartDetailPage } from './pages/PartDetailPage';
import { PartsPage } from './pages/PartsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SellPage, type SellPreset } from './pages/SellPage';
import type { AppView, Listing } from './types/listing';
import {
  DEFAULT_NOTIFICATIONS,
  DEFAULT_USER_PROFILE,
  type NotificationPreferences,
  type ProfileTab,
  type UserProfile,
  type WalletTransaction,
} from './types/user';

const STORAGE_KEYS = {
  profile: 'gogarage_profile_v1',
  notifications: 'gogarage_notifications_v1',
  walletBalance: 'gogarage_wallet_balance_v1',
  walletTransactions: 'gogarage_wallet_transactions_v1',
};

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveStoredJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [lastMainView, setLastMainView] = useState<AppView>('home');
  const [profileInitialTab, setProfileInitialTab] =
    useState<ProfileTab>('dados');
  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS);
  const [publishedIds, setPublishedIds] = useState<number[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Listing | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [carsFilter, setCarsFilter] = useState<CarsHandoffFilter | null>(null);
  const [sellPreset, setSellPreset] = useState<SellPreset | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [rememberedEmail, setRememberedEmail] = useState('');
  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    loadStoredJson<UserProfile>(STORAGE_KEYS.profile, DEFAULT_USER_PROFILE)
  );
  const [notificationPrefs, setNotificationPrefs] =
    useState<NotificationPreferences>(() =>
      loadStoredJson<NotificationPreferences>(
        STORAGE_KEYS.notifications,
        DEFAULT_NOTIFICATIONS
      )
    );
  const [walletBalance, setWalletBalance] = useState<number>(() =>
    loadStoredJson<number>(STORAGE_KEYS.walletBalance, 0)
  );
  const [walletTransactions, setWalletTransactions] = useState<
    WalletTransaction[]
  >(() =>
    loadStoredJson<WalletTransaction[]>(STORAGE_KEYS.walletTransactions, [])
  );
  const [toast, setToast] = useState<ToastData | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const publishedListings = useMemo(
    () => listings.filter((item) => publishedIds.includes(item.id)),
    [listings, publishedIds]
  );

  const favoriteListings = useMemo(
    () => listings.filter((item) => favorites.includes(item.id)),
    [listings, favorites]
  );

  const showToast = useCallback((title: string, desc: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), title, desc });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    saveStoredJson(STORAGE_KEYS.notifications, notificationPrefs);
  }, [notificationPrefs]);

  useEffect(() => {
    saveStoredJson(STORAGE_KEYS.walletBalance, walletBalance);
  }, [walletBalance]);

  useEffect(() => {
    saveStoredJson(STORAGE_KEYS.walletTransactions, walletTransactions);
  }, [walletTransactions]);

  function navigateTo(view: AppView) {
    if (
      view !== 'auth' &&
      view !== 'car-detail' &&
      view !== 'part-detail' &&
      view !== 'sell' &&
      view !== 'profile'
    ) {
      setLastMainView(view);
      setShowFavoritesOnly(false);
    }
    if (view === 'cars') {
      setCarsFilter(null);
    }
    if (view === 'sell') {
      setSellPreset(null);
    }
    if (view === 'profile') {
      setProfileInitialTab('dados');
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleOpenProfileTab(tab: ProfileTab) {
    setProfileInitialTab(tab);
    setActiveView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleBackToLastMain() {
    setActiveView(lastMainView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleOpenLista10Cars() {
    setCarsFilter({ lista10Only: true });
    setLastMainView('cars');
    setShowFavoritesOnly(false);
    setActiveView('cars');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Filtro aplicado', 'Exibindo carros participantes do Lista 10.');
  }

  function handleOpenCarsWithSearch(query: string, body?: string) {
    setCarsFilter({ query, body });
    setLastMainView('cars');
    setShowFavoritesOnly(false);
    setActiveView('cars');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleStartSellWithPreset(preset: SellPreset) {
    setSellPreset(preset);
    setActiveView('sell');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handlePublishListing(newListing: Listing, planLabel: string) {
    setListings((prev) => [newListing, ...prev]);
    setPublishedIds((prev) => [newListing.id, ...prev]);
    setSellPreset(null);
    setSelectedItem(newListing);
    setLastMainView(newListing.category === 'carros' ? 'cars' : 'parts');
    setActiveView(
      newListing.category === 'carros' ? 'car-detail' : 'part-detail'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      'Anúncio publicado!',
      `"${newListing.title}" já está ativo no catálogo (${planLabel}).`
    );
  }

  function handleAuthSuccess(
    user: AuthUser,
    messageTitle: string,
    messageDesc: string
  ) {
    setCurrentUser(user);
    setActiveView(lastMainView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(messageTitle, messageDesc);
  }

  function handleLogout() {
    setCurrentUser(null);
    setActiveView('home');
    setLastMainView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Sessão encerrada', 'Você saiu da sua conta nesta sessão.');
  }

  function handleSaveProfile(next: UserProfile) {
    const saved = saveStoredJson(STORAGE_KEYS.profile, next);
    setUserProfile(next);
    if (!saved) {
      showToast(
        'Armazenamento do navegador cheio',
        'A alteração vale nesta sessão, mas não pôde ser salva (tente uma foto menor).'
      );
    }
  }

  function handleAddWalletFunds(amount: number) {
    const nowLabel = new Date().toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    setWalletBalance((prev) => Number((prev + amount).toFixed(2)));
    setWalletTransactions((prev) => [
      {
        id: `${Date.now()}`,
        label: 'Recarga simulada via PIX',
        amount,
        dateText: nowLabel,
      },
      ...prev,
    ]);
    showToast(
      'Saldo simulado adicionado!',
      `Recarga de R$ ${amount.toFixed(2).replace('.', ',')} registrada na carteira demo.`
    );
  }

  function handleToggleFavorite(id: number) {
    const target = listings.find((item) => item.id === id);
    setFavorites((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        showToast(
          'Removido dos favoritos',
          target ? `"${target.title}" saiu da sua lista.` : 'Item removido.'
        );
        return prev.filter((favId) => favId !== id);
      }
      showToast(
        'Salvo nos favoritos!',
        target
          ? `"${target.title}" foi salvo para você acompanhar.`
          : 'Item salvo.'
      );
      return [...prev, id];
    });
  }

  function handleOpenDetail(item: Listing) {
    setSelectedItem(item);
    setActiveView(item.category === 'carros' ? 'car-detail' : 'part-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleOpenFavorites() {
    if (favorites.length === 0) {
      showToast(
        'Nenhum favorito ainda',
        'Clique no coração de um anúncio para salvar e acompanhar aqui.'
      );
      return;
    }
    setShowFavoritesOnly(true);
    setActiveView('home');
    setLastMainView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleNewsletterSubmit(email: string) {
    showToast(
      'Inscrição confirmada!',
      `Você receberá em ${email} as melhores ofertas abaixo da FIPE e da Lista 10.`
    );
  }

  const hideChrome = activeView === 'auth';

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-ink">
      {!hideChrome && (
        <Header
          activeView={activeView}
          favoritesCount={favorites.length}
          showFavoritesOnly={showFavoritesOnly}
          userProfile={userProfile}
          onNavigate={navigateTo}
          onOpenFavorites={handleOpenFavorites}
          onOpenProfile={() => handleOpenProfileTab('dados')}
        />
      )}

      <main className="flex-1 w-full">
        {activeView === 'home' && (
          <HomePage
            listings={listings}
            favorites={favorites}
            showFavoritesOnly={showFavoritesOnly}
            onExitFavorites={() => setShowFavoritesOnly(false)}
            onToggleFavorite={handleToggleFavorite}
            onOpenDetail={handleOpenDetail}
            onNavigate={navigateTo}
            onOpenLista10Cars={handleOpenLista10Cars}
            onOpenCarsWithSearch={handleOpenCarsWithSearch}
            onOpenVideo={setActiveVideo}
          />
        )}

        {activeView === 'cars' && (
          <CarsPage
            listings={listings}
            favorites={favorites}
            initialFilter={carsFilter}
            onClearHandoff={() => setCarsFilter(null)}
            onToggleFavorite={handleToggleFavorite}
            onOpenDetail={handleOpenDetail}
          />
        )}

        {activeView === 'parts' && (
          <PartsPage
            listings={listings}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenDetail={handleOpenDetail}
          />
        )}

        {activeView === 'car-detail' && selectedItem && (
          <CarDetailPage
            key={selectedItem.id}
            item={selectedItem}
            allListings={listings}
            isFavorite={favorites.includes(selectedItem.id)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenDetail={handleOpenDetail}
            onNavigate={navigateTo}
            onBack={handleBackToLastMain}
            onNotify={showToast}
          />
        )}

        {activeView === 'part-detail' && selectedItem && (
          <PartDetailPage
            key={selectedItem.id}
            item={selectedItem}
            allListings={listings}
            isFavorite={favorites.includes(selectedItem.id)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenDetail={handleOpenDetail}
            onNavigate={navigateTo}
            onBack={handleBackToLastMain}
            onNotify={showToast}
          />
        )}

        {(activeView === 'car-detail' || activeView === 'part-detail') &&
          !selectedItem && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
              <div className="bg-white border border-slate-200 rounded-3xl p-8 clean-shadow max-w-lg space-y-4">
                <h1 className="font-display font-extrabold text-xl text-brand-ink">
                  Nenhum anúncio selecionado
                </h1>
                <p className="text-sm text-slate-600">
                  Volte para o catálogo para escolher um carro ou peça.
                </p>
                <button
                  type="button"
                  onClick={handleBackToLastMain}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-ink text-white text-sm font-bold hover:bg-slate-800 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Voltar</span>
                </button>
              </div>
            </div>
          )}

        {activeView === 'sell' && (
          <SellPage
            initialPreset={sellPreset}
            profile={userProfile}
            walletBalance={walletBalance}
            walletTransactions={walletTransactions}
            publishedListings={publishedListings}
            favoritesCount={favorites.length}
            favorites={favorites}
            onClearPreset={() => setSellPreset(null)}
            onPublish={handlePublishListing}
            onSaveProfile={handleSaveProfile}
            onAddWalletFunds={handleAddWalletFunds}
            onToggleFavorite={handleToggleFavorite}
            onOpenDetail={handleOpenDetail}
            onOpenSalvos={() => handleOpenProfileTab('salvos')}
            onNavigate={navigateTo}
            onCancel={handleBackToLastMain}
            onNotify={showToast}
          />
        )}

        {activeView === 'lista10' && (
          <Lista10Page
            listings={listings}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenDetail={handleOpenDetail}
            onOpenLista10Cars={handleOpenLista10Cars}
            onStartSellWithPreset={handleStartSellWithPreset}
            onNotify={showToast}
          />
        )}

        {activeView === 'profile' && (
          <ProfilePage
            profile={userProfile}
            notificationPrefs={notificationPrefs}
            favoriteListings={favoriteListings}
            favorites={favorites}
            initialTab={profileInitialTab}
            onSaveProfile={handleSaveProfile}
            onSaveNotifications={setNotificationPrefs}
            onToggleFavorite={handleToggleFavorite}
            onOpenDetail={handleOpenDetail}
            onNavigate={navigateTo}
            onNotify={showToast}
          />
        )}

        {activeView === 'auth' && (
          <AuthPage
            currentUser={currentUser}
            rememberedEmail={rememberedEmail}
            favoritesCount={favorites.length}
            publishedCount={publishedIds.length}
            onRememberEmail={setRememberedEmail}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
            onBack={handleBackToLastMain}
            onNavigate={navigateTo}
            onOpenFavorites={handleOpenFavorites}
            onNotify={showToast}
          />
        )}

        {activeView === 'motos' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
            <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 clean-shadow max-w-2xl space-y-4">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-brand-orangeLight text-brand-orange">
                Em breve
              </span>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-ink">
                Motos à venda
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                O catálogo dedicado de motos está sendo preparado.
              </p>
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-ink text-white text-sm font-bold hover:bg-slate-800 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Voltar para o início</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {!hideChrome && (
        <Footer
          onNavigate={navigateTo}
          onNewsletterSubmit={handleNewsletterSubmit}
        />
      )}

      <VideoModal
        video={activeVideo}
        onClose={() => setActiveVideo(null)}
        onOpenLista10={() => navigateTo('lista10')}
        onExploreCars={() => navigateTo('cars')}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default App;