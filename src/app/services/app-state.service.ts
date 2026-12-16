import { Injectable, computed, inject, signal } from '@angular/core';
import { onAuthStateChanged, signOut, type Unsubscribe, type User } from 'firebase/auth';
import { INITIAL_COMPANIONS } from '../data/seed';
import {
  ActivityCategory,
  AppTab,
  Booking,
  Companion,
  CompanionApplicationInput,
  RefundReason,
  Review,
  StoredApplicationSummary,
  ToastMessage,
} from '../models/types';
import { FirebaseService } from './firebase.service';
import { FirestoreService } from './firestore.service';

const GUEST_FAVORITES_KEY = 'accanto_guest_favorites_v1';

@Injectable({ providedIn: 'root' })
export class AppStateService {
  private readonly firebase = inject(FirebaseService);
  private readonly firestore = inject(FirestoreService);

  readonly user = signal<User | null>(null);
  readonly authLoading = signal<boolean>(true);
  readonly authModalOpen = signal<boolean>(false);
  readonly authModalReason = signal<string | undefined>(undefined);

  private readonly persistedCompanions = signal<Companion[]>([]);
  private readonly reviewsByCompanion = signal<Record<string, Review[]>>({});
  readonly catalogLoading = signal<boolean>(true);

  readonly bookings = signal<Booking[]>([]);
  readonly bookingsLoading = signal<boolean>(false);
  readonly myApplications = signal<StoredApplicationSummary[]>([]);

  private readonly guestFavorites = signal<string[]>(this.loadGuestFavorites());
  private readonly userFavorites = signal<string[]>([]);

  readonly activeTab = signal<AppTab>('explore');
  readonly onlyFavoritesFilter = signal<boolean>(false);
  readonly selectedCompanionId = signal<string | null>(null);
  readonly toasts = signal<ToastMessage[]>([]);

  readonly favorites = computed(() =>
    this.user() ? this.userFavorites() : this.guestFavorites(),
  );

  readonly companions = computed<Companion[]>(() => {
    const mergedMap = new Map<string, Companion>();
    for (const c of this.persistedCompanions()) {
      mergedMap.set(c.id, c);
    }
    for (const c of INITIAL_COMPANIONS) {
      if (!mergedMap.has(c.id)) {
        mergedMap.set(c.id, c);
      }
    }

    const reviewsMap = this.reviewsByCompanion();
    return Array.from(mergedMap.values()).map((c) => {
      const firestoreRevs = reviewsMap[c.id] ?? [];
      if (firestoreRevs.length === 0) return c;

      const combinedReviews = [...firestoreRevs, ...c.reviews];
      const baseSum = c.rating * c.reviewCount;
      const addedSum = firestoreRevs.reduce((acc, r) => acc + r.rating, 0);
      const totalCount = c.reviewCount + firestoreRevs.length;
      const avg =
        totalCount > 0 ? Number(((baseSum + addedSum) / totalCount).toFixed(1)) : 5.0;

      return {
        ...c,
        reviews: combinedReviews,
        reviewCount: totalCount,
        rating: avg,
      };
    });
  });

  readonly selectedCompanion = computed<Companion | null>(() => {
    const id = this.selectedCompanionId();
    if (!id) return null;
    return this.companions().find((c) => c.id === id) ?? null;
  });

  readonly activeBookingsCount = computed(
    () =>
      this.bookings().filter(
        (b) => b.status === 'confirmed' || b.status === 'refund_requested',
      ).length,
  );

  private userSubs: Unsubscribe[] = [];

  constructor() {
    this.refreshCatalog();
    onAuthStateChanged(this.firebase.auth, (firebaseUser) => {
      this.user.set(firebaseUser);
      this.authLoading.set(false);
      this.bindUserSubscriptions(firebaseUser);
    });
  }

  private loadGuestFavorites(): string[] {
    try {
      const raw = localStorage.getItem(GUEST_FAVORITES_KEY);
      if (!raw) return ['elena-r'];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : ['elena-r'];
    } catch {
      return ['elena-r'];
    }
  }

  private saveGuestFavorites(favs: string[]) {
    try {
      localStorage.setItem(GUEST_FAVORITES_KEY, JSON.stringify(favs));
    } catch {
      // Ignore storage quota errors
    }
  }

  private clearUserSubscriptions() {
    for (const unsub of this.userSubs) {
      unsub();
    }
    this.userSubs = [];
  }

  private bindUserSubscriptions(firebaseUser: User | null) {
    this.clearUserSubscriptions();
    if (!firebaseUser) {
      this.bookings.set([]);
      this.myApplications.set([]);
      this.userFavorites.set([]);
      this.bookingsLoading.set(false);
      return;
    }

    this.bookingsLoading.set(true);
    this.userSubs.push(
      this.firestore.subscribeToUserBookings(
        firebaseUser.uid,
        (items) => {
          this.bookings.set(items);
          this.bookingsLoading.set(false);
        },
        () => {
          this.bookingsLoading.set(false);
        },
      ),
    );
    this.userSubs.push(
      this.firestore.subscribeToUserApplications(
        firebaseUser.uid,
        (apps) => this.myApplications.set(apps),
        () => {},
      ),
    );
    this.userSubs.push(
      this.firestore.subscribeToUserFavorites(firebaseUser.uid, (favs) => {
        this.userFavorites.set(favs);
      }),
    );
  }

  async refreshCatalog(): Promise<void> {
    this.catalogLoading.set(true);
    try {
      const data = await this.firestore.fetchPersistedCompanionsAndReviews();
      this.persistedCompanions.set(data.companions);
      this.reviewsByCompanion.set(data.reviewsByCompanion);
    } catch {
      // Keep curated catalog available if offline/blocked
    } finally {
      this.catalogLoading.set(false);
    }
  }

  setTab(tab: AppTab) {
    this.activeTab.set(tab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  openCompanion(companion: Companion) {
    this.selectedCompanionId.set(companion.id);
  }

  closeCompanion() {
    this.selectedCompanionId.set(null);
  }

  openAuthModal(reason?: string) {
    this.authModalReason.set(reason);
    this.authModalOpen.set(true);
  }

  closeAuthModal() {
    this.authModalOpen.set(false);
    this.authModalReason.set(undefined);
  }

  async signOutUser(): Promise<void> {
    await signOut(this.firebase.auth);
    this.showToast('Disconnesso', 'Puoi continuare a sfogliare i profili.', 'info');
  }

  showToast(
    title: string,
    description?: string,
    tone: ToastMessage['tone'] = 'success',
  ) {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.toasts.update((prev) => [...prev.slice(-2), { id, title, description, tone }]);
    setTimeout(() => {
      this.dismissToast(id);
    }, 4500);
  }

  dismissToast(id: string) {
    this.toasts.update((prev) => prev.filter((t) => t.id !== id));
  }

  toggleFavorite(companionId: string) {
    const currentUser = this.user();
    if (currentUser) {
      const current = this.userFavorites();
      const exists = current.includes(companionId);
      const next = exists
        ? current.filter((id) => id !== companionId)
        : [...current, companionId];
      this.userFavorites.set(next);
      this.firestore
        .saveUserFavorites(currentUser.uid, next, {
          displayName: currentUser.displayName,
          email: currentUser.email,
        })
        .catch(() => {
          this.showToast(
            'Errore salvataggio preferiti',
            'Controlla la connessione e riprova.',
            'warning',
          );
        });
      this.showToast(
        exists ? 'Rimosso dai preferiti' : 'Salvato nei preferiti',
        exists ? undefined : 'Puoi filtrarlo dalla barra Esplora.',
        'info',
      );
    } else {
      const current = this.guestFavorites();
      const exists = current.includes(companionId);
      const next = exists
        ? current.filter((id) => id !== companionId)
        : [...current, companionId];
      this.guestFavorites.set(next);
      this.saveGuestFavorites(next);
      this.showToast(
        exists ? 'Rimosso dai preferiti' : 'Salvato nei preferiti',
        exists ? undefined : 'Puoi filtrarlo dalla barra Esplora.',
        'info',
      );
    }
  }

  async createBooking(payload: {
    companion: Companion;
    packageTitle: string;
    category: ActivityCategory;
    date: string;
    time: string;
    durationHours: number;
    meetingPlace: string;
    notes?: string;
    baseAmount: number;
  }): Promise<Booking> {
    const currentUser = this.user();
    if (!currentUser) {
      this.openAuthModal('Accedi o registrati per confermare la prenotazione.');
      throw new Error('AUTH_REQUIRED');
    }

    const created = await this.firestore.createBooking({
      userUid: currentUser.uid,
      ...payload,
    });

    this.showToast(
      'Prenotazione confermata',
      `Importo di €${created.totalAmount.toFixed(2)} protetto fino a fine uscita.`,
      'success',
    );
    return created;
  }

  async markBookingCompleted(bookingId: string): Promise<void> {
    if (!this.user()) {
      this.openAuthModal('Accedi per aggiornare la tua uscita.');
      return;
    }
    await this.firestore.markBookingCompleted(bookingId);
    this.showToast(
      'Uscita segnata come completata',
      'Ora puoi lasciare una recensione o richiedere un rimborso.',
      'info',
    );
  }

  async submitReview(payload: {
    bookingId: string;
    companionId: string;
    rating: number;
    comment: string;
    tags: string[];
  }): Promise<void> {
    const currentUser = this.user();
    if (!currentUser) {
      this.openAuthModal('Accedi per pubblicare la tua recensione.');
      throw new Error('AUTH_REQUIRED');
    }

    const booking = this.bookings().find((b) => b.id === payload.bookingId);
    const activityLabel = booking?.packageTitle ?? 'Uscita verificata';
    const authorName =
      currentUser.displayName?.trim() ||
      currentUser.email?.split('@')[0] ||
      'Cliente verificato';

    const newRev = await this.firestore.submitReview({
      authorUid: currentUser.uid,
      authorName,
      bookingId: payload.bookingId,
      companionId: payload.companionId,
      activityLabel,
      rating: payload.rating,
      comment: payload.comment,
      tags: payload.tags,
    });

    this.reviewsByCompanion.update((prev) => ({
      ...prev,
      [payload.companionId]: [newRev, ...(prev[payload.companionId] ?? [])],
    }));

    this.showToast(
      'Recensione pubblicata',
      'Grazie, sarà visibile sul profilo per gli altri utenti.',
      'success',
    );
  }

  async submitRefundRequest(payload: {
    bookingId: string;
    reason: RefundReason;
    reasonLabel: string;
    description: string;
    eligibilityPercent: 50 | 100;
    proofFileName?: string;
    proofFile?: File;
  }): Promise<void> {
    const currentUser = this.user();
    if (!currentUser) {
      this.openAuthModal('Accedi per inviare una richiesta di rimborso.');
      throw new Error('AUTH_REQUIRED');
    }
    const booking = this.bookings().find((b) => b.id === payload.bookingId);
    if (!booking) throw new Error('BOOKING_NOT_FOUND');

    await this.firestore.submitRefundRequest({
      userUid: currentUser.uid,
      booking,
      reason: payload.reason,
      reasonLabel: payload.reasonLabel,
      description: payload.description,
      eligibilityPercent: payload.eligibilityPercent,
      proofFile: payload.proofFile,
      proofFileName: payload.proofFileName,
    });

    this.showToast(
      'Richiesta di rimborso registrata',
      'Il Team Sicurezza risponde entro 24 ore.',
      'warning',
    );
  }

  async registerCompanion(input: CompanionApplicationInput): Promise<Companion> {
    const currentUser = this.user();
    if (!currentUser) {
      this.openAuthModal('Accedi o crea un account per inviare candidatura e documenti.');
      throw new Error('AUTH_REQUIRED');
    }
    const created = await this.firestore.registerCompanion(currentUser.uid, input);
    this.persistedCompanions.update((prev) => [created, ...prev]);
    this.showToast(
      'Candidatura inviata',
      'Documenti ricevuti in stato di verifica.',
      'success',
    );
    return created;
  }
}
