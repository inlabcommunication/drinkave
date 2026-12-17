export interface MenuItem {
  id: string;
  nome: string;
  descrizione: string;
  prezzo: string;
  tag?: string;
  /** sottogruppo dentro la categoria (es. “Intingoli proibiti”) */
  gruppo?: string;
}

export interface MenuCategory {
  id: string;
  nome: string;
  /** sottotitolo (es. “Signature Cocktails”) */
  nota?: string;
  /** prezzo della sezione intera (es. “€ 18 a persona | € 25 con signature cocktail”) */
  prezzo?: string;
  /** breve testo introduttivo della sezione */
  descrizione?: string;
  /** frase in fondo alla sezione (es. “La recidiva è ammessa.”) */
  chiusura?: string;
  voci: MenuItem[];
}

export interface Menu {
  /** titolo della carta (es. “Affinità clandestine”) */
  titolo?: string;
  sottotitolo?: string;
  /** es. “Edizione invernale · Fascicolo n. 001” */
  edizione?: string;
  /** testo di benvenuto (es. lettera “Agli Ospiti”) */
  introduzione?: string;
  /** nota finale (es. allergeni) */
  chiusura?: string;
  categorie: MenuCategory[];
  aggiornato?: number;
}

export interface NewsItem {
  id: string;
  titolo: string;
  sommario: string;
  testo: string;
  immagine?: string;
  categoria?: string;
  data: number;
  pubblicata: boolean;
}

export interface PodcastEpisode {
  id: string;
  titolo: string;
  descrizione: string;
  youtubeUrl: string;
  data: number;
  pubblicato: boolean;
}

export interface Parola {
  parola: string;
  nota?: string;
  aggiornata: number;
}

export interface Cliente {
  id: string;
  nome: string;
  cognome: string;
  telefono: string;
  email?: string;
  consensoMarketing: boolean;
  creato: number;
}

export interface Registrazione {
  nome: string;
  cognome: string;
  telefono: string;
  email?: string;
  password: string;
  consensoMarketing: boolean;
}

/** Profilo del cliente loggato. */
export interface Profilo {
  uid: string;
  nome: string;
  cognome: string;
  telefono: string;
  email?: string;
  consensoMarketing: boolean;
  creato: number;
}

export type StatoBottiglia = 'aperta' | 'completa' | 'servita';

/** "Bottiglia condivisa": si apre solo quando tutte le parti (calici) sono state prese. */
export interface Bottiglia {
  id: string;
  nome: string;
  categoria: string;
  descrizione: string;
  immagine?: string;
  /** prezzo dell'intera bottiglia in euro */
  prezzo: number;
  /** in quante parti (calici) è divisa */
  parti: number;
  partiPrese: number;
  stato: StatoBottiglia;
  pubblicata: boolean;
  creata: number;
}

/** Una parte di bottiglia acquistata da un cliente. */
export interface Quota {
  id: string;
  bottigliaId: string;
  bottigliaNome: string;
  uid: string;
  nome: string;
  telefono: string;
  parti: number;
  importo: number;
  quando: number;
}

export type PushResult = 'attivate' | 'negate' | 'non-supportate' | 'errore' | 'accedi';

/** Evento prenotabile (posti limitati). */
export interface Evento {
  id: string;
  titolo: string;
  descrizione: string;
  immagine?: string;
  /** data e ora di inizio (millisecondi) */
  data: number;
  posti: number;
  postiPrenotati: number;
  /** prezzo a persona in euro, 0 = ingresso libero */
  prezzo: number;
  pubblicato: boolean;
}

export type StatoPrenotazione = 'richiesta' | 'confermata' | 'rifiutata' | 'annullata';

export interface Prenotazione {
  id: string;
  tipo: 'tavolo' | 'evento';
  uid: string;
  nome: string;
  telefono: string;
  /** giorno e ora (millisecondi) */
  data: number;
  persone: number;
  note: string;
  eventoId: string;
  eventoTitolo: string;
  stato: StatoPrenotazione;
  creata: number;
  /** tolta dall'elenco della gestione (resta visibile al cliente) */
  archiviata?: boolean;
  /** inserita a mano dal gestore */
  manuale?: boolean;
}

export interface RichiestaTavolo {
  data: number;
  persone: number;
  note: string;
}

/** Playlist musicale (Spotify, Apple Music, YouTube o altro link). */
export interface Playlist {
  id: string;
  titolo: string;
  descrizione: string;
  url: string;
  pubblicata: boolean;
  /** uscita programmata (millisecondi): prima di questo momento non è visibile ai clienti */
  uscita?: number;
  /** inviare una notifica a tutti quando esce */
  notifica?: boolean;
  /** notifica già inviata (lo segna il server) */
  notificata?: boolean;
}

/** Prenotazione inserita a mano dal gestore: nome, telefono e data/ora obbligatori (per gli eventi la data è quella dell'evento). */
export interface PrenotazioneManuale {
  nome: string;
  telefono: string;
  data?: number;
  persone?: number;
  note?: string;
  eventoId?: string;
  /** cliente registrato scelto dai suggerimenti */
  clienteId?: string;
}
