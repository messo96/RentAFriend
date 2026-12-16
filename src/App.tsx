import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Companion } from './types';
import { Navbar } from './components/Navbar';
import { ExploreView } from './components/ExploreView';
import { CompanionDetailModal } from './components/CompanionDetailModal';
import { BookingsView } from './components/BookingsView';
import { OnboardingView } from './components/OnboardingView';
import { SafetyView } from './components/SafetyView';
import { AuthModal } from './components/AuthModal';
import { ToastContainer } from './components/Toast';

function AppShell() {
  const { activeTab, setActiveTab, companions } = useApp();
  const [selectedCompanionId, setSelectedCompanionId] = useState<string | null>(null);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const selectedCompanion: Companion | null =
    companions.find((c) => c.id === selectedCompanionId) ?? null;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar
        onSelectFavoritesFilter={() => {
          setOnlyFavorites((prev) => !prev);
        }}
      />

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 md:pb-14 lg:px-8">
        {activeTab === 'explore' && (
          <ExploreView
            onOpenCompanion={(c) => setSelectedCompanionId(c.id)}
            onlyFavorites={onlyFavorites}
            setOnlyFavorites={setOnlyFavorites}
          />
        )}
        {activeTab === 'bookings' && <BookingsView />}
        {activeTab === 'safety' && <SafetyView />}
        {activeTab === 'onboarding' && <OnboardingView />}
      </main>

      <footer className="hidden border-t border-border-warm bg-surface/60 py-8 md:block">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-muted lg:px-8">
          <p>
            <strong className="font-serif text-sm text-ink">Accanto</strong> — Compagnia platonica
            verificata per cinema, ristoranti, mostre e tempo libero.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab('safety')}
              className="hover:text-sage"
            >
              Garanzia Uscita Serena
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('onboarding')}
              className="hover:text-sage"
            >
              Diventa Companion
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className="hover:text-sage"
            >
              Centro Rimborsi
            </button>
          </div>
        </div>
      </footer>

      {selectedCompanion && (
        <CompanionDetailModal
          companion={selectedCompanion}
          onClose={() => setSelectedCompanionId(null)}
          onGoToBookings={() => setActiveTab('bookings')}
        />
      )}

      <AuthModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
