import type { Menu } from '../lib/types';

/** Carta "Affinità clandestine" – Edizione invernale, Fascicolo n. 001 (menu definitivo rev16). */
export const cartaAffinita: Menu = {
  titolo: 'Affinità clandestine',
  sottotitolo: 'Ingredienti familiari. Relazioni inaspettate.',
  edizione: 'Edizione invernale · Fascicolo n. 001',
  introduzione:
    'Vi sono incontri di cui è prudente non parlare. Altri meritano di essere ripetuti.\n\n' +
    'Nelle pagine che seguono troverete ingredienti di buona reputazione, sorpresi in compagnie del tutto inattese. ' +
    'Delle loro intese riservate, la Direzione preferisce non fornire spiegazioni.\n\n' +
    'A Voi il piacere di indagare. Quanto accade a questo tavolo resti fra complici.\n\n— La Direzione',
  chiusura:
    'Ogni buona complicità merita un secondo incontro.\n\n' +
    'Per informazioni su ingredienti e allergeni, rivolgersi al personale di sala prima dell’ordinazione.',
  categorie: [
    {
      id: 'spiriti-sovversivi',
      nome: 'Spiriti sovversivi',
      nota: 'Signature Cocktails',
      voci: [
        { id: 'fermento-eretico', nome: 'Fermento Eretico', tag: 'Milk Punch', prezzo: '11', descrizione: 'Rum ambrato, infusione di pane tostato di Laterza, mandarino, miele millefiori, limone e chiarificazione al latte.' },
        { id: 'botanica-dissidente', nome: 'Botanica Dissidente', tag: 'Highball', prezzo: '10', descrizione: 'Gin, pompelmo rosa, cordiale alla salvia, soda e soluzione salina.' },
        { id: 'anarchia-fondente', nome: 'Anarchia Fondente', tag: 'Negroni Twist', prezzo: '11', descrizione: 'Gin, bitter rosso, vermouth rosso, infusione di fave di cacao e tintura di oliva nera.' },
        { id: 'radice-rivoluzionaria', nome: 'Radice Rivoluzionaria', tag: 'Sour', prezzo: '11', descrizione: 'Bourbon, carota, limone, sciroppo al caffè, zenzero e foamer.' },
        { id: 'extra-vergine-poco-innocente', nome: 'Extra Vergine, Poco Innocente', tag: 'Martini Twist', prezzo: '11', descrizione: 'Vodka con fat washing all’olio extravergine di oliva di Laterza, vermouth dry, tintura di semi di finocchio e soluzione salina.' },
        { id: 'sommossa-scarlatta', nome: 'Sommossa Scarlatta', tag: 'Low ABV', prezzo: '9', descrizione: 'Vermouth bianco, cordiale di melagrana, pepe rosa, spumante brut e soda.' },
      ],
    },
    {
      id: 'pane-e-misfatti',
      nome: 'Pane e misfatti',
      nota: 'Sandwich locali',
      chiusura: 'Tutti i sandwich sono realizzati con pane di Laterza.',
      voci: [
        { id: 'oltraggio-al-pudore', nome: 'Oltraggio al Pudore', prezzo: '9', descrizione: 'Cime di rapa, burrata, mandorle tostate e uvetta marinata nell’aceto.' },
        { id: 'flagranza-di-reato', nome: 'Flagranza di Reato', prezzo: '11', descrizione: 'Prosciutto crudo, carciofini sott’olio, crema di pecorino alla camomilla e scorza di limone.' },
        { id: 'conflitto-d-interessi', nome: 'Conflitto d’Interessi', prezzo: '10', descrizione: 'Funghi cardoncelli, caciocavallo, crema di porro al cacao amaro e nocciole tostate.' },
        { id: 'abuso-di-potere', nome: 'Abuso di Potere', prezzo: '10', descrizione: 'Stracciatella, acciughe sott’olio, pomodoro secco, crema di olive nere e scorza di bergamotto.' },
      ],
    },
    {
      id: 'concorso-di-colpa',
      nome: 'Concorso di colpa',
      nota: 'L’aperitivo in otto assaggi',
      prezzo: '€ 18 a persona  |  € 25 con signature cocktail',
      descrizione: 'Tre intingoli e cinque tapas accompagnati da pane di Laterza fresco, tostato e in chips croccanti.',
      voci: [],
    },
    {
      id: 'intingoli-proibiti',
      nome: 'Intingoli proibiti',
      nota: 'Concorso di Colpa · I tre intingoli',
      prezzo: '€ 9  |  Tre intingoli con pane di Laterza',
      voci: [
        { id: 'volutta', nome: 'Voluttà', prezzo: '', descrizione: 'Crema di cannellini, aglio arrostito, miele, limone e olio extravergine di oliva.' },
        { id: 'bramosia', nome: 'Bramosia', prezzo: '', descrizione: 'Crema di fave, cicoria, scorza di bergamotto, peperoncino e olio extravergine di oliva.' },
        { id: 'ingordigia', nome: 'Ingordigia', prezzo: '', descrizione: 'Muhammara di peperoni arrostiti, noci, melassa di melagrana, pane di Laterza, cumino, peperoncino e olio extravergine di oliva.' },
      ],
    },
    {
      id: 'bocconi-indiscreti',
      nome: 'Bocconi indiscreti',
      nota: 'Concorso di Colpa · I cinque assaggi',
      prezzo: '€ 13  |  Cinque tapas',
      voci: [
        { id: 'perdizione', nome: 'Perdizione', prezzo: '', descrizione: 'Mini babà salato, bagna al vermouth dry e limone, ricotta montata, acciuga e polvere di olive nere.' },
        { id: 'edonismo', nome: 'Edonismo', prezzo: '', descrizione: 'Cuore di carciofo, crema di mandorle, acciuga, limone e olio extravergine di oliva.' },
        { id: 'libidine', nome: 'Libidine', prezzo: '', descrizione: 'Cavolfiore arrostito, glassa di arancia e senape, mandorle tostate.' },
        { id: 'lussuria', nome: 'Lussuria', prezzo: '', descrizione: 'Stracciatella, acciuga del Cantabrico, arancia e chips di pane di Laterza.' },
        { id: 'gola', nome: 'Gola', prezzo: '', descrizione: 'Tortilla di patate e cipolla fondente, aioli classica all’aglio e cipolla croccante.' },
      ],
    },
    {
      id: 'dolci-colpe',
      nome: 'Dolci colpe',
      chiusura: 'La recidiva è ammessa.',
      voci: [
        { id: 'peccato-veniale', nome: 'Peccato Veniale', prezzo: '6', descrizione: 'Torrija di pane di Laterza imbevuto nel latte aromatizzato all’arancia e cannella, superficie caramellata, crema alla vaniglia e fiocchi di sale.' },
        { id: 'vizio-capitale', nome: 'Vizio Capitale', prezzo: '7', descrizione: 'Cremoso al cioccolato fondente 70%, olio extravergine di oliva di Laterza, fiocchi di sale e chips croccanti di pane.' },
      ],
    },
  ],
};
