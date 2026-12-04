// Nebbia e movimento dell'esploratore. Logica pura, senza browser.
import { ESPLORATORE } from '../config.ts';
import {
  caselleEntro,
  dentro,
  eTerra,
  indice,
  terrenoIn,
  vicini,
  type Posizione,
} from './mappa.ts';
import type { Partita } from './partita.ts';

/** Toglie la nebbia da tutte le caselle entro `raggio` passi da `centro`. */
export function scopri(partita: Partita, centro: Posizione, raggio: number): void {
  for (const p of caselleEntro(partita.mappa, centro, raggio)) {
    partita.scoperte[indice(partita.mappa, p)] = true;
  }
}

export function eScoperta(partita: Partita, p: Posizione): boolean {
  return partita.scoperte[indice(partita.mappa, p)];
}

/**
 * Dove può andare l'esploratore con i passi che gli restano.
 * Cammina solo su terra già scoperta: non attraversa l'acqua e non entra alla cieca nella nebbia.
 * Restituisce, per ogni casella raggiungibile (indice), da quale casella ci si arriva:
 * serve a ricostruire il percorso. La casella di partenza non è compresa.
 */
function percorsiPossibili(partita: Partita): Map<number, { passi: number; da: number }> {
  const { mappa, esploratore } = partita;
  const partenza = indice(mappa, esploratore.posizione);
  const visitate = new Map<number, { passi: number; da: number }>();
  visitate.set(partenza, { passi: 0, da: -1 });
  const coda: Posizione[] = [esploratore.posizione];
  while (coda.length > 0) {
    const p = coda.shift()!;
    const passi = visitate.get(indice(mappa, p))!.passi;
    if (passi >= esploratore.passiRimasti) continue;
    for (const q of vicini(mappa, p)) {
      const i = indice(mappa, q);
      if (visitate.has(i)) continue;
      if (!eTerra(mappa.terreni[i]) || !partita.scoperte[i]) continue;
      visitate.set(i, { passi: passi + 1, da: indice(mappa, p) });
      coda.push(q);
    }
  }
  visitate.delete(partenza);
  return visitate;
}

/** Caselle dove l'esploratore può andare ora: indice → passi necessari. */
export function destinazioniEsploratore(partita: Partita): Map<number, number> {
  const risultato = new Map<number, number>();
  for (const [i, { passi }] of percorsiPossibili(partita)) risultato.set(i, passi);
  return risultato;
}

export type EsitoMossa = { riuscita: true; passi: number } | { riuscita: false; motivo: string };

/**
 * Muove l'esploratore verso `destinazione`, se le regole lo permettono.
 * La nebbia si apre intorno a ogni casella del percorso.
 */
export function muoviEsploratore(partita: Partita, destinazione: Posizione): EsitoMossa {
  const { mappa, esploratore } = partita;
  const rifiuta = (motivo: string): EsitoMossa => ({ riuscita: false, motivo });

  if (!dentro(mappa, destinazione)) return rifiuta('Quella casella è fuori dalla mappa.');
  if (destinazione.x === esploratore.posizione.x && destinazione.y === esploratore.posizione.y) {
    return rifiuta("L'esploratore è già lì.");
  }
  if (!eScoperta(partita, destinazione)) {
    return rifiuta("Quella casella è nella nebbia: l'esploratore non sa cosa c'è. Avvicinati prima.");
  }
  if (!eTerra(terrenoIn(mappa, destinazione))) {
    return rifiuta("L'esploratore non può entrare nell'acqua.");
  }
  if (esploratore.passiRimasti <= 0) {
    return rifiuta("L'esploratore ha finito i passi per questo turno. Premi «Fine turno».");
  }

  const percorsi = percorsiPossibili(partita);
  const arrivo = indice(mappa, destinazione);
  const tappa = percorsi.get(arrivo);
  if (!tappa) {
    const n = esploratore.passiRimasti;
    return rifiuta(
      `Troppo lontano: l'esploratore ha ancora ${n} ${n === 1 ? 'passo' : 'passi'} e l'acqua va aggirata.`,
    );
  }

  // Ripercorre la strada all'indietro e apre la nebbia intorno a ogni casella.
  for (let i = arrivo; i !== -1 && percorsi.has(i); i = percorsi.get(i)!.da) {
    scopri(partita, daIndice(partita, i), ESPLORATORE.raggioVista);
  }

  esploratore.posizione = { ...destinazione };
  esploratore.passiRimasti -= tappa.passi;
  return { riuscita: true, passi: tappa.passi };
}

function daIndice(partita: Partita, i: number): Posizione {
  return { x: i % partita.mappa.larghezza, y: Math.floor(i / partita.mappa.larghezza) };
}
