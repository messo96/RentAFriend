import { useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Globe,
  Heart,
  Lock,
  LogIn,
  MapPin,
  ShieldCheck,
  Star,
  Undo2,
  X,
} from 'lucide-react';
import { ActivityCategory, Companion } from '../types';
import { CATEGORIES, getCategoryLabel, getSuggestedVenues } from '../data/categories';
import { useApp } from '../context/AppContext';
import { resolveAssetUrl } from '../utils/assetUrl';
import { CategoryIcon } from './CategoryIcon';

interface CompanionDetailModalProps {
  companion: Companion;
  onClose: () => void;
  onGoToBookings: () => void;
}

export function CompanionDetailModal({
  companion,
  onClose,
  onGoToBookings,
}: CompanionDetailModalProps) {
  const { user, openAuthModal, favorites, toggleFavorite, createBooking } = useApp();
  const isFavorite = favorites.includes(companion.id);

  const [bookingMode, setBookingMode] = useState<'package' | 'hourly'>('package');
  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    companion.packages[0]?.id ?? '',
  );
  const [hourlyDuration, setHourlyDuration] = useState<number>(2);
  const [hourlyCategory, setHourlyCategory] = useState<ActivityCategory>(
    companion.categories[0] ?? 'caffe',
  );

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [date, setDate] = useState<string>(tomorrow);
  const [time, setTime] = useState<string>('19:30');
  const [meetingPlace, setMeetingPlace] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [bookedConfirmed, setBookedConfirmed] = useState<boolean>(false);

  const selectedPackage =
    companion.packages.find((p) => p.id === selectedPackageId) ?? companion.packages[0];

  const activeCategory: ActivityCategory =
    bookingMode === 'package' && selectedPackage ? selectedPackage.category : hourlyCategory;

  const baseAmount =
    bookingMode === 'package' && selectedPackage
      ? selectedPackage.price
      : companion.hourlyRate * hourlyDuration;

  const protectionFee = Number((baseAmount * 0.05).toFixed(2));
  const totalAmount = Number((baseAmount + protectionFee).toFixed(2));
  const durationHours =
    bookingMode === 'package' && selectedPackage
      ? selectedPackage.durationHours
      : hourlyDuration;

  const suggestedVenues = getSuggestedVenues(activeCategory);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) {
      setFormError('Seleziona data e orario per l’uscita.');
      return;
    }
    if (meetingPlace.trim().length < 4) {
      setFormError('Indica un luogo pubblico d’incontro (es. nome del cinema, bar o piazza).');
      return;
    }
    if (!user) {
      setFormError('');
      openAuthModal('Accedi o registrati per confermare la tua prenotazione.');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      await createBooking({
        companion,
        packageTitle:
          bookingMode === 'package' && selectedPackage
            ? selectedPackage.title
            : `${getCategoryLabel(hourlyCategory)} su misura (${hourlyDuration}h)`,
        category: activeCategory,
        date,
        time,
        durationHours,
        meetingPlace: meetingPlace.trim(),
        notes,
        baseAmount,
      });
      setBookedConfirmed(true);
    } catch (err) {
      if ((err as Error)?.message !== 'AUTH_REQUIRED') {
        setFormError('Errore durante il salvataggio della prenotazione su Firebase. Riprova.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Profilo di ${companion.firstName}`}
      onClick={onClose}
    >
      <div
        className="animate-modal relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-border-warm bg-canvas shadow-warm-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Sticky Modal Header */}
        <div className="flex items-center justify-between border-b border-border-warm bg-surface px-5 py-3.5 sm:px-7">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                companion.verificationStatus === 'verified'
                  ? 'bg-sage-soft text-sage'
                  : 'bg-terracotta-soft text-terracotta'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {companion.verificationStatus === 'verified'
                ? 'Identità e documenti verificati'
                : 'Verifica documenti in corso'}
            </span>
            <span className="hidden text-xs text-muted sm:inline">
              {companion.responseTimeLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFavorite(companion.id)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-terracotta/40"
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  isFavorite ? 'fill-terracotta text-terracotta' : 'text-muted'
                }`}
              />
              <span>{isFavorite ? 'Salvato' : 'Salva'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi finestra"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-subtle text-ink transition hover:bg-border-warm"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-7">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Column */}
            <div className="space-y-6 lg:col-span-7">
              <div className="flex flex-col gap-5 sm:flex-row">
                <img
                  src={resolveAssetUrl(companion.photoUrl)}
                  alt={`${companion.firstName} ${companion.lastNameInitial}`}
                  className="h-52 w-full shrink-0 rounded-2xl object-cover object-top shadow-sm sm:h-48 sm:w-40"
                />

                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
                      {companion.firstName} {companion.lastNameInitial},{' '}
                      <span className="font-sans text-xl font-normal text-muted">
                        {companion.age}
                      </span>
                    </h2>
                    <div className="flex items-center gap-1 rounded-full bg-surface px-3 py-1 text-sm font-semibold text-ink shadow-xs ring-1 ring-border-warm">
                      <Star className="h-4 w-4 fill-amber-star text-amber-star" />
                      <span>{companion.rating.toFixed(1)}</span>
                      <span className="text-xs font-normal text-muted">
                        ({companion.reviewCount} recensioni)
                      </span>
                    </div>
                  </div>

                  <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-muted">
                    <MapPin className="h-4 w-4 text-sage" />
                    {companion.city} · {companion.neighborhood}
                  </p>

                  <p className="mt-3 text-sm font-medium text-ink">{companion.tagline}</p>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 ring-1 ring-border-warm">
                      <Globe className="h-3.5 w-3.5 text-sage" />
                      {companion.languages.join(', ')}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 ring-1 ring-border-warm">
                      <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                      {companion.completedOutings} uscite completate
                    </span>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div className="rounded-2xl border border-border-warm bg-surface p-5">
                <h3 className="font-serif text-lg font-semibold text-ink">Chi sono</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{companion.bio}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {companion.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full bg-subtle px-3 py-1 text-xs font-medium text-ink"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              {/* Trust & Verification Breakdown */}
              <div className="rounded-2xl border border-sage/25 bg-sage-soft/55 p-5">
                <div className="flex items-center gap-2 text-sage">
                  <ShieldCheck className="h-5 w-5" />
                  <h3 className="font-serif text-lg font-semibold text-ink">
                    Tutela e Verifica Identità
                  </h3>
                </div>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  <div className="rounded-xl bg-surface/90 p-3 text-xs">
                    <p className="font-semibold text-ink">Documento d’identità</p>
                    <p className="mt-0.5 text-muted">
                      {companion.verificationMeta.idDocumentVerified
                        ? `${companion.verificationMeta.idDocumentType} verificato`
                        : 'In revisione dal team'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-surface/90 p-3 text-xs">
                    <p className="font-semibold text-ink">Selfie di controllo</p>
                    <p className="mt-0.5 text-muted">
                      {companion.verificationMeta.selfieCheckVerified
                        ? 'Corrispondenza confermata'
                        : 'In revisione dal team'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-surface/90 p-3 text-xs">
                    <p className="font-semibold text-ink">Codice Etico Platonico</p>
                    <p className="mt-0.5 text-muted">
                      Firmato ({companion.verificationMeta.verifiedSince})
                    </p>
                  </div>
                </div>
              </div>

              {/* Packages */}
              <div className="space-y-3">
                <h3 className="font-serif text-lg font-semibold text-ink">
                  Pacchetti e Tariffe
                </h3>
                <div className="grid gap-3">
                  {companion.packages.map((pkg) => {
                    const isSelected =
                      bookingMode === 'package' && selectedPackage?.id === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => {
                          setBookingMode('package');
                          setSelectedPackageId(pkg.id);
                        }}
                        className={`flex w-full items-start justify-between gap-4 rounded-2xl border p-4 text-left transition ${
                          isSelected
                            ? 'border-sage bg-sage-soft/45 ring-1 ring-sage/30'
                            : 'border-border-warm bg-surface hover:border-sage/40'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[11px] font-medium text-ink">
                              <CategoryIcon category={pkg.category} className="h-3 w-3 text-sage" />
                              {getCategoryLabel(pkg.category)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-muted">
                              <Clock className="h-3 w-3" />
                              {pkg.durationLabel}
                            </span>
                          </div>
                          <p className="mt-1.5 font-semibold text-ink">{pkg.title}</p>
                          <p className="mt-1 text-xs leading-relaxed text-muted">
                            {pkg.description}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-lg font-bold text-ink">€{pkg.price}</p>
                          <span className="text-[11px] font-semibold text-sage">
                            {isSelected ? 'Selezionato' : 'Scegli'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Outing Rules */}
              <div className="rounded-2xl border border-border-warm bg-surface p-5">
                <h3 className="font-serif text-lg font-semibold text-ink">
                  Regole dell’uscita serena
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {companion.outingRules.map((rule) => (
                    <li
                      key={rule}
                      className="flex items-start gap-2 text-xs leading-relaxed text-muted"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Reviews */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-semibold text-ink">
                    Recensioni verificate ({companion.reviewCount})
                  </h3>
                </div>

                {companion.reviews.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border-warm bg-surface p-5 text-sm text-muted">
                    Nuovo profilo appena iscritto: le recensioni appariranno dopo le prime uscite.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {companion.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl border border-border-warm bg-surface p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-ink">{rev.authorName}</p>
                            <p className="text-[11px] text-muted">
                              {rev.activityLabel} · {rev.dateLabel}
                            </p>
                          </div>
                          <div className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-0.5 text-xs font-semibold text-ink">
                            <Star className="h-3.5 w-3.5 fill-amber-star text-amber-star" />
                            {rev.rating.toFixed(1)}
                          </div>
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-muted">{rev.comment}</p>
                        {rev.tags.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {rev.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-sage-soft/70 px-2.5 py-0.5 text-[11px] font-medium text-sage"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Booking Widget */}
            <div className="lg:col-span-5">
              <div className="sticky top-2 rounded-3xl border border-border-warm bg-surface p-5 shadow-warm sm:p-6">
                {bookedConfirmed ? (
                  <div className="space-y-4 py-4 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-sage">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-ink">
                      Uscita prenotata!
                    </h3>
                    <p className="text-sm leading-relaxed text-muted">
                      Abbiamo registrato la prenotazione con{' '}
                      <strong className="text-ink">
                        {companion.firstName} {companion.lastNameInitial}
                      </strong>
                      . Il pagamento di{' '}
                      <strong className="text-ink">€{totalAmount.toFixed(2)}</strong> resta
                      protetto fino al termine dell’incontro.
                    </p>
                    <div className="rounded-2xl bg-canvas p-4 text-left text-xs text-muted">
                      <p>
                        <strong className="text-ink">Quando:</strong> {date} alle {time}
                      </p>
                      <p className="mt-1">
                        <strong className="text-ink">Luogo pubblico:</strong> {meetingPlace}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onGoToBookings();
                        }}
                        className="w-full rounded-full bg-sage py-3 text-sm font-semibold text-white transition hover:bg-sage-hover"
                      >
                        Vai alle mie uscite
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="w-full rounded-full border border-border-warm py-2.5 text-sm font-semibold text-ink hover:bg-subtle"
                      >
                        Continua a esplorare
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleConfirm} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-xl font-semibold text-ink">
                        Prenota l’uscita
                      </h3>
                      <span className="text-xs font-medium text-muted">
                        da €{companion.hourlyRate}/h
                      </span>
                    </div>

                    {/* Toggle Package vs Hourly */}
                    <div className="grid grid-cols-2 rounded-2xl bg-subtle p-1">
                      <button
                        type="button"
                        onClick={() => setBookingMode('package')}
                        className={`rounded-xl py-2 text-xs font-semibold transition ${
                          bookingMode === 'package'
                            ? 'bg-surface text-ink shadow-xs'
                            : 'text-muted hover:text-ink'
                        }`}
                      >
                        Pacchetto pronto
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingMode('hourly')}
                        className={`rounded-xl py-2 text-xs font-semibold transition ${
                          bookingMode === 'hourly'
                            ? 'bg-surface text-ink shadow-xs'
                            : 'text-muted hover:text-ink'
                        }`}
                      >
                        Tariffa oraria
                      </button>
                    </div>

                    {bookingMode === 'package' ? (
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-ink">
                          Pacchetto selezionato
                        </label>
                        <select
                          value={selectedPackage?.id ?? ''}
                          onChange={(e) => setSelectedPackageId(e.target.value)}
                          className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-sm font-medium text-ink focus:border-sage focus:outline-none"
                        >
                          {companion.packages.map((pkg) => (
                            <option key={pkg.id} value={pkg.id}>
                              {pkg.title} ({pkg.durationLabel}) — €{pkg.price}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-ink">
                            Tipo di uscita
                          </label>
                          <select
                            value={hourlyCategory}
                            onChange={(e) =>
                              setHourlyCategory(e.target.value as ActivityCategory)
                            }
                            className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
                          >
                            {CATEGORIES.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-ink">
                            Durata (€{companion.hourlyRate}/h)
                          </label>
                          <select
                            value={hourlyDuration}
                            onChange={(e) => setHourlyDuration(Number(e.target.value))}
                            className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
                          >
                            {[1, 2, 3, 4, 5].map((h) => (
                              <option key={h} value={h}>
                                {h} {h === 1 ? 'ora' : 'ore'} (€{companion.hourlyRate * h})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-ink">
                          <Calendar className="h-3.5 w-3.5 text-sage" />
                          Data
                        </label>
                        <input
                          type="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-ink">
                          <Clock className="h-3.5 w-3.5 text-sage" />
                          Orario
                        </label>
                        <input
                          type="time"
                          value={time}
                          onChange={(e) => setTime(e.target.value)}
                          className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-ink">
                        <MapPin className="h-3.5 w-3.5 text-terracotta" />
                        Luogo pubblico d’incontro *
                      </label>
                      <input
                        type="text"
                        value={meetingPlace}
                        onChange={(e) => setMeetingPlace(e.target.value)}
                        placeholder={`Es. ${suggestedVenues[0]}`}
                        className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-sage focus:outline-none"
                        required
                      />
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {suggestedVenues.map((venue) => (
                          <button
                            key={venue}
                            type="button"
                            onClick={() => setMeetingPlace(`${venue}, ${companion.city}`)}
                            className="rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium text-muted transition hover:bg-sage-soft hover:text-sage"
                          >
                            + {venue}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-ink">
                        Note per {companion.firstName} (facoltativo)
                      </label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Es. Film che vorresti vedere, preferenze sul locale..."
                        className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-sage focus:outline-none"
                      />
                    </div>

                    {/* Transparent Pricing Breakdown */}
                    <div className="space-y-2 rounded-2xl bg-canvas p-4 text-xs">
                      <div className="flex justify-between text-muted">
                        <span>Compenso uscita ({durationHours}h)</span>
                        <span className="font-medium text-ink">€{baseAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted">
                        <span>Protezione Uscita Serena (5%)</span>
                        <span className="font-medium text-ink">€{protectionFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between border-t border-border-warm pt-2 text-sm font-bold text-ink">
                        <span>Totale protetto</span>
                        <span>€{totalAmount.toFixed(2)}</span>
                      </div>
                    </div>

                    {!user && (
                      <div className="flex items-center justify-between gap-2 rounded-2xl border border-sage/25 bg-sage-soft/50 px-3.5 py-2.5 text-xs text-sage">
                        <span>Accedi per collegare la prenotazione al tuo profilo.</span>
                        <button
                          type="button"
                          onClick={() => openAuthModal('Accedi per completare la prenotazione.')}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sage px-3 py-1 font-semibold text-white hover:bg-sage-hover"
                        >
                          <LogIn className="h-3 w-3" />
                          Accedi
                        </button>
                      </div>
                    )}

                    {formError && (
                      <p className="rounded-xl bg-terracotta-soft px-3 py-2 text-xs font-medium text-terracotta">
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-full bg-sage py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sage-hover disabled:opacity-60"
                    >
                      {submitting
                        ? 'Salvataggio prenotazione...'
                        : user
                          ? `Conferma prenotazione · €${totalAmount.toFixed(2)}`
                          : `Accedi e prenota · €${totalAmount.toFixed(2)}`}
                    </button>

                    <div className="flex items-start gap-2 rounded-xl bg-sage-soft/55 p-3 text-[11px] leading-relaxed text-sage">
                      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>
                        <strong>Deposito protetto:</strong> il companion riceve il compenso solo a
                        uscita conclusa. Rimborso garantito con{' '}
                        <span className="inline-flex items-center gap-0.5 font-semibold">
                          <Undo2 className="h-3 w-3" /> Garanzia Uscita Serena
                        </span>
                        .
                      </span>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
