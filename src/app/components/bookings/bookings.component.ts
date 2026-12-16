import { Component, computed, inject, signal } from '@angular/core';
import { Booking, BookingStatus } from '../../models/types';
import { AppStateService } from '../../services/app-state.service';
import { resolveAssetUrl } from '../../utils/asset-url';
import { IconComponent } from '../icon/icon.component';
import { RefundModalComponent } from '../refund-modal/refund-modal.component';
import { ReviewModalComponent } from '../review-modal/review-modal.component';

type BookingFilter = 'all' | 'confirmed' | 'completed' | 'refunds';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [IconComponent, RefundModalComponent, ReviewModalComponent],
  template: `
    <div class="page-head-band">
      <div class="container head-flex">
        <div>
          <span class="eyebrow">Garanzia Uscita Serena attiva</span>
          <h1 class="serif page-title">Le mie uscite e rimborsi</h1>
          <p class="page-sub">
            Controlla gli appuntamenti in programma, lascia una recensione o chiedi il rimborso
            se l’uscita non è andata come previsto.
          </p>
        </div>
        <button
          type="button"
          class="btn btn-primary"
          (click)="state.setTab('explore')"
        >
          Prenota nuova uscita
        </button>
      </div>
    </div>

    <div class="container page-body">
      @if (!state.authLoading() && !state.user()) {
        <div class="signin-box">
          <div class="lock-circle">
            <app-icon name="lock" [size]="22" />
          </div>
          <h2 class="serif">Accedi per vedere le tue uscite</h2>
          <p>
            Prenotazioni, recensioni e pratiche di rimborso sono collegate al tuo account
            personale.
          </p>
          <button
            type="button"
            class="btn btn-primary"
            (click)="state.openAuthModal('Accedi per consultare le tue uscite e i rimborsi.')"
          >
            Accedi o registrati
          </button>
        </div>
      } @else {
        <div class="tabs-row no-scrollbar">
          <button
            type="button"
            class="tab-btn"
            [class.active]="filter() === 'all'"
            (click)="filter.set('all')"
          >
            Tutte ({{ state.bookings().length }})
          </button>
          <button
            type="button"
            class="tab-btn"
            [class.active]="filter() === 'confirmed'"
            (click)="filter.set('confirmed')"
          >
            In programma ({{ countByStatus('confirmed') }})
          </button>
          <button
            type="button"
            class="tab-btn"
            [class.active]="filter() === 'completed'"
            (click)="filter.set('completed')"
          >
            Completate ({{ countByStatus('completed') }})
          </button>
          <button
            type="button"
            class="tab-btn"
            [class.active]="filter() === 'refunds'"
            (click)="filter.set('refunds')"
          >
            Rimborsi ({{ refundsCount() }})
          </button>
        </div>

        @if (state.bookingsLoading()) {
          <div class="empty-card">Caricamento delle tue uscite...</div>
        } @else if (filteredBookings().length === 0) {
          <div class="empty-card">
            <p class="serif empty-title">Nessuna uscita in questa sezione</p>
            <p class="empty-sub">
              Sfoglia i profili nella pagina Esplora per prenotare la prossima uscita.
            </p>
          </div>
        } @else {
          <div class="bookings-list">
            @for (booking of filteredBookings(); track booking.id) {
              <article class="bk-card">
                <div class="bk-top">
                  <div class="bk-left">
                    <img
                      [src]="photoSrc(booking.companionPhoto)"
                      [alt]="booking.companionName"
                      class="bk-photo"
                    />
                    <div>
                      <span class="status-tag" [attr.data-status]="booking.status">
                        {{ statusLabel(booking.status) }}
                      </span>
                      <h2 class="serif bk-title">{{ booking.packageTitle }}</h2>
                      <p class="bk-who">
                        Con <strong>{{ booking.companionName }}</strong> · {{ booking.companionCity }}
                      </p>
                      <p class="bk-details">
                        <span>{{ booking.date }} alle {{ booking.time }}</span>
                        <span>·</span>
                        <span>{{ booking.durationHours }}h</span>
                        <span>·</span>
                        <span>{{ booking.meetingPlace }}</span>
                      </p>
                    </div>
                  </div>

                  <div class="bk-price">
                    <span>Totale protetto</span>
                    <strong>{{ booking.totalAmount.toFixed(2) }} €</strong>
                  </div>
                </div>

                @if (booking.refundRequest; as rr) {
                  <div class="refund-box">
                    <div class="refund-head">
                      <div>
                        <span class="refund-id">Pratica {{ rr.id }} · {{ rr.submittedAt }}</span>
                        <p class="refund-reason">
                          {{ rr.reasonLabel }} — Rimborso {{ rr.eligibilityPercent }}%
                          ({{ rr.refundAmount.toFixed(2) }} €)
                        </p>
                      </div>
                      <span class="refund-eta">
                        {{ booking.status === 'refunded' ? 'Accreditato' : 'Esito entro 24–48h' }}
                      </span>
                    </div>
                    <p class="refund-desc">“{{ rr.description }}”</p>
                    <div class="steps-track">
                      <div class="step done">1. Richiesta inviata</div>
                      <div
                        class="step"
                        [class.current]="booking.status === 'refund_requested'"
                        [class.done]="booking.status === 'refunded'"
                      >
                        2. Verifica sicurezza
                      </div>
                      <div class="step" [class.done]="booking.status === 'refunded'">
                        3. Rimborso accreditato
                      </div>
                    </div>
                  </div>
                }

                <div class="bk-actions">
                  @if (booking.status === 'confirmed') {
                    <button
                      type="button"
                      class="btn btn-outline btn-sm"
                      [disabled]="busyBookingId() === booking.id"
                      (click)="markCompleted(booking.id)"
                    >
                      {{
                        busyBookingId() === booking.id
                          ? 'Aggiornamento...'
                          : 'Segna uscita come completata'
                      }}
                    </button>
                    <button
                      type="button"
                      class="btn btn-outline btn-sm refund-btn"
                      (click)="refundBooking.set(booking)"
                    >
                      Richiedi rimborso / Annulla
                    </button>
                  }

                  @if (booking.status === 'completed') {
                    <button
                      type="button"
                      class="btn btn-outline btn-sm refund-btn"
                      (click)="refundBooking.set(booking)"
                    >
                      Richiedi rimborso
                    </button>

                    @if (booking.hasReview) {
                      <span class="reviewed-tag">
                        <app-icon name="check" [size]="14" />
                        Recensione pubblicata
                      </span>
                    } @else {
                      <button
                        type="button"
                        class="btn btn-primary btn-sm"
                        (click)="reviewBooking.set(booking)"
                      >
                        Lascia recensione
                      </button>
                    }
                  }
                </div>
              </article>
            }
          </div>
        }
      }
    </div>

    @if (refundBooking(); as bk) {
      <app-refund-modal [booking]="bk" (closeModal)="refundBooking.set(null)" />
    }
    @if (reviewBooking(); as bk) {
      <app-review-modal [booking]="bk" (closeModal)="reviewBooking.set(null)" />
    }
  `,
  styles: `
    .page-head-band {
      background: var(--band);
      border-bottom: 1px solid var(--line);
      padding: 28px 0;
    }

    .head-flex {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
    }

    .eyebrow {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--petrol);
    }

    .page-title {
      margin: 4px 0 0;
      font-size: clamp(24px, 3vw, 32px);
      font-weight: 500;
    }

    .page-sub {
      margin: 6px 0 0;
      max-width: 58ch;
      font-size: 14.5px;
      color: var(--ink-2);
    }

    .page-body {
      padding-top: 24px;
    }

    .signin-box {
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 48px 24px;
      text-align: center;
      max-width: 520px;
      margin: 16px auto;
      background: var(--surface);
    }

    .lock-circle {
      width: 46px;
      height: 46px;
      border-radius: 99px;
      background: var(--band);
      color: var(--ink);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .signin-box h2 {
      margin: 14px 0 6px;
      font-size: 22px;
      font-weight: 500;
    }

    .signin-box p {
      margin: 0 0 20px;
      font-size: 14px;
      color: var(--ink-2);
    }

    .tabs-row {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--line);
      margin-bottom: 20px;
    }

    .tab-btn {
      flex-shrink: 0;
      border: 1px solid var(--line-strong);
      background: var(--surface);
      border-radius: 8px;
      padding: 7px 14px;
      font-size: 13px;
      font-weight: 600;
      color: var(--ink-2);
    }

    .tab-btn.active {
      background: var(--ink);
      border-color: var(--ink);
      color: #ffffff;
    }

    .empty-card {
      border: 1px dashed var(--line-strong);
      border-radius: 12px;
      padding: 42px 20px;
      text-align: center;
      background: var(--band);
      color: var(--ink-2);
      font-size: 14px;
    }

    .empty-title {
      margin: 0;
      font-size: 20px;
      color: var(--ink);
    }

    .empty-sub {
      margin: 6px 0 0;
    }

    .bookings-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .bk-card {
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 18px 20px;
      background: var(--surface);
    }

    .bk-top {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    @media (min-width: 680px) {
      .bk-top {
        flex-direction: row;
        justify-content: space-between;
        align-items: flex-start;
      }
    }

    .bk-left {
      display: flex;
      gap: 16px;
      align-items: flex-start;
    }

    .bk-photo {
      width: 74px;
      height: 74px;
      border-radius: 10px;
      object-fit: cover;
      object-position: top center;
      flex-shrink: 0;
      border: 1px solid var(--line);
    }

    .status-tag {
      display: inline-block;
      border-radius: 6px;
      padding: 3px 9px;
      font-size: 12px;
      font-weight: 600;
      background: var(--band);
      color: var(--ink);
    }

    .status-tag[data-status='confirmed'] {
      background: var(--petrol-tint);
      color: var(--petrol);
    }

    .status-tag[data-status='refund_requested'] {
      background: var(--terracotta-tint);
      color: var(--terracotta);
    }

    .status-tag[data-status='refunded'] {
      background: #e7f3ec;
      color: var(--green-dot);
    }

    .bk-title {
      margin: 6px 0 2px;
      font-size: 19px;
      font-weight: 500;
    }

    .bk-who {
      margin: 0;
      font-size: 13.5px;
      color: var(--ink-2);
    }

    .bk-details {
      margin: 6px 0 0;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 12.5px;
      color: var(--muted);
    }

    .bk-price {
      border-top: 1px solid var(--line);
      padding-top: 10px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }

    @media (min-width: 680px) {
      .bk-price {
        border-top: none;
        padding-top: 0;
        flex-direction: column;
        align-items: flex-end;
      }
    }

    .bk-price span {
      font-size: 11.5px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--muted);
    }

    .bk-price strong {
      font-size: 18px;
      color: var(--ink);
    }

    .refund-box {
      margin-top: 14px;
      border: 1px solid #ecc6be;
      background: var(--terracotta-tint);
      border-radius: 10px;
      padding: 14px;
    }

    .refund-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
    }

    .refund-id {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--terracotta);
      text-transform: uppercase;
    }

    .refund-reason {
      margin: 2px 0 0;
      font-size: 14px;
      font-weight: 600;
      color: var(--ink);
    }

    .refund-eta {
      font-size: 12px;
      font-weight: 600;
      color: var(--terracotta);
      background: #ffffff;
      border: 1px solid #ecc6be;
      border-radius: 6px;
      padding: 3px 8px;
    }

    .refund-desc {
      margin: 8px 0 0;
      font-size: 13px;
      color: var(--ink-2);
    }

    .steps-track {
      margin-top: 12px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      text-align: center;
      font-size: 11.5px;
      font-weight: 600;
    }

    .steps-track .step {
      background: rgba(255, 255, 255, 0.7);
      border: 1px solid var(--line);
      border-radius: 7px;
      padding: 7px 6px;
      color: var(--muted);
    }

    .steps-track .step.done {
      background: #ffffff;
      border-color: var(--petrol);
      color: var(--petrol);
    }

    .steps-track .step.current {
      background: var(--terracotta);
      border-color: var(--terracotta);
      color: #ffffff;
    }

    .bk-actions {
      margin-top: 14px;
      padding-top: 14px;
      border-top: 1px solid var(--line);
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 8px;
    }

    .refund-btn {
      color: var(--terracotta);
      border-color: #e4b6ac;
    }

    .refund-btn:hover {
      background: var(--terracotta-tint);
    }

    .reviewed-tag {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--petrol);
      padding: 6px 10px;
    }
  `,
})
export class BookingsComponent {
  readonly state = inject(AppStateService);

  readonly filter = signal<BookingFilter>('all');
  readonly refundBooking = signal<Booking | null>(null);
  readonly reviewBooking = signal<Booking | null>(null);
  readonly busyBookingId = signal<string | null>(null);

  readonly filteredBookings = computed(() => {
    const f = this.filter();
    return this.state.bookings().filter((bk) => {
      if (f === 'confirmed') return bk.status === 'confirmed';
      if (f === 'completed') return bk.status === 'completed';
      if (f === 'refunds') {
        return bk.status === 'refund_requested' || bk.status === 'refunded';
      }
      return true;
    });
  });

  countByStatus(status: BookingStatus): number {
    return this.state.bookings().filter((b) => b.status === status).length;
  }

  refundsCount(): number {
    return this.state
      .bookings()
      .filter((b) => b.status === 'refund_requested' || b.status === 'refunded')
      .length;
  }

  photoSrc(url: string): string {
    return resolveAssetUrl(url);
  }

  statusLabel(status: BookingStatus): string {
    switch (status) {
      case 'confirmed':
        return 'Confermata · Pagamento protetto';
      case 'completed':
        return 'Uscita completata';
      case 'refund_requested':
        return 'Rimborso in verifica';
      case 'refunded':
        return 'Rimborsata';
    }
  }

  async markCompleted(bookingId: string) {
    this.busyBookingId.set(bookingId);
    try {
      await this.state.markBookingCompleted(bookingId);
    } catch {
      this.state.showToast('Errore aggiornamento uscita', 'Riprova tra poco.', 'warning');
    } finally {
      this.busyBookingId.set(null);
    }
  }
}
