import { Component, inject } from '@angular/core';
import { AppStateService } from '../../services/app-state.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (state.toasts().length > 0) {
      <div class="toast-stack" aria-live="polite">
        @for (toast of state.toasts(); track toast.id) {
          <div class="toast-item" [attr.data-tone]="toast.tone">
            <div class="toast-icon">
              @if (toast.tone === 'warning') {
                <app-icon name="undo" [size]="16" />
              } @else {
                <app-icon name="check" [size]="16" />
              }
            </div>
            <div class="toast-copy">
              <p class="toast-title">{{ toast.title }}</p>
              @if (toast.description) {
                <p class="toast-desc">{{ toast.description }}</p>
              }
            </div>
            <button
              type="button"
              class="toast-close"
              (click)="state.dismissToast(toast.id)"
              aria-label="Chiudi notifica"
            >
              <app-icon name="x" [size]="15" />
            </button>
          </div>
        }
      </div>
    }
  `,
  styles: `
    .toast-stack {
      position: fixed;
      right: 16px;
      bottom: 72px;
      z-index: 70;
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: calc(100% - 32px);
      max-width: 360px;
      pointer-events: none;
    }

    @media (min-width: 768px) {
      .toast-stack {
        right: 24px;
        bottom: 24px;
      }
    }

    .toast-item {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: var(--ink);
      color: #ffffff;
      border-radius: 10px;
      padding: 12px 14px;
      box-shadow: 0 12px 32px rgba(24, 22, 21, 0.24);
      animation: modalRise 0.18s ease-out;
    }

    .toast-item[data-tone='warning'] {
      background: #4b241b;
    }

    .toast-icon {
      margin-top: 2px;
      color: #f3b5a6;
    }

    .toast-copy {
      flex: 1;
      min-width: 0;
    }

    .toast-title {
      margin: 0;
      font-size: 13px;
      font-weight: 600;
    }

    .toast-desc {
      margin: 2px 0 0;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.78);
      line-height: 1.4;
    }

    .toast-close {
      background: transparent;
      border: none;
      color: rgba(255, 255, 255, 0.7);
      padding: 2px;
    }

    .toast-close:hover {
      color: #ffffff;
    }
  `,
})
export class ToastComponent {
  readonly state = inject(AppStateService);
}
