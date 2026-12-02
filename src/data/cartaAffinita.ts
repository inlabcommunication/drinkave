import type { Menu } from '../lib/types';

/** Carta "Affinità clandestine" (dal PDF del locale). I prezzi vanno inseriti dalla gestione. */
export const cartaAffinita: Menu = {
  titolo: 'Affinità clandestine',
  sottotitolo: 'Ingredienti familiari. Relazioni inaspettate.',
  categorie: [
    {
      id: 'spiriti-sovversivi',
      nome: 'Spiriti sovversivi',
      voci: [
        { id: 'pane-di-contrabbando', nome: 'Pane di Contrabbando', tag: 'Milk Punch', prezzo: '', descrizione: 'Rum ambrato, infusione di pane tostato di Laterza, mandarino, miele millefiori, limone e chiarificazione al latte.' },
        { id: 'l-alibi', nome: 'L’Alibi', tag: 'Highball', prezzo: '', descrizione: 'Gin, pompelmo rosa, cordiale alla salvia, soda e soluzione salina.' },
        { id: 'relazioni-pericolose', nome: 'Relazioni Pericolose', tag: 'Negroni Twist', prezzo: '', descrizione: 'Gin, bitter rosso, vermouth rosso, infusione di fave di cacao e tintura di oliva nera.' },
        { id: 'la-strana-coppia', nome: 'La Strana Coppia', tag: 'Sour', prezzo: '', descrizione: 'Bourbon, carota, limone, sciroppo al caffè, zenzero e foamer.' },
        { id: 'spirito-libero', nome: 'Spirito Libero', tag: 'Martini Twist', prezzo: '', descrizione: 'Vodka con fat washing all’olio EVO di Laterza, vermouth dry, tintura di semi di finocchio e soluzione salina.' },
        { id: 'tentazione', nome: 'Tentazione', tag: 'Low ABV', prezzo: '', descrizione: 'Vermouth bianco, cordiale di melagrana, pepe rosa, spumante brut e soda.' },
      ],
    },
    {
      id: 'pane-e-misfatti',
      nome: 'Pane e misfatti',
      nota: 'Quattro interpretazioni del pane di Laterza attraverso accostamenti inconsueti e ingredienti mediterranei.',
      voci: [
        { id: 'amaro-mediterraneo', nome: 'Amaro Mediterraneo', prezzo: '', descrizione: 'Cime di rapa, burrata, mandorle tostate e uvetta marinata nell’aceto.' },
        { id: 'l-amante-segreto', nome: 'L’Amante Segreto', prezzo: '', descrizione: 'Prosciutto crudo, carciofini sott’olio, crema di pecorino alla camomilla e scorza di limone.' },
        { id: 'patto-segreto', nome: 'Patto Segreto', prezzo: '', descrizione: 'Funghi cardoncelli, caciocavallo, crema di porro al cacao amaro e nocciole tostate.' },
        { id: 'cattive-compagnie', nome: 'Cattive Compagnie', prezzo: '', descrizione: 'Stracciatella, acciughe sott’olio, pomodoro secco, crema di olive nere e scorza di bergamotto.' },
      ],
    },
    {
      id: 'concorso-di-colpa',
      nome: 'Concorso di colpa',
      nota: 'L’aperitivo in otto assaggi. Tre intingoli e cinque tapas da condividere, accompagnati da pane di Laterza.',
      voci: [
        { id: 'l-insospettabile', gruppo: 'Intingoli proibiti', nome: 'L’Insospettabile', prezzo: '', descrizione: 'Crema di cannellini, aglio arrostito, miele, limone e olio EVO.' },
        { id: 'il-terzo-incomodo', gruppo: 'Intingoli proibiti', nome: 'Il Terzo Incomodo', prezzo: '', descrizione: 'Crema di fave, cicoria, scorza di bergamotto, peperoncino e olio EVO.' },
        { id: 'il-forestiero', gruppo: 'Intingoli proibiti', nome: 'Il Forestiero', prezzo: '', descrizione: 'Muhammara di peperoni arrostiti, noci, melassa di melagrana, pane di Laterza, cumino, peperoncino e olio EVO.' },
        { id: 'falso-ideologico', gruppo: 'Bocconi indiscreti', nome: 'Falso Ideologico', prezzo: '', descrizione: 'Mini babà salato, bagna al vermouth dry e limone, ricotta montata, acciuga e polvere di olive nere.' },
        { id: 'intesa-segreta', gruppo: 'Bocconi indiscreti', nome: 'Intesa Segreta', prezzo: '', descrizione: 'Cuore di carciofo, crema di mandorle, acciuga, limone e olio EVO.' },
        { id: 'l-intruso', gruppo: 'Bocconi indiscreti', nome: 'L’Intruso', prezzo: '', descrizione: 'Cavolfiore arrostito, glassa di arancia e senape, mandorle tostate.' },
        { id: 'affari-d-oltremare', gruppo: 'Bocconi indiscreti', nome: 'Affari d’Oltremare', prezzo: '', descrizione: 'Stracciatella, acciuga del Cantabrico, arancia e chips di pane di Laterza.' },
        { id: 'la-spagnola', gruppo: 'Bocconi indiscreti', nome: 'La Spagnola', prezzo: '', descrizione: 'Tortilla di patate e cipolla fondente, aioli e cipolla croccante.' },
      ],
    },
    {
      id: 'dolci-colpe',
      nome: 'Dolci colpe',
      voci: [
        { id: 'peccato-veniale', nome: 'Peccato Veniale', prezzo: '', descrizione: 'Torrija di pane di Laterza aromatizzato all’arancia e cannella, superficie caramellata, crema alla vaniglia e fiocchi di sale.' },
        { id: 'vizio-capitale', nome: 'Vizio Capitale', prezzo: '', descrizione: 'Cremoso al cioccolato fondente 70%, olio extravergine di oliva di Laterza, fiocchi di sale e chips croccanti di pane.' },
      ],
    },
  ],
};
