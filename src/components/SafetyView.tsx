import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Lock,
  MapPin,
  ShieldCheck,
  Undo2,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const FAQS = [
  {
    q: 'È un’app di incontri o appuntamenti romantici?',
    a: 'No. Accanto nasce esclusivamente per offrire compagnia amichevole, platonica e rispettosa per attività quotidiane come cinema, ristoranti, mostre, concerti o passeggiate. Tutti firmano un Codice Etico Platonico.',
  },
  {
    q: 'Come verificate chi si iscrive per lavorare come Companion?',
    a: 'Nessun profilo può ricevere prenotazioni senza aver caricato un documento d’identità valido (fronte/retro) e un selfie di controllo in tempo reale. I documenti restano cifrati e conservati esclusivamente ai fini della sicurezza.',
  },
  {
    q: 'Cosa succede se l’uscita non va come sperato?',
    a: 'Con la Garanzia Uscita Serena il tuo pagamento resta in deposito protetto fino al termine dell’uscita. Se il companion è assente, in ritardo grave o l’esperienza non rispetta le condizioni, puoi aprire una richiesta di rimborso dalla sezione “Le mie uscite” e ricevere fino al 100% entro 24–48 ore.',
  },
  {
    q: 'Dove ci si incontra e chi paga le consumazioni?',
    a: 'Gli incontri avvengono esclusivamente in luoghi pubblici e frequentati indicati nella prenotazione. Salvo diverso accordo esplicito, ognuno paga il proprio biglietto del cinema o la propria consumazione.',
  },
];

export function SafetyView() {
  const { setActiveTab } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-border-warm bg-surface p-6 shadow-warm sm:p-10">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3.5 py-1 text-xs font-semibold text-sage">
            <ShieldCheck className="h-4 w-4" />
            Centro Fiducia & Sicurezza
          </span>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            Progettata per farti uscire con la massima serenità
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Sappiamo che incontrare una persona nuova richiede fiducia. Per questo ogni dettaglio di
            Accanto — dalla verifica dei documenti al pagamento protetto — è pensato per tutelare
            sia chi prenota sia chi accompagna.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl border border-border-warm bg-canvas p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage text-white">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-serif text-xl font-semibold text-ink">
              1. Documenti verificati
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Ogni Companion carica carta d’identità, passaporto o patente insieme a un selfie di
              controllo. Solo gli adulti verificati ottengono il badge di fiducia.
            </p>
          </div>

          <div className="rounded-3xl border border-border-warm bg-canvas p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-terracotta text-white">
              <Undo2 className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-serif text-xl font-semibold text-ink">
              2. Rimborso garantito
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              L’importo rimane bloccato in deposito protetto. Se l’uscita viene annullata, il
              companion non si presenta o non sei soddisfatto, ti rimborsiamo in 24–48 ore.
            </p>
          </div>

          <div className="rounded-3xl border border-border-warm bg-canvas p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-white">
              <MapPin className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-serif text-xl font-semibold text-ink">
              3. Solo luoghi pubblici
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Cinema, ristoranti, caffetterie, musei e piazze centrali. Il luogo d’incontro è
              registrato nella prenotazione e condivisibile con un familiare o amico.
            </p>
          </div>
        </div>
      </section>

      {/* Escrow & Ethical Pillars */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-sage/25 bg-sage-soft/50 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-sage">
            <Lock className="h-5 w-5" />
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Come funziona la Garanzia Uscita Serena
            </h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-ink">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
              <span>
                <strong>Deposito sicuro:</strong> quando prenoti, la somma non viene girata subito
                al companion ma custodita da Accanto.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
              <span>
                <strong>Rimborso 100% automatico:</strong> in caso di assenza, forte ritardo o
                mancato rispetto del Codice Etico.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
              <span>
                <strong>Tutela parziale 50%:</strong> se l’uscita viene interrotta in anticipo per
                mancata sintonia o imprevisto.
              </span>
            </li>
          </ul>
          <button
            type="button"
            onClick={() => setActiveTab('bookings')}
            className="mt-6 rounded-full bg-sage px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sage-hover"
          >
            Gestisci uscite e rimborsi
          </button>
        </div>

        <div className="rounded-[2rem] border border-border-warm bg-surface p-6 shadow-warm sm:p-8">
          <div className="flex items-center gap-2.5 text-terracotta">
            <UserCheck className="h-5 w-5" />
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Vuoi unirti come Companion?
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Se sei una persona empatica, puntuale e ami condividere cinema, ristoranti o passeggiate,
            puoi iscriverti caricando i tuoi documenti d’identità e scegliendo le tue tariffe.
          </p>
          <div className="mt-5 rounded-2xl bg-canvas p-4 text-xs leading-relaxed text-muted">
            <strong className="text-ink">Requisiti minimi:</strong> maggiore età (18+), documento
            italiano o europeo valido, selfie di verifica e firma del Codice Etico Platonico.
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('onboarding')}
            className="mt-6 rounded-full border border-sage px-5 py-2.5 text-sm font-semibold text-sage transition hover:bg-sage hover:text-white"
          >
            Inizia verifica documenti
          </button>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="rounded-[2rem] border border-border-warm bg-surface p-6 shadow-warm sm:p-8">
        <h2 className="font-serif text-2xl font-semibold text-ink">Domande frequenti</h2>
        <div className="mt-4 divide-y divide-border-warm">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-semibold text-ink sm:text-base">{faq.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-muted transition-transform ${
                      isOpen ? 'rotate-180 text-sage' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{faq.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
