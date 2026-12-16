import { Component, EventEmitter, Input, Output } from '@angular/core';
import { getCategoryLabel } from '../../data/categories';
import { Companion } from '../../models/types';
import { resolveAssetUrl } from '../../utils/asset-url';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-companion-card',
  standalone: true,
  imports: [IconComponent],
  template: `
    <article class="card" (click)="selectCompanion.emit(companion)">
      <div class="photo-wrap">
        <img
          [src]="photoSrc"
          [alt]="companion.firstName + ' ' + companion.lastNameInitial"
          class="photo"
        />
        <button
          type="button"
          class="fav-circle"
          [class.saved]="isFavorite"
          (click)="onFavorite($event)"
          [attr.aria-label]="isFavorite ? 'Rimuovi dai preferiti' : 'Salva nei preferiti'"
        >
          <app-icon name="heart" [size]="16" [filled]="isFavorite" />
        </button>
      </div>

      <div class="meta">
        <div class="row-top">
          <h3 class="name">
            {{ companion.firstName }} {{ companion.lastNameInitial }},
            <span class="age">{{ companion.age }}</span>
          </h3>
          <span class="rating">
            <app-icon name="star" [size]="13" [filled]="true" customClass="star-ico" />
            <strong>{{ companion.rating.toFixed(1) }}</strong>
            <span class="rev-count">({{ companion.reviewCount }})</span>
          </span>
        </div>

        <p class="location-row">
          <span>{{ companion.city }} · {{ companion.neighborhood }}</span>
          <span class="sep">·</span>
          @if (companion.verificationStatus === 'verified') {
            <span class="verified-inline">
              <app-icon name="shield" [size]="13" />
              Verificata
            </span>
          } @else {
            <span class="pending-inline">In verifica</span>
          }
        </p>

        <p class="tagline">{{ companion.tagline }}</p>

        <p class="cats">{{ categoryLine }}</p>

        <div class="row-bottom">
          <div class="price">
            <strong>{{ companion.hourlyRate }} €</strong>
            <span>/ ora</span>
          </div>

          <div class="right-foot">
            @if (companion.availableToday) {
              <span class="avail">
                <span class="dot"></span>
                Oggi
              </span>
            }
            <button
              type="button"
              class="open-link"
              (click)="onOpenClick($event)"
            >
              Vedi profilo
            </button>
          </div>
        </div>
      </div>
    </article>
  `,
  styles: `
    .card {
      cursor: pointer;
      display: flex;
      flex-direction: column;
      border-radius: 12px;
      border: 1px solid var(--line);
      background: var(--surface);
      overflow: hidden;
      transition: border-color 0.16s ease, transform 0.16s ease;
    }

    .card:hover {
      border-color: var(--line-strong);
      transform: translateY(-2px);
    }

    .photo-wrap {
      position: relative;
      aspect-ratio: 4 / 3;
      background: var(--band);
      overflow: hidden;
    }

    .photo {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      transition: transform 0.35s ease;
    }

    .card:hover .photo {
      transform: scale(1.02);
    }

    .fav-circle {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 34px;
      height: 34px;
      border-radius: 99px;
      border: 1px solid rgba(24, 22, 21, 0.1);
      background: rgba(255, 255, 255, 0.92);
      color: var(--ink-2);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.15s ease, color 0.15s ease;
    }

    .fav-circle:hover {
      transform: scale(1.06);
      color: var(--ink);
    }

    .fav-circle.saved {
      color: var(--terracotta);
    }

    .meta {
      display: flex;
      flex-direction: column;
      flex: 1;
      padding: 15px 16px 14px;
    }

    .row-top {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }

    .name {
      margin: 0;
      font-size: 17px;
      font-weight: 600;
      color: var(--ink);
      letter-spacing: -0.01em;
    }

    .age {
      font-weight: 400;
      color: var(--ink-2);
    }

    .rating {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 13px;
      color: var(--ink);
      flex-shrink: 0;
    }

    :host ::ng-deep .star-ico {
      color: var(--star);
    }

    .rev-count {
      color: var(--muted);
    }

    .location-row {
      margin: 3px 0 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
      font-size: 13px;
      color: var(--ink-2);
    }

    .sep {
      color: var(--muted);
    }

    .verified-inline {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      color: var(--petrol);
      font-weight: 600;
      font-size: 12.5px;
    }

    .pending-inline {
      color: #8f5318;
      font-weight: 500;
      font-size: 12.5px;
    }

    .tagline {
      margin: 10px 0 0;
      font-size: 14px;
      line-height: 1.45;
      color: var(--ink-2);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .cats {
      margin: 10px 0 0;
      font-size: 12.5px;
      color: var(--muted);
    }

    .row-bottom {
      margin-top: auto;
      padding-top: 12px;
      margin-top: 14px;
      border-top: 1px solid var(--line);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .price {
      display: flex;
      align-items: baseline;
      gap: 4px;
      font-size: 13px;
      color: var(--muted);
    }

    .price strong {
      font-size: 16px;
      font-weight: 700;
      color: var(--ink);
    }

    .right-foot {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .avail {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--ink-2);
    }

    .dot {
      width: 7px;
      height: 7px;
      border-radius: 99px;
      background: var(--green-dot);
    }

    .open-link {
      background: transparent;
      border: 1px solid var(--line-strong);
      border-radius: 8px;
      padding: 5px 11px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--ink);
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }

    .card:hover .open-link {
      background: var(--band);
      border-color: var(--ink);
    }
  `,
})
export class CompanionCardComponent {
  @Input({ required: true }) companion!: Companion;
  @Input() isFavorite = false;
  @Output() toggleFavorite = new EventEmitter<string>();
  @Output() selectCompanion = new EventEmitter<Companion>();

  get photoSrc(): string {
    return resolveAssetUrl(this.companion.photoUrl);
  }

  get categoryLine(): string {
    return this.companion.categories
      .slice(0, 3)
      .map((c) => getCategoryLabel(c))
      .join(' · ');
  }

  onFavorite(e: Event) {
    e.stopPropagation();
    this.toggleFavorite.emit(this.companion.id);
  }

  onOpenClick(e: Event) {
    e.stopPropagation();
    this.selectCompanion.emit(this.companion);
  }
}
