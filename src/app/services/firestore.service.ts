import { Injectable, inject } from '@angular/core';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { execute, field } from 'firebase/firestore/pipelines';
import { INITIAL_COMPANIONS } from '../data/seed';
import {
  ActivityCategory,
  Booking,
  Companion,
  CompanionApplicationInput,
  RefundReason,
  RefundRequest,
  Review,
  StoredApplicationSummary,
} from '../models/types';
import { FirebaseService } from './firebase.service';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class FirestoreService {
  private readonly firebase = inject(FirebaseService);
  private readonly storageService = inject(StorageService);

  /**
   * Fetches persisted companions and per-companion reviews via Firestore Enterprise Pipelines.
   * Queries `accanto_companions/{id}/reviews` directly so rules stay strictly scoped to `accanto_*`.
   */
  async fetchPersistedCompanionsAndReviews(): Promise<{
    companions: Companion[];
    reviewsByCompanion: Record<string, Review[]>;
  }> {
    const db = this.firebase.db;
    const companionsSnap = await execute(
      db
        .pipeline()
        .collection('accanto_companions')
        .sort(field('createdAt').descending()),
    );

    const companions: Companion[] = companionsSnap.results
      .map((res) => {
        const data = res.data() as Record<string, unknown> | undefined;
        if (!data || !res.id) return null;
        return {
          id: res.id,
          ownerUid: typeof data['ownerUid'] === 'string' ? data['ownerUid'] : undefined,
          firstName: String(data['firstName'] ?? ''),
          lastNameInitial: String(data['lastNameInitial'] ?? ''),
          age: Number(data['age'] ?? 18),
          city: String(data['city'] ?? ''),
          neighborhood: String(data['neighborhood'] ?? ''),
          tagline: String(data['tagline'] ?? ''),
          bio: String(data['bio'] ?? ''),
          photoUrl: String(data['photoUrl'] ?? 'images/companion-chiara.png'),
          hourlyRate: Number(data['hourlyRate'] ?? 20),
          rating: Number(data['rating'] ?? 5.0),
          reviewCount: Number(data['reviewCount'] ?? 0),
          completedOutings: Number(data['completedOutings'] ?? 0),
          responseTimeLabel: String(data['responseTimeLabel'] ?? 'Risponde in ~15 min'),
          availableToday: Boolean(data['availableToday']),
          verificationStatus:
            data['verificationStatus'] === 'verified' ? 'verified' : 'pending',
          verificationMeta: (data['verificationMeta'] as Companion['verificationMeta']) ?? {
            idDocumentVerified: false,
            idDocumentType: 'Documento caricato',
            selfieCheckVerified: false,
            ethicsCodeSigned: true,
            verifiedSince: 'In verifica',
          },
          categories: Array.isArray(data['categories'])
            ? (data['categories'] as ActivityCategory[])
            : ['caffe'],
          languages: Array.isArray(data['languages'])
            ? (data['languages'] as string[])
            : ['Italiano'],
          interests: Array.isArray(data['interests'])
            ? (data['interests'] as string[])
            : [],
          packages: Array.isArray(data['packages'])
            ? (data['packages'] as Companion['packages'])
            : [],
          reviews: [],
          outingRules: Array.isArray(data['outingRules'])
            ? (data['outingRules'] as string[])
            : [],
        } as Companion;
      })
      .filter((item): item is Companion => item !== null);

    const companionIds = Array.from(
      new Set([
        ...companions.map((c) => c.id),
        ...INITIAL_COMPANIONS.map((c) => c.id),
      ]),
    );

    const reviewSnapshots = await Promise.allSettled(
      companionIds.map(async (companionId) => {
        const snap = await execute(
          db
            .pipeline()
            .collection(`accanto_companions/${companionId}/reviews`)
            .sort(field('createdAt').descending()),
        );
        return { companionId, results: snap.results };
      }),
    );

    const reviewsByCompanion: Record<string, Review[]> = {};
    for (const settled of reviewSnapshots) {
      if (settled.status !== 'fulfilled') continue;
      const { companionId, results } = settled.value;
      for (const res of results) {
        const data = res.data() as Record<string, unknown> | undefined;
        if (!data || !res.id) continue;

        const review: Review = {
          id: res.id,
          authorName: String(data['authorName'] ?? 'Cliente verificato'),
          dateLabel: String(data['dateLabel'] ?? 'Recente'),
          rating: Number(data['rating'] ?? 5),
          activityLabel: String(data['activityLabel'] ?? 'Uscita verificata'),
          comment: String(data['comment'] ?? ''),
          tags: Array.isArray(data['tags']) ? (data['tags'] as string[]) : [],
        };
        if (!reviewsByCompanion[companionId]) {
          reviewsByCompanion[companionId] = [];
        }
        reviewsByCompanion[companionId].push(review);
      }
    }

    return { companions, reviewsByCompanion };
  }

  /**
   * Real-time listener for authenticated user's bookings.
   */
  subscribeToUserBookings(
    userUid: string,
    onData: (bookings: Booking[]) => void,
    onError: (err: unknown) => void,
  ): Unsubscribe {
    const q = query(
      collection(this.firebase.db, 'accanto_bookings'),
      where('userUid', '==', userUid),
      orderBy('createdAt', 'desc'),
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const items: Booking[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userUid: String(data['userUid'] ?? userUid),
            companionOwnerUid:
              typeof data['companionOwnerUid'] === 'string'
                ? data['companionOwnerUid']
                : undefined,
            companionId: String(data['companionId'] ?? ''),
            companionName: String(data['companionName'] ?? ''),
            companionPhoto: String(data['companionPhoto'] ?? ''),
            companionCity: String(data['companionCity'] ?? ''),
            packageTitle: String(data['packageTitle'] ?? ''),
            category: (data['category'] as ActivityCategory) ?? 'caffe',
            date: String(data['date'] ?? ''),
            time: String(data['time'] ?? ''),
            durationHours: Number(data['durationHours'] ?? 1),
            meetingPlace: String(data['meetingPlace'] ?? ''),
            notes: typeof data['notes'] === 'string' ? data['notes'] : undefined,
            baseAmount: Number(data['baseAmount'] ?? 0),
            protectionFee: Number(data['protectionFee'] ?? 0),
            totalAmount: Number(data['totalAmount'] ?? 0),
            status: (data['status'] as Booking['status']) ?? 'confirmed',
            createdAt: String(data['createdAt'] ?? ''),
            hasReview: Boolean(data['hasReview']),
            refundRequest: data['refundRequest'] as RefundRequest | undefined,
          };
        });
        onData(items);
      },
      onError,
    );
  }

  subscribeToUserApplications(
    userUid: string,
    onData: (apps: StoredApplicationSummary[]) => void,
    onError: (err: unknown) => void,
  ): Unsubscribe {
    const q = query(
      collection(this.firebase.db, 'accanto_applications'),
      where('applicantUid', '==', userUid),
      orderBy('createdAt', 'desc'),
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const apps: StoredApplicationSummary[] = snapshot.docs.map((d) => {
          const data = d.data();
          const rawNum = String(data['documentNumber'] ?? '');
          const masked =
            rawNum.length > 4
              ? `${rawNum.slice(0, 2)}***${rawNum.slice(-2)}`
              : '***';
          return {
            id: d.id,
            companionId: String(data['companionId'] ?? ''),
            documentType: String(data['documentType'] ?? 'cie'),
            documentNumberMasked: masked,
            status: (data['status'] as StoredApplicationSummary['status']) ?? 'pending',
            createdAt: String(data['createdAt'] ?? ''),
          };
        });
        onData(apps);
      },
      onError,
    );
  }

  subscribeToUserFavorites(
    userUid: string,
    onData: (favorites: string[]) => void,
  ): Unsubscribe {
    return onSnapshot(
      doc(this.firebase.db, 'accanto_users', userUid),
      (snap) => {
        if (!snap.exists()) {
          onData([]);
          return;
        }
        const data = snap.data();
        onData(Array.isArray(data['favorites']) ? (data['favorites'] as string[]) : []);
      },
      () => {},
    );
  }

  async saveUserFavorites(
    userUid: string,
    favorites: string[],
    userMeta?: { displayName?: string | null; email?: string | null },
  ): Promise<void> {
    const payload: Record<string, unknown> = {
      favorites: favorites.slice(0, 100),
      updatedAt: new Date().toISOString(),
    };
    if (userMeta?.displayName) payload['displayName'] = userMeta.displayName.slice(0, 120);
    if (userMeta?.email) payload['email'] = userMeta.email.slice(0, 200);

    await setDoc(doc(this.firebase.db, 'accanto_users', userUid), payload, {
      merge: true,
    });
  }

  async createBooking(payload: {
    userUid: string;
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
    const protectionFee = Number((payload.baseAmount * 0.05).toFixed(2));
    const totalAmount = Number((payload.baseAmount + protectionFee).toFixed(2));
    const createdAt = new Date().toISOString();

    const docData: Record<string, unknown> = {
      userUid: payload.userUid,
      companionId: payload.companion.id,
      companionName: `${payload.companion.firstName} ${payload.companion.lastNameInitial}`,
      companionPhoto: payload.companion.photoUrl,
      companionCity: payload.companion.city,
      packageTitle: payload.packageTitle,
      category: payload.category,
      date: payload.date,
      time: payload.time,
      durationHours: payload.durationHours,
      meetingPlace: payload.meetingPlace.trim(),
      baseAmount: payload.baseAmount,
      protectionFee,
      totalAmount,
      status: 'confirmed',
      createdAt,
      hasReview: false,
    };

    if (payload.notes?.trim()) {
      docData['notes'] = payload.notes.trim().slice(0, 500);
    }
    if (payload.companion.ownerUid) {
      docData['companionOwnerUid'] = payload.companion.ownerUid;
    }

    const ref = await addDoc(collection(this.firebase.db, 'accanto_bookings'), docData);
    return {
      id: ref.id,
      ...(docData as Omit<Booking, 'id'>),
    };
  }

  async markBookingCompleted(bookingId: string): Promise<void> {
    await updateDoc(doc(this.firebase.db, 'accanto_bookings', bookingId), {
      status: 'completed',
    });
  }

  async submitReview(payload: {
    authorUid: string;
    authorName: string;
    bookingId: string;
    companionId: string;
    activityLabel: string;
    rating: number;
    comment: string;
    tags: string[];
  }): Promise<Review> {
    const createdAt = new Date().toISOString();
    const dateLabel = new Date().toLocaleDateString('it-IT', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const reviewDoc = {
      authorUid: payload.authorUid,
      authorName: payload.authorName.slice(0, 80),
      dateLabel,
      rating: payload.rating,
      activityLabel: payload.activityLabel.slice(0, 120),
      comment: payload.comment.trim().slice(0, 1000),
      tags: payload.tags.slice(0, 8),
      bookingId: payload.bookingId,
      createdAt,
    };

    const ref = await addDoc(
      collection(this.firebase.db, 'accanto_companions', payload.companionId, 'reviews'),
      reviewDoc,
    );

    await updateDoc(doc(this.firebase.db, 'accanto_bookings', payload.bookingId), {
      hasReview: true,
    });

    return {
      id: ref.id,
      authorName: reviewDoc.authorName,
      dateLabel: reviewDoc.dateLabel,
      rating: reviewDoc.rating,
      activityLabel: reviewDoc.activityLabel,
      comment: reviewDoc.comment,
      tags: reviewDoc.tags,
    };
  }

  async submitRefundRequest(payload: {
    userUid: string;
    booking: Booking;
    reason: RefundReason;
    reasonLabel: string;
    description: string;
    eligibilityPercent: 50 | 100;
    proofFile?: File;
    proofFileName?: string;
  }): Promise<void> {
    let proofUrl: string | undefined;
    let finalProofName = payload.proofFileName;

    if (payload.proofFile) {
      const uploaded = await this.storageService.uploadFileOrFallback(
        payload.proofFile,
        `accanto_refunds/${payload.userUid}/${payload.booking.id}/${Date.now()}_${payload.proofFile.name}`,
      );
      finalProofName = uploaded.fileName;
      proofUrl = uploaded.downloadUrl;
    }

    const refundAmount = Number(
      ((payload.booking.totalAmount * payload.eligibilityPercent) / 100).toFixed(2),
    );

    const refundRequest: Record<string, unknown> = {
      id: `ref-${Date.now()}`,
      bookingId: payload.booking.id,
      reason: payload.reason,
      reasonLabel: payload.reasonLabel,
      description: payload.description.trim().slice(0, 1500),
      eligibilityPercent: payload.eligibilityPercent,
      refundAmount,
      submittedAt: new Date().toLocaleDateString('it-IT', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: 'in_review',
    };

    if (finalProofName) refundRequest['proofFileName'] = finalProofName.slice(0, 200);
    if (proofUrl) refundRequest['proofUrl'] = proofUrl.slice(0, 1000);

    await updateDoc(doc(this.firebase.db, 'accanto_bookings', payload.booking.id), {
      status: 'refund_requested',
      refundRequest,
    });
  }

  async registerCompanion(
    applicantUid: string,
    input: CompanionApplicationInput,
  ): Promise<Companion> {
    const docMap = {
      cie: 'Carta d’Identità Elettronica',
      passaporto: 'Passaporto',
      patente: 'Patente di Guida',
    };

    let finalPhotoUrl = input.photoUrl;
    if (input.photoFile) {
      const uploadedAvatar = await this.storageService.uploadFileOrFallback(
        input.photoFile,
        `accanto_avatars/${applicantUid}/${Date.now()}_${input.photoFile.name}`,
        { allowInlineImageFallback: true },
      );
      if (uploadedAvatar.downloadUrl && uploadedAvatar.downloadUrl.length <= 500) {
        finalPhotoUrl = uploadedAvatar.downloadUrl;
      } else if (finalPhotoUrl.startsWith('blob:')) {
        finalPhotoUrl = 'images/companion-chiara.png';
      }
    } else if (finalPhotoUrl.startsWith('blob:')) {
      finalPhotoUrl = 'images/companion-chiara.png';
    }

    const uploadDocItem = async (
      item: CompanionApplicationInput['frontDoc'],
      slot: string,
    ) => {
      if (item.file) {
        const res = await this.storageService.uploadFileOrFallback(
          item.file,
          `accanto_applications/${applicantUid}/${Date.now()}_${slot}_${item.file.name}`,
        );
        const out: Record<string, string> = {
          fileName: res.fileName.slice(0, 200),
          fileSizeLabel: res.fileSizeLabel.slice(0, 40),
        };
        if (res.downloadUrl) out['downloadUrl'] = res.downloadUrl.slice(0, 1000);
        return out;
      }
      return {
        fileName: item.fileName.slice(0, 200),
        fileSizeLabel: item.fileSizeLabel.slice(0, 40),
      };
    };

    const frontDocMeta = await uploadDocItem(input.frontDoc, 'front');
    const selfieDocMeta = await uploadDocItem(input.selfieDoc, 'selfie');
    const backDocMeta = input.backDoc
      ? await uploadDocItem(input.backDoc, 'back')
      : undefined;

    const createdAt = new Date().toISOString();
    const primaryCat = input.categories[0] ?? 'caffe';

    const companionData = {
      ownerUid: applicantUid,
      firstName: input.firstName.trim().slice(0, 60),
      lastNameInitial: `${input.lastName.trim().charAt(0).toUpperCase()}.`,
      age: input.age,
      city: input.city,
      neighborhood: input.neighborhood.trim().slice(0, 80),
      tagline: input.tagline.trim().slice(0, 200),
      bio: input.bio.trim().slice(0, 2000),
      photoUrl: finalPhotoUrl.slice(0, 500),
      hourlyRate: input.hourlyRate,
      rating: 5.0,
      reviewCount: 0,
      completedOutings: 0,
      responseTimeLabel: 'Risponde in ~15 min',
      availableToday: true,
      verificationStatus: 'pending' as const,
      verificationMeta: {
        idDocumentVerified: false,
        idDocumentType: docMap[input.documentType],
        selfieCheckVerified: false,
        ethicsCodeSigned: true,
        verifiedSince: 'In verifica',
      },
      categories: input.categories.slice(0, 8),
      languages: (input.languages.length > 0 ? input.languages : ['Italiano']).slice(0, 10),
      interests: ['Compagnia autentica', 'Dialogo sereno'],
      packages: [
        {
          id: `pkg-${Date.now()}-1`,
          title: input.featuredPackageTitle.trim().slice(0, 100),
          description: input.featuredPackageDesc.trim().slice(0, 300),
          durationLabel: `${input.featuredPackageHours} ore`,
          durationHours: input.featuredPackageHours,
          price: input.featuredPackagePrice,
          category: primaryCat,
        },
        {
          id: `pkg-${Date.now()}-2`,
          title: 'Uscita su misura (1 ora)',
          description:
            'Caffè, passeggiata o chiacchiera rilassata in un locale pubblico centrale.',
          durationLabel: '1 ora',
          durationHours: 1,
          price: input.hourlyRate,
          category: primaryCat,
        },
      ],
      outingRules: [
        'Incontri esclusivamente in luoghi pubblici e frequentati.',
        'Compagnia platonica basata su rispetto, cortesia e sicurezza.',
        'Documenti d’identità depositati presso Accanto a tutela di entrambe le parti.',
      ],
      createdAt,
    };

    const companionRef = await addDoc(
      collection(this.firebase.db, 'accanto_companions'),
      companionData,
    );

    const applicationDoc: Record<string, unknown> = {
      applicantUid,
      companionId: companionRef.id,
      status: 'pending',
      documentType: input.documentType,
      documentNumber: input.documentNumber.trim().toUpperCase().slice(0, 40),
      documentExpiry: input.documentExpiry,
      frontDoc: frontDocMeta,
      selfieDoc: selfieDocMeta,
      acceptedAdult: true,
      acceptedAuthenticDocs: true,
      acceptedEthicsCode: true,
      createdAt,
    };

    if (backDocMeta) {
      applicationDoc['backDoc'] = backDocMeta;
    }

    await addDoc(
      collection(this.firebase.db, 'accanto_applications'),
      applicationDoc,
    );

    return {
      id: companionRef.id,
      ...companionData,
      reviews: [],
    };
  }
}
