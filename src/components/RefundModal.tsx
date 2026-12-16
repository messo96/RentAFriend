import { useState } from 'react';
import { ShieldAlert, Undo2, Upload, X } from 'lucide-react';
import { Booking, RefundReason } from '../types';
import { useApp } from '../context/AppContext';

interface RefundModalProps {
  booking: Booking;
  onClose: () => void;
}

const REFUND_REASONS: {
  id: RefundReason;
  label: string;
  desc: string;
  eligibility: 50 | 100;
}[] = [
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
    label: 'Comportamento poco rispettoso o pressione',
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

export function RefundModal({ booking, onClose }: RefundModalProps) {
  const { submitRefundRequest } = useApp();
  const [selectedReason, setSelectedReason] = useState<RefundReason>('mismatch');
  const [description, setDescription] = useState('');
  const [proofFile, setProofFile] = useState<File | undefined>();
  const [proofFileName, setProofFileName] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const activeReasonObj =
    REFUND_REASONS.find((r) => r.id === selectedReason) ?? REFUND_REASONS[0];
  const estimatedRefund = Number(
    ((booking.totalAmount * activeReasonObj.eligibility) / 100).toFixed(2),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 15) {
      setError('Raccontaci brevemente cosa è successo (almeno 15 caratteri) per tutelarti al meglio.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await submitRefundRequest({
        bookingId: booking.id,
        reason: activeReasonObj.id,
        reasonLabel: activeReasonObj.label,
        description,
        eligibilityPercent: activeReasonObj.eligibility,
        proofFile,
        proofFileName,
      });
      onClose();
    } catch {
      setError('Impossibile inviare la richiesta in questo momento. Riprova.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Richiedi rimborso"
      onClick={onClose}
    >
      <div
        className="animate-modal max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-border-warm bg-surface p-6 shadow-warm-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-terracotta-soft text-terracotta">
              <Undo2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-semibold text-ink">
                Garanzia Uscita Serena
              </h2>
              <p className="text-xs text-muted">
                Richiesta rimborso per {booking.packageTitle} con {booking.companionName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-subtle text-ink hover:bg-border-warm"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Motivo della richiesta
            </label>
            {REFUND_REASONS.map((reason) => {
              const selected = selectedReason === reason.id;
              return (
                <button
                  key={reason.id}
                  type="button"
                  onClick={() => setSelectedReason(reason.id)}
                  className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                    selected
                      ? 'border-terracotta bg-terracotta-soft/40 ring-1 ring-terracotta/30'
                      : 'border-border-warm bg-canvas hover:border-terracotta/40'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">{reason.label}</p>
                    <p className="mt-0.5 text-xs text-muted">{reason.desc}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface px-2.5 py-1 text-[11px] font-bold text-sage ring-1 ring-border-warm">
                    {reason.eligibility}% rimborso
                  </span>
                </button>
              );
            })}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Raccontaci cosa non è andato come sperato *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descrivi l’accaduto in modo chiaro. Il pagamento resta bloccato in deposito protetto mentre verifichiamo."
              className="w-full rounded-2xl border border-border-warm bg-canvas p-3 text-sm text-ink placeholder:text-muted/70 focus:border-sage focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Allega ricevuta, screenshot o nota (facoltativo)
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-border-warm bg-canvas px-4 py-3 text-xs text-muted transition hover:border-sage">
              <span className="inline-flex items-center gap-2">
                <Upload className="h-4 w-4 text-sage" />
                {proofFileName ? (
                  <strong className="text-ink">{proofFileName}</strong>
                ) : (
                  'Carica eventuale prova o screenshot'
                )}
              </span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setProofFile(file);
                    setProofFileName(file.name);
                  }
                }}
              />
              <span className="rounded-full bg-surface px-3 py-1 font-semibold text-ink ring-1 ring-border-warm">
                Scegli file
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-sage-soft/60 p-4">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-5 w-5 text-sage" />
              <div>
                <p className="text-xs font-semibold text-ink">Rimborso stimato</p>
                <p className="text-[11px] text-muted">Esito garantito entro 24–48 ore</p>
              </div>
            </div>
            <p className="font-serif text-2xl font-semibold text-sage">
              €{estimatedRefund.toFixed(2)}
            </p>
          </div>

          {error && (
            <p className="rounded-xl bg-terracotta-soft px-3 py-2 text-xs font-medium text-terracotta">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-border-warm px-5 py-2.5 text-sm font-semibold text-ink hover:bg-subtle"
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-terracotta px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-terracotta-hover disabled:opacity-60"
            >
              {submitting ? 'Invio richiesta...' : 'Invia richiesta di rimborso'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
