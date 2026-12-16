import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  CATEGORIES,
  getCategoryLabel,
  getSuggestedVenues,
} from '../../data/categories';
import { ActivityCategory, Companion, CompanionPackage } from '../../models/types';
import { AppStateService } from '../../services/app-state.service';
import { resolveAssetUrl } from '../../utils/asset-url';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-companion-detail-modal',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="'Profilo di ' + companion.firstName"
      (click)="closeModal.emit()"
    >
      <div class="modal-panel detail-modal" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <div class="head-meta">
            @if (companion.verificationStatus === 'verified') {
              <span class="verif-badge">
                <app-icon name="shield" [size]="14" />
                Identità e documenti verificati
              </span>
            } @else {
              <span class="pending-badge">Verifica documenti in corso</span>
            }
            <span class="resp-time">{{ companion.responseTimeLabel }}</span>
          </div>

          <div class="head-actions">
            <button
              type="button"
              class="btn btn-outline btn-sm"
              (click)="state.toggleFavorite(companion.id)"
            >
              <app-icon
                name="heart"
                [size]="14"
                [filled]="isFavorite"
                [customClass]="isFavorite ? 'heart-saved' : ''"
              />
              <span>{{ isFavorite ? 'Salvato' : 'Salva' }}</span>
            </button>
            <button
              type="button"
              class="close-btn"
              aria-label="Chiudi finestra"
              (click)="closeModal.emit()"
            >
              <app-icon name="x" [size]="18" />
            </button>
          </div>
        </div>

        <div class="modal-body">
          <div class="detail-grid">
            <!-- Left column -->
            <div class="left-col">
              <div class="profile-header">
                <img
                  [src]="photoSrc"
                  [alt]="companion.firstName + ' ' + companion.lastNameInitial"
                  class="profile-photo"
                />
                <div class="profile-intro">
                  <div class="name-line">
                    <h2 class="serif profile-name">
                      {{ companion.firstName }} {{ companion.lastNameInitial }},
                      <span class="age">{{ companion.age }}</span>
                    </h2>
                    <span class="rating-pill">
                      <app-icon name="star" [size]="14" [filled]="true" customClass="star-ico" />
                      <strong>{{ companion.rating.toFixed(1) }}</strong>
                      <span>({{ companion.reviewCount }})</span>
                    </span>
                  </div>
                  <p class="city-line">
                    <app-icon name="map-pin" [size]="14" />
                    {{ companion.city }} · {{ companion.neighborhood }}
                  </p>
                  <p class="profile-tagline">{{ companion.tagline }}</p>
                  <p class="profile-stats">
                    Lingue: {{ companion.languages.join(', ') }} ·
                    {{ companion.completedOutings }} uscite completate
                  </p>
                </div>
              </div>

              <div class="section-block">
                <h3>Presentazione</h3>
                <p class="bio-text">{{ companion.bio }}</p>
                <div class="interest-row">
                  @for (item of companion.interests; track item) {
                    <span class="tag-plain">{{ item }}</span>
                  }
                </div>
              </div>

              <div class="section-block verif-table">
                <h3>Controlli effettuati</h3>
                <div class="verif-cols">
                  <div class="verif-cell">
                    <strong>Documento d’identità</strong>
                    <span>
                      {{
                        companion.verificationMeta.idDocumentVerified
                          ? companion.verificationMeta.idDocumentType + ' verificato'
                          : 'In revisione dal team'
                      }}
                    </span>
                  </div>
                  <div class="verif-cell">
                    <strong>Selfie di controllo</strong>
                    <span>
                      {{
                        companion.verificationMeta.selfieCheckVerified
                          ? 'Corrispondenza confermata'
                          : 'In revisione dal team'
                      }}
                    </span>
                  </div>
                  <div class="verif-cell">
                    <strong>Codice Etico Platonico</strong>
                    <span>Firmato ({{ companion.verificationMeta.verifiedSince }})</span>
                  </div>
                </div>
              </div>

              <div class="section-block">
                <h3>Pacchetti e tariffe</h3>
                <div class="pkg-list">
                  @for (pkg of companion.packages; track pkg.id) {
                    <button
                      type="button"
                      class="pkg-card"
                      [class.selected]="bookingMode === 'package' && selectedPackage?.id === pkg.id"
                      (click)="selectPackage(pkg)"
                    >
                      <div class="pkg-info">
                        <span class="pkg-meta">
                          {{ categoryLabel(pkg.category) }} · {{ pkg.durationLabel }}
                        </span>
                        <strong class="pkg-title">{{ pkg.title }}</strong>
                        <span class="pkg-desc">{{ pkg.description }}</span>
                      </div>
                      <div class="pkg-price">
                        <strong>{{ pkg.price }} €</strong>
                        <span>
                          {{
                            bookingMode === 'package' && selectedPackage?.id === pkg.id
                              ? 'Selezionato'
                              : 'Scegli'
                          }}
                        </span>
                      </div>
                    </button>
                  }
                </div>
              </div>

              <div class="section-block">
                <h3>Regole dell’uscita</h3>
                <ul class="rules-list">
                  @for (rule of companion.outingRules; track rule) {
                    <li>
                      <app-icon name="check" [size]="14" customClass="check-ico" />
                      <span>{{ rule }}</span>
                    </li>
                  }
                </ul>
              </div>

              <div class="section-block">
                <h3>Recensioni verificate ({{ companion.reviewCount }})</h3>
                @if (companion.reviews.length === 0) {
                  <p class="empty-revs">
                    Profilo appena iscritto: le recensioni compariranno dopo le prime uscite.
                  </p>
                } @else {
                  <div class="rev-list">
                    @for (rev of companion.reviews; track rev.id) {
                      <div class="rev-item">
                        <div class="rev-head">
                          <div>
                            <strong>{{ rev.authorName }}</strong>
                            <span class="rev-sub">
                              {{ rev.activityLabel }} · {{ rev.dateLabel }}
                            </span>
                          </div>
                          <span class="rev-score">
                            <app-icon name="star" [size]="12" [filled]="true" customClass="star-ico" />
                            {{ rev.rating.toFixed(1) }}
                          </span>
                        </div>
                        <p class="rev-comment">{{ rev.comment }}</p>
                        @if (rev.tags.length > 0) {
                          <div class="rev-tags">
                            @for (tag of rev.tags; track tag) {
                              <span class="tag-plain">{{ tag }}</span>
                            }
                          </div>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            </div>

            <!-- Right column: Booking box -->
            <div class="right-col">
              <div class="booking-box">
                @if (bookedConfirmed) {
                  <div class="confirmed-state">
                    <div class="confirmed-icon">
                      <app-icon name="check" [size]="24" />
                    </div>
                    <h3 class="serif">Uscita prenotata</h3>
                    <p>
                      Prenotazione registrata con
                      <strong>{{ companion.firstName }} {{ companion.lastNameInitial }}</strong>.
                      L’importo di <strong>{{ totalAmount.toFixed(2) }} €</strong> resta protetto
                      fino alla fine dell’incontro.
                    </p>
                    <div class="confirmed-recap">
                      <div><strong>Quando:</strong> {{ date }} alle {{ time }}</div>
                      <div><strong>Luogo:</strong> {{ meetingPlace }}</div>
                    </div>
                    <div class="confirmed-actions">
                      <button
                        type="button"
                        class="btn btn-primary"
                        (click)="goToBookings.emit(); closeModal.emit()"
                      >
                        Vai alle mie uscite
                      </button>
                      <button
                        type="button"
                        class="btn btn-outline"
                        (click)="closeModal.emit()"
                      >
                        Continua a esplorare
                      </button>
                    </div>
                  </div>
                } @else {
                  <form (ngSubmit)="handleConfirm()" class="booking-form">
                    <div class="book-head">
                      <h3 class="serif">Prenota l’uscita</h3>
                      <span>da {{ companion.hourlyRate }} €/ora</span>
                    </div>

                    <div class="mode-switch">
                      <button
                        type="button"
                        [class.active]="bookingMode === 'package'"
                        (click)="bookingMode = 'package'"
                      >
                        Pacchetto
                      </button>
                      <button
                        type="button"
                        [class.active]="bookingMode === 'hourly'"
                        (click)="bookingMode = 'hourly'"
                      >
                        Tariffa oraria
                      </button>
                    </div>

                    @if (bookingMode === 'package') {
                      <div>
                        <label class="field-label">Pacchetto</label>
                        <select
                          class="field-select"
                          [(ngModel)]="selectedPackageId"
                          name="selectedPackageId"
                        >
                          @for (pkg of companion.packages; track pkg.id) {
                            <option [value]="pkg.id">
                              {{ pkg.title }} ({{ pkg.durationLabel }}) — {{ pkg.price }} €
                            </option>
                          }
                        </select>
                      </div>
                    } @else {
                      <div class="two-cols">
                        <div>
                          <label class="field-label">Attività</label>
                          <select
                            class="field-select"
                            [(ngModel)]="hourlyCategory"
                            name="hourlyCategory"
                          >
                            @for (cat of categories; track cat.id) {
                              <option [value]="cat.id">{{ cat.label }}</option>
                            }
                          </select>
                        </div>
                        <div>
                          <label class="field-label">Durata ({{ companion.hourlyRate }} €/h)</label>
                          <select
                            class="field-select"
                            [(ngModel)]="hourlyDuration"
                            name="hourlyDuration"
                          >
                            @for (h of [1, 2, 3, 4, 5]; track h) {
                              <option [ngValue]="h">
                                {{ h }} {{ h === 1 ? 'ora' : 'ore' }} ({{ companion.hourlyRate * h }} €)
                              </option>
                            }
                          </select>
                        </div>
                      </div>
                    }

                    <div class="two-cols">
                      <div>
                        <label class="field-label">Data</label>
                        <input
                          type="date"
                          class="field-input"
                          [(ngModel)]="date"
                          name="date"
                          required
                        />
                      </div>
                      <div>
                        <label class="field-label">Orario</label>
                        <input
                          type="time"
                          class="field-input"
                          [(ngModel)]="time"
                          name="time"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label class="field-label">Luogo pubblico d’incontro *</label>
                      <input
                        type="text"
                        class="field-input"
                        [(ngModel)]="meetingPlace"
                        name="meetingPlace"
                        [placeholder]="'Es. ' + suggestedVenues[0]"
                        required
                      />
                      <div class="venue-chips">
                        @for (venue of suggestedVenues; track venue) {
                          <button
                            type="button"
                            class="venue-chip"
                            (click)="meetingPlace = venue + ', ' + companion.city"
                          >
                            + {{ venue }}
                          </button>
                        }
                      </div>
                    </div>

                    <div>
                      <label class="field-label">
                        Note per {{ companion.firstName }} (facoltativo)
                      </label>
                      <textarea
                        rows="2"
                        class="field-textarea"
                        [(ngModel)]="notes"
                        name="notes"
                        placeholder="Es. Film che vorresti vedere, preferenze sul locale..."
                      ></textarea>
                    </div>

                    <div class="price-box">
                      <div class="price-line">
                        <span>Compenso uscita ({{ durationHours }}h)</span>
                        <span>{{ baseAmount.toFixed(2) }} €</span>
                      </div>
                      <div class="price-line">
                        <span>Protezione Uscita Serena (5%)</span>
                        <span>{{ protectionFee.toFixed(2) }} €</span>
                      </div>
                      <div class="price-total">
                        <span>Totale protetto</span>
                        <span>{{ totalAmount.toFixed(2) }} €</span>
                      </div>
                    </div>

                    @if (!state.user()) {
                      <div class="notice-petrol auth-hint">
                        <span>Accedi per collegare la prenotazione al tuo profilo.</span>
                        <button
                          type="button"
                          class="auth-inline-btn"
                          (click)="state.openAuthModal('Accedi per completare la prenotazione.')"
                        >
                          Accedi
                        </button>
                      </div>
                    }

                    @if (formError) {
                      <div class="notice-error">{{ formError }}</div>
                    }

                    <button
                      type="submit"
                      class="btn btn-primary submit-btn"
                      [disabled]="submitting"
                    >
                      {{
                        submitting
                          ? 'Salvataggio prenotazione...'
                          : state.user()
                            ? 'Conferma prenotazione · ' + totalAmount.toFixed(2) + ' €'
                            : 'Accedi e prenota · ' + totalAmount.toFixed(2) + ' €'
                      }}
                    </button>

                    <p class="escrow-note">
                      <app-icon name="lock" [size]="13" />
                      Il companion riceve il compenso solo a uscita conclusa. Rimborso garantito se
                      l’esperienza non rispetta gli accordi.
                    </p>
                  </form>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    .detail-modal {
      max-width: 980px;
    }

    .modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 20px;
      border-bottom: 1px solid var(--line);
      background: var(--surface);
    }

    .head-meta {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .verif-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--petrol);
    }

    .pending-badge {
      font-size: 12.5px;
      font-weight: 600;
      color: #8f5318;
    }

    .resp-time {
      display: none;
      font-size: 12.5px;
      color: var(--muted);
    }

    @media (min-width: 640px) {
      .resp-time {
        display: inline;
      }
    }

    .head-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    :host ::ng-deep .heart-saved {
      color: var(--terracotta);
    }

    .close-btn {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      border: 1px solid var(--line);
      background: var(--surface);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--ink);
    }

    .close-btn:hover {
      background: var(--band);
    }

    .modal-body {
      overflow-y: auto;
      padding: 20px;
    }

    @media (min-width: 768px) {
      .modal-body {
        padding: 26px;
      }
    }

    .detail-grid {
      display: grid;
      gap: 28px;
    }

    @media (min-width: 920px) {
      .detail-grid {
        grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.9fr);
        align-items: start;
      }
    }

    .left-col {
      display: flex;
      flex-direction: column;
      gap: 22px;
    }

    .profile-header {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    @media (min-width: 560px) {
      .profile-header {
        flex-direction: row;
        align-items: flex-start;
      }
    }

    .profile-photo {
      width: 100%;
      height: 210px;
      object-fit: cover;
      object-position: top center;
      border-radius: 10px;
      border: 1px solid var(--line);
      flex-shrink: 0;
    }

    @media (min-width: 560px) {
      .profile-photo {
        width: 150px;
        height: 184px;
      }
    }

    .profile-intro {
      flex: 1;
    }

    .name-line {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    .profile-name {
      margin: 0;
      font-size: 26px;
      font-weight: 500;
    }

    .age {
      font-family: var(--font-sans);
      font-size: 20px;
      font-weight: 400;
      color: var(--muted);
    }

    .rating-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 13.5px;
      color: var(--ink);
    }

    :host ::ng-deep .star-ico {
      color: var(--star);
    }

    .city-line {
      margin: 4px 0 0;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 13.5px;
      color: var(--ink-2);
    }

    .profile-tagline {
      margin: 10px 0 0;
      font-size: 14.5px;
      font-weight: 500;
      color: var(--ink);
      line-height: 1.45;
    }

    .profile-stats {
      margin: 8px 0 0;
      font-size: 12.5px;
      color: var(--muted);
    }

    .section-block {
      border-top: 1px solid var(--line);
      padding-top: 18px;
    }

    .section-block h3 {
      margin: 0 0 10px;
      font-size: 15px;
      font-weight: 700;
      color: var(--ink);
    }

    .bio-text {
      margin: 0;
      font-size: 14px;
      line-height: 1.6;
      color: var(--ink-2);
    }

    .interest-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 12px;
    }

    .tag-plain {
      border: 1px solid var(--line);
      background: var(--band);
      border-radius: 6px;
      padding: 3px 9px;
      font-size: 12px;
      color: var(--ink-2);
    }

    .verif-cols {
      display: grid;
      gap: 10px;
    }

    @media (min-width: 560px) {
      .verif-cols {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    .verif-cell {
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 10px 12px;
      background: var(--band);
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 12px;
    }

    .verif-cell strong {
      color: var(--ink);
    }

    .verif-cell span {
      color: var(--ink-2);
    }

    .pkg-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .pkg-card {
      width: 100%;
      text-align: left;
      border: 1px solid var(--line);
      background: var(--surface);
      border-radius: 10px;
      padding: 13px 15px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 14px;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }

    .pkg-card:hover {
      border-color: var(--line-strong);
      background: var(--band);
    }

    .pkg-card.selected {
      border-color: var(--terracotta);
      background: var(--terracotta-tint);
    }

    .pkg-info {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .pkg-meta {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--muted);
    }

    .pkg-title {
      font-size: 14.5px;
      color: var(--ink);
    }

    .pkg-desc {
      font-size: 13px;
      color: var(--ink-2);
      line-height: 1.4;
    }

    .pkg-price {
      text-align: right;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .pkg-price strong {
      font-size: 16px;
      color: var(--ink);
    }

    .pkg-price span {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--terracotta);
    }

    .rules-list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .rules-list li {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      font-size: 13px;
      color: var(--ink-2);
    }

    :host ::ng-deep .check-ico {
      color: var(--petrol);
      margin-top: 2px;
    }

    .empty-revs {
      margin: 0;
      font-size: 13.5px;
      color: var(--muted);
    }

    .rev-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .rev-item {
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 13px 15px;
      background: var(--surface);
    }

    .rev-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
    }

    .rev-sub {
      display: block;
      font-size: 12px;
      color: var(--muted);
    }

    .rev-score {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 12.5px;
      font-weight: 700;
    }

    .rev-comment {
      margin: 8px 0 0;
      font-size: 13.5px;
      line-height: 1.5;
      color: var(--ink-2);
    }

    .rev-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }

    /* Booking panel */
    .booking-box {
      border: 1px solid var(--line-strong);
      border-radius: 12px;
      background: var(--band);
      padding: 18px;
      position: sticky;
      top: 4px;
    }

    .booking-form {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .book-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
    }

    .book-head h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 500;
    }

    .book-head span {
      font-size: 13px;
      color: var(--muted);
    }

    .mode-switch {
      display: grid;
      grid-template-columns: 1fr 1fr;
      background: #e9e4da;
      border-radius: 9px;
      padding: 3px;
      gap: 3px;
    }

    .mode-switch button {
      border: none;
      background: transparent;
      border-radius: 7px;
      padding: 7px 10px;
      font-size: 13px;
      font-weight: 600;
      color: var(--ink-2);
    }

    .mode-switch button.active {
      background: var(--surface);
      color: var(--ink);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }

    .two-cols {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .venue-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 6px;
    }

    .venue-chip {
      border: 1px solid var(--line-strong);
      background: var(--surface);
      border-radius: 6px;
      padding: 3px 8px;
      font-size: 11.5px;
      color: var(--ink-2);
    }

    .venue-chip:hover {
      border-color: var(--ink);
      color: var(--ink);
    }

    .price-box {
      border: 1px solid var(--line);
      border-radius: 9px;
      background: var(--surface);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 13px;
      color: var(--ink-2);
    }

    .price-line {
      display: flex;
      justify-content: space-between;
    }

    .price-total {
      display: flex;
      justify-content: space-between;
      border-top: 1px solid var(--line);
      padding-top: 8px;
      margin-top: 2px;
      font-size: 15px;
      font-weight: 700;
      color: var(--ink);
    }

    .auth-hint {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .auth-inline-btn {
      border: none;
      background: var(--petrol);
      color: #ffffff;
      border-radius: 7px;
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 600;
      flex-shrink: 0;
    }

    .submit-btn {
      width: 100%;
      padding: 12px 16px;
    }

    .escrow-note {
      margin: 0;
      display: flex;
      align-items: flex-start;
      gap: 6px;
      font-size: 12px;
      line-height: 1.45;
      color: var(--muted);
    }

    .confirmed-state {
      text-align: center;
      padding: 12px 4px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .confirmed-icon {
      width: 44px;
      height: 44px;
      border-radius: 99px;
      background: var(--petrol-tint);
      color: var(--petrol);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto;
    }

    .confirmed-state h3 {
      margin: 0;
      font-size: 22px;
    }

    .confirmed-state p {
      margin: 0;
      font-size: 13.5px;
      color: var(--ink-2);
      line-height: 1.5;
    }

    .confirmed-recap {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 10px 12px;
      text-align: left;
      font-size: 12.5px;
      color: var(--ink-2);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .confirmed-actions {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
  `,
})
export class CompanionDetailModalComponent implements OnInit {
  readonly state = inject(AppStateService);

  @Input({ required: true }) companion!: Companion;
  @Output() closeModal = new EventEmitter<void>();
  @Output() goToBookings = new EventEmitter<void>();

  readonly categories = CATEGORIES;

  bookingMode: 'package' | 'hourly' = 'package';
  selectedPackageId = '';
  hourlyDuration = 2;
  hourlyCategory: ActivityCategory = 'caffe';
  date = '';
  time = '19:30';
  meetingPlace = '';
  notes = '';
  formError = '';
  submitting = false;
  bookedConfirmed = false;

  ngOnInit() {
    this.selectedPackageId = this.companion.packages[0]?.id ?? '';
    this.hourlyCategory = this.companion.categories[0] ?? 'caffe';
    this.date = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  }

  get photoSrc(): string {
    return resolveAssetUrl(this.companion.photoUrl);
  }

  get isFavorite(): boolean {
    return this.state.favorites().includes(this.companion.id);
  }

  get selectedPackage(): CompanionPackage | undefined {
    return (
      this.companion.packages.find((p) => p.id === this.selectedPackageId) ??
      this.companion.packages[0]
    );
  }

  get activeCategory(): ActivityCategory {
    return this.bookingMode === 'package' && this.selectedPackage
      ? this.selectedPackage.category
      : this.hourlyCategory;
  }

  get baseAmount(): number {
    return this.bookingMode === 'package' && this.selectedPackage
      ? this.selectedPackage.price
      : this.companion.hourlyRate * this.hourlyDuration;
  }

  get protectionFee(): number {
    return Number((this.baseAmount * 0.05).toFixed(2));
  }

  get totalAmount(): number {
    return Number((this.baseAmount + this.protectionFee).toFixed(2));
  }

  get durationHours(): number {
    return this.bookingMode === 'package' && this.selectedPackage
      ? this.selectedPackage.durationHours
      : this.hourlyDuration;
  }

  get suggestedVenues(): string[] {
    return getSuggestedVenues(this.activeCategory);
  }

  categoryLabel(cat: ActivityCategory): string {
    return getCategoryLabel(cat);
  }

  selectPackage(pkg: CompanionPackage) {
    this.bookingMode = 'package';
    this.selectedPackageId = pkg.id;
  }

  async handleConfirm() {
    if (!this.date || !this.time) {
      this.formError = 'Seleziona data e orario per l’uscita.';
      return;
    }
    if (this.meetingPlace.trim().length < 4) {
      this.formError =
        'Indica un luogo pubblico d’incontro (es. cinema, bar o piazza).';
      return;
    }
    if (!this.state.user()) {
      this.formError = '';
      this.state.openAuthModal('Accedi o registrati per confermare la prenotazione.');
      return;
    }

    this.formError = '';
    this.submitting = true;
    try {
      await this.state.createBooking({
        companion: this.companion,
        packageTitle:
          this.bookingMode === 'package' && this.selectedPackage
            ? this.selectedPackage.title
            : `${getCategoryLabel(this.hourlyCategory)} su misura (${this.hourlyDuration}h)`,
        category: this.activeCategory,
        date: this.date,
        time: this.time,
        durationHours: this.durationHours,
        meetingPlace: this.meetingPlace.trim(),
        notes: this.notes,
        baseAmount: this.baseAmount,
      });
      this.bookedConfirmed = true;
    } catch (err) {
      if ((err as Error)?.message !== 'AUTH_REQUIRED') {
        this.formError =
          'Errore durante il salvataggio della prenotazione su Firebase. Riprova.';
      }
    } finally {
      this.submitting = false;
    }
  }
}
