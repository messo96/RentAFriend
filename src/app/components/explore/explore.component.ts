import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CATEGORIES, ITALIAN_CITIES } from '../../data/categories';
import { ActivityCategory } from '../../models/types';
import { AppStateService } from '../../services/app-state.service';
import { resolveAssetUrl } from '../../utils/asset-url';
import { CompanionCardComponent } from '../companion-card/companion-card.component';
import { IconComponent, IconName } from '../icon/icon.component';

type SortOption = 'recommended' | 'price_asc' | 'rating_desc' | 'reviews_desc';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [FormsModule, CompanionCardComponent, IconComponent],
  template: `
    <!-- Full-bleed stone hero band -->
    <section class="hero-band">
      <div class="container hero-grid">
        <div class="hero-copy">
          <h1 class="serif hero-title">
            Qualcuno con cui andare al cinema, a cena o a una mostra.
          </h1>
          <p class="hero-sub">
            Scegli una persona verificata nella tua città per uscire in compagnia in modo
            semplice, chiaro e senza imbarazzi. Prezzi trasparenti, recensioni reali e
            rimborso garantito se qualcosa non va.
          </p>

          <form class="search-bar" (ngSubmit)="scrollToCatalog()">
            <label class="search-seg">
              <span class="seg-label">Città</span>
              <select
                aria-label="Seleziona città"
                class="seg-input"
                [ngModel]="selectedCity()"
                (ngModelChange)="selectedCity.set($event)"
                name="city"
              >
                @for (city of cities; track city) {
                  <option [value]="city">{{ city }}</option>
                }
              </select>
            </label>

            <span class="seg-divider"></span>

            <label class="search-seg">
              <span class="seg-label">Attività</span>
              <select
                aria-label="Seleziona attività"
                class="seg-input"
                [ngModel]="selectedCategory()"
                (ngModelChange)="selectedCategory.set($event)"
                name="category"
              >
                <option value="all">Tutte le uscite</option>
                @for (cat of categories; track cat.id) {
                  <option [value]="cat.id">{{ cat.label }}</option>
                }
              </select>
            </label>

            <span class="seg-divider"></span>

            <label class="search-seg seg-grow">
              <span class="seg-label">Cerca</span>
              <input
                type="text"
                class="seg-input"
                placeholder="Nome, quartiere o hobby..."
                [ngModel]="searchQuery()"
                (ngModelChange)="searchQuery.set($event)"
                name="query"
              />
            </label>

            <button type="submit" class="btn btn-primary search-submit">
              <app-icon name="search" [size]="15" />
              <span>Cerca</span>
            </button>
          </form>

          <p class="hero-trust-line">
            Documenti controllati all’iscrizione · Solo incontri in luoghi pubblici ·
            <button type="button" class="inline-link" (click)="state.setTab('safety')">
              Come funziona la tutela
            </button>
          </p>
        </div>

        <figure class="hero-media">
          <img
            [src]="heroImageUrl"
            alt="Due persone che chiacchierano sorridendo davanti a un caffè all'aperto"
            class="hero-img"
          />
          <figcaption class="hero-caption">
            Uscite reali tra persone comuni: caffè, cinema, mostre o una semplice passeggiata.
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- Category icon strip -->
    <section id="catalogo-companion" class="catalog-section">
      <div class="container">
        <div class="cat-strip no-scrollbar" role="tablist" aria-label="Categorie di uscita">
          <button
            type="button"
            class="cat-tab"
            [class.active]="selectedCategory() === 'all'"
            (click)="selectedCategory.set('all')"
          >
            <app-icon name="compass" [size]="18" />
            <span>Tutte</span>
          </button>

          @for (cat of categories; track cat.id) {
            <button
              type="button"
              class="cat-tab"
              [class.active]="selectedCategory() === cat.id"
              (click)="selectedCategory.set(cat.id)"
            >
              <app-icon [name]="asIcon(cat.id)" [size]="18" />
              <span>{{ cat.label }}</span>
            </button>
          }
        </div>

        <!-- Secondary filter bar -->
        <div class="filter-bar">
          <div class="filter-left">
            <label class="check-pill" [class.active]="onlyAvailableToday()">
              <input
                type="checkbox"
                [ngModel]="onlyAvailableToday()"
                (ngModelChange)="onlyAvailableToday.set($event)"
              />
              <span>Disponibile oggi</span>
            </label>

            <label class="check-pill" [class.active]="onlyVerified()">
              <input
                type="checkbox"
                [ngModel]="onlyVerified()"
                (ngModelChange)="onlyVerified.set($event)"
              />
              <span>Solo verificati</span>
            </label>

            <label class="check-pill" [class.active]="state.onlyFavoritesFilter()">
              <input
                type="checkbox"
                [ngModel]="state.onlyFavoritesFilter()"
                (ngModelChange)="state.onlyFavoritesFilter.set($event)"
              />
              <span>Preferiti ({{ state.favorites().length }})</span>
            </label>

            <label class="inline-select">
              <span>Max €/h</span>
              <select
                [ngModel]="maxPrice()"
                (ngModelChange)="maxPrice.set(+$event)"
                aria-label="Prezzo massimo orario"
              >
                <option [value]="20">Fino a 20 €</option>
                <option [value]="25">Fino a 25 €</option>
                <option [value]="30">Fino a 30 €</option>
                <option [value]="60">Qualsiasi</option>
              </select>
            </label>
          </div>

          <div class="filter-right">
            <span class="result-count">
              <strong>{{ filteredCompanions().length }}</strong>
              {{ filteredCompanions().length === 1 ? 'persona' : 'persone' }}
            </span>

            <select
              aria-label="Ordina risultati"
              class="sort-select"
              [ngModel]="sortBy()"
              (ngModelChange)="sortBy.set($event)"
            >
              <option value="recommended">Consigliati</option>
              <option value="price_asc">Prezzo crescente</option>
              <option value="rating_desc">Valutazione più alta</option>
              <option value="reviews_desc">Più recensioni</option>
            </select>

            @if (hasActiveFilters()) {
              <button type="button" class="reset-btn" (click)="resetFilters()">
                Azzera filtri
              </button>
            }
          </div>
        </div>

        <!-- Companion grid -->
        @if (filteredCompanions().length === 0) {
          <div class="empty-box">
            <p class="serif empty-title">Nessuna persona trovata con questi filtri</p>
            <p class="empty-sub">
              Prova a cambiare città, alzare il budget massimo o mostrare tutte le attività.
            </p>
            <button type="button" class="btn btn-dark" (click)="resetFilters()">
              Mostra tutti i profili
            </button>
          </div>
        } @else {
          <div class="cards-grid">
            @for (companion of filteredCompanions(); track companion.id) {
              <app-companion-card
                [companion]="companion"
                [isFavorite]="state.favorites().includes(companion.id)"
                (toggleFavorite)="state.toggleFavorite($event)"
                (selectCompanion)="state.openCompanion($event)"
              />
            }
          </div>
        }
      </div>
    </section>

    <!-- Editorial 3-step explanation -->
    <section class="how-band">
      <div class="container">
        <div class="how-head">
          <h2 class="serif how-title">Come funziona, in tre passi chiari</h2>
          <button
            type="button"
            class="how-link"
            (click)="state.setTab('onboarding')"
          >
            Vuoi candidarti come Companion? →
          </button>
        </div>

        <div class="how-grid">
          <div class="how-col">
            <span class="how-num">01</span>
            <h3>Scegli con chi uscire</h3>
            <p>
              Guarda foto, recensioni vere, lingue e prezzi chiari (a pacchetto o all’ora)
              prima di inviare qualsiasi richiesta.
            </p>
          </div>

          <div class="how-col">
            <span class="how-num">02</span>
            <h3>Ci si vede in un luogo pubblico</h3>
            <p>
              Indichi tu il cinema, la trattoria o il caffè. Chi accompagna ha caricato un
              documento d’identità valido e firmato il Codice Etico.
            </p>
          </div>

          <div class="how-col">
            <span class="how-num">03</span>
            <h3>Pagamento protetto e rimborso</h3>
            <p>
              La cifra resta bloccata fino alla fine dell’uscita. Se qualcosa va storto o
              l’incontro non rispetta gli accordi, puoi chiedere il rimborso.
            </p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .hero-band {
      background: var(--band);
      border-bottom: 1px solid var(--line);
      padding: 28px 0 34px;
    }

    @media (min-width: 900px) {
      .hero-band {
        padding: 44px 0 48px;
      }
    }

    .hero-grid {
      display: grid;
      gap: 28px;
      align-items: center;
    }

    @media (min-width: 960px) {
      .hero-grid {
        grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
        gap: 44px;
      }
    }

    .hero-title {
      margin: 0;
      font-size: clamp(28px, 4vw, 44px);
      font-weight: 500;
      line-height: 1.15;
      letter-spacing: -0.02em;
      color: var(--ink);
    }

    .hero-sub {
      margin: 14px 0 0;
      max-width: 56ch;
      font-size: 16px;
      line-height: 1.55;
      color: var(--ink-2);
    }

    /* Segmented search bar */
    .search-bar {
      margin-top: 24px;
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border: 1px solid var(--line-strong);
      border-radius: 12px;
      padding: 8px;
      gap: 6px;
      box-shadow: 0 2px 8px rgba(24, 22, 21, 0.04);
    }

    @media (min-width: 720px) {
      .search-bar {
        flex-direction: row;
        align-items: center;
        gap: 0;
        padding: 6px 6px 6px 14px;
      }
    }

    .search-seg {
      display: flex;
      flex-direction: column;
      padding: 4px 8px;
      min-width: 0;
    }

    @media (min-width: 720px) {
      .search-seg {
        padding: 2px 12px 2px 0;
      }
      .seg-grow {
        flex: 1;
        padding-left: 12px;
      }
    }

    .seg-label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--muted);
    }

    .seg-input {
      border: none;
      background: transparent;
      padding: 2px 0;
      font-size: 14px;
      font-weight: 500;
      color: var(--ink);
      width: 100%;
    }

    .seg-input:focus {
      outline: none;
    }

    .seg-divider {
      display: none;
    }

    @media (min-width: 720px) {
      .seg-divider {
        display: block;
        width: 1px;
        height: 28px;
        background: var(--line);
        margin-right: 12px;
      }
    }

    .search-submit {
      width: 100%;
      border-radius: 9px;
      padding: 11px 20px;
    }

    @media (min-width: 720px) {
      .search-submit {
        width: auto;
      }
    }

    .hero-trust-line {
      margin: 14px 0 0;
      font-size: 13px;
      color: var(--ink-2);
      line-height: 1.5;
    }

    .inline-link {
      background: transparent;
      border: none;
      padding: 0;
      color: var(--petrol);
      font-weight: 600;
      text-decoration: underline;
      text-underline-offset: 2px;
    }

    .hero-media {
      margin: 0;
    }

    .hero-img {
      width: 100%;
      aspect-ratio: 16 / 11;
      object-fit: cover;
      border-radius: 10px;
      border: 1px solid var(--line);
    }

    .hero-caption {
      margin-top: 8px;
      font-size: 12.5px;
      color: var(--muted);
    }

    /* Catalog */
    .catalog-section {
      padding-top: 18px;
      padding-bottom: 48px;
    }

    .cat-strip {
      display: flex;
      gap: 4px;
      overflow-x: auto;
      border-bottom: 1px solid var(--line);
    }

    @media (min-width: 960px) {
      .cat-strip {
        gap: 10px;
      }
    }

    .cat-tab {
      position: relative;
      flex-shrink: 0;
      background: transparent;
      border: none;
      padding: 10px 14px 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--muted);
      transition: color 0.15s ease;
    }

    .cat-tab:hover {
      color: var(--ink);
    }

    .cat-tab.active {
      color: var(--ink);
      font-weight: 600;
    }

    .cat-tab.active::after {
      content: '';
      position: absolute;
      left: 8px;
      right: 8px;
      bottom: 0;
      height: 2px;
      background: var(--ink);
    }

    /* Filter bar */
    .filter-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 0 20px;
    }

    .filter-left,
    .filter-right {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .check-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 6px 11px;
      font-size: 13px;
      font-weight: 500;
      color: var(--ink-2);
      cursor: pointer;
      background: var(--surface);
      user-select: none;
    }

    .check-pill input {
      accent-color: var(--terracotta);
      margin: 0;
    }

    .check-pill.active {
      border-color: var(--ink);
      color: var(--ink);
      background: var(--band);
    }

    .inline-select {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 5px 10px;
      font-size: 13px;
      color: var(--muted);
      background: var(--surface);
    }

    .inline-select select,
    .sort-select {
      border: none;
      background: transparent;
      font-size: 13px;
      font-weight: 600;
      color: var(--ink);
    }

    .sort-select {
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 6px 10px;
      background: var(--surface);
    }

    .inline-select select:focus,
    .sort-select:focus {
      outline: none;
    }

    .result-count {
      font-size: 13px;
      color: var(--muted);
    }

    .result-count strong {
      color: var(--ink);
    }

    .reset-btn {
      background: transparent;
      border: none;
      font-size: 13px;
      font-weight: 600;
      color: var(--terracotta);
      padding: 4px 6px;
    }

    .reset-btn:hover {
      text-decoration: underline;
    }

    .cards-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
    }

    @media (min-width: 640px) {
      .cards-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (min-width: 1024px) {
      .cards-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 28px 24px;
      }
    }

    .empty-box {
      border: 1px dashed var(--line-strong);
      border-radius: 12px;
      padding: 48px 20px;
      text-align: center;
      background: var(--band);
    }

    .empty-title {
      margin: 0;
      font-size: 22px;
      font-weight: 500;
    }

    .empty-sub {
      margin: 8px 0 18px;
      font-size: 14px;
      color: var(--ink-2);
    }

    /* How it works band */
    .how-band {
      background: var(--band);
      border-top: 1px solid var(--line);
      border-bottom: 1px solid var(--line);
      padding: 44px 0;
    }

    .how-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 24px;
    }

    .how-title {
      margin: 0;
      font-size: 24px;
      font-weight: 500;
    }

    .how-link {
      background: transparent;
      border: none;
      padding: 0;
      font-size: 14px;
      font-weight: 600;
      color: var(--terracotta);
    }

    .how-link:hover {
      text-decoration: underline;
    }

    .how-grid {
      display: grid;
      gap: 24px;
    }

    @media (min-width: 768px) {
      .how-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 32px;
      }
    }

    .how-col {
      border-top: 1px solid var(--line-strong);
      padding-top: 16px;
    }

    .how-num {
      font-size: 12px;
      font-weight: 700;
      color: var(--terracotta);
      letter-spacing: 0.05em;
    }

    .how-col h3 {
      margin: 8px 0 6px;
      font-size: 17px;
      font-weight: 600;
      color: var(--ink);
    }

    .how-col p {
      margin: 0;
      font-size: 14px;
      line-height: 1.55;
      color: var(--ink-2);
    }
  `,
})
export class ExploreComponent {
  readonly state = inject(AppStateService);

  readonly categories = CATEGORIES;
  readonly cities = ITALIAN_CITIES;
  readonly heroImageUrl = resolveAssetUrl('images/hero-outing.png');

  readonly selectedCity = signal<string>('Tutte le città');
  readonly selectedCategory = signal<ActivityCategory | 'all'>('all');
  readonly searchQuery = signal<string>('');
  readonly onlyAvailableToday = signal<boolean>(false);
  readonly onlyVerified = signal<boolean>(false);
  readonly maxPrice = signal<number>(60);
  readonly sortBy = signal<SortOption>('recommended');

  readonly hasActiveFilters = computed(
    () =>
      this.selectedCity() !== 'Tutte le città' ||
      this.selectedCategory() !== 'all' ||
      this.searchQuery().trim() !== '' ||
      this.onlyAvailableToday() ||
      this.onlyVerified() ||
      this.state.onlyFavoritesFilter() ||
      this.maxPrice() < 60,
  );

  readonly filteredCompanions = computed(() => {
    const city = this.selectedCity();
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();
    const availToday = this.onlyAvailableToday();
    const verified = this.onlyVerified();
    const favOnly = this.state.onlyFavoritesFilter();
    const favs = this.state.favorites();
    const maxP = this.maxPrice();
    const sort = this.sortBy();

    const list = this.state.companions().filter((c) => {
      if (city !== 'Tutte le città' && c.city !== city) return false;
      if (category !== 'all' && !c.categories.includes(category)) return false;
      if (availToday && !c.availableToday) return false;
      if (verified && c.verificationStatus !== 'verified') return false;
      if (favOnly && !favs.includes(c.id)) return false;
      if (c.hourlyRate > maxP) return false;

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
      if (sort === 'price_asc') return a.hourlyRate - b.hourlyRate;
      if (sort === 'rating_desc') return b.rating - a.rating;
      if (sort === 'reviews_desc') return b.reviewCount - a.reviewCount;
      if (a.verificationStatus !== b.verificationStatus) {
        return a.verificationStatus === 'verified' ? -1 : 1;
      }
      if (a.availableToday !== b.availableToday) return a.availableToday ? -1 : 1;
      return b.rating - a.rating;
    });
  });

  asIcon(cat: ActivityCategory): IconName {
    return cat;
  }

  resetFilters() {
    this.selectedCity.set('Tutte le città');
    this.selectedCategory.set('all');
    this.searchQuery.set('');
    this.onlyAvailableToday.set(false);
    this.onlyVerified.set(false);
    this.state.onlyFavoritesFilter.set(false);
    this.maxPrice.set(60);
    this.sortBy.set('recommended');
  }

  scrollToCatalog() {
    if (typeof document !== 'undefined') {
      document
        .getElementById('catalogo-companion')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
