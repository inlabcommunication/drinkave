import { ArrowLeft } from 'lucide-react';

/** Contatto per le richieste privacy. Se vuoto si indicano DM Instagram e il locale. */
const EMAIL_PRIVACY = 'nicolarusso@ymail.com';
const AGGIORNATA = '2 dicembre 2026';

export default function Privacy() {
  const contatto = EMAIL_PRIVACY ? (
    <>
      all’indirizzo <a href={`mailto:${EMAIL_PRIVACY}`}>{EMAIL_PRIVACY}</a>
    </>
  ) : (
    <>
      con un messaggio diretto su Instagram a{' '}
      <a href="https://www.instagram.com/drinkave_bereculturale/" target="_blank" rel="noopener noreferrer">@drinkave_bereculturale</a> oppure di persona
      al locale
    </>
  );

  return (
    <div className="wrap page stack privacy">
      <a className="back" href="#/area"><ArrowLeft size={14} /> Indietro</a>
      <h1>Informativa privacy</h1>
      <p className="muted small">Ai sensi degli artt. 13 e 14 del Regolamento (UE) 2016/679 (“GDPR”). Ultimo aggiornamento: {AGGIORNATA}.</p>

      <h3>1. Titolare del trattamento</h3>
      <p>
        <strong>Nicola Russo</strong>, con sede legale in Via Fontana 5, 74014 Laterza (TA), P.IVA 03368970731, C.F. RSSNCL81T14C136B, di seguito
        denominato “Titolare”, gestore di Drinkave – Bere Culturale. Puoi contattare il Titolare {contatto}.
      </p>

      <h3>2. Quali dati raccogliamo</h3>
      <ul>
        <li><strong>Profilo</strong>: nome, cognome, numero di telefono, email (facoltativa) e password. La password è gestita in forma cifrata dal servizio di autenticazione: il Titolare non può leggerla.</li>
        <li><strong>Prenotazioni</strong>: giorno, ora, numero di persone, eventuali note che scrivi (ad esempio un compleanno) e lo stato della prenotazione.</li>
        <li><strong>Bottiglia condivisa</strong>: le bottiglie a cui partecipi, il numero di calici e l’importo da pagare al locale.</li>
        <li><strong>Notifiche</strong>: se le attivi, un codice tecnico del tuo dispositivo che serve solo a recapitarti gli avvisi.</li>
        <li><strong>Consensi</strong>: la data di iscrizione e se hai accettato di ricevere promozioni.</li>
      </ul>
      <p>Non chiediamo dati di pagamento: i pagamenti avvengono al locale. Ti preghiamo di non inserire nelle note dati sanitari se non strettamente necessari (ad esempio allergie da segnalare).</p>

      <h3>3. Perché li usiamo e su quale base</h3>
      <ul>
        <li><strong>Darti accesso ai servizi dell’app</strong> (area personale, parola d’ordine, prenotazioni, bottiglia condivisa, avvisi sulle tue prenotazioni): esecuzione del servizio che richiedi (art. 6.1.b GDPR).</li>
        <li><strong>Gestire l’accesso al locale e l’organizzazione delle serate</strong>: esecuzione del servizio e legittimo interesse del Titolare (art. 6.1.b e 6.1.f).</li>
        <li><strong>Inviarti inviti a eventi e promozioni</strong>, solo se hai dato il consenso facoltativo: consenso (art. 6.1.a), revocabile in qualsiasi momento.</li>
        <li><strong>Notifiche generali</strong> (nuovi eventi, nuova parola d’ordine): solo se le attivi sul tuo dispositivo; puoi disattivarle dalle impostazioni del telefono o del browser.</li>
        <li><strong>Adempiere a obblighi di legge</strong> o rispondere a richieste delle autorità (art. 6.1.c).</li>
      </ul>
      <p>Il conferimento di nome, cognome e telefono è necessario per creare il profilo; senza questi dati non è possibile usare l’area personale. L’email e il consenso alle promozioni sono facoltativi.</p>

      <h3>4. Chi tratta i dati</h3>
      <p>
        I dati sono trattati dal Titolare e da persone da lui autorizzate (staff del locale). Per far funzionare l’app ci avvaliamo di fornitori che agiscono come
        responsabili del trattamento: <strong>Google Ireland Ltd / Google LLC</strong> (Firebase: database, autenticazione e notifiche) e{' '}
        <strong>Vercel Inc.</strong> (pubblicazione dell’app). Alcuni di questi fornitori possono trattare dati anche fuori dall’Unione Europea; in tal caso il
        trasferimento avviene sulla base delle garanzie previste dal GDPR (decisioni di adeguatezza, come l’EU-US Data Privacy Framework, o clausole contrattuali
        standard). I dati non vengono venduti né ceduti a terzi per finalità di marketing.
      </p>

      <h3>5. Per quanto tempo</h3>
      <ul>
        <li>Profilo: finché resti iscritto e comunque non oltre <strong>24 mesi</strong> dal tuo ultimo utilizzo dell’app; poi viene cancellato.</li>
        <li>Prenotazioni e partecipazioni alle bottiglie: fino a 24 mesi dalla data dell’evento o della bottiglia.</li>
        <li>Consenso alle promozioni: finché non lo revochi.</li>
        <li>Codici per le notifiche: finché le tieni attive sul dispositivo.</li>
      </ul>

      <h3>6. I tuoi diritti</h3>
      <p>
        Puoi chiedere in qualsiasi momento di accedere ai tuoi dati, correggerli, cancellarli, limitarne il trattamento, riceverli in formato elettronico
        (portabilità), opporti al trattamento basato sul legittimo interesse e revocare il consenso alle promozioni, senza conseguenze sui trattamenti già
        effettuati. Per farlo contatta il Titolare {contatto}. Ti risponderemo entro 30 giorni.
      </p>
      <p>
        Hai anche il diritto di proporre reclamo al <strong>Garante per la protezione dei dati personali</strong> (
        <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">www.garanteprivacy.it</a>).
      </p>

      <h3>7. Minori</h3>
      <p>L’app è riservata a persone maggiorenni: registrandoti dichiari di avere almeno 18 anni.</p>
    </div>
  );
}
