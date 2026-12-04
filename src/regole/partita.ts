// Lo stato della partita. Logica pura, senza browser.
import { ESPLORATORE, NEBBIA } from '../config.ts';
import { scopri } from './esplorazione.ts';
import type { Mappa, Posizione } from './mappa.ts';

export interface Esploratore {
  posizione: Posizione;
  /** Passi che può ancora fare in questo turno. */
  passiRimasti: number;
}

export interface Partita {
  mappa: Mappa;
  turno: number;
  /** Caselle già scoperte (stesso indice dei terreni). Una casella scoperta resta visibile. */
  scoperte: boolean[];
  esploratore: Esploratore;
}

/** Nuova partita: nebbia ovunque tranne vicino all'accampamento, esploratore al fuoco. */
export function creaPartita(mappa: Mappa): Partita {
  const partita: Partita = {
    mappa,
    turno: 1,
    scoperte: new Array<boolean>(mappa.terreni.length).fill(false),
    esploratore: {
      posizione: { ...mappa.accampamento },
      passiRimasti: ESPLORATORE.passiPerTurno,
    },
  };
  scopri(partita, mappa.accampamento, NEBBIA.raggioIniziale);
  return partita;
}

/**
 * Passa al turno successivo.
 * Per ora rimette solo i passi all'esploratore: produzione e consumo arrivano nel compito 5.
 */
export function fineTurno(partita: Partita): void {
  partita.turno++;
  partita.esploratore.passiRimasti = ESPLORATORE.passiPerTurno;
}
