import { useState } from 'react';
import { Star, X } from 'lucide-react';
import { Booking } from '../types';
import { useApp } from '../context/AppContext';

interface ReviewModalProps {
  booking: Booking;
  onClose: () => void;
}

const QUICK_TAGS = [
  'Puntuale',
  'Mette a proprio agio',
  'Ottima conversazione',
  'Empatico/a',
  'Rispettoso/a',
  'Consigliatissimo',
];

export function ReviewModal({ booking, onClose }: ReviewModalProps) {
  const { submitReview } = useApp();
  const [rating, setRating] = useState<number>(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Puntuale', 'Mette a proprio agio']);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 10) {
      setError('Scrivi almeno due righe sulla tua esperienza per aiutare gli altri utenti.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await submitReview({
        bookingId: booking.id,
        companionId: booking.companionId,
        rating,
        comment,
        tags: selectedTags,
      });
      onClose();
    } catch {
      setError('Errore durante il salvataggio della recensione. Riprova.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Lascia una recensione"
      onClick={onClose}
    >
      <div
        className="animate-modal max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-border-warm bg-surface p-6 shadow-warm-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-ink">
              Com’è andata con {booking.companionName}?
            </h2>
            <p className="mt-0.5 text-xs text-muted">{booking.packageTitle}</p>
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
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">
              Valutazione complessiva
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value} stelle`}
                  className="rounded-xl p-1.5 transition hover:scale-110"
                >
                  <Star
                    className={`h-7 w-7 ${
                      value <= rating
                        ? 'fill-amber-star text-amber-star'
                        : 'text-border-warm'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-semibold text-ink">{rating} / 5</span>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">
              Punti di forza
            </label>
            <div className="flex flex-wrap gap-2">
              {QUICK_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-sage text-white'
                        : 'bg-subtle text-muted hover:text-ink'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              La tua recensione *
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Racconta come ti sei trovato/a durante l’uscita..."
              className="w-full rounded-2xl border border-border-warm bg-canvas p-3 text-sm text-ink placeholder:text-muted/70 focus:border-sage focus:outline-none"
              required
            />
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
              className="rounded-full bg-sage px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sage-hover disabled:opacity-60"
            >
              {submitting ? 'Pubblicazione...' : 'Pubblica recensione'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
