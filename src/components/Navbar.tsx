import {
  CalendarCheck,
  Compass,
  Heart,
  LogIn,
  LogOut,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppTab } from '../types';

export function Navbar({
  onSelectFavoritesFilter,
}: {
  onSelectFavoritesFilter?: () => void;
}) {
  const {
    activeTab,
    setActiveTab,
    bookings,
    favorites,
    user,
    openAuthModal,
    signOutUser,
  } = useApp();

  const activeBookingsCount = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'refund_requested',
  ).length;

  const navItems: { id: AppTab; label: string; mobileLabel: string; badge?: number }[] = [
    { id: 'explore', label: 'Esplora', mobileLabel: 'Esplora' },
    {
      id: 'bookings',
      label: 'Le mie uscite',
      mobileLabel: 'Uscite',
      badge: activeBookingsCount > 0 ? activeBookingsCount : undefined,
    },
    { id: 'safety', label: 'Sicurezza & Rimborsi', mobileLabel: 'Sicurezza' },
  ];

  const userDisplay =
    user?.displayName?.trim() || user?.email?.split('@')[0] || 'Profilo';
  const userInitial = userDisplay.charAt(0).toUpperCase();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border-warm bg-canvas/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className="group flex items-center gap-2.5 text-left focus:outline-none"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sage text-white shadow-sm transition-transform group-hover:scale-[1.03]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="flex flex-col">
              <span className="font-serif text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                Accanto
              </span>
              <span className="hidden text-[11px] font-medium tracking-wide text-muted sm:block">
                Compagnia verificata per le tue uscite
              </span>
            </span>
          </button>

          <nav className="hidden items-center gap-1.5 md:flex">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-sage-soft text-sage font-semibold'
                      : 'text-muted hover:bg-subtle hover:text-ink'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-semibold text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('explore');
                onSelectFavoritesFilter?.();
              }}
              aria-label="Mostra preferiti"
              className="flex items-center gap-1.5 rounded-full border border-border-warm bg-surface px-3 py-2 text-xs font-semibold text-ink transition hover:border-sage/40 hover:bg-sage-soft/50 sm:text-sm"
            >
              <Heart
                className={`h-4 w-4 ${
                  favorites.length > 0 ? 'fill-terracotta text-terracotta' : 'text-muted'
                }`}
              />
              <span className="hidden lg:inline">Preferiti</span>
              <span className="rounded-full bg-subtle px-1.5 py-0.5 text-[11px] text-muted">
                {favorites.length}
              </span>
            </button>

            {user ? (
              <div className="flex items-center gap-1.5 rounded-full border border-border-warm bg-surface py-1 pl-1.5 pr-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sage-soft text-xs font-bold text-sage">
                  {userInitial}
                </span>
                <span className="hidden max-w-24 truncate text-xs font-semibold text-ink sm:inline">
                  {userDisplay}
                </span>
                <button
                  type="button"
                  onClick={() => signOutUser()}
                  aria-label="Esci dall'account"
                  title="Esci"
                  className="rounded-full p-1 text-muted transition hover:bg-subtle hover:text-terracotta"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="inline-flex items-center gap-1.5 rounded-full border border-sage/35 bg-surface px-3.5 py-2 text-xs font-semibold text-sage transition hover:bg-sage-soft sm:text-sm"
              >
                <LogIn className="h-4 w-4" />
                <span>Accedi</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('onboarding')}
              className={`hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition md:inline-flex ${
                activeTab === 'onboarding'
                  ? 'bg-ink text-white'
                  : 'bg-sage text-white shadow-sm hover:bg-sage-hover'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              <span>Diventa Companion</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        aria-label="Navigazione mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border-warm bg-surface/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className={`flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-semibold transition ${
              activeTab === 'explore' ? 'bg-sage-soft text-sage' : 'text-muted'
            }`}
          >
            <Compass className="h-5 w-5" />
            <span>Esplora</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bookings')}
            className={`relative flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-semibold transition ${
              activeTab === 'bookings' ? 'bg-sage-soft text-sage' : 'text-muted'
            }`}
          >
            <div className="relative">
              <CalendarCheck className="h-5 w-5" />
              {activeBookingsCount > 0 && (
                <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-white">
                  {activeBookingsCount}
                </span>
              )}
            </div>
            <span>Uscite</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('safety')}
            className={`flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-semibold transition ${
              activeTab === 'safety' ? 'bg-sage-soft text-sage' : 'text-muted'
            }`}
          >
            <ShieldCheck className="h-5 w-5" />
            <span>Sicurezza</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('onboarding')}
            className={`flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-semibold transition ${
              activeTab === 'onboarding' ? 'bg-sage-soft text-sage' : 'text-muted'
            }`}
          >
            <UserPlus className="h-5 w-5" />
            <span>Lavora</span>
          </button>
        </div>
      </nav>
    </>
  );
}
