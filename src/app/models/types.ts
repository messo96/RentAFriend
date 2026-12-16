export type ActivityCategory =
  | 'cinema'
  | 'ristorante'
  | 'caffe'
  | 'musei'
  | 'passeggiata'
  | 'concerti'
  | 'eventi'
  | 'sport';

export type VerificationStatus = 'verified' | 'pending';

export type DocumentType = 'cie' | 'passaporto' | 'patente';

export interface CompanionPackage {
  id: string;
  title: string;
  description: string;
  durationLabel: string;
  durationHours: number;
  price: number;
  category: ActivityCategory;
}

export interface Review {
  id: string;
  authorName: string;
  dateLabel: string;
  rating: number;
  activityLabel: string;
  comment: string;
  tags: string[];
}

export interface VerificationMeta {
  idDocumentVerified: boolean;
  idDocumentType: string;
  selfieCheckVerified: boolean;
  ethicsCodeSigned: boolean;
  verifiedSince: string;
}

export interface Companion {
  id: string;
  ownerUid?: string;
  firstName: string;
  lastNameInitial: string;
  age: number;
  city: string;
  neighborhood: string;
  tagline: string;
  bio: string;
  photoUrl: string;
  hourlyRate: number;
  rating: number;
  reviewCount: number;
  completedOutings: number;
  responseTimeLabel: string;
  availableToday: boolean;
  verificationStatus: VerificationStatus;
  verificationMeta: VerificationMeta;
  categories: ActivityCategory[];
  languages: string[];
  interests: string[];
  packages: CompanionPackage[];
  reviews: Review[];
  outingRules: string[];
}

export type BookingStatus =
  | 'confirmed'
  | 'completed'
  | 'refund_requested'
  | 'refunded';

export type RefundReason =
  | 'no_show'
  | 'mismatch'
  | 'disrespectful'
  | 'interrupted';

export interface RefundRequest {
  id: string;
  bookingId: string;
  reason: RefundReason;
  reasonLabel: string;
  description: string;
  eligibilityPercent: 50 | 100;
  refundAmount: number;
  proofFileName?: string;
  proofUrl?: string;
  submittedAt: string;
  status: 'in_review' | 'approved';
}

export interface Booking {
  id: string;
  userUid?: string;
  companionOwnerUid?: string;
  companionId: string;
  companionName: string;
  companionPhoto: string;
  companionCity: string;
  packageTitle: string;
  category: ActivityCategory;
  date: string;
  time: string;
  durationHours: number;
  meetingPlace: string;
  notes?: string;
  baseAmount: number;
  protectionFee: number;
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
  hasReview?: boolean;
  refundRequest?: RefundRequest;
}

export interface DocumentUploadItem {
  fileName: string;
  fileSizeLabel: string;
  previewUrl?: string;
  file?: File;
}

export interface CompanionApplicationInput {
  firstName: string;
  lastName: string;
  age: number;
  city: string;
  neighborhood: string;
  tagline: string;
  bio: string;
  languages: string[];
  photoUrl: string;
  photoFile?: File;
  categories: ActivityCategory[];
  hourlyRate: number;
  featuredPackageTitle: string;
  featuredPackageDesc: string;
  featuredPackageHours: number;
  featuredPackagePrice: number;
  documentType: DocumentType;
  documentNumber: string;
  documentExpiry: string;
  frontDoc: DocumentUploadItem;
  backDoc?: DocumentUploadItem;
  selfieDoc: DocumentUploadItem;
}

export type AppTab = 'explore' | 'bookings' | 'safety' | 'onboarding';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning';
}

export interface StoredApplicationSummary {
  id: string;
  companionId: string;
  documentType: string;
  documentNumberMasked: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}
