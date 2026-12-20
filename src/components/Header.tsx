import { useState } from 'react';
import {
  Bike,
  Bookmark,
  Car,
  Flame,
  Home,
  type LucideIcon,
  Menu,
  Tag,
  Wrench,
  X,
} from 'lucide-react';
import type { AppView } from '../types/listing';
import { getUserInitials, type UserProfile } from '../types/user';

interface HeaderProps {
  activeView: AppView;
  favoritesCount: number;
  showFavoritesOnly: boolean;
  userProfile: UserProfile;
  onNavigate: (view: AppView) => void;
  onOpenFavorites: () => void;
  onOpenProfile: () => void;
}

interface NavItem {
  view: AppView;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { view: 'home', label: 'Início', icon: Home },
  { view: 'cars', label: 'Carros', icon: Car },
  { view: 'motos', label: 'Motos', icon: Bike },
  { view: 'parts', label: 'Peças', icon: Wrench },
  { view: 'sell', label: 'Vender', icon: Tag },
  { view: 'lista10', label: 'Lista 10', icon: Flame },
];

function isNavItemActive(
  target: AppView,
  activeView: AppView,
  showFavoritesOnly: boolean
): boolean {
  if (target === 'home') {
    return activeView === 'home' && !showFavoritesOnly;
  }
  if (target === 'cars') {
    return activeView === 'cars' || activeView === 'car-detail';
  }
  if (target === 'parts') {
    return activeView === 'parts' || activeView === 'part-detail';
  }
  return activeView === target;
}

export function Header({
  activeView,
  favoritesCount,
  showFavoritesOnly,
  userProfile,
  onNavigate,
  onOpenFavorites,
  onOpenProfile,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isFavoritesActive = activeView === 'home' && showFavoritesOnly;
  const isProfileActive = activeView === 'profile';
  const avatarInitials = getUserInitials(userProfile);
  const avatarFirstName = userProfile.firstName.trim() || 'Perfil';

  function handleNavClick(view: AppView) {
    setMobileMenuOpen(false);
    onNavigate(view);
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Logo gogarage */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="inline-flex items-center gap-2 shrink-0"
          aria-label="Ir para a página inicial"
        >
          <span className="w-8 h-8 rounded-lg bg-brand-orange text-white font-display font-extrabold text-sm inline-flex items-center justify-center shadow-sm">
            go
          </span>
          <span className="font-display font-extrabold text-xl tracking-tight text-brand-ink">
            go<span className="text-brand-orange">garage</span>
          </span>
        </button>

        {/* Navegação central desktop */}
        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_ITEMS.map(({ view, label, icon: Icon }) => {
            const active = isNavItemActive(
              view,
              activeView,
              showFavoritesOnly
            );
            return (
              <button
                key={view}
                type="button"
                onClick={() => handleNavClick(view)}
                aria-current={active ? 'page' : undefined}
                className={`group relative h-10 px-3 rounded-xl text-sm font-normal inline-flex items-center gap-1.5 whitespace-nowrap transition ${
                  active
                    ? 'bg-brand-orangeLight text-brand-orange'
                    : 'text-slate-600 hover:text-brand-ink hover:bg-slate-100'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition ${
                    active
                      ? 'text-brand-orange'
                      : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <span>{label}</span>
                {active && (
                  <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-brand-orange" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Ações direita */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenFavorites();
            }}
            aria-label="Abrir favoritos"
            aria-current={isFavoritesActive ? 'page' : undefined}
            className={`relative h-10 w-10 rounded-xl border inline-flex items-center justify-center transition ${
              isFavoritesActive
                ? 'border-orange-200 bg-brand-orangeLight text-brand-orange'
                : 'border-slate-200 bg-white hover:border-orange-200 hover:bg-brand-orangeLight text-slate-500 hover:text-brand-orange'
            }`}
          >
            <Bookmark
              className={`w-4 h-4 transition ${
                isFavoritesActive ? 'text-brand-orange fill-current' : ''
              }`}
            />
            {favoritesCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-orange text-white text-[10px] font-extrabold inline-flex items-center justify-center shadow-sm ring-2 ring-white">
                {favoritesCount}
              </span>
            )}
            {isFavoritesActive && (
              <span className="hidden lg:block absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-brand-orange" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenProfile();
            }}
            aria-label="Abrir meu perfil"
            aria-current={isProfileActive ? 'page' : undefined}
            className={`relative h-10 pl-1.5 pr-1.5 sm:pr-3.5 rounded-full border inline-flex items-center gap-2 transition ${
              isProfileActive
                ? 'border-brand-orange bg-brand-orangeLight text-brand-orange'
                : 'border-slate-200 bg-white hover:border-slate-300 text-brand-ink'
            }`}
          >
            <span className="w-7 h-7 rounded-full bg-brand-orange text-white font-display font-extrabold text-xs inline-flex items-center justify-center overflow-hidden shrink-0">
              {userProfile.avatarUrl ? (
                <img
                  src={userProfile.avatarUrl}
                  alt={avatarFirstName}
                  className="w-full h-full object-cover"
                />
              ) : (
                avatarInitials
              )}
            </span>
            <span className="hidden sm:inline text-xs font-bold max-w-[96px] truncate">
              {avatarFirstName}
            </span>
            {isProfileActive && (
              <span className="hidden lg:block absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-brand-orange" />
            )}
          </button>

          {/* Botão menu mobile */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden h-10 w-10 rounded-xl border border-slate-200 bg-white text-slate-700 inline-flex items-center justify-center transition"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200/80 bg-white px-4 py-3 space-y-1.5 shadow-lg">
          {NAV_ITEMS.map(({ view, label, icon: Icon }) => {
            const active = isNavItemActive(
              view,
              activeView,
              showFavoritesOnly
            );
            return (
              <button
                key={view}
                type="button"
                onClick={() => handleNavClick(view)}
                aria-current={active ? 'page' : undefined}
                className={`w-full h-11 px-3.5 rounded-xl text-sm font-normal flex items-center gap-2.5 transition ${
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

          <div className="pt-2 mt-2 border-t border-slate-100">
            <div className="pt-2 mt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenProfile();
              }}
              aria-current={isProfileActive ? 'page' : undefined}
              className={`w-full h-11 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 transition ${
                isProfileActive
                  ? 'border-orange-200 bg-brand-orangeLight text-brand-orange'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-brand-orange text-white font-display font-extrabold text-[10px] inline-flex items-center justify-center overflow-hidden shrink-0">
                {userProfile.avatarUrl ? (
                  <img
                    src={userProfile.avatarUrl}
                    alt={avatarFirstName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  avatarInitials
                )}
              </span>
              <span>Meu perfil · {avatarFirstName}</span>
            </button>
          </div>
          </div>
        </div>
      )}
    </header>
  );
}