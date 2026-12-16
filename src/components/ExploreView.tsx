import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Undo2,
  X,
} from 'lucide-react';
import { CATEGORIES, ITALIAN_CITIES } from '../data/categories';
import { useApp } from '../context/AppContext';
import { ActivityCategory, Companion } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { CompanionCard } from './CompanionCard';
import { resolveAssetUrl } from '../utils/assetUrl';

interface ExploreViewProps {
  onOpenCompanion: (companion: Companion) => void;
  onlyFavorites: boolean;
  setOnlyFavorites: (val: boolean) => void;
}

type SortOption = 'recommended' | 'price_asc' | 'rating_desc' | 'reviews_desc';

export function ExploreView({
  onOpenCompanion,
  onlyFavorites,
  setOnlyFavorites,
}: ExploreViewProps) {
  const { companions, favorites, toggleFavorite, setActiveTab } = useApp();

  const [selectedCity, setSelectedCity] = useState<string>('Tutte le città');
  const [selectedCategory, setSelectedCategory] = useState<ActivityCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyAvailableToday, setOnlyAvailableToday] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(60);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  const filteredCompanions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = companions.filter((c) => {
      if (selectedCity !== 'Tutte le città' && c.city !== selectedCity) return false;
      if (selectedCategory !== 'all' && !c.categories.includes(selectedCategory)) return false;
      if (onlyAvailableToday && !c.availableToday) return false;
      if (onlyVerified && c.verificationStatus !== 'verified') return false;
      if (onlyFavorites && !favorites.includes(c.id)) return false;
      if (c.hourlyRate > maxPrice) return false;

      if (query) {
        const haystack = [
          c.firstName,
          c.city,
          c.neighborhood,
          c.tagline,
          c.bio,
          ...c.interests,
          ...c.packages.map((p) => p.title),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.hourlyRate - b.hourlyRate;
      if (sortBy === 'rating_desc') return b.rating - a.rating;
      if (sortBy === 'reviews_desc') return b.reviewCount - a.reviewCount;
      // recommended: verified first, available today, rating
      if (a.verificationStatus !== b.verificationStatus) {
        return a.verificationStatus === 'verified' ? -1 : 1;
      }
      if (a.availableToday !== b.availableToday) return a.availableToday ? -1 : 1;
      return b.rating - a.rating;
    });
  }, [
    companions,
    selectedCity,
    selectedCategory,
    searchQuery,
    onlyAvailableToday,
    onlyVerified,
    onlyFavorites,
    favorites,
    maxPrice,
    sortBy,
  ]);

  const hasActiveFilters =
    selectedCity !== 'Tutte le città' ||
    selectedCategory !== 'all' ||
    searchQuery.trim() !== '' ||
    onlyAvailableToday ||
    onlyVerified ||
    onlyFavorites ||
    maxPrice < 60;

  const resetFilters = () => {
    setSelectedCity('Tutte le città');
    setSelectedCategory('all');
    setSearchQuery('');
    setOnlyAvailableToday(false);
    setOnlyVerified(false);
    setOnlyFavorites(false);
    setMaxPrice(60);
    setSortBy('recommended');
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('catalogo-companion');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[2rem] border border-border-warm bg-surface p-6 shadow-warm sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-sage-soft px-3.5 py-1.5 text-xs font-semibold text-sage">
              <ShieldCheck className="h-4 w-4" />
              <span>100% Compagnia Platonica · Identità verificate</span>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-5xl">
              Non rinunciare a un film o a una cena{' '}
              <span className="italic text-sage">solo perché sei senza compagnia.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              Scegli la persona più affine per un cinema, un ristorante, una mostra o una
              passeggiata. Tariffe chiare, recensioni reali, documenti verificati e{' '}
              <strong className="font-semibold text-ink">rimborso garantito</strong> se
              l’uscita non va come sperato.
            </p>

            {/* Integrated Search Bar (Just Eat style for companions) */}
            <div className="mt-6 rounded-2xl border border-border-warm bg-canvas p-2.5 shadow-sm">
              <div className="grid gap-2 sm:grid-cols-12">
                <div className="relative sm:col-span-4">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sage" />
                  <select
                    aria-label="Seleziona città"
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="h-11 w-full appearance-none rounded-xl border border-border-warm bg-surface pl-9 pr-8 text-sm font-medium text-ink focus:border-sage focus:outline-none"
                  >
                    {ITALIAN_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative sm:col-span-4">
                  <Sparkles className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-terracotta" />
                  <select
                    aria-label="Seleziona attività"
                    value={selectedCategory}
                    onChange={(e) =>
                      setSelectedCategory(e.target.value as ActivityCategory | 'all')
                    }
                    className="h-11 w-full appearance-none rounded-xl border border-border-warm bg-surface pl-9 pr-8 text-sm font-medium text-ink focus:border-sage focus:outline-none"
                  >
                    <option value="all">Tutte le uscite</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative sm:col-span-4">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Nome, hobby, quartiere..."
                    className="h-11 w-full rounded-xl border border-border-warm bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-muted/70 focus:border-sage focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                    Documenti controllati
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                    Solo luoghi pubblici
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Undo2 className="h-3.5 w-3.5 text-sage" />
                    Garanzia rimborso
                  </span>
                </div>

                <button
                  type="button"
                  onClick={scrollToCatalog}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sage px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sage-hover sm:w-auto"
                >
                  <span>Trova compagnia</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-border-warm bg-subtle">
              <img
                src={resolveAssetUrl('/images/hero-outing.png')}
                alt="Due persone sorridenti che chiacchierano davanti a un caffè in un bistrot italiano"
                className="aspect-[16/10] w-full object-cover lg:aspect-[4/3]"
              />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-2xl border border-white/40 bg-surface/92 px-4 py-3 shadow-warm backdrop-blur-md">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage">
                    <Star className="h-4 w-4 fill-amber-star text-amber-star" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink">4,9 / 5 soddisfazione media</p>
                    <p className="text-[11px] text-muted">
                      Oltre 250 uscite serene questo mese
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('safety')}
                  className="shrink-0 rounded-full bg-subtle px-3 py-1.5 text-[11px] font-semibold text-ink transition hover:bg-sage-soft hover:text-sage"
                >
                  Come tutela
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Activity Category Chips */}
      <section id="catalogo-companion" className="scroll-mt-24 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Cosa ti va di fare oggi?
            </h2>
            <p className="mt-1 text-sm text-muted">
              Filtra per tipo di uscita, città e tariffa oraria trasparente.
            </p>
          </div>
        </div>

        <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
              selectedCategory === 'all'
                ? 'border-sage bg-sage text-white shadow-sm'
                : 'border-border-warm bg-surface text-ink hover:border-sage/40 hover:bg-sage-soft/50'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Tutte</span>
          </button>

          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                  active
                    ? 'border-sage bg-sage text-white shadow-sm'
                    : 'border-border-warm bg-surface text-ink hover:border-sage/40 hover:bg-sage-soft/50'
                }`}
              >
                <CategoryIcon category={cat.id} className="h-4 w-4" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Secondary Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-warm bg-surface px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filtri:
            </span>

            <button
              type="button"
              onClick={() => setOnlyAvailableToday((v) => !v)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                onlyAvailableToday
                  ? 'bg-sage-soft text-sage ring-1 ring-sage/30'
                  : 'bg-subtle text-muted hover:text-ink'
              }`}
            >
              Disponibile oggi
            </button>

            <button
              type="button"
              onClick={() => setOnlyVerified((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                onlyVerified
                  ? 'bg-sage-soft text-sage ring-1 ring-sage/30'
                  : 'bg-subtle text-muted hover:text-ink'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Solo verificati
            </button>

            <button
              type="button"
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                onlyFavorites
                  ? 'bg-terracotta-soft text-terracotta ring-1 ring-terracotta/30'
                  : 'bg-subtle text-muted hover:text-ink'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-terracotta' : ''}`} />
              Preferiti ({favorites.length})
            </button>

            <label className="ml-1 flex items-center gap-2 rounded-full bg-subtle px-3 py-1 text-xs font-medium text-ink">
              <span className="text-muted">Max €/h:</span>
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="bg-transparent font-semibold text-ink focus:outline-none"
              >
                <option value={20}>Fino a €20</option>
                <option value={25}>Fino a €25</option>
                <option value={30}>Fino a €30</option>
                <option value={60}>Qualsiasi</option>
              </select>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-muted">
              <strong className="text-ink">{filteredCompanions.length}</strong>{' '}
              {filteredCompanions.length === 1 ? 'persona trovata' : 'persone trovate'}
            </span>

            <select
              aria-label="Ordina risultati"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink focus:border-sage focus:outline-none"
            >
              <option value="recommended">Consigliati</option>
              <option value="price_asc">Prezzo crescente</option>
              <option value="rating_desc">Valutazione più alta</option>
              <option value="reviews_desc">Più recensioni</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-terracotta hover:bg-terracotta-soft"
              >
                <X className="h-3.5 w-3.5" />
                Azzera
              </button>
            )}
          </div>
        </div>

        {/* Companions Grid */}
        {filteredCompanions.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-warm bg-surface px-6 py-14 text-center">
            <p className="font-serif text-xl font-semibold text-ink">
              Nessun companion corrisponde ai filtri attuali
            </p>
            <p className="mt-2 text-sm text-muted">
              Prova a cambiare città, alzare il budget orario o esplorare tutte le attività.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-sage px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sage-hover"
            >
              Mostra tutte le persone disponibili
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCompanions.map((companion) => (
              <CompanionCard
                key={companion.id}
                companion={companion}
                isFavorite={favorites.includes(companion.id)}
                onToggleFavorite={toggleFavorite}
                onSelect={onOpenCompanion}
              />
            ))}
          </div>
        )}
      </section>

      {/* How It Works & Trust Strip */}
      <section className="rounded-[2rem] border border-border-warm bg-surface p-6 shadow-warm sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-sage">
              Come funziona Accanto
            </span>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Semplice come ordinare una cena, sicuro come un servizio certificato
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('onboarding')}
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-sage hover:underline sm:self-auto"
          >
            Vuoi candidarti come Companion? <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-canvas p-5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-sage text-sm font-bold text-white">
              1
            </span>
            <h3 className="mt-3 font-serif text-lg font-semibold text-ink">
              Scegli persona e pacchetto
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Confronta foto, recensioni verificate, interessi e prezzi trasparenti (a pacchetto o
              all’ora) prima di prenotare.
            </p>
          </div>

          <div className="rounded-2xl bg-canvas p-5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-sage text-sm font-bold text-white">
              2
            </span>
            <h3 className="mt-3 font-serif text-lg font-semibold text-ink">
              Incontro in luogo pubblico
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Indichi cinema, ristorante o caffè pubblico. Ogni companion ha superato il controllo
              documenti e selfie d’identità.
            </p>
          </div>

          <div className="rounded-2xl bg-canvas p-5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-terracotta text-sm font-bold text-white">
              3
            </span>
            <h3 className="mt-3 font-serif text-lg font-semibold text-ink">
              Garanzia Uscita Serena
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              L’importo resta protetto fino al termine dell’uscita. Se qualcosa non va come sperato,
              puoi chiedere il rimborso con un clic.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
