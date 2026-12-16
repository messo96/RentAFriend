import { Clock, Heart, MapPin, ShieldCheck, Star } from 'lucide-react';
import { Companion } from '../types';
import { getCategoryLabel } from '../data/categories';
import { resolveAssetUrl } from '../utils/assetUrl';
import { CategoryIcon } from './CategoryIcon';

interface CompanionCardProps {
  companion: Companion;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (companion: Companion) => void;
}

export function CompanionCard({
  companion,
  isFavorite,
  onToggleFavorite,
  onSelect,
}: CompanionCardProps) {
  const isVerified = companion.verificationStatus === 'verified';

  return (
    <article
      onClick={() => onSelect(companion)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-border-warm bg-surface shadow-warm transition-all duration-200 hover:-translate-y-0.5 hover:border-sage/35 hover:shadow-warm-lg"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-subtle">
        <img
          src={resolveAssetUrl(companion.photoUrl)}
          alt={`${companion.firstName} ${companion.lastNameInitial}`}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />

        {/* Top badges */}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-md ${
              isVerified
                ? 'bg-surface/92 text-sage shadow-sm'
                : 'bg-terracotta-soft/95 text-terracotta shadow-sm'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {isVerified ? 'Identità verificata' : 'Documenti in verifica'}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(companion.id);
            }}
            aria-label={isFavorite ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-ink shadow-sm backdrop-blur-md transition hover:scale-105 hover:bg-surface"
          >
            <Heart
              className={`h-4 w-4 ${
                isFavorite ? 'fill-terracotta text-terracotta' : 'text-ink/70'
              }`}
            />
          </button>
        </div>

        {/* Bottom availability tag */}
        {companion.availableToday && (
          <div className="absolute bottom-3 left-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Disponibile oggi
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-serif text-xl font-semibold text-ink">
              {companion.firstName} {companion.lastNameInitial},{' '}
              <span className="font-sans text-base font-normal text-muted">{companion.age}</span>
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-muted">
              <MapPin className="h-3.5 w-3.5 text-sage" />
              {companion.city} · {companion.neighborhood}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-full bg-subtle px-2.5 py-1 text-xs font-semibold text-ink">
            <Star className="h-3.5 w-3.5 fill-amber-star text-amber-star" />
            <span>{companion.rating.toFixed(1)}</span>
            <span className="font-normal text-muted">({companion.reviewCount})</span>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">
          {companion.tagline}
        </p>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {companion.categories.slice(0, 3).map((cat) => (
            <span
              key={cat}
              className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium text-ink/85"
            >
              <CategoryIcon category={cat} className="h-3 w-3 text-sage" />
              {getCategoryLabel(cat)}
            </span>
          ))}
          {companion.categories.length > 3 && (
            <span className="inline-flex items-center rounded-full bg-subtle px-2 py-1 text-[11px] font-medium text-muted">
              +{companion.categories.length - 3}
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-border-warm pt-3.5">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                A partire da
              </p>
              <p className="text-base font-bold text-ink">
                €{companion.hourlyRate}
                <span className="text-xs font-normal text-muted"> / ora</span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1 text-[11px] text-muted xl:inline-flex">
                <Clock className="h-3 w-3" />
                {companion.responseTimeLabel.replace('Risponde in ', '')}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(companion);
                }}
                className="rounded-full bg-sage-soft px-4 py-2 text-xs font-semibold text-sage transition group-hover:bg-sage group-hover:text-white"
              >
                Vedi profilo
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
