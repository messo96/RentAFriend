import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Booking, RefundReason } from '../../models/types';
import { AppStateService } from '../../services/app-state.service';
import { IconComponent } from '../icon/icon.component';

interface ReasonItem {
  id: RefundReason;
  label: string;
  desc: string;
  eligibility: 50 | 100;
}

const REFUND_REASONS: ReasonItem[] = [
  {
    id: 'no_show',
    label: 'Companion assente o in forte ritardo',
    desc: 'Non si è presentato/a al luogo pubblico concordato o ha superato i 20 minuti di ritardo.',
    eligibility: 100,
  },
  {
    id: 'mismatch',
    label: 'Esperienza diversa da quanto descritto',
    desc: 'L’uscita non ha rispecchiato il pacchetto o la disponibilità pattuita.',
    eligibility: 100,
  },
  {
    id: 'disrespectful',
    label: 'Comportamento poco rispettoso',
    desc: 'Violazione del Codice Etico Platonico o mancanza di cordialità e rispetto.',
    eligibility: 100,
  },
  {
    id: 'interrupted',
    label: 'Uscita interrotta in anticipo',
    desc: 'L’incontro è terminato prima del tempo previsto per imprevisto.',
    eligibility: 50,
  },
];

@Component({
  selector: 'app-refund-modal',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Richiedi rimborso"
      (click)="closeModal.emit()"
    >
      <div class="modal-panel refund-panel" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <div>
            <h2 class="serif">Garanzia Uscita Serena</h2>
            <p>
              Richiesta rimborso per {{ booking.packageTitle }} con
              {{ booking.companionName }}
            </p>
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

        <form class="refund-form" (ngSubmit)="handleSubmit()">
          <div class="reasons-group">
            <span class="field-label">Motivo della richiesta</span>
            @for (reason of reasons; track reason.id) {
              <button
                type="button"
                class="reason-opt"
                [class.selected]="selectedReason === reason.id"
                (click)="selectedReason = reason.id"
              >
                <div>
                  <strong>{{ reason.label }}</strong>
                  <span>{{ reason.desc }}</span>
                </div>
                <span class="elig-tag">{{ reason.eligibility }}%</span>
              </button>
            }
          </div>

          <div>
            <label class="field-label">Raccontaci cosa è successo *</label>
            <textarea
              rows="3"
              class="field-textarea"
              [(ngModel)]="description"
              name="description"
              placeholder="Descrivi l’accaduto in modo chiaro. L’importo resta protetto mentre verifichiamo."
              required
            ></textarea>
          </div>

          <div>
            <label class="field-label">Allega una prova (facoltativo)</label>
            <label class="upload-line">
              <span>
                <app-icon name="upload" [size]="15" />
                {{ proofFileName || 'Scegli eventuale screenshot o ricevuta' }}
              </span>
              <input
                type="file"
                accept="image/*,.pdf"
                hidden
                (change)="onFilePicked($event)"
              />
              <span class="btn btn-outline btn-sm">Scegli file</span>
            </label>
          </div>

          <div class="summary-bar">
            <div>
              <strong>Rimborso stimato</strong>
              <span>Esito entro 24–48 ore</span>
            </div>
            <strong class="serif amount">{{ estimatedRefund.toFixed(2) }} €</strong>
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
              {{ submitting ? 'Invio richiesta...' : 'Invia richiesta di rimborso' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: `
    .refund-panel {
      max-width: 560px;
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
      font-size: 21px;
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

    .refund-form {
      padding: 18px 22px 22px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .reasons-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .reason-opt {
      width: 100%;
      text-align: left;
      border: 1px solid var(--line);
      background: var(--surface);
      border-radius: 9px;
      padding: 11px 13px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
    }

    .reason-opt.selected {
      border-color: var(--terracotta);
      background: var(--terracotta-tint);
    }

    .reason-opt strong {
      display: block;
      font-size: 13.5px;
      color: var(--ink);
    }

    .reason-opt span {
      display: block;
      margin-top: 2px;
      font-size: 12px;
      color: var(--ink-2);
    }

    .elig-tag {
      border: 1px solid var(--line);
      background: var(--surface);
      border-radius: 6px;
      padding: 3px 8px;
      font-size: 11.5px;
      font-weight: 700;
      color: var(--petrol) !important;
      flex-shrink: 0;
    }

    .upload-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border: 1px dashed var(--line-strong);
      border-radius: 9px;
      padding: 10px 12px;
      font-size: 13px;
      color: var(--ink-2);
      cursor: pointer;
    }

    .upload-line > span:first-child {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .summary-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border: 1px solid #c6dfe4;
      background: var(--petrol-tint);
      border-radius: 9px;
      padding: 12px 14px;
    }

    .summary-bar strong {
      display: block;
      font-size: 13px;
      color: var(--ink);
    }

    .summary-bar span {
      font-size: 12px;
      color: var(--petrol);
    }

    .summary-bar .amount {
      font-size: 22px;
      color: var(--petrol);
    }

    .actions-row {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      padding-top: 4px;
    }
  `,
})
export class RefundModalComponent {
  private readonly state = inject(AppStateService);

  @Input({ required: true }) booking!: Booking;
  @Output() closeModal = new EventEmitter<void>();

  readonly reasons = REFUND_REASONS;
  selectedReason: RefundReason = 'mismatch';
  description = '';
  proofFile?: File;
  proofFileName?: string;
  submitting = false;
  error = '';

  get activeReasonObj(): ReasonItem {
    return (
      this.reasons.find((r) => r.id === this.selectedReason) ?? this.reasons[0]
    );
  }

  get estimatedRefund(): number {
    return Number(
      ((this.booking.totalAmount * this.activeReasonObj.eligibility) / 100).toFixed(2),
    );
  }

  onFilePicked(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.proofFile = file;
      this.proofFileName = file.name;
    }
  }

  async handleSubmit() {
    if (this.description.trim().length < 15) {
      this.error =
        'Raccontaci brevemente cosa è successo (almeno 15 caratteri).';
      return;
    }
    this.error = '';
    this.submitting = true;
    try {
      await this.state.submitRefundRequest({
        bookingId: this.booking.id,
        reason: this.activeReasonObj.id,
        reasonLabel: this.activeReasonObj.label,
        description: this.description,
        eligibilityPercent: this.activeReasonObj.eligibility,
        proofFile: this.proofFile,
        proofFileName: this.proofFileName,
      });
      this.closeModal.emit();
    } catch {
      this.error = 'Impossibile inviare la richiesta in questo momento. Riprova.';
    } finally {
      this.submitting = false;
    }
  }
}
