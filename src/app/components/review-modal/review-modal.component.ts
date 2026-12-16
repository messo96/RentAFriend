import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Booking } from '../../models/types';
import { AppStateService } from '../../services/app-state.service';
import { IconComponent } from '../icon/icon.component';

const QUICK_TAGS = [
  'Puntuale',
  'Mette a proprio agio',
  'Ottima conversazione',
  'Empatico/a',
  'Rispettoso/a',
  'Consigliatissimo',
];

@Component({
  selector: 'app-review-modal',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Lascia una recensione"
      (click)="closeModal.emit()"
    >
      <div class="modal-panel review-panel" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <div>
            <h2 class="serif">Com’è andata con {{ booking.companionName }}?</h2>
            <p>{{ booking.packageTitle }}</p>
          </div>
          <button
            type="button"
            class="close-btn"
            aria-label="Chiudi"
            (click)="closeModal.emit()"
          >
            <app-icon name="x" [size]="18" />
          </button>
        </div>

        <form class="review-form" (ngSubmit)="handleSubmit()">
          <div>
            <span class="field-label">Valutazione</span>
            <div class="stars-row">
              @for (val of [1, 2, 3, 4, 5]; track val) {
                <button
                  type="button"
                  class="star-btn"
                  [class.lit]="val <= rating"
                  [attr.aria-label]="val + ' stelle'"
                  (click)="rating = val"
                >
                  <app-icon name="star" [size]="26" [filled]="val <= rating" />
                </button>
              }
              <span class="rating-txt">{{ rating }} / 5</span>
            </div>
          </div>

          <div>
            <span class="field-label">Aspetti positivi</span>
            <div class="tags-wrap">
              @for (tag of quickTags; track tag) {
                <button
                  type="button"
                  class="tag-btn"
                  [class.active]="selectedTags.includes(tag)"
                  (click)="toggleTag(tag)"
                >
                  {{ tag }}
                </button>
              }
            </div>
          </div>

          <div>
            <label class="field-label">La tua recensione *</label>
            <textarea
              rows="3"
              class="field-textarea"
              [(ngModel)]="comment"
              name="comment"
              placeholder="Racconta in poche righe come ti sei trovato/a..."
              required
            ></textarea>
          </div>

          @if (error) {
            <div class="notice-error">{{ error }}</div>
          }

          <div class="actions-row">
            <button
              type="button"
              class="btn btn-outline"
              (click)="closeModal.emit()"
            >
              Annulla
            </button>
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="submitting"
            >
              {{ submitting ? 'Pubblicazione...' : 'Pubblica recensione' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: `
    .review-panel {
      max-width: 500px;
    }

    .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      padding: 18px 22px 14px;
      border-bottom: 1px solid var(--line);
    }

    .modal-head h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 500;
    }

    .modal-head p {
      margin: 2px 0 0;
      font-size: 13px;
      color: var(--muted);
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
    }

    .review-form {
      padding: 18px 22px 22px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .stars-row {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .star-btn {
      border: none;
      background: transparent;
      padding: 3px;
      color: var(--line-strong);
    }

    .star-btn.lit {
      color: var(--star);
    }

    .rating-txt {
      margin-left: 8px;
      font-size: 14px;
      font-weight: 600;
    }

    .tags-wrap {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
    }

    .tag-btn {
      border: 1px solid var(--line-strong);
      background: var(--surface);
      border-radius: 8px;
      padding: 6px 11px;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--ink-2);
    }

    .tag-btn.active {
      border-color: var(--ink);
      background: var(--ink);
      color: #ffffff;
    }

    .actions-row {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
  `,
})
export class ReviewModalComponent {
  private readonly state = inject(AppStateService);

  @Input({ required: true }) booking!: Booking;
  @Output() closeModal = new EventEmitter<void>();

  readonly quickTags = QUICK_TAGS;
  rating = 5;
  selectedTags: string[] = ['Puntuale', 'Mette a proprio agio'];
  comment = '';
  submitting = false;
  error = '';

  toggleTag(tag: string) {
    if (this.selectedTags.includes(tag)) {
      this.selectedTags = this.selectedTags.filter((t) => t !== tag);
    } else {
      this.selectedTags = [...this.selectedTags, tag];
    }
  }

  async handleSubmit() {
    if (this.comment.trim().length < 10) {
      this.error = 'Scrivi almeno due righe sulla tua esperienza.';
      return;
    }
    this.error = '';
    this.submitting = true;
    try {
      await this.state.submitReview({
        bookingId: this.booking.id,
        companionId: this.booking.companionId,
        rating: this.rating,
        comment: this.comment,
        tags: this.selectedTags,
      });
      this.closeModal.emit();
    } catch {
      this.error = 'Errore durante il salvataggio della recensione. Riprova.';
    } finally {
      this.submitting = false;
    }
  }
}
