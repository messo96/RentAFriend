import { Component, computed, inject } from '@angular/core';
import { AppStateService } from '../../services/app-state.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [IconComponent],
  template: `
    <header class="site-header">
      <div class="container header-inner">
        <button
          type="button"
          class="brand-btn"
          (click)="state.setTab('explore')"
          aria-label="accanto. Torna a Esplora"
        >
          <span class="serif brand-word">accanto<span class="brand-dot">.</span></span>
        </button>

        <nav class="desktop-nav" aria-label="Navigazione principale">
          <button
            type="button"
            class="nav-link"
            [class.active]="state.activeTab() === 'explore'"
            (click)="state.setTab('explore')"
          >
            Esplora
          </button>

          <button
            type="button"
            class="nav-link"
            [class.active]="state.activeTab() === 'bookings'"
            (click)="state.setTab('bookings')"
          >
            <span>Le mie uscite</span>
            @if (state.activeBookingsCount() > 0) {
              <span class="nav-count">{{ state.activeBookingsCount() }}</span>
            }
          </button>

          <button
            type="button"
            class="nav-link"
            [class.active]="state.activeTab() === 'safety'"
            (click)="state.setTab('safety')"
          >
            Sicurezza e rimborsi
          </button>
        </nav>

        <div class="header-actions">
          <button
            type="button"
            class="fav-btn"
            [class.active]="state.onlyFavoritesFilter()"
            (click)="toggleFavoritesView()"
            aria-label="Mostra preferiti"
          >
            <app-icon
              name="heart"
              [size]="16"
              [filled]="state.favorites().length > 0"
              [customClass]="state.favorites().length > 0 ? 'heart-active' : ''"
            />
            <span class="fav-label">Preferiti</span>
            <span class="fav-num">{{ state.favorites().length }}</span>
          </button>

          @if (state.user(); as currentUser) {
            <div class="user-chip">
              <span class="user-avatar">{{ userInitial() }}</span>
              <span class="user-name">{{ userDisplay() }}</span>
              <button
                type="button"
                class="logout-btn"
                (click)="state.signOutUser()"
                aria-label="Esci dall'account"
                title="Esci"
              >
                <app-icon name="logout" [size]="15" />
              </button>
            </div>
          } @else {
            <button
              type="button"
              class="btn btn-outline btn-sm"
              (click)="state.openAuthModal()"
            >
              Accedi
            </button>
          }

          <button
            type="button"
            class="btn btn-sm desktop-cta"
            [class.btn-dark]="state.activeTab() !== 'onboarding'"
            [class.btn-primary]="state.activeTab() === 'onboarding'"
            (click)="state.setTab('onboarding')"
          >
            Lavora con noi
          </button>
        </div>
      </div>
    </header>

    <nav class="mobile-tabbar" aria-label="Navigazione mobile">
      <button
        type="button"
        class="mobile-tab"
        [class.active]="state.activeTab() === 'explore'"
        (click)="state.setTab('explore')"
      >
        <app-icon name="compass" [size]="20" />
        <span>Esplora</span>
      </button>

      <button
        type="button"
        class="mobile-tab"
        [class.active]="state.activeTab() === 'bookings'"
        (click)="state.setTab('bookings')"
      >
        <span class="tab-icon-wrap">
          <app-icon name="calendar" [size]="20" />
          @if (state.activeBookingsCount() > 0) {
            <span class="mobile-badge">{{ state.activeBookingsCount() }}</span>
          }
        </span>
        <span>Uscite</span>
      </button>

      <button
        type="button"
        class="mobile-tab"
        [class.active]="state.activeTab() === 'safety'"
        (click)="state.setTab('safety')"
      >
        <app-icon name="shield" [size]="20" />
        <span>Sicurezza</span>
      </button>

      <button
        type="button"
        class="mobile-tab"
        [class.active]="state.activeTab() === 'onboarding'"
        (click)="state.setTab('onboarding')"
      >
        <app-icon name="user" [size]="20" />
        <span>Lavora</span>
      </button>
    </nav>
  `,
  styles: `
    .site-header {
      position: sticky;
      top: 0;
      z-index: 40;
      background: #ffffff;
      border-bottom: 1px solid var(--line);
      height: 68px;
      display: flex;
      align-items: center;
    }

    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .brand-btn {
      background: transparent;
      border: none;
      padding: 4px 0;
      display: inline-flex;
      align-items: center;
    }

    .brand-word {
      font-size: 26px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: var(--ink);
      line-height: 1;
    }

    .brand-dot {
      color: var(--terracotta);
    }

    .desktop-nav {
      display: none;
      align-items: center;
      gap: 24px;
      height: 68px;
    }

    @media (min-width: 768px) {
      .desktop-nav {
        display: flex;
      }
    }

    .nav-link {
      position: relative;
      height: 100%;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: transparent;
      border: none;
      padding: 0 2px;
      font-size: 14px;
      font-weight: 500;
      color: var(--ink-2);
      transition: color 0.15s ease;
    }

    .nav-link:hover {
      color: var(--ink);
    }

    .nav-link.active {
      color: var(--ink);
      font-weight: 600;
    }

    .nav-link.active::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2px;
      background: var(--ink);
    }

    .nav-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: 99px;
      background: var(--terracotta);
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .fav-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: transparent;
      border: 1px solid var(--line);
      border-radius: 9px;
      padding: 6px 10px;
      font-size: 13px;
      font-weight: 500;
      color: var(--ink-2);
    }

    .fav-btn:hover,
    .fav-btn.active {
      border-color: var(--line-strong);
      background: var(--band);
      color: var(--ink);
    }

    .fav-label {
      display: none;
    }

    @media (min-width: 1024px) {
      .fav-label {
        display: inline;
      }
    }

    .fav-num {
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
    }

    :host ::ng-deep .heart-active {
      color: var(--terracotta);
    }

    .user-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid var(--line);
      border-radius: 9px;
      padding: 4px 6px 4px 6px;
      background: var(--band);
    }

    .user-avatar {
      width: 24px;
      height: 24px;
      border-radius: 6px;
      background: var(--ink);
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .user-name {
      display: none;
      max-width: 96px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 13px;
      font-weight: 600;
    }

    @media (min-width: 640px) {
      .user-name {
        display: inline;
      }
    }

    .logout-btn {
      background: transparent;
      border: none;
      color: var(--muted);
      padding: 4px;
      display: inline-flex;
      border-radius: 6px;
    }

    .logout-btn:hover {
      background: #e9e4da;
      color: var(--terracotta);
    }

    .desktop-cta {
      display: none;
    }

    @media (min-width: 768px) {
      .desktop-cta {
        display: inline-flex;
      }
    }

    .mobile-tabbar {
      position: fixed;
      inset-inline: 0;
      bottom: 0;
      z-index: 40;
      height: calc(58px + env(safe-area-inset-bottom));
      padding-bottom: env(safe-area-inset-bottom);
      background: #ffffff;
      border-top: 1px solid var(--line);
      display: grid;
      grid-template-columns: repeat(4, 1fr);
    }

    @media (min-width: 768px) {
      .mobile-tabbar {
        display: none;
      }
    }

    .mobile-tab {
      background: transparent;
      border: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      font-size: 11px;
      font-weight: 500;
      color: var(--muted);
      padding: 4px 0;
    }

    .mobile-tab.active {
      color: var(--terracotta);
      font-weight: 600;
    }

    .tab-icon-wrap {
      position: relative;
      display: inline-flex;
    }

    .mobile-badge {
      position: absolute;
      top: -4px;
      right: -8px;
      min-width: 15px;
      height: 15px;
      padding: 0 4px;
      border-radius: 99px;
      background: var(--terracotta);
      color: #ffffff;
      font-size: 10px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  `,
})
export class NavbarComponent {
  readonly state = inject(AppStateService);

  readonly userDisplay = computed(() => {
    const u = this.state.user();
    return u?.displayName?.trim() || u?.email?.split('@')[0] || 'Profilo';
  });

  readonly userInitial = computed(() =>
    this.userDisplay().charAt(0).toUpperCase(),
  );

  toggleFavoritesView() {
    this.state.setTab('explore');
    this.state.onlyFavoritesFilter.update((v) => !v);
  }
}
