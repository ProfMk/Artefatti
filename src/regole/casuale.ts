// Numeri casuali con un seme: lo stesso seme dà sempre la stessa sequenza.

/** Restituisce un numero tra 0 (compreso) e 1 (escluso). */
export type Casuale = () => number;

/** Generatore "mulberry32": piccolo, veloce e ripetibile. */
export function creaCasuale(seme: number): Casuale {
  let stato = seme >>> 0;
  return () => {
    stato = (stato + 0x6d2b79f5) >>> 0;
    let t = stato;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
