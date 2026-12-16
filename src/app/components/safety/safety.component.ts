import { Component, inject, signal } from '@angular/core';
import { AppStateService } from '../../services/app-state.service';
import { IconComponent } from '../icon/icon.component';

const FAQS = [
  {
    q: 'È un’app di incontri romantici?',
    a: 'No. accanto. nasce per offrire compagnia amichevole, platonica e rispettosa per attività quotidiane come cinema, ristoranti, mostre, concerti o passeggiate. Tutti i Companion firmano un Codice Etico Platonico.',
  },
  {
    q: 'Come verificate chi si iscrive per lavorare?',
    a: 'Nessun profilo viene attivato senza il caricamento di un documento d’identità valido (fronte/retro) e di un selfie di verifica. I documenti restano privati e vengono usati solo dal team di controllo.',
  },
  {
    q: 'Come funziona il rimborso se l’uscita non va bene?',
    a: 'Il pagamento resta bloccato fino alla fine dell’incontro. Se il companion è assente, in forte ritardo o l’uscita non rispetta le condizioni accordate, puoi aprire una richiesta in “Le mie uscite” e ottenere fino al 100% di rimborso entro 24–48 ore.',
  },
  {
    q: 'Dove ci si incontra e chi paga consumazioni o biglietti?',
    a: 'Ci si vede solo in luoghi pubblici indicati nella prenotazione. Salvo accordo esplicito diverso, ognuno paga il proprio biglietto o la propria consumazione.',
  },
];

@Component({
  selector: 'app-safety',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="page-head-band">
      <div class="container">
        <span class="eyebrow">Sicurezza, documenti e tutela</span>
        <h1 class="serif page-title">Come proteggiamo ogni uscita</h1>
        <p class="page-sub">
          Uscire con una persona nuova richiede regole chiare. Dalla verifica dei documenti al
          pagamento protetto, tutto è pensato per evitare sorprese.
        </p>
      </div>
    </div>

    <div class="container safety-body">
      <div class="pillars-grid">
        <div class="pillar">
          <span class="pillar-num">01</span>
          <h2>Documenti verificati</h2>
          <p>
            Chi si candida come Companion carica carta d’identità, passaporto o patente e un
            selfie di controllo. Controlliamo identità e maggiore età prima dell’attivazione.
          </p>
        </div>

        <div class="pillar">
          <span class="pillar-num">02</span>
          <h2>Rimborso garantito</h2>
          <p>
            La somma resta protetta fino a fine uscita. In caso di assenza, ritardo grave o
            esperienza non conforme, rimborsiamo fino al 100% entro 24–48 ore.
          </p>
        </div>

        <div class="pillar">
          <span class="pillar-num">03</span>
          <h2>Solo luoghi pubblici</h2>
          <p>
            Cinema, trattorie, caffè, musei e piazze centrali. Il luogo d’incontro è registrato
            nella prenotazione fin da subito.
          </p>
        </div>
      </div>

      <div class="two-cards">
        <div class="info-card petrol-card">
          <h3>Garanzia Uscita Serena</h3>
          <ul>
            <li>
              <strong>Deposito sicuro:</strong> il compenso non viene trasferito subito ma
              custodito fino a uscita conclusa.
            </li>
            <li>
              <strong>Rimborso 100%:</strong> per assenza, ritardo oltre 20 min o violazione del
              Codice Etico.
            </li>
            <li>
              <strong>Rimborso 50%:</strong> se l’incontro viene interrotto in anticipo per
              imprevisti.
            </li>
          </ul>
          <button
            type="button"
            class="btn btn-dark"
            (click)="state.setTab('bookings')"
          >
            Vai a Le mie uscite
          </button>
        </div>

        <div class="info-card">
          <h3>Vuoi candidarti come Companion?</h3>
          <p>
            Se sei una persona affidabile, puntuale e ami condividere cinema, ristoranti o
            passeggiate, puoi iscriverti impostando le tue tariffe e caricando i tuoi documenti.
          </p>
          <button
            type="button"
            class="btn btn-outline"
            (click)="state.setTab('onboarding')"
          >
            Inizia iscrizione e verifica
          </button>
        </div>
      </div>

      <section class="faq-section">
        <h2 class="serif">Domande frequenti</h2>
        <div class="faq-list">
          @for (faq of faqs; track faq.q; let idx = $index) {
            <div class="faq-item">
              <button
                type="button"
                class="faq-trigger"
                (click)="toggleFaq(idx)"
              >
                <span>{{ faq.q }}</span>
                <app-icon
                  name="chevron-down"
                  [size]="18"
                  [customClass]="openFaq() === idx ? 'chev rotated' : 'chev'"
                />
              </button>
              @if (openFaq() === idx) {
                <p class="faq-answer">{{ faq.a }}</p>
              }
            </div>
          }
        </div>
      </section>
    </div>
  `,
  styles: `
    .page-head-band {
      background: var(--band);
      border-bottom: 1px solid var(--line);
      padding: 28px 0;
    }

    .eyebrow {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--petrol);
    }

    .page-title {
      margin: 4px 0 0;
      font-size: clamp(24px, 3vw, 32px);
      font-weight: 500;
    }

    .page-sub {
      margin: 6px 0 0;
      max-width: 60ch;
      font-size: 14.5px;
      color: var(--ink-2);
    }

    .safety-body {
      padding-top: 28px;
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .pillars-grid {
      display: grid;
      gap: 20px;
    }

    @media (min-width: 768px) {
      .pillars-grid {
        grid-template-columns: repeat(3, 1fr);
        gap: 24px;
      }
    }

    .pillar {
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 20px;
      background: var(--surface);
    }

    .pillar-num {
      font-size: 12px;
      font-weight: 700;
      color: var(--terracotta);
    }

    .pillar h2 {
      margin: 8px 0 6px;
      font-size: 18px;
      font-weight: 600;
    }

    .pillar p {
      margin: 0;
      font-size: 14px;
      line-height: 1.55;
      color: var(--ink-2);
    }

    .two-cards {
      display: grid;
      gap: 20px;
    }

    @media (min-width: 768px) {
      .two-cards {
        grid-template-columns: 1fr 1fr;
      }
    }

    .info-card {
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 24px;
      background: var(--surface);
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 14px;
    }

    .petrol-card {
      background: var(--petrol-tint);
      border-color: #c6dfe4;
    }

    .info-card h3 {
      margin: 0;
      font-size: 19px;
      font-weight: 600;
    }

    .info-card p {
      margin: 0;
      font-size: 14px;
      line-height: 1.55;
      color: var(--ink-2);
    }

    .info-card ul {
      margin: 0;
      padding-left: 18px;
      font-size: 14px;
      color: var(--ink);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .faq-section {
      border-top: 1px solid var(--line);
      padding-top: 24px;
    }

    .faq-section h2 {
      margin: 0 0 12px;
      font-size: 24px;
      font-weight: 500;
    }

    .faq-list {
      border-top: 1px solid var(--line);
    }

    .faq-item {
      border-bottom: 1px solid var(--line);
    }

    .faq-trigger {
      width: 100%;
      background: transparent;
      border: none;
      padding: 16px 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      text-align: left;
      font-size: 15.5px;
      font-weight: 600;
      color: var(--ink);
    }

    :host ::ng-deep .chev {
      transition: transform 0.2s ease;
      color: var(--muted);
    }

    :host ::ng-deep .chev.rotated {
      transform: rotate(180deg);
      color: var(--ink);
    }

    .faq-answer {
      margin: 0 0 16px;
      font-size: 14px;
      line-height: 1.6;
      color: var(--ink-2);
      max-width: 72ch;
    }
  `,
})
export class SafetyComponent {
  readonly state = inject(AppStateService);
  readonly faqs = FAQS;
  readonly openFaq = signal<number | null>(0);

  toggleFaq(idx: number) {
    this.openFaq.update((cur) => (cur === idx ? null : idx));
  }
}
