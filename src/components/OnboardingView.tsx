import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  FileCheck2,
  FileText,
  Lock,
  LogIn,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { BOOKING_CITIES, CATEGORIES } from '../data/categories';
import { useApp } from '../context/AppContext';
import { ActivityCategory, Companion, DocumentType, DocumentUploadItem } from '../types';
import { resolveAssetUrl } from '../utils/assetUrl';
import { CategoryIcon } from './CategoryIcon';

const DEMO_AVATARS = [
  { label: 'Foto demo 1', url: '/images/companion-elena.png' },
  { label: 'Foto demo 2', url: '/images/companion-marco.png' },
  { label: 'Foto demo 3', url: '/images/companion-chiara.png' },
];

export function OnboardingView() {
  const { user, openAuthModal, registerCompanion, myApplications, setActiveTab } =
    useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submittedCompanion, setSubmittedCompanion] = useState<Companion | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState<string>('');

  // Step 1: Profile
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState<number>(27);
  const [city, setCity] = useState<string>(BOOKING_CITIES[0]);
  const [neighborhood, setNeighborhood] = useState('');
  const [tagline, setTagline] = useState('');
  const [bio, setBio] = useState('');
  const [languagesText, setLanguagesText] = useState('Italiano, Inglese');
  const [photoUrl, setPhotoUrl] = useState('/images/companion-chiara.png');
  const [photoFile, setPhotoFile] = useState<File | undefined>();
  const [uploadedAvatarName, setUploadedAvatarName] = useState<string>('');

  // Step 2: Activities & Pricing
  const [categories, setCategories] = useState<ActivityCategory[]>(['cinema', 'caffe']);
  const [hourlyRate, setHourlyRate] = useState<number>(22);
  const [featuredPackageTitle, setFeaturedPackageTitle] = useState('Cinema & Chiacchiera serale');
  const [featuredPackageDesc, setFeaturedPackageDesc] = useState(
    'Film insieme e mezz’ora davanti a un caffè o gelato per scambiare opinioni in relax.',
  );
  const [featuredPackageHours, setFeaturedPackageHours] = useState<number>(2);
  const [featuredPackagePrice, setFeaturedPackagePrice] = useState<number>(40);

  // Step 3: Mandatory Documents
  const [documentType, setDocumentType] = useState<DocumentType>('cie');
  const [documentNumber, setDocumentNumber] = useState('');
  const [documentExpiry, setDocumentExpiry] = useState('2030-06-30');
  const [frontDoc, setFrontDoc] = useState<DocumentUploadItem | null>(null);
  const [backDoc, setBackDoc] = useState<DocumentUploadItem | null>(null);
  const [selfieDoc, setSelfieDoc] = useState<DocumentUploadItem | null>(null);
  const [acceptAdult, setAcceptAdult] = useState(false);
  const [acceptAuthenticDocs, setAcceptAuthenticDocs] = useState(false);
  const [acceptEthicsCode, setAcceptEthicsCode] = useState(false);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setPhotoUrl(objectUrl);
    setPhotoFile(file);
    setUploadedAvatarName(file.name);
  };

  const handleDocUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (item: DocumentUploadItem | null) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const previewUrl = file.type.startsWith('image/')
      ? URL.createObjectURL(file)
      : undefined;
    setter({
      fileName: file.name,
      fileSizeLabel: sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
      previewUrl,
      file,
    });
  };

  const fillDemoDocuments = () => {
    setDocumentNumber('CA48291LM');
    setDocumentExpiry('2031-09-15');
    setFrontDoc({
      fileName: 'carta_identita_fronte_demo.jpg',
      fileSizeLabel: '420 KB',
    });
    setBackDoc({
      fileName: 'carta_identita_retro_demo.jpg',
      fileSizeLabel: '390 KB',
    });
    setSelfieDoc({
      fileName: 'selfie_verifica_identita_demo.jpg',
      fileSizeLabel: '510 KB',
    });
    setAcceptAdult(true);
    setAcceptAuthenticDocs(true);
    setAcceptEthicsCode(true);
    setStepError('');
  };

  const toggleCategory = (cat: ActivityCategory) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const validateAndNext = () => {
    setStepError('');

    if (step === 1) {
      if (firstName.trim().length < 2 || lastName.trim().length < 2) {
        setStepError('Inserisci nome e cognome completi.');
        return;
      }
      if (age < 18 || age > 99) {
        setStepError('Per iscriversi come Companion è necessario avere almeno 18 anni.');
        return;
      }
      if (neighborhood.trim().length < 2 || tagline.trim().length < 8 || bio.trim().length < 20) {
        setStepError(
          'Compila quartiere, frase di presentazione e una breve bio (minimo 20 caratteri).',
        );
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (categories.length === 0) {
        setStepError('Seleziona almeno un’attività per cui offri compagnia.');
        return;
      }
      if (featuredPackageTitle.trim().length < 4 || featuredPackagePrice < 10) {
        setStepError('Definisci il titolo e il prezzo del tuo pacchetto principale.');
        return;
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      if (documentNumber.trim().length < 5 || !documentExpiry) {
        setStepError('Inserisci numero e scadenza del documento d’identità.');
        return;
      }
      const needsBack = documentType !== 'passaporto';
      if (!frontDoc || (needsBack && !backDoc) || !selfieDoc) {
        setStepError(
          'Il caricamento dei documenti richiesti (fronte, retro e selfie di controllo) è obbligatorio per tutelare i clienti.',
        );
        return;
      }
      if (!acceptAdult || !acceptAuthenticDocs || !acceptEthicsCode) {
        setStepError(
          'Conferma tutte e tre le dichiarazioni obbligatorie e il Codice Etico Platonico.',
        );
        return;
      }
      setStep(4);
    }
  };

  const handleFinalSubmit = async () => {
    if (!frontDoc || !selfieDoc) return;
    if (!user) {
      openAuthModal('Accedi o crea un account per salvare candidatura e documenti su Firebase.');
      return;
    }

    setStepError('');
    setSubmitting(true);
    try {
      const created = await registerCompanion({
        firstName,
        lastName,
        age,
        city,
        neighborhood,
        tagline,
        bio,
        languages: languagesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        photoUrl,
        photoFile,
        categories,
        hourlyRate,
        featuredPackageTitle,
        featuredPackageDesc,
        featuredPackageHours,
        featuredPackagePrice,
        documentType,
        documentNumber,
        documentExpiry,
        frontDoc,
        backDoc: backDoc ?? undefined,
        selfieDoc,
      });
      setSubmittedCompanion(created);
    } catch (err) {
      if ((err as Error)?.message !== 'AUTH_REQUIRED') {
        setStepError('Errore durante il salvataggio della candidatura su Firebase. Riprova.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const netPerHour = Math.round(hourlyRate * 0.88);
  const uploadedDocsCount = [
    frontDoc,
    documentType === 'passaporto' ? true : backDoc,
    selfieDoc,
  ].filter(Boolean).length;
  const requiredDocsCount = documentType === 'passaporto' ? 2 : 3;

  if (submittedCompanion) {
    return (
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-border-warm bg-surface p-6 text-center shadow-warm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft text-sage">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-ink">
          Candidatura salvata su Firebase
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Grazie <strong className="text-ink">{submittedCompanion.firstName}</strong>. Il profilo è
          stato registrato e i documenti ({requiredDocsCount}/{requiredDocsCount} caricati) sono in
          stato <strong className="text-terracotta">Documenti in verifica</strong> da parte del
          Team Sicurezza prima dell’attivazione completa.
        </p>

        <div className="mt-6 rounded-2xl border border-border-warm bg-canvas p-5 text-left text-xs text-muted">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-ink">
              {submittedCompanion.firstName} {submittedCompanion.lastNameInitial} ·{' '}
              {submittedCompanion.city}
            </span>
            <span className="font-bold text-sage">€{submittedCompanion.hourlyRate}/ora</span>
          </div>
          <p className="mt-1">{submittedCompanion.tagline}</p>
        </div>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-sage px-6 py-3 text-sm font-semibold text-white transition hover:bg-sage-hover"
          >
            Vedi nella vetrina Esplora
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Existing user applications notice if any */}
      {myApplications.length > 0 && (
        <div className="rounded-2xl border border-sage/30 bg-sage-soft/55 px-5 py-4 text-xs text-ink">
          <p className="font-semibold text-sage">
            Hai {myApplications.length}{' '}
            {myApplications.length === 1
              ? 'candidatura salvata su Firebase'
              : 'candidature salvate su Firebase'}
          </p>
          <p className="mt-0.5 text-muted">
            Ultima pratica: documento {myApplications[0].documentType.toUpperCase()} (
            {myApplications[0].documentNumberMasked}) — stato:{' '}
            <strong className="text-ink">
              {myApplications[0].status === 'pending'
                ? 'In verifica'
                : myApplications[0].status === 'approved'
                  ? 'Approvata'
                  : 'Respinta'}
            </strong>
            .
          </p>
        </div>
      )}

      {/* Header Banner */}
      <div className="rounded-[2rem] border border-border-warm bg-surface p-6 shadow-warm sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-sage">
              <ShieldCheck className="h-3.5 w-3.5" />
              Iscrizione Companion con Verifica Documenti
            </span>
            <h1 className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Offri la tua compagnia e guadagna in sicurezza
            </h1>
            <p className="mt-1 text-sm text-muted">
              Per tutelare chi prenota, ogni Companion completa la verifica dell’identità prima di
              essere attivato.
            </p>
          </div>
        </div>

        {/* 4-Step Progress Indicator */}
        <div className="mt-6 grid grid-cols-4 gap-2">
          {[
            { num: 1, label: 'Profilo' },
            { num: 2, label: 'Attività & Prezzi' },
            { num: 3, label: 'Documenti ID' },
            { num: 4, label: 'Riepilogo' },
          ].map((item) => {
            const done = step > item.num;
            const current = step === item.num;
            return (
              <div
                key={item.num}
                className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-semibold transition ${
                  current
                    ? 'border-sage bg-sage-soft text-sage'
                    : done
                      ? 'border-sage/30 bg-canvas text-ink'
                      : 'border-border-warm bg-canvas text-muted'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    current || done ? 'bg-sage text-white' : 'bg-subtle text-muted'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : item.num}
                </span>
                <span className="truncate">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Form Card */}
      <div className="rounded-[2rem] border border-border-warm bg-surface p-6 shadow-warm sm:p-8">
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-serif text-xl font-semibold text-ink">
              1. Racconta chi sei
            </h2>

            <div className="flex flex-col items-start gap-5 rounded-2xl bg-canvas p-4 sm:flex-row sm:items-center">
              <img
                src={resolveAssetUrl(photoUrl)}
                alt="Anteprima foto profilo"
                className="h-24 w-24 shrink-0 rounded-2xl object-cover object-top ring-2 ring-sage/20"
              />
              <div className="flex-1 space-y-2">
                <p className="text-sm font-semibold text-ink">Foto profilo amichevole</p>
                <p className="text-xs text-muted">
                  Scegli una foto naturale alla luce del giorno in cui sorridi.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink ring-1 ring-border-warm transition hover:border-sage">
                    <Camera className="h-3.5 w-3.5 text-sage" />
                    <span>{uploadedAvatarName || 'Carica tua foto'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                    />
                  </label>
                  {DEMO_AVATARS.map((av) => (
                    <button
                      key={av.url}
                      type="button"
                      onClick={() => {
                        setPhotoUrl(av.url);
                        setPhotoFile(undefined);
                        setUploadedAvatarName('');
                      }}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                        photoUrl === av.url
                          ? 'bg-sage text-white'
                          : 'bg-subtle text-muted hover:text-ink'
                      }`}
                    >
                      {av.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Nome *</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Es. Giulia"
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Cognome * <span className="font-normal text-muted">(solo iniziale)</span>
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Es. Moretti"
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Età (18+) *</label>
                <input
                  type="number"
                  min={18}
                  max={90}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Città *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
                >
                  {BOOKING_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Quartiere / Zona *
                </label>
                <input
                  type="text"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  placeholder="Es. Navigli / Centro"
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Lingue parlate</label>
                <input
                  type="text"
                  value={languagesText}
                  onChange={(e) => setLanguagesText(e.target.value)}
                  placeholder="Italiano, Inglese"
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Frase breve di presentazione *
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Es. Compagna serena per cinema d’autore, librerie e buoni caffè."
                className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                La tua bio (cosa ti piace fare insieme agli altri) *
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Descrivi il tuo carattere, le tue passioni e come metti a proprio agio chi esce con te..."
                className="w-full rounded-xl border border-border-warm bg-canvas p-3.5 text-sm text-ink focus:border-sage focus:outline-none"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="font-serif text-xl font-semibold text-ink">
              2. Attività proposte e listino prezzi
            </h2>

            <div>
              <label className="mb-2 block text-xs font-semibold text-ink">
                In quali uscite ti senti più a tuo agio? *
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {CATEGORIES.map((cat) => {
                  const selected = categories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`flex items-center gap-2 rounded-2xl border p-3 text-left text-xs font-semibold transition ${
                        selected
                          ? 'border-sage bg-sage-soft text-sage'
                          : 'border-border-warm bg-canvas text-muted hover:text-ink'
                      }`}
                    >
                      <CategoryIcon category={cat.id} className="h-4 w-4 shrink-0" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-border-warm bg-canvas p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink">Tariffa oraria base</p>
                  <p className="text-xs text-muted">
                    Scegli liberamente il tuo compenso orario (tra €15 e €60).
                  </p>
                </div>
                <p className="font-serif text-2xl font-semibold text-sage">€{hourlyRate} / ora</p>
              </div>
              <input
                type="range"
                min={15}
                max={60}
                value={hourlyRate}
                onChange={(e) => setHourlyRate(Number(e.target.value))}
                className="mt-4 w-full accent-sage"
              />
              <div className="mt-2 flex items-center justify-between text-xs text-muted">
                <span>€15/h</span>
                <span className="font-medium text-ink">
                  Guadagno netto stimato: ~€{netPerHour}/ora
                </span>
                <span>€60/h</span>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-border-warm bg-canvas p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-terracotta" />
                <p className="text-sm font-semibold text-ink">
                  Il tuo pacchetto consigliato (tipo menu)
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    Titolo pacchetto *
                  </label>
                  <input
                    type="text"
                    value={featuredPackageTitle}
                    onChange={(e) => setFeaturedPackageTitle(e.target.value)}
                    className="w-full rounded-xl border border-border-warm bg-surface px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink">Ore</label>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={featuredPackageHours}
                      onChange={(e) => setFeaturedPackageHours(Number(e.target.value))}
                      className="w-full rounded-xl border border-border-warm bg-surface px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink">Prezzo €</label>
                    <input
                      type="number"
                      min={10}
                      max={300}
                      value={featuredPackagePrice}
                      onChange={(e) => setFeaturedPackagePrice(Number(e.target.value))}
                      className="w-full rounded-xl border border-border-warm bg-surface px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Descrizione del pacchetto
                </label>
                <input
                  type="text"
                  value={featuredPackageDesc}
                  onChange={(e) => setFeaturedPackageDesc(e.target.value)}
                  className="w-full rounded-xl border border-border-warm bg-surface px-3 py-2 text-sm text-ink focus:border-sage focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-serif text-xl font-semibold text-ink">
                  3. Verifica Identità Obbligatoria
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  A tutela di ogni cliente, verifichiamo i documenti prima di attivare il profilo.
                </p>
              </div>
              <button
                type="button"
                onClick={fillDemoDocuments}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-sage/35 bg-sage-soft px-3.5 py-2 text-xs font-semibold text-sage transition hover:bg-sage hover:text-white"
              >
                <FileCheck2 className="h-3.5 w-3.5" />
                Carica documenti demo (test)
              </button>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl bg-sage-soft/60 p-4 text-xs leading-relaxed text-sage">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Privacy garantita:</strong> i documenti sono salvati in modo sicuro e
                accessibili solo per la verifica dell’identità. Non vengono mai mostrati ai
                clienti né condivisi con terzi.
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Tipo di documento *
                </label>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value as DocumentType)}
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
                >
                  <option value="cie">Carta d’Identità</option>
                  <option value="passaporto">Passaporto</option>
                  <option value="patente">Patente di Guida</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Numero documento *
                </label>
                <input
                  type="text"
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value)}
                  placeholder="Es. CA12345AA"
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-sm uppercase text-ink focus:border-sage focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Data di scadenza *
                </label>
                <input
                  type="date"
                  value={documentExpiry}
                  onChange={(e) => setDocumentExpiry(e.target.value)}
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-sm text-ink focus:border-sage focus:outline-none"
                />
              </div>
            </div>

            {/* 3 Upload Zones */}
            <div className="grid gap-4 sm:grid-cols-3">
              <DocUploadZone
                title="Fronte documento *"
                subtitle="Foto nitida o PDF"
                item={frontDoc}
                onSelect={(e) => handleDocUpload(e, setFrontDoc)}
                onClear={() => setFrontDoc(null)}
              />

              <DocUploadZone
                title={
                  documentType === 'passaporto'
                    ? 'Retro (non necessario)'
                    : 'Retro documento *'
                }
                subtitle="Tutti i bordi visibili"
                item={backDoc}
                disabled={documentType === 'passaporto'}
                onSelect={(e) => handleDocUpload(e, setBackDoc)}
                onClear={() => setBackDoc(null)}
              />

              <DocUploadZone
                title="Selfie con documento *"
                subtitle="Volto e documento leggibili"
                item={selfieDoc}
                onSelect={(e) => handleDocUpload(e, setSelfieDoc)}
                onClear={() => setSelfieDoc(null)}
              />
            </div>

            {/* Mandatory Checkboxes */}
            <div className="space-y-2.5 rounded-2xl border border-border-warm bg-canvas p-4 text-xs text-ink">
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={acceptAdult}
                  onChange={(e) => setAcceptAdult(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-sage"
                />
                <span>Dichiaro di essere maggiorenne (18+) e legalmente residente in Italia.</span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={acceptAuthenticDocs}
                  onChange={(e) => setAcceptAuthenticDocs(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-sage"
                />
                <span>
                  Confermo che i documenti caricati sono autentici, in corso di validità e
                  appartengono alla mia persona.
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={acceptEthicsCode}
                  onChange={(e) => setAcceptEthicsCode(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-sage"
                />
                <span>
                  Accetto il <strong>Codice Etico Platonico</strong> di Accanto (solo uscite
                  amichevoli in luoghi pubblici, puntualità e rispetto assoluto).
                </span>
              </label>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="font-serif text-xl font-semibold text-ink">
              4. Riepilogo della tua candidatura
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border-warm bg-canvas p-5">
                <div className="flex items-center gap-3">
                  <img
                    src={resolveAssetUrl(photoUrl)}
                    alt={firstName}
                    className="h-16 w-16 rounded-2xl object-cover object-top"
                  />
                  <div>
                    <p className="font-serif text-lg font-semibold text-ink">
                      {firstName} {lastName.charAt(0).toUpperCase()}., {age}
                    </p>
                    <p className="text-xs text-muted">
                      {city} · {neighborhood}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-sage">€{hourlyRate} / ora</p>
                  </div>
                </div>
                <p className="mt-3 text-xs font-medium text-ink">{tagline}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{bio}</p>
              </div>

              <div className="space-y-3 rounded-2xl border border-sage/30 bg-sage-soft/45 p-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sage">
                    <ShieldCheck className="h-4 w-4" />
                    Verifica documentale completa
                  </span>
                  <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-bold text-sage">
                    {uploadedDocsCount}/{requiredDocsCount} file
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-ink">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                    Documento: {documentType.toUpperCase()} ({documentNumber})
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                    Fronte: {frontDoc?.fileName}
                  </li>
                  {backDoc && (
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                      Retro: {backDoc.fileName}
                    </li>
                  )}
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                    Selfie di controllo: {selfieDoc?.fileName}
                  </li>
                </ul>
                <div className="rounded-xl bg-surface p-3 text-xs">
                  <p className="font-semibold text-ink">
                    Pacchetto principale: {featuredPackageTitle}
                  </p>
                  <p className="text-muted">
                    {featuredPackageHours} ore · €{featuredPackagePrice}
                  </p>
                </div>
              </div>
            </div>

            {!user && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage/25 bg-sage-soft/50 px-4 py-3 text-xs text-sage">
                <span>
                  Per inviare candidatura e documenti su Firebase è necessario accedere al tuo account.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    openAuthModal('Accedi o crea un account per completare l’iscrizione.')
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-sage px-4 py-1.5 font-semibold text-white hover:bg-sage-hover"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Accedi ora
                </button>
              </div>
            )}
          </div>
        )}

        {stepError && (
          <p className="mt-4 rounded-xl bg-terracotta-soft px-4 py-2.5 text-xs font-semibold text-terracotta">
            {stepError}
          </p>
        )}

        {/* Footer Controls */}
        <div className="mt-6 flex items-center justify-between border-t border-border-warm pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setStepError('');
                setStep((s) => (s - 1) as 1 | 2 | 3 | 4);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-warm px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-subtle"
            >
              <ArrowLeft className="h-4 w-4" />
              Indietro
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={validateAndNext}
              className="inline-flex items-center gap-2 rounded-full bg-sage px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sage-hover"
            >
              <span>Continua</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleFinalSubmit}
              className="inline-flex items-center gap-2 rounded-full bg-sage px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sage-hover disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>
                {submitting
                  ? 'Salvataggio su Firebase...'
                  : user
                    ? 'Invia candidatura e documenti'
                    : 'Accedi e invia candidatura'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function DocUploadZone({
  title,
  subtitle,
  item,
  disabled,
  onSelect,
  onClear,
}: {
  title: string;
  subtitle: string;
  item: DocumentUploadItem | null;
  disabled?: boolean;
  onSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
}) {
  if (disabled) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-warm bg-subtle/50 p-4 text-center opacity-60">
        <FileText className="h-6 w-6 text-muted" />
        <p className="mt-2 text-xs font-semibold text-muted">{title}</p>
        <p className="mt-0.5 text-[11px] text-muted">Opzionale per Passaporto</p>
      </div>
    );
  }

  if (item) {
    return (
      <div className="flex flex-col justify-between rounded-2xl border border-sage/35 bg-sage-soft/45 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {item.previewUrl ? (
              <img
                src={item.previewUrl}
                alt={item.fileName}
                className="h-10 w-10 shrink-0 rounded-lg object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-sage">
                <FileCheck2 className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink">{title}</p>
              <p className="truncate text-[11px] text-muted">
                {item.fileName} · {item.fileSizeLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClear}
            aria-label="Rimuovi file"
            className="shrink-0 rounded-lg p-1 text-muted hover:bg-surface hover:text-terracotta"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-sage">
          <CheckCircle2 className="h-3.5 w-3.5" />
          File pronto per la verifica
        </span>
      </div>
    );
  }

  return (
    <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border-warm bg-canvas p-5 text-center transition hover:border-sage hover:bg-sage-soft/30">
      <Upload className="h-6 w-6 text-sage" />
      <p className="mt-2 text-xs font-semibold text-ink">{title}</p>
      <p className="mt-0.5 text-[11px] text-muted">{subtitle}</p>
      <span className="mt-3 rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-sage ring-1 ring-border-warm">
        Carica file
      </span>
      <input
        type="file"
        accept="image/*,.pdf"
        className="hidden"
        onChange={onSelect}
      />
    </label>
  );
}
