import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  LogIn,
  MapPin,
  ShieldCheck,
  Star,
  Undo2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Booking, BookingStatus } from '../types';
import { resolveAssetUrl } from '../utils/assetUrl';
import { RefundModal } from './RefundModal';
import { ReviewModal } from './ReviewModal';

type BookingFilter = 'all' | 'confirmed' | 'completed' | 'refunds';

export function BookingsView() {
  const {
    user,
    authLoading,
    openAuthModal,
    bookings,
    bookingsLoading,
    markBookingCompleted,
    setActiveTab,
    showToast,
  } = useApp();
  const [filter, setFilter] = useState<BookingFilter>('all');
  const [refundBooking, setRefundBooking] = useState<Booking | null>(null);
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);

  const filteredBookings = bookings.filter((bk) => {
    if (filter === 'confirmed') return bk.status === 'confirmed';
    if (filter === 'completed') return bk.status === 'completed';
    if (filter === 'refunds') {
      return bk.status === 'refund_requested' || bk.status === 'refunded';
    }
    return true;
  });

  const handleMarkCompleted = async (bookingId: string) => {
    setBusyBookingId(bookingId);
    try {
      await markBookingCompleted(bookingId);
    } catch {
      showToast('Errore aggiornamento uscita', 'Riprova tra poco.', 'warning');
    } finally {
      setBusyBookingId(null);
    }
  };

  const statusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-sage">
            <Lock className="h-3 w-3" />
            Confermata · Pagamento protetto
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-3 py-1 text-xs font-semibold text-ink">
            <CheckCircle2 className="h-3 w-3 text-sage" />
            Uscita completata
          </span>
        );
      case 'refund_requested':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta">
            <Undo2 className="h-3 w-3" />
            Rimborso in verifica
          </span>
        );
      case 'refunded':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-sage px-3 py-1 text-xs font-semibold text-white">
            <CheckCircle2 className="h-3 w-3" />
            Rimborsata
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-[2rem] border border-border-warm bg-surface p-6 shadow-warm sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sage">
            <ShieldCheck className="h-4 w-4" />
            Garanzia Uscita Serena attiva
          </span>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Le mie uscite e rimborsi
          </h1>
          <p className="mt-1 text-sm text-muted">
            Gestisci gli appuntamenti salvati su Firebase, lascia una recensione o attiva il
            rimborso protetto se l’esperienza non è andata come sperato.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('explore')}
          className="shrink-0 rounded-full bg-sage px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sage-hover"
        >
          Prenota nuova uscita
        </button>
      </div>

      {!authLoading && !user ? (
        <div className="rounded-[2rem] border border-border-warm bg-surface p-8 text-center shadow-warm sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-sage">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-serif text-2xl font-semibold text-ink">
            Accedi per vedere le tue uscite
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Per tutelare la tua privacy e collegare prenotazioni, recensioni e rimborsi protetti,
            effettua l’accesso con Email o Google.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal('Accedi per consultare le tue uscite e i rimborsi.')}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-sage px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sage-hover"
          >
            <LogIn className="h-4 w-4" />
            Accedi o registrati
          </button>
        </div>
      ) : (
        <>
          {/* Filter Tabs */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {[
              { id: 'all', label: `Tutte (${bookings.length})` },
              {
                id: 'confirmed',
                label: `In programma (${bookings.filter((b) => b.status === 'confirmed').length})`,
              },
              {
                id: 'completed',
                label: `Completate (${bookings.filter((b) => b.status === 'completed').length})`,
              },
              {
                id: 'refunds',
                label: `Rimborsi (${
                  bookings.filter(
                    (b) => b.status === 'refund_requested' || b.status === 'refunded',
                  ).length
                })`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as BookingFilter)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  filter === tab.id
                    ? 'bg-ink text-white'
                    : 'border border-border-warm bg-surface text-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {bookingsLoading ? (
            <div className="rounded-3xl border border-border-warm bg-surface p-10 text-center text-sm text-muted">
              Caricamento delle tue uscite da Firebase...
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border-warm bg-surface p-10 text-center">
              <p className="font-serif text-xl font-semibold text-ink">
                Nessuna uscita in questa sezione
              </p>
              <p className="mt-1 text-sm text-muted">
                Esplora i companion disponibili nella tua città per prenotare la prossima
                esperienza.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((booking) => (
                <article
                  key={booking.id}
                  className="rounded-3xl border border-border-warm bg-surface p-5 shadow-warm sm:p-6"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-4">
                      <img
                        src={resolveAssetUrl(booking.companionPhoto)}
                        alt={booking.companionName}
                        className="h-20 w-20 shrink-0 rounded-2xl object-cover object-top"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          {statusBadge(booking.status)}
                        </div>
                        <h2 className="mt-2 font-serif text-xl font-semibold text-ink">
                          {booking.packageTitle}
                        </h2>
                        <p className="text-sm font-medium text-muted">
                          Con <strong className="text-ink">{booking.companionName}</strong> ·{' '}
                          {booking.companionCity}
                        </p>

                        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-sage" />
                            {booking.date} alle {booking.time}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-sage" />
                            {booking.durationHours} ore
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-terracotta" />
                            {booking.meetingPlace}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-row items-center justify-between border-t border-border-warm pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                      <div className="sm:text-right">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                          Totale pagato
                        </p>
                        <p className="text-xl font-bold text-ink">
                          €{booking.totalAmount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Refund Timeline if active */}
                  {booking.refundRequest && (
                    <div className="mt-4 rounded-2xl border border-terracotta/25 bg-terracotta-soft/35 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-terracotta">
                            Pratica {booking.refundRequest.id} ·{' '}
                            {booking.refundRequest.submittedAt}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-ink">
                            {booking.refundRequest.reasonLabel} — Rimborso{' '}
                            {booking.refundRequest.eligibilityPercent}% (€
                            {booking.refundRequest.refundAmount.toFixed(2)})
                          </p>
                        </div>
                        <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-terracotta ring-1 ring-terracotta/25">
                          {booking.status === 'refunded'
                            ? 'Rimborso completato'
                            : 'Esito entro 24–48h'}
                        </span>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-muted">
                        “{booking.refundRequest.description}”
                      </p>

                      {/* 3-Step Tracker */}
                      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
                        <div className="rounded-xl bg-surface px-2 py-2 text-sage ring-1 ring-sage/30">
                          1. Richiesta inviata
                        </div>
                        <div
                          className={`rounded-xl px-2 py-2 ${
                            booking.status === 'refund_requested'
                              ? 'bg-terracotta text-white'
                              : 'bg-surface text-sage ring-1 ring-sage/30'
                          }`}
                        >
                          2. Verifica sicurezza
                        </div>
                        <div
                          className={`rounded-xl px-2 py-2 ${
                            booking.status === 'refunded'
                              ? 'bg-sage text-white'
                              : 'bg-surface/60 text-muted'
                          }`}
                        >
                          3. Rimborso accreditato
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-border-warm pt-4">
                    {booking.status === 'confirmed' && (
                      <>
                        <button
                          type="button"
                          disabled={busyBookingId === booking.id}
                          onClick={() => handleMarkCompleted(booking.id)}
                          className="rounded-full border border-border-warm bg-canvas px-4 py-2 text-xs font-semibold text-ink transition hover:border-sage hover:bg-sage-soft/50 disabled:opacity-60"
                        >
                          {busyBookingId === booking.id
                            ? 'Aggiornamento...'
                            : 'Segna uscita come completata'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRefundBooking(booking)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/40 bg-terracotta-soft/50 px-4 py-2 text-xs font-semibold text-terracotta transition hover:bg-terracotta hover:text-white"
                        >
                          <Undo2 className="h-3.5 w-3.5" />
                          Richiedi rimborso / Annulla
                        </button>
                      </>
                    )}

                    {booking.status === 'completed' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setRefundBooking(booking)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/40 bg-terracotta-soft/50 px-4 py-2 text-xs font-semibold text-terracotta transition hover:bg-terracotta hover:text-white"
                        >
                          <Undo2 className="h-3.5 w-3.5" />
                          Richiedi rimborso
                        </button>
                        {booking.hasReview ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-4 py-2 text-xs font-semibold text-sage">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Recensione pubblicata
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setReviewBooking(booking)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-sage px-4 py-2 text-xs font-semibold text-white transition hover:bg-sage-hover"
                          >
                            <Star className="h-3.5 w-3.5" />
                            Lascia recensione
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {refundBooking && (
        <RefundModal booking={refundBooking} onClose={() => setRefundBooking(null)} />
      )}
      {reviewBooking && (
        <ReviewModal booking={reviewBooking} onClose={() => setReviewBooking(null)} />
      )}
    </div>
  );
}
