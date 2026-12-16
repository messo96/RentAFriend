import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BOOKING_CITIES, CATEGORIES } from '../../data/categories';
import {
  ActivityCategory,
  Companion,
  DocumentType,
  DocumentUploadItem,
} from '../../models/types';
import { AppStateService } from '../../services/app-state.service';
import { formatFileSize } from '../../services/storage.service';
import { resolveAssetUrl } from '../../utils/asset-url';
import { IconComponent, IconName } from '../icon/icon.component';

const DEMO_AVATARS = [
  { label: 'Foto esempio 1', url: 'images/companion-elena.png' },
  { label: 'Foto esempio 2', url: 'images/companion-marco.png' },
  { label: 'Foto esempio 3', url: 'images/companion-chiara.png' },
];

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    <div class="page-head-band">
      <div class="container">
        <span class="eyebrow">Candidatura Companion con verifica documenti</span>
        <h1 class="serif page-title">Offri la tua compagnia e guadagna in modo chiaro</h1>
        <p class="page-sub">
          Per tutelare chi prenota, ogni persona che si candida carica un documento
          d’identità valido e accetta il Codice Etico Platonico.
        </p>
      </div>
    </div>

    <div class="container onb-wrap">
      @if (state.myApplications().length > 0) {
        <div class="notice-petrol app-banner">
          <strong>
            Hai {{ state.myApplications().length }}
            {{
              state.myApplications().length === 1
                ? 'candidatura registrata'
                : 'candidature registrate'
            }}.
          </strong>
          Ultima pratica: documento
          {{ state.myApplications()[0].documentType.toUpperCase() }}
          ({{ state.myApplications()[0].documentNumberMasked }}) — stato:
          <strong>
            {{
              state.myApplications()[0].status === 'pending'
                ? 'In verifica'
                : state.myApplications()[0].status === 'approved'
                  ? 'Approvata'
                  : 'Respinta'
            }}
          </strong>
          .
        </div>
      }

      @if (submittedCompanion(); as created) {
        <div class="done-card">
          <div class="done-icon">
            <app-icon name="check" [size]="24" />
          </div>
          <h2 class="serif">Candidatura inviata</h2>
          <p>
            Grazie <strong>{{ created.firstName }}</strong>. Il tuo profilo e i documenti
            ({{ uploadedDocsCount }}/{{ requiredDocsCount }} file) sono stati salvati e sono
            in stato <strong>Documenti in verifica</strong> prima dell’attivazione completa.
          </p>
          <div class="done-recap">
            <div>
              <strong>{{ created.firstName }} {{ created.lastNameInitial }} · {{ created.city }}</strong>
              <span>{{ created.hourlyRate }} € / ora</span>
            </div>
            <p>{{ created.tagline }}</p>
          </div>
          <button
            type="button"
            class="btn btn-primary"
            (click)="state.setTab('explore')"
          >
            Torna al catalogo Esplora
          </button>
        </div>
      } @else {
        <!-- Step Indicator -->
        <div class="steps-bar">
          @for (item of stepLabels; track item.num) {
            <div
              class="step-item"
              [class.current]="step() === item.num"
              [class.done]="step() > item.num"
            >
              <span class="step-num">{{ item.num }}</span>
              <span class="step-txt">{{ item.label }}</span>
            </div>
          }
        </div>

        <div class="form-card">
          @if (step() === 1) {
            <div class="step-body">
              <h2 class="serif step-title">1. Racconta chi sei</h2>

              <div class="avatar-row">
                <img
                  [src]="resolveUrl(photoUrl)"
                  alt="Anteprima foto profilo"
                  class="avatar-preview"
                />
                <div class="avatar-controls">
                  <strong>Foto profilo naturale</strong>
                  <p>Scegli una foto alla luce del giorno in cui si vede chiaramente il viso.</p>
                  <div class="avatar-btns">
                    <label class="btn btn-outline btn-sm">
                      <app-icon name="upload" [size]="14" />
                      <span>{{ uploadedAvatarName || 'Carica foto' }}</span>
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        (change)="onAvatarUpload($event)"
                      />
                    </label>
                    @for (av of demoAvatars; track av.url) {
                      <button
                        type="button"
                        class="btn btn-sm"
                        [class.btn-dark]="photoUrl === av.url"
                        [class.btn-outline]="photoUrl !== av.url"
                        (click)="pickDemoAvatar(av.url)"
                      >
                        {{ av.label }}
                      </button>
                    }
                  </div>
                </div>
              </div>

              <div class="grid-3">
                <div>
                  <label class="field-label">Nome *</label>
                  <input
                    type="text"
                    class="field-input"
                    [(ngModel)]="firstName"
                    placeholder="Es. Giulia"
                  />
                </div>
                <div>
                  <label class="field-label">Cognome * (solo iniziale pubblica)</label>
                  <input
                    type="text"
                    class="field-input"
                    [(ngModel)]="lastName"
                    placeholder="Es. Moretti"
                  />
                </div>
                <div>
                  <label class="field-label">Età (18+) *</label>
                  <input
                    type="number"
                    min="18"
                    max="90"
                    class="field-input"
                    [(ngModel)]="age"
                  />
                </div>
              </div>

              <div class="grid-3">
                <div>
                  <label class="field-label">Città *</label>
                  <select class="field-select" [(ngModel)]="city">
                    @for (c of cities; track c) {
                      <option [value]="c">{{ c }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="field-label">Quartiere / Zona *</label>
                  <input
                    type="text"
                    class="field-input"
                    [(ngModel)]="neighborhood"
                    placeholder="Es. Navigli / Centro"
                  />
                </div>
                <div>
                  <label class="field-label">Lingue parlate</label>
                  <input
                    type="text"
                    class="field-input"
                    [(ngModel)]="languagesText"
                    placeholder="Italiano, Inglese"
                  />
                </div>
              </div>

              <div>
                <label class="field-label">Frase breve di presentazione *</label>
                <input
                  type="text"
                  class="field-input"
                  [(ngModel)]="tagline"
                  placeholder="Es. Compagna serena per cinema d’autore, librerie e buoni caffè."
                />
              </div>

              <div>
                <label class="field-label">La tua bio *</label>
                <textarea
                  rows="3"
                  class="field-textarea"
                  [(ngModel)]="bio"
                  placeholder="Racconta i tuoi interessi e come metti a proprio agio chi esce con te..."
                ></textarea>
              </div>
            </div>
          }

          @if (step() === 2) {
            <div class="step-body">
              <h2 class="serif step-title">2. Attività e tariffe</h2>

              <div>
                <span class="field-label">Per quali uscite ti proponi? *</span>
                <div class="cat-grid">
                  @for (cat of categories; track cat.id) {
                    <button
                      type="button"
                      class="cat-pick"
                      [class.selected]="selectedCategories.includes(cat.id)"
                      (click)="toggleCategory(cat.id)"
                    >
                      <app-icon [name]="asIcon(cat.id)" [size]="16" />
                      <span>{{ cat.label }}</span>
                    </button>
                  }
                </div>
              </div>

              <div class="rate-box">
                <div class="rate-top">
                  <div>
                    <strong>Tariffa oraria base</strong>
                    <p>Imposta liberamente il tuo compenso orario (tra 15 € e 60 €).</p>
                  </div>
                  <strong class="serif rate-val">{{ hourlyRate }} € / ora</strong>
                </div>
                <input
                  type="range"
                  min="15"
                  max="60"
                  [(ngModel)]="hourlyRate"
                  class="rate-slider"
                />
                <div class="rate-foot">
                  <span>15 €/h</span>
                  <span>Guadagno netto stimato: ~{{ netPerHour }} €/h</span>
                  <span>60 €/h</span>
                </div>
              </div>

              <div class="pkg-box">
                <strong>Pacchetto principale proposto</strong>
                <div class="grid-pkg">
                  <div class="span-2">
                    <label class="field-label">Titolo pacchetto *</label>
                    <input
                      type="text"
                      class="field-input"
                      [(ngModel)]="featuredPackageTitle"
                    />
                  </div>
                  <div>
                    <label class="field-label">Ore</label>
                    <input
                      type="number"
                      min="1"
                      max="6"
                      class="field-input"
                      [(ngModel)]="featuredPackageHours"
                    />
                  </div>
                  <div>
                    <label class="field-label">Prezzo (€)</label>
                    <input
                      type="number"
                      min="10"
                      max="300"
                      class="field-input"
                      [(ngModel)]="featuredPackagePrice"
                    />
                  </div>
                </div>
                <div>
                  <label class="field-label">Descrizione breve</label>
                  <input
                    type="text"
                    class="field-input"
                    [(ngModel)]="featuredPackageDesc"
                  />
                </div>
              </div>
            </div>
          }

          @if (step() === 3) {
            <div class="step-body">
              <div class="step3-head">
                <div>
                  <h2 class="serif step-title">3. Verifica identità obbligatoria</h2>
                  <p class="step-sub">
                    Necessaria per tutelare i clienti. I documenti non sono mai visibili al pubblico.
                  </p>
                </div>
                <button
                  type="button"
                  class="btn btn-outline btn-sm"
                  (click)="fillDemoDocuments()"
                >
                  Carica documenti demo (test)
                </button>
              </div>

              <div class="notice-petrol">
                <strong>Privacy garantita:</strong> i file caricati vengono usati solo per
                verificare identità e maggiore età prima dell’attivazione del profilo.
              </div>

              <div class="grid-3">
                <div>
                  <label class="field-label">Tipo di documento *</label>
                  <select class="field-select" [(ngModel)]="documentType">
                    <option value="cie">Carta d’Identità</option>
                    <option value="passaporto">Passaporto</option>
                    <option value="patente">Patente di Guida</option>
                  </select>
                </div>
                <div>
                  <label class="field-label">Numero documento *</label>
                  <input
                    type="text"
                    class="field-input"
                    style="text-transform: uppercase;"
                    [(ngModel)]="documentNumber"
                    placeholder="Es. CA12345AA"
                  />
                </div>
                <div>
                  <label class="field-label">Data di scadenza *</label>
                  <input type="date" class="field-input" [(ngModel)]="documentExpiry" />
                </div>
              </div>

              <div class="grid-3">
                <!-- Fronte -->
                @if (frontDoc) {
                  <div class="doc-ready">
                    <div class="doc-meta">
                      <strong>Fronte documento *</strong>
                      <span>{{ frontDoc.fileName }} · {{ frontDoc.fileSizeLabel }}</span>
                    </div>
                    <button
                      type="button"
                      class="doc-del"
                      aria-label="Rimuovi fronte"
                      (click)="frontDoc = null"
                    >
                      <app-icon name="trash" [size]="15" />
                    </button>
                  </div>
                } @else {
                  <label class="doc-drop">
                    <app-icon name="upload" [size]="20" />
                    <strong>Fronte documento *</strong>
                    <span>Foto nitida o PDF</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      hidden
                      (change)="onDocPicked($event, 'front')"
                    />
                  </label>
                }

                <!-- Retro -->
                @if (documentType === 'passaporto') {
                  <div class="doc-disabled">
                    <strong>Retro documento</strong>
                    <span>Non richiesto per Passaporto</span>
                  </div>
                } @else if (backDoc) {
                  <div class="doc-ready">
                    <div class="doc-meta">
                      <strong>Retro documento *</strong>
                      <span>{{ backDoc.fileName }} · {{ backDoc.fileSizeLabel }}</span>
                    </div>
                    <button
                      type="button"
                      class="doc-del"
                      aria-label="Rimuovi retro"
                      (click)="backDoc = null"
                    >
                      <app-icon name="trash" [size]="15" />
                    </button>
                  </div>
                } @else {
                  <label class="doc-drop">
                    <app-icon name="upload" [size]="20" />
                    <strong>Retro documento *</strong>
                    <span>Tutti i bordi visibili</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      hidden
                      (change)="onDocPicked($event, 'back')"
                    />
                  </label>
                }

                <!-- Selfie -->
                @if (selfieDoc) {
                  <div class="doc-ready">
                    <div class="doc-meta">
                      <strong>Selfie con documento *</strong>
                      <span>{{ selfieDoc.fileName }} · {{ selfieDoc.fileSizeLabel }}</span>
                    </div>
                    <button
                      type="button"
                      class="doc-del"
                      aria-label="Rimuovi selfie"
                      (click)="selfieDoc = null"
                    >
                      <app-icon name="trash" [size]="15" />
                    </button>
                  </div>
                } @else {
                  <label class="doc-drop">
                    <app-icon name="upload" [size]="20" />
                    <strong>Selfie con documento *</strong>
                    <span>Volto e documento leggibili</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      hidden
                      (change)="onDocPicked($event, 'selfie')"
                    />
                  </label>
                }
              </div>

              <div class="checks-box">
                <label>
                  <input type="checkbox" [(ngModel)]="acceptAdult" />
                  <span>Dichiaro di avere almeno 18 anni e di risiedere in Italia.</span>
                </label>
                <label>
                  <input type="checkbox" [(ngModel)]="acceptAuthenticDocs" />
                  <span>
                    Confermo che i documenti caricati sono autentici, validi e appartengono a me.
                  </span>
                </label>
                <label>
                  <input type="checkbox" [(ngModel)]="acceptEthicsCode" />
                  <span>
                    Accetto il <strong>Codice Etico Platonico</strong> (solo incontri in luoghi
                    pubblici, puntualità e rispetto reciproco).
                  </span>
                </label>
              </div>
            </div>
          }

          @if (step() === 4) {
            <div class="step-body">
              <h2 class="serif step-title">4. Riepilogo prima dell’invio</h2>

              <div class="recap-grid">
                <div class="recap-card">
                  <div class="recap-head">
                    <img [src]="resolveUrl(photoUrl)" [alt]="firstName" />
                    <div>
                      <strong>{{ firstName }} {{ lastName.charAt(0).toUpperCase() }}., {{ age }}</strong>
                      <span>{{ city }} · {{ neighborhood }}</span>
                      <span class="recap-rate">{{ hourlyRate }} € / ora</span>
                    </div>
                  </div>
                  <p class="recap-tag">{{ tagline }}</p>
                  <p class="recap-bio">{{ bio }}</p>
                </div>

                <div class="recap-card">
                  <strong class="recap-docs-title">
                    Documenti caricati ({{ uploadedDocsCount }}/{{ requiredDocsCount }})
                  </strong>
                  <ul class="recap-list">
                    <li>Documento: {{ documentType.toUpperCase() }} ({{ documentNumber }})</li>
                    <li>Fronte: {{ frontDoc?.fileName }}</li>
                    @if (backDoc) {
                      <li>Retro: {{ backDoc.fileName }}</li>
                    }
                    <li>Selfie: {{ selfieDoc?.fileName }}</li>
                  </ul>
                  <div class="recap-pkg">
                    <strong>Pacchetto: {{ featuredPackageTitle }}</strong>
                    <span>{{ featuredPackageHours }} ore · {{ featuredPackagePrice }} €</span>
                  </div>
                </div>
              </div>

              @if (!state.user()) {
                <div class="notice-petrol auth-inline">
                  <span>Per inviare candidatura e documenti devi accedere al tuo account.</span>
                  <button
                    type="button"
                    class="btn btn-dark btn-sm"
                    (click)="state.openAuthModal('Accedi o crea un account per inviare la candidatura.')"
                  >
                    Accedi ora
                  </button>
                </div>
              }
            </div>
          }

          @if (stepError()) {
            <div class="notice-error" style="margin-top: 16px;">{{ stepError() }}</div>
          }

          <div class="step-footer">
            @if (step() > 1) {
              <button
                type="button"
                class="btn btn-outline"
                (click)="goBack()"
              >
                Indietro
              </button>
            } @else {
              <span></span>
            }

            @if (step() < 4) {
              <button
                type="button"
                class="btn btn-primary"
                (click)="validateAndNext()"
              >
                Continua
              </button>
            } @else {
              <button
                type="button"
                class="btn btn-primary"
                [disabled]="submitting()"
                (click)="handleFinalSubmit()"
              >
                {{
                  submitting()
                    ? 'Salvataggio...'
                    : state.user()
                      ? 'Invia candidatura e documenti'
                      : 'Accedi e invia candidatura'
                }}
              </button>
            }
          </div>
        </div>
      }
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

    .onb-wrap {
      padding-top: 24px;
      max-width: 880px;
    }

    .app-banner {
      margin-bottom: 18px;
    }

    .steps-bar {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 18px;
    }

    @media (min-width: 560px) {
      .steps-bar {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }

    .step-item {
      min-width: 0;
      border: 1px solid var(--line);
      border-radius: 9px;
      padding: 9px 10px;
      background: var(--surface);
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--muted);
    }

    .step-item.current {
      border-color: var(--terracotta);
      background: var(--terracotta-tint);
      color: var(--ink);
    }

    .step-item.done {
      border-color: var(--petrol);
      color: var(--petrol);
    }

    .step-num {
      width: 22px;
      height: 22px;
      border-radius: 6px;
      background: var(--band);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      flex-shrink: 0;
    }

    .step-item.current .step-num {
      background: var(--terracotta);
      color: #ffffff;
    }

    .step-item.done .step-num {
      background: var(--petrol);
      color: #ffffff;
    }

    .step-txt {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .form-card {
      border: 1px solid var(--line);
      border-radius: 12px;
      background: var(--surface);
      padding: 22px;
    }

    @media (min-width: 768px) {
      .form-card {
        padding: 28px;
      }
    }

    .step-body {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .step-title {
      margin: 0;
      font-size: 21px;
      font-weight: 500;
    }

    .step-sub {
      margin: 3px 0 0;
      font-size: 13px;
      color: var(--muted);
    }

    .avatar-row {
      display: flex;
      flex-direction: column;
      gap: 14px;
      border: 1px solid var(--line);
      background: var(--band);
      border-radius: 10px;
      padding: 14px;
    }

    @media (min-width: 600px) {
      .avatar-row {
        flex-direction: row;
        align-items: center;
      }
    }

    .avatar-preview {
      width: 82px;
      height: 82px;
      border-radius: 10px;
      object-fit: cover;
      object-position: top center;
      border: 1px solid var(--line-strong);
      flex-shrink: 0;
    }

    .avatar-controls strong {
      display: block;
      font-size: 14px;
    }

    .avatar-controls p {
      margin: 2px 0 10px;
      font-size: 12.5px;
      color: var(--ink-2);
    }

    .avatar-btns {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
    }

    .grid-3 {
      display: grid;
      gap: 14px;
    }

    @media (min-width: 640px) {
      .grid-3 {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    .cat-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }

    @media (min-width: 640px) {
      .cat-grid {
        grid-template-columns: repeat(4, 1fr);
      }
    }

    .cat-pick {
      border: 1px solid var(--line-strong);
      background: var(--surface);
      border-radius: 9px;
      padding: 10px 12px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 500;
      color: var(--ink-2);
      text-align: left;
    }

    .cat-pick.selected {
      border-color: var(--terracotta);
      background: var(--terracotta-tint);
      color: var(--ink);
      font-weight: 600;
    }

    .rate-box,
    .pkg-box {
      border: 1px solid var(--line);
      background: var(--band);
      border-radius: 10px;
      padding: 16px;
    }

    .rate-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      flex-wrap: wrap;
    }

    .rate-top p {
      margin: 2px 0 0;
      font-size: 12.5px;
      color: var(--ink-2);
    }

    .rate-val {
      font-size: 22px;
      color: var(--terracotta);
    }

    .rate-slider {
      width: 100%;
      margin: 14px 0 6px;
      accent-color: var(--terracotta);
    }

    .rate-foot {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: var(--muted);
    }

    .pkg-box {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .grid-pkg {
      display: grid;
      gap: 10px;
    }

    @media (min-width: 640px) {
      .grid-pkg {
        grid-template-columns: 2fr 1fr 1fr;
      }
    }

    .step3-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
    }

    .doc-drop,
    .doc-ready,
    .doc-disabled {
      border: 1px dashed var(--line-strong);
      border-radius: 10px;
      padding: 16px 14px;
      min-height: 104px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 4px;
      font-size: 12.5px;
      color: var(--ink-2);
      cursor: pointer;
    }

    .doc-drop:hover {
      border-color: var(--ink);
      background: var(--band);
    }

    .doc-disabled {
      border-style: solid;
      background: var(--band);
      opacity: 0.65;
      cursor: default;
    }

    .doc-ready {
      border-style: solid;
      border-color: #c6dfe4;
      background: var(--petrol-tint);
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      text-align: left;
      cursor: default;
    }

    .doc-meta {
      min-width: 0;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .doc-meta strong {
      font-size: 12.5px;
      color: var(--ink);
    }

    .doc-meta span {
      font-size: 11.5px;
      color: var(--petrol);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .doc-del {
      border: none;
      background: #ffffff;
      color: var(--ink-2);
      border-radius: 7px;
      padding: 6px;
      flex-shrink: 0;
    }

    .doc-del:hover {
      color: var(--terracotta);
    }

    .checks-box {
      border: 1px solid var(--line);
      background: var(--band);
      border-radius: 10px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 13px;
    }

    .checks-box label {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      cursor: pointer;
    }

    .checks-box input {
      margin-top: 3px;
      accent-color: var(--terracotta);
    }

    .recap-grid {
      display: grid;
      gap: 14px;
    }

    @media (min-width: 640px) {
      .recap-grid {
        grid-template-columns: 1fr 1fr;
      }
    }

    .recap-card {
      border: 1px solid var(--line);
      background: var(--band);
      border-radius: 10px;
      padding: 16px;
    }

    .recap-head {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .recap-head img {
      width: 56px;
      height: 56px;
      border-radius: 8px;
      object-fit: cover;
      object-position: top center;
    }

    .recap-head strong {
      display: block;
      font-size: 15px;
    }

    .recap-head span {
      display: block;
      font-size: 12.5px;
      color: var(--ink-2);
    }

    .recap-rate {
      font-weight: 700;
      color: var(--terracotta) !important;
    }

    .recap-tag {
      margin: 12px 0 4px;
      font-size: 13px;
      font-weight: 600;
    }

    .recap-bio {
      margin: 0;
      font-size: 12.5px;
      color: var(--ink-2);
    }

    .recap-docs-title {
      display: block;
      font-size: 13.5px;
      color: var(--petrol);
    }

    .recap-list {
      margin: 10px 0;
      padding-left: 18px;
      font-size: 12.5px;
      color: var(--ink-2);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .recap-pkg {
      border-top: 1px solid var(--line);
      padding-top: 10px;
      font-size: 12.5px;
      display: flex;
      flex-direction: column;
    }

    .auth-inline {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .step-footer {
      margin-top: 22px;
      padding-top: 18px;
      border-top: 1px solid var(--line);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .done-card {
      border: 1px solid var(--line);
      border-radius: 12px;
      background: var(--surface);
      padding: 36px 24px;
      text-align: center;
      max-width: 560px;
      margin: 0 auto;
    }

    .done-icon {
      width: 48px;
      height: 48px;
      border-radius: 99px;
      background: var(--petrol-tint);
      color: var(--petrol);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .done-card h2 {
      margin: 14px 0 8px;
      font-size: 26px;
      font-weight: 500;
    }

    .done-card > p {
      margin: 0 0 18px;
      font-size: 14px;
      color: var(--ink-2);
      line-height: 1.55;
    }

    .done-recap {
      border: 1px solid var(--line);
      background: var(--band);
      border-radius: 10px;
      padding: 14px;
      text-align: left;
      margin-bottom: 20px;
      font-size: 13px;
    }

    .done-recap > div {
      display: flex;
      justify-content: space-between;
      margin-bottom: 4px;
    }

    .done-recap p {
      margin: 0;
      color: var(--ink-2);
    }
  `,
})
export class OnboardingComponent {
  readonly state = inject(AppStateService);

  readonly cities = BOOKING_CITIES;
  readonly categories = CATEGORIES;
  readonly demoAvatars = DEMO_AVATARS;
  readonly stepLabels = [
    { num: 1, label: 'Profilo' },
    { num: 2, label: 'Tariffe' },
    { num: 3, label: 'Documenti' },
    { num: 4, label: 'Invio' },
  ];

  readonly step = signal<1 | 2 | 3 | 4>(1);
  readonly submitting = signal<boolean>(false);
  readonly stepError = signal<string>('');
  readonly submittedCompanion = signal<Companion | null>(null);

  // Step 1
  firstName = '';
  lastName = '';
  age = 27;
  city: string = BOOKING_CITIES[0];
  neighborhood = '';
  tagline = '';
  bio = '';
  languagesText = 'Italiano, Inglese';
  photoUrl = 'images/companion-chiara.png';
  photoFile?: File;
  uploadedAvatarName = '';

  // Step 2
  selectedCategories: ActivityCategory[] = ['cinema', 'caffe'];
  hourlyRate = 22;
  featuredPackageTitle = 'Cinema & Chiacchiera serale';
  featuredPackageDesc =
    'Film insieme e mezz’ora davanti a un caffè o gelato per scambiare opinioni.';
  featuredPackageHours = 2;
  featuredPackagePrice = 40;

  // Step 3
  documentType: DocumentType = 'cie';
  documentNumber = '';
  documentExpiry = '2030-06-30';
  frontDoc: DocumentUploadItem | null = null;
  backDoc: DocumentUploadItem | null = null;
  selfieDoc: DocumentUploadItem | null = null;
  acceptAdult = false;
  acceptAuthenticDocs = false;
  acceptEthicsCode = false;

  get netPerHour(): number {
    return Math.round(this.hourlyRate * 0.88);
  }

  get requiredDocsCount(): number {
    return this.documentType === 'passaporto' ? 2 : 3;
  }

  get uploadedDocsCount(): number {
    return [
      this.frontDoc,
      this.documentType === 'passaporto' ? true : this.backDoc,
      this.selfieDoc,
    ].filter(Boolean).length;
  }

  asIcon(cat: ActivityCategory): IconName {
    return cat;
  }

  resolveUrl(url: string): string {
    return resolveAssetUrl(url);
  }

  pickDemoAvatar(url: string) {
    this.photoUrl = url;
    this.photoFile = undefined;
    this.uploadedAvatarName = '';
  }

  onAvatarUpload(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.photoUrl = URL.createObjectURL(file);
    this.photoFile = file;
    this.uploadedAvatarName = file.name;
  }

  onDocPicked(e: Event, slot: 'front' | 'back' | 'selfie') {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const item: DocumentUploadItem = {
      fileName: file.name,
      fileSizeLabel: formatFileSize(file.size),
      file,
    };
    if (slot === 'front') this.frontDoc = item;
    if (slot === 'back') this.backDoc = item;
    if (slot === 'selfie') this.selfieDoc = item;
  }

  toggleCategory(cat: ActivityCategory) {
    if (this.selectedCategories.includes(cat)) {
      this.selectedCategories = this.selectedCategories.filter((c) => c !== cat);
    } else {
      this.selectedCategories = [...this.selectedCategories, cat];
    }
  }

  fillDemoDocuments() {
    this.documentNumber = 'CA48291LM';
    this.documentExpiry = '2031-09-15';
    this.frontDoc = {
      fileName: 'carta_identita_fronte_demo.jpg',
      fileSizeLabel: '420 KB',
    };
    this.backDoc = {
      fileName: 'carta_identita_retro_demo.jpg',
      fileSizeLabel: '390 KB',
    };
    this.selfieDoc = {
      fileName: 'selfie_verifica_identita_demo.jpg',
      fileSizeLabel: '510 KB',
    };
    this.acceptAdult = true;
    this.acceptAuthenticDocs = true;
    this.acceptEthicsCode = true;
    this.stepError.set('');
  }

  goBack() {
    this.stepError.set('');
    this.step.update((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s));
  }

  validateAndNext() {
    this.stepError.set('');
    const current = this.step();

    if (current === 1) {
      if (this.firstName.trim().length < 2 || this.lastName.trim().length < 2) {
        this.stepError.set('Inserisci nome e cognome completi.');
        return;
      }
      if (this.age < 18 || this.age > 99) {
        this.stepError.set('Devi avere almeno 18 anni.');
        return;
      }
      if (
        this.neighborhood.trim().length < 2 ||
        this.tagline.trim().length < 8 ||
        this.bio.trim().length < 20
      ) {
        this.stepError.set(
          'Compila quartiere, frase breve e una bio di almeno 20 caratteri.',
        );
        return;
      }
      this.step.set(2);
      return;
    }

    if (current === 2) {
      if (this.selectedCategories.length === 0) {
        this.stepError.set('Seleziona almeno un tipo di uscita.');
        return;
      }
      if (this.featuredPackageTitle.trim().length < 4 || this.featuredPackagePrice < 10) {
        this.stepError.set('Definisci titolo e prezzo del pacchetto.');
        return;
      }
      this.step.set(3);
      return;
    }

    if (current === 3) {
      if (this.documentNumber.trim().length < 5 || !this.documentExpiry) {
        this.stepError.set('Inserisci numero e scadenza del documento.');
        return;
      }
      const needsBack = this.documentType !== 'passaporto';
      if (!this.frontDoc || (needsBack && !this.backDoc) || !this.selfieDoc) {
        this.stepError.set(
          'Carica tutti i documenti richiesti (fronte, retro e selfie di controllo).',
        );
        return;
      }
      if (!this.acceptAdult || !this.acceptAuthenticDocs || !this.acceptEthicsCode) {
        this.stepError.set('Conferma tutte le dichiarazioni obbligatorie.');
        return;
      }
      this.step.set(4);
    }
  }

  async handleFinalSubmit() {
    if (!this.frontDoc || !this.selfieDoc) return;
    if (!this.state.user()) {
      this.state.openAuthModal(
        'Accedi o crea un account per inviare candidatura e documenti.',
      );
      return;
    }

    this.stepError.set('');
    this.submitting.set(true);
    try {
      const created = await this.state.registerCompanion({
        firstName: this.firstName,
        lastName: this.lastName,
        age: this.age,
        city: this.city,
        neighborhood: this.neighborhood,
        tagline: this.tagline,
        bio: this.bio,
        languages: this.languagesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        photoUrl: this.photoUrl,
        photoFile: this.photoFile,
        categories: this.selectedCategories,
        hourlyRate: this.hourlyRate,
        featuredPackageTitle: this.featuredPackageTitle,
        featuredPackageDesc: this.featuredPackageDesc,
        featuredPackageHours: this.featuredPackageHours,
        featuredPackagePrice: this.featuredPackagePrice,
        documentType: this.documentType,
        documentNumber: this.documentNumber,
        documentExpiry: this.documentExpiry,
        frontDoc: this.frontDoc,
        backDoc: this.backDoc ?? undefined,
        selfieDoc: this.selfieDoc,
      });
      this.submittedCompanion.set(created);
    } catch (err) {
      if ((err as Error)?.message !== 'AUTH_REQUIRED') {
        this.stepError.set(
          'Errore durante il salvataggio della candidatura. Riprova.',
        );
      }
    } finally {
      this.submitting.set(false);
    }
  }
}
