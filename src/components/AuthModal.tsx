import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { Lock, Mail, ShieldCheck, User, X } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { useApp } from '../context/AppContext';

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
      return 'Dominio non autorizzato in Firebase Authentication (aggiungilo in Firebase Console).';
    case 'auth/operation-not-allowed':
      return 'Metodo di accesso non abilitato su Firebase Console.';
    case 'auth/too-many-requests':
      return 'Troppi tentativi ravvicinati. Riprova tra qualche minuto.';
    default:
      return 'Impossibile completare l’accesso in questo momento. Riprova.';
  }
}

export function AuthModal() {
  const { authModalOpen, authModalReason, closeAuthModal, showToast } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  if (!authModalOpen) return null;

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      showToast(
        `Bentornato/a${cred.user.displayName ? `, ${cred.user.displayName}` : ''}!`,
        'Account sincronizzato con Firebase.',
        'success',
      );
      closeAuthModal();
    } catch (err) {
      const code = (err as { code?: string })?.code;
      setError(mapAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetSent(false);

    if (!email.trim() || !password) {
      setError('Compila email e password.');
      return;
    }

    if (mode === 'register' && displayName.trim().length < 2) {
      setError('Inserisci il tuo nome (almeno 2 caratteri).');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        showToast('Accesso effettuato', 'Le tue uscite sono sincronizzate.', 'success');
      } else {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        if (displayName.trim()) {
          await updateProfile(cred.user, { displayName: displayName.trim() });
        }
        showToast(
          `Benvenuto/a su Accanto, ${displayName.trim()}!`,
          'Account creato con successo.',
          'success',
        );
      }
      closeAuthModal();
    } catch (err) {
      const code = (err as { code?: string })?.code;
      setError(mapAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setError('Inserisci la tua email per ricevere il link di recupero.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSent(true);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      setError(mapAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Accedi o registrati su Accanto"
      onClick={closeAuthModal}
    >
      <div
        className="animate-modal max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-border-warm bg-surface p-6 shadow-warm-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sage text-white">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-semibold text-ink">
                {mode === 'login' ? 'Accedi ad Accanto' : 'Crea il tuo account'}
              </h2>
              <p className="text-xs text-muted">
                {authModalReason || 'Tutela e prenotazioni collegate al tuo profilo.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Chiudi finestra accesso"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-subtle text-ink hover:bg-border-warm"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="mt-5 grid grid-cols-2 rounded-2xl bg-subtle p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-xl py-2 text-xs font-semibold transition ${
              mode === 'login'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            Accedi
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-xl py-2 text-xs font-semibold transition ${
              mode === 'register'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            Registrati
          </button>
        </div>

        {/* Google Sign-In */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleSignIn}
          className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-full border border-border-warm bg-canvas py-2.5 text-sm font-semibold text-ink transition hover:border-sage/40 hover:bg-subtle disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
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

        <div className="my-4 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-muted">
          <span className="h-px flex-1 bg-border-warm" />
          <span>oppure con email</span>
          <span className="h-px flex-1 bg-border-warm" />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink">
                <User className="h-3.5 w-3.5 text-sage" />
                Nome e iniziale cognome
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Es. Marco R."
                className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
                required
              />
            </div>
          )}

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink">
              <Mail className="h-3.5 w-3.5 text-sage" />
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@esempio.it"
              className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
              required
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Lock className="h-3.5 w-3.5 text-sage" />
                Password
              </label>
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={handleResetPassword}
                  className="text-[11px] font-semibold text-sage hover:underline"
                >
                  Password dimenticata?
                </button>
              )}
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Almeno 6 caratteri"
              className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
              required
            />
          </div>

          {resetSent && (
            <p className="rounded-xl bg-sage-soft px-3 py-2 text-xs font-medium text-sage">
              Ti abbiamo inviato un’email per reimpostare la password.
            </p>
          )}

          {error && (
            <p className="rounded-xl bg-terracotta-soft px-3 py-2 text-xs font-medium text-terracotta">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-sage py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sage-hover disabled:opacity-60"
          >
            {loading
              ? 'Attendere...'
              : mode === 'login'
                ? 'Accedi con Email'
                : 'Crea account gratuito'}
          </button>
        </form>
      </div>
    </div>
  );
}
