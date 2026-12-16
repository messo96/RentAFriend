import { Component, inject } from '@angular/core';
import { AppStateService } from './services/app-state.service';
import { AuthModalComponent } from './components/auth-modal/auth-modal.component';
import { BookingsComponent } from './components/bookings/bookings.component';
import { CompanionDetailModalComponent } from './components/companion-detail-modal/companion-detail-modal.component';
import { ExploreComponent } from './components/explore/explore.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { OnboardingComponent } from './components/onboarding/onboarding.component';
import { SafetyComponent } from './components/safety/safety.component';
import { ToastComponent } from './components/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    NavbarComponent,
    ExploreComponent,
    BookingsComponent,
    SafetyComponent,
    OnboardingComponent,
    CompanionDetailModalComponent,
    AuthModalComponent,
    ToastComponent,
  ],
  template: `
    <app-navbar />

    <main class="main-shell">
      @switch (state.activeTab()) {
        @case ('explore') {
          <app-explore />
        }
        @case ('bookings') {
          <app-bookings />
        }
        @case ('safety') {
          <app-safety />
        }
        @case ('onboarding') {
          <app-onboarding />
        }
      }
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <p>
          <strong class="serif">accanto.</strong> — Compagnia platonica verificata per
          cinema, ristoranti, mostre e tempo libero.
        </p>
        <div class="footer-links">
          <button type="button" (click)="state.setTab('safety')">
            Garanzia Uscita Serena
          </button>
          <button type="button" (click)="state.setTab('onboarding')">
            Lavora con noi
          </button>
          <button type="button" (click)="state.setTab('bookings')">
            Centro rimborsi
          </button>
        </div>
      </div>
    </footer>

    @if (state.selectedCompanion(); as companion) {
      <app-companion-detail-modal
        [companion]="companion"
        (closeModal)="state.closeCompanion()"
        (goToBookings)="state.setTab('bookings')"
      />
    }

    <app-auth-modal />
    <app-toast />
  `,
  styles: `
    .site-footer {
      display: none;
      border-top: 1px solid var(--line);
      background: var(--surface);
      padding: 24px 0;
    }

    @media (min-width: 768px) {
      .site-footer {
        display: block;
      }
    }

    .footer-inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      font-size: 13px;
      color: var(--muted);
    }

    .footer-inner p {
      margin: 0;
    }

    .footer-inner strong {
      font-size: 16px;
      color: var(--ink);
    }

    .footer-links {
      display: flex;
      gap: 20px;
    }

    .footer-links button {
      background: transparent;
      border: none;
      padding: 0;
      font-size: 13px;
      color: var(--ink-2);
    }

    .footer-links button:hover {
      color: var(--terracotta);
      text-decoration: underline;
    }
  `,
})
export class AppComponent {
  readonly state = inject(AppStateService);
}
