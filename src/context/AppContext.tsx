import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  ActivityCategory,
  AppTab,
  Booking,
  Companion,
  CompanionApplicationInput,
  RefundReason,
  Review,
  ToastMessage,
} from '../types';
import { INITIAL_COMPANIONS } from '../data/seed';
import {
  createBookingInFirestore,
  fetchPersistedCompanionsAndReviews,
  markBookingCompletedInFirestore,
  registerCompanionInFirestore,
  saveUserFavorites,
  submitRefundRequestInFirestore,
  submitReviewInFirestore,
  subscribeToUserApplications,
  subscribeToUserBookings,
  subscribeToUserFavorites,
  type StoredApplicationSummary,
} from '../services/firestoreService';

const GUEST_FAVORITES_KEY = 'accanto_guest_favorites_v1';

interface CreateBookingPayload {
  companion: Companion;
  packageTitle: string;
  category: ActivityCategory;
  date: string;
  time: string;
  durationHours: number;
  meetingPlace: string;
  notes?: string;
  baseAmount: number;
}

interface SubmitReviewPayload {
  bookingId: string;
  companionId: string;
  rating: number;
  comment: string;
  tags: string[];
}

interface SubmitRefundPayload {
  bookingId: string;
  reason: RefundReason;
  reasonLabel: string;
  description: string;
  eligibilityPercent: 50 | 100;
  proofFileName?: string;
  proofFile?: File;
}

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  authModalOpen: boolean;
  authModalReason?: string;
  openAuthModal: (reason?: string) => void;
  closeAuthModal: () => void;
  signOutUser: () => Promise<void>;
  companions: Companion[];
  catalogLoading: boolean;
  bookings: Booking[];
  bookingsLoading: boolean;
  myApplications: StoredApplicationSummary[];
  favorites: string[];
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  toggleFavorite: (companionId: string) => void;
  createBooking: (payload: CreateBookingPayload) => Promise<Booking>;
  markBookingCompleted: (bookingId: string) => Promise<void>;
  submitReview: (payload: SubmitReviewPayload) => Promise<void>;
  submitRefundRequest: (payload: SubmitRefundPayload) => Promise<void>;
  registerCompanion: (input: CompanionApplicationInput) => Promise<Companion>;
  refreshCatalog: () => Promise<void>;
  toasts: ToastMessage[];
  showToast: (
    title: string,
    description?: string,
    tone?: ToastMessage['tone'],
  ) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function loadGuestFavorites(): string[] {
  try {
    const raw = localStorage.getItem(GUEST_FAVORITES_KEY);
    if (!raw) return ['elena-r'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : ['elena-r'];
  } catch {
    return ['elena-r'];
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState<string | undefined>();

  const [persistedCompanions, setPersistedCompanions] = useState<Companion[]>([]);
  const [reviewsByCompanion, setReviewsByCompanion] = useState<
    Record<string, Review[]>
  >({});
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [myApplications, setMyApplications] = useState<StoredApplicationSummary[]>(
    [],
  );

  const [guestFavorites, setGuestFavorites] = useState<string[]>(() =>
    loadGuestFavorites(),
  );
  const [userFavorites, setUserFavorites] = useState<string[]>([]);

  const [activeTab, setActiveTab] = useState<AppTab>('explore');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (
      title: string,
      description?: string,
      tone: ToastMessage['tone'] = 'success',
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    [],
  );

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const data = await fetchPersistedCompanionsAndReviews();
      setPersistedCompanions(data.companions);
      setReviewsByCompanion(data.reviewsByCompanion);
    } catch {
      // Keep curated catalog available if Firestore rules/network temporarily block
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) {
      setBookings([]);
      setMyApplications([]);
      setUserFavorites([]);
      setBookingsLoading(false);
      return;
    }

    setBookingsLoading(true);
    const unsubBookings = subscribeToUserBookings(
      user.uid,
      (items) => {
        setBookings(items);
        setBookingsLoading(false);
      },
      () => {
        setBookingsLoading(false);
      },
    );

    const unsubApps = subscribeToUserApplications(
      user.uid,
      (apps) => setMyApplications(apps),
      () => {},
    );

    const unsubFavs = subscribeToUserFavorites(user.uid, (favs) => {
      setUserFavorites(favs);
    });

    return () => {
      unsubBookings();
      unsubApps();
      unsubFavs();
    };
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(GUEST_FAVORITES_KEY, JSON.stringify(guestFavorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [guestFavorites]);

  const openAuthModal = useCallback((reason?: string) => {
    setAuthModalReason(reason);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalReason(undefined);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    showToast('Disconnesso', 'Puoi continuare a navigare il catalogo.', 'info');
  }, [showToast]);

  const favorites = user ? userFavorites : guestFavorites;

  const toggleFavorite = useCallback(
    (companionId: string) => {
      if (user) {
        const exists = userFavorites.includes(companionId);
        const next = exists
          ? userFavorites.filter((id) => id !== companionId)
          : [...userFavorites, companionId];
        setUserFavorites(next);
        saveUserFavorites(user.uid, next, {
          displayName: user.displayName,
          email: user.email,
        }).catch(() => {
          showToast(
            'Errore salvataggio preferiti',
            'Controlla la connessione e riprova.',
            'warning',
          );
        });
        showToast(
          exists ? 'Rimosso dai preferiti' : 'Salvato nei preferiti',
          exists
            ? undefined
            : 'Lo ritrovi filtrando per "Preferiti" nella pagina Esplora.',
          'info',
        );
      } else {
        setGuestFavorites((prev) => {
          const exists = prev.includes(companionId);
          const next = exists
            ? prev.filter((id) => id !== companionId)
            : [...prev, companionId];
          showToast(
            exists ? 'Rimosso dai preferiti' : 'Salvato nei preferiti',
            exists
              ? undefined
              : 'Lo ritrovi filtrando per "Preferiti" nella pagina Esplora.',
            'info',
          );
          return next;
        });
      }
    },
    [user, userFavorites, showToast],
  );

  // Merge Firestore companions + curated initial companions with live Firestore reviews
  const companions = useMemo(() => {
    const mergedMap = new Map<string, Companion>();
    for (const c of persistedCompanions) {
      mergedMap.set(c.id, c);
    }
    for (const c of INITIAL_COMPANIONS) {
      if (!mergedMap.has(c.id)) {
        mergedMap.set(c.id, c);
      }
    }

    return Array.from(mergedMap.values()).map((c) => {
      const firestoreRevs = reviewsByCompanion[c.id] ?? [];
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
  }, [persistedCompanions, reviewsByCompanion]);

  const createBooking = useCallback(
    async (payload: CreateBookingPayload): Promise<Booking> => {
      if (!user) {
        openAuthModal('Accedi o registrati per confermare la prenotazione.');
        throw new Error('AUTH_REQUIRED');
      }

      const created = await createBookingInFirestore({
        userUid: user.uid,
        ...payload,
      });

      showToast(
        'Prenotazione confermata!',
        `Il pagamento di €${created.totalAmount.toFixed(2)} è protetto su Firestore fino a fine uscita.`,
        'success',
      );
      return created;
    },
    [user, openAuthModal, showToast],
  );

  const markBookingCompleted = useCallback(
    async (bookingId: string) => {
      if (!user) {
        openAuthModal('Accedi per aggiornare la tua uscita.');
        return;
      }
      await markBookingCompletedInFirestore(bookingId);
      showToast(
        'Uscita segnata come completata',
        'Ora puoi lasciare una recensione o richiedere un rimborso se qualcosa non è andato.',
        'info',
      );
    },
    [user, openAuthModal, showToast],
  );

  const submitReview = useCallback(
    async (payload: SubmitReviewPayload) => {
      if (!user) {
        openAuthModal('Accedi per pubblicare la tua recensione.');
        throw new Error('AUTH_REQUIRED');
      }
      const booking = bookings.find((b) => b.id === payload.bookingId);
      const activityLabel = booking?.packageTitle ?? 'Uscita verificata';
      const authorName =
        user.displayName?.trim() ||
        user.email?.split('@')[0] ||
        'Cliente verificato';

      const newRev = await submitReviewInFirestore({
        authorUid: user.uid,
        authorName,
        bookingId: payload.bookingId,
        companionId: payload.companionId,
        activityLabel,
        rating: payload.rating,
        comment: payload.comment,
        tags: payload.tags,
      });

      setReviewsByCompanion((prev) => ({
        ...prev,
        [payload.companionId]: [newRev, ...(prev[payload.companionId] ?? [])],
      }));

      showToast(
        'Grazie per la tua recensione!',
        'Salvata su Firebase e visibile sul profilo del companion.',
        'success',
      );
    },
    [user, bookings, openAuthModal, showToast],
  );

  const submitRefundRequest = useCallback(
    async (payload: SubmitRefundPayload) => {
      if (!user) {
        openAuthModal('Accedi per inviare una richiesta di rimborso.');
        throw new Error('AUTH_REQUIRED');
      }
      const booking = bookings.find((b) => b.id === payload.bookingId);
      if (!booking) throw new Error('BOOKING_NOT_FOUND');

      await submitRefundRequestInFirestore({
        userUid: user.uid,
        booking,
        reason: payload.reason,
        reasonLabel: payload.reasonLabel,
        description: payload.description,
        eligibilityPercent: payload.eligibilityPercent,
        proofFile: payload.proofFile,
        proofFileName: payload.proofFileName,
      });

      showToast(
        'Richiesta di rimborso registrata',
        'Pratica salvata su Firebase. Il Team Sicurezza risponde entro 24 ore.',
        'warning',
      );
    },
    [user, bookings, openAuthModal, showToast],
  );

  const registerCompanion = useCallback(
    async (input: CompanionApplicationInput): Promise<Companion> => {
      if (!user) {
        openAuthModal('Accedi o crea un account per inviare la candidatura e i documenti.');
        throw new Error('AUTH_REQUIRED');
      }
      const created = await registerCompanionInFirestore(user.uid, input);
      setPersistedCompanions((prev) => [created, ...prev]);
      showToast(
        'Candidatura e documenti inviati',
        'I dati sono stati salvati su Firebase in stato “In verifica”.',
        'success',
      );
      return created;
    },
    [user, openAuthModal, showToast],
  );

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        authModalOpen,
        authModalReason,
        openAuthModal,
        closeAuthModal,
        signOutUser,
        companions,
        catalogLoading,
        bookings,
        bookingsLoading,
        myApplications,
        favorites,
        activeTab,
        setActiveTab,
        toggleFavorite,
        createBooking,
        markBookingCompleted,
        submitReview,
        submitRefundRequest,
        registerCompanion,
        refreshCatalog,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp deve essere usato dentro AppProvider');
  }
  return ctx;
}
