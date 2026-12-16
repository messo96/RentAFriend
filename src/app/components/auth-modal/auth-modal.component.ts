import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { AppStateService } from '../../services/app-state.service';
import { FirebaseService } from '../../services/firebase.service';
import { IconComponent } from '../icon/icon.component';

function mapAuthError(code?: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Inserisci un indirizzo email valido.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email o password non corretti.';
    case 'auth/email-already-in-use':
      return 'Esiste già un account con questa email. Prova ad accedere.';
    case 'auth/weak-password':
      return 'La password deve contenere almeno 6 caratteri.';
    case 'auth/popup-closed-by-user':
      return 'Accesso con Google annullato prima del completamento.';
    case 'auth/unauthorized-domain':
      return 'Dominio non autorizzato in Firebase Authentication.';
    case 'auth/operation-not-allowed':
      return 'Metodo di accesso non abilitato su Firebase Console.';
    case 'auth/too-many-requests':
      return 'Troppi tentativi ravvicinati. Riprova tra qualche minuto.';
    default:
      return 'Impossibile completare l’accesso in questo momento. Riprova.';
  }
}

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    @if (state.authModalOpen()) {
      <div
        class="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="Accedi o registrati su accanto"
        (click)="state.closeAuthModal()"
      >
        <div class="modal-panel auth-panel" (click)="$event.stopPropagation()">
          <div class="auth-head">
            <div>
              <h2 class="serif auth-title">
                {{ mode === 'login' ? 'Accedi al tuo account' : 'Crea un account' }}
              </h2>
              <p class="auth-sub">
                {{
                  state.authModalReason() ||
                    'Prenotazioni e rimborsi collegati al tuo profilo.'
                }}
              </p>
            </div>
            <button
              type="button"
              class="close-btn"
              aria-label="Chiudi finestra accesso"
              (click)="state.closeAuthModal()"
            >
              <app-icon name="x" [size]="18" />
            </button>
          </div>

          <div class="auth-body">
            <div class="auth-tabs">
              <button
                type="button"
                [class.active]="mode === 'login'"
                (click)="mode = 'login'; error = ''"
              >
                Accedi
              </button>
              <button
                type="button"
                [class.active]="mode === 'register'"
                (click)="mode = 'register'; error = ''"
              >
                Registrati
              </button>
            </div>

            <button
              type="button"
              class="btn btn-outline google-btn"
              [disabled]="loading"
              (click)="handleGoogle()"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continua con Google</span>
            </button>

            <div class="divider">
              <span>oppure con email</span>
            </div>

            <form class="auth-form" (ngSubmit)="handleEmailSubmit()">
              @if (mode === 'register') {
                <div>
                  <label class="field-label">Nome e iniziale cognome</label>
                  <input
                    type="text"
                    class="field-input"
                    [(ngModel)]="displayName"
                    name="displayName"
                    placeholder="Es. Marco R."
                    required
                  />
                </div>
              }

              <div>
                <label class="field-label">Email</label>
                <input
                  type="email"
                  class="field-input"
                  [(ngModel)]="email"
                  name="email"
                  placeholder="nome@esempio.it"
                  required
                />
              </div>

              <div>
                <div class="pw-row">
                  <label class="field-label" style="margin-bottom: 0;">Password</label>
                  @if (mode === 'login') {
                    <button
                      type="button"
                      class="forgot-btn"
                      (click)="handleResetPassword()"
                    >
                      Password dimenticata?
                    </button>
                  }
                </div>
                <input
                  type="password"
                  class="field-input"
                  style="margin-top: 6px;"
                  [(ngModel)]="password"
                  name="password"
                  placeholder="Almeno 6 caratteri"
                  required
                />
              </div>

              @if (resetSent) {
                <div class="notice-petrol">
                  Email di recupero inviata. Controlla la tua casella di posta.
                </div>
              }

              @if (error) {
                <div class="notice-error">{{ error }}</div>
              }

              <button
                type="submit"
                class="btn btn-primary submit-btn"
                [disabled]="loading"
              >
                {{
                  loading
                    ? 'Attendere...'
                    : mode === 'login'
                      ? 'Accedi con Email'
                      : 'Crea account'
                }}
              </button>
            </form>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .auth-panel {
      max-width: 440px;
    }

    .auth-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      padding: 18px 22px 14px;
      border-bottom: 1px solid var(--line);
    }

    .auth-title {
      margin: 0;
      font-size: 21px;
      font-weight: 500;
    }

    .auth-sub {
      margin: 3px 0 0;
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

    .auth-body {
      padding: 18px 22px 22px;
      overflow-y: auto;
    }

    .auth-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      background: var(--band);
      border-radius: 9px;
      padding: 3px;
      gap: 3px;
    }

    .auth-tabs button {
      border: none;
      background: transparent;
      border-radius: 7px;
      padding: 8px;
      font-size: 13.5px;
      font-weight: 600;
      color: var(--ink-2);
    }

    .auth-tabs button.active {
      background: var(--surface);
      color: var(--ink);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }

    .google-btn {
      width: 100%;
      margin-top: 14px;
      padding: 10px 14px;
    }

    .divider {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 14px 0;
      font-size: 11.5px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--muted);
    }

    .divider::before,
    .divider::after {
      content: '';
      flex: 1;
      height: 1px;
      background: var(--line);
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .pw-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .forgot-btn {
      background: transparent;
      border: none;
      padding: 0;
      font-size: 12px;
      font-weight: 600;
      color: var(--petrol);
    }

    .submit-btn {
      width: 100%;
      padding: 11px 16px;
      margin-top: 4px;
    }
  `,
})
export class AuthModalComponent {
  readonly state = inject(AppStateService);
  private readonly firebase = inject(FirebaseService);

  mode: 'login' | 'register' = 'login';
  displayName = '';
  email = '';
  password = '';
  loading = false;
  error = '';
  resetSent = false;

  async handleGoogle() {
    this.error = '';
    this.loading = true;
    try {
      const cred = await signInWithPopup(
        this.firebase.auth,
        this.firebase.googleProvider,
      );
      this.state.showToast(
        `Bentornato/a${cred.user.displayName ? `, ${cred.user.displayName}` : ''}`,
        'Account collegato.',
        'success',
      );
      this.state.closeAuthModal();
    } catch (err) {
      const code = (err as { code?: string })?.code;
      this.error = mapAuthError(code);
    } finally {
      this.loading = false;
    }
  }

  async handleEmailSubmit() {
    this.error = '';
    this.resetSent = false;

    if (!this.email.trim() || !this.password) {
      this.error = 'Compila email e password.';
      return;
    }
    if (this.mode === 'register' && this.displayName.trim().length < 2) {
      this.error = 'Inserisci il tuo nome (almeno 2 caratteri).';
      return;
    }

    this.loading = true;
    try {
      if (this.mode === 'login') {
        await signInWithEmailAndPassword(
          this.firebase.auth,
          this.email.trim(),
          this.password,
        );
        this.state.showToast('Accesso effettuato', 'Le tue uscite sono pronte.', 'success');
      } else {
        const cred = await createUserWithEmailAndPassword(
          this.firebase.auth,
          this.email.trim(),
          this.password,
        );
        if (this.displayName.trim()) {
          await updateProfile(cred.user, {
            displayName: this.displayName.trim(),
          });
        }
        this.state.showToast(
          `Benvenuto/a, ${this.displayName.trim()}`,
          'Account creato con successo.',
          'success',
        );
      }
      this.state.closeAuthModal();
    } catch (err) {
      const code = (err as { code?: string })?.code;
      this.error = mapAuthError(code);
    } finally {
      this.loading = false;
    }
  }

  async handleResetPassword() {
    if (!this.email.trim()) {
      this.error = 'Inserisci la tua email per ricevere il link di recupero.';
      return;
    }
    this.error = '';
    this.loading = true;
    try {
      await sendPasswordResetEmail(this.firebase.auth, this.email.trim());
      this.resetSent = true;
    } catch (err) {
      const code = (err as { code?: string })?.code;
      this.error = mapAuthError(code);
    } finally {
      this.loading = false;
    }
  }
}
