import { ActivityCategory } from '../types';

export interface CategoryMeta {
  id: ActivityCategory;
  label: string;
  shortDesc: string;
  suggestedVenues: string[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'cinema',
    label: 'Cinema',
    shortDesc: 'Film insieme e chiacchiera dopo i titoli',
    suggestedVenues: ['Cinema Anteo Palazzo del Cinema', 'UCI Cinemas Bicocca', 'Cinema Adriano'],
  },
  {
    id: 'ristorante',
    label: 'Ristorante',
    shortDesc: 'Cena rilassata, trattoria o locale nuovo',
    suggestedVenues: ['Trattoria del Corso', 'Osteria Brera', 'Bistrot Centrale'],
  },
  {
    id: 'caffe',
    label: 'Caffè & Aperitivo',
    shortDesc: 'Un buon espresso, brunch o aperitivo tranquillo',
    suggestedVenues: ['Caffè Sant’Eustachio', 'Pasticceria Marchesi', 'Piazza Navona Bar'],
  },
  {
    id: 'musei',
    label: 'Musei & Mostre',
    shortDesc: 'Arte, fotografia e visite culturali condivise',
    suggestedVenues: ['Pinacoteca di Brera', 'Museo del Novecento', 'Galleria Borghese'],
  },
  {
    id: 'passeggiata',
    label: 'Passeggiata',
    shortDesc: 'Camminata nel parco o tra i quartieri storici',
    suggestedVenues: ['Parco Sempione', 'Villa Borghese', 'Giardini Margherita'],
  },
  {
    id: 'concerti',
    label: 'Concerti & Teatro',
    shortDesc: 'Musica dal vivo, jazz club o spettacolo teatrale',
    suggestedVenues: ['Blue Note Milano', 'Teatro Elfo Puccini', 'Auditorium Parco della Musica'],
  },
  {
    id: 'eventi',
    label: 'Eventi +1',
    shortDesc: 'Inaugurazioni, fiere o cene aziendali con garbo',
    suggestedVenues: ['Fondazione Prada', 'Salone del Mobile Rho', 'Palazzo Reale'],
  },
  {
    id: 'sport',
    label: 'Sport & Padel',
    shortDesc: 'Partita amichevole, corsa leggera o bicicletta',
    suggestedVenues: ['Parco della Caffarella', 'Idroscalo Percorso Verde', 'Circolo Padel Centro'],
  },
];

export const ITALIAN_CITIES = [
  'Tutte le città',
  'Milano',
  'Roma',
  'Torino',
  'Bologna',
  'Firenze',
  'Napoli',
] as const;

export const BOOKING_CITIES = ITALIAN_CITIES.filter((c) => c !== 'Tutte le città');

export function getCategoryLabel(cat: ActivityCategory): string {
  return CATEGORIES.find((c) => c.id === cat)?.label ?? cat;
}

export function getSuggestedVenues(cat: ActivityCategory): string[] {
  return CATEGORIES.find((c) => c.id === cat)?.suggestedVenues ?? ['Piazza centrale', 'Caffè del centro'];
}
