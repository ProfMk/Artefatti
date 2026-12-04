// Tutti i numeri del gioco, in un solo posto.

export const TITOLO_GIOCO = 'Gli artefatti degli dèi';

export const MAPPA = {
  larghezza: 20,
  altezza: 20,

  // Accampamento
  distanzaMassimaDalCentro: 3, // passi dalla casella centrale
  raggioRisorseVicine: 3, // passi dall'accampamento
  minimoPratiVicini: 3,
  minimoBoschiVicini: 3,

  // Proporzioni dei terreni (prima di togliere le isole irraggiungibili)
  quotaAcqua: 0.15, // parte delle caselle che diventa acqua
  quotaColline: 0.12, // parte delle caselle che diventa collina
  quotaBoschiNelResto: 0.45, // tra le caselle rimaste, quante sono bosco
  quotaMinimaTerra: 0.7, // se dopo la pulizia resta meno terra, si rifà la mappa

  // Forma del terreno: macchie grandi e piccole, più un po' di disordine
  ottave: [
    { passo: 6, peso: 1 },
    { passo: 3, peso: 0.5 },
  ],
  ruvidezza: 0.15,

  tentativiMassimi: 30,
  semeMassimo: 999_999,
} as const;

export const NEBBIA = {
  raggioIniziale: 2, // all'inizio si vede entro 2 caselle dall'accampamento
} as const;

export const ESPLORATORE = {
  passiPerTurno: 3, // passi in orizzontale e verticale, aggirando l'acqua
  raggioVista: 2, // caselle scoperte intorno a dove passa
} as const;
