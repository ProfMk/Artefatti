import { describe, expect, it } from 'vitest';
import { ESPLORATORE, NEBBIA } from '../src/config.ts';
import {
  destinazioniEsploratore,
  eScoperta,
  muoviEsploratore,
} from '../src/regole/esplorazione.ts';
import {
  caselleEntro,
  distanza,
  eTerra,
  generaMappa,
  indice,
  type Mappa,
  type Terreno,
} from '../src/regole/mappa.ts';
import { creaPartita, fineTurno, type Partita } from '../src/regole/partita.ts';

/** Mappa piccola disegnata a mano: P prato, B bosco, C collina, A acqua. */
function mappaDaTesto(righe: string[]): Mappa {
  const nomi: Record<string, Terreno> = { P: 'prato', B: 'bosco', C: 'collina', A: 'acqua' };
  return {
    seme: 0,
    larghezza: righe[0].length,
    altezza: righe.length,
    terreni: righe.flatMap((r) => [...r].map((c) => nomi[c])),
    accampamento: { x: 0, y: 0 },
  };
}

/** Partita su una mappa disegnata a mano, tutta già scoperta. */
function partitaScoperta(righe: string[], esploratore: { x: number; y: number }): Partita {
  const partita = creaPartita(mappaDaTesto(righe));
  partita.scoperte.fill(true);
  partita.esploratore.posizione = esploratore;
  return partita;
}

describe('nebbia', () => {
  it("all'inizio si vede solo entro 2 caselle dall'accampamento", () => {
    for (const seme of [1, 2, 3, 50, 777]) {
      const partita = creaPartita(generaMappa(seme));
      const { mappa } = partita;
      for (let y = 0; y < mappa.altezza; y++) {
        for (let x = 0; x < mappa.larghezza; x++) {
          const vicina = distanza({ x, y }, mappa.accampamento) <= NEBBIA.raggioIniziale;
          expect(eScoperta(partita, { x, y }), `seme ${seme}, casella ${x},${y}`).toBe(vicina);
        }
      }
    }
  });

  it("l'esploratore parte dall'accampamento con 3 passi", () => {
    const partita = creaPartita(generaMappa(5));
    expect(partita.esploratore.posizione).toEqual(partita.mappa.accampamento);
    expect(partita.esploratore.passiRimasti).toBe(3);
  });

  it("muovendosi, l'esploratore apre la nebbia entro 2 caselle", () => {
    const partita = creaPartita(mappaDaTesto(['PPPPPPPP', 'PPPPPPPP', 'PPPPPPPP']));
    // Si vede fino a x = 2 sulla prima riga.
    expect(eScoperta(partita, { x: 3, y: 0 })).toBe(false);
    expect(muoviEsploratore(partita, { x: 2, y: 0 }).riuscita).toBe(true);
    for (const p of caselleEntro(partita.mappa, { x: 2, y: 0 }, ESPLORATORE.raggioVista)) {
      expect(eScoperta(partita, p)).toBe(true);
    }
    expect(eScoperta(partita, { x: 4, y: 0 })).toBe(true);
    expect(eScoperta(partita, { x: 5, y: 0 })).toBe(false);
  });

  it('una casella scoperta resta visibile', () => {
    const partita = creaPartita(mappaDaTesto(['PPPPPPPPPP']));
    muoviEsploratore(partita, { x: 2, y: 0 });
    muoviEsploratore(partita, { x: 3, y: 0 });
    fineTurno(partita);
    expect(muoviEsploratore(partita, { x: 5, y: 0 }).riuscita).toBe(true);
    expect(muoviEsploratore(partita, { x: 6, y: 0 }).riuscita).toBe(true);
    for (let x = 0; x <= 8; x++) expect(eScoperta(partita, { x, y: 0 }), `x = ${x}`).toBe(true);
    expect(eScoperta(partita, { x: 9, y: 0 })).toBe(false);
  });
});

describe('movimento', () => {
  it('non supera 3 passi in una mossa', () => {
    const partita = partitaScoperta(['PPPPPP'], { x: 0, y: 0 });
    const esito = muoviEsploratore(partita, { x: 4, y: 0 });
    expect(esito.riuscita).toBe(false);
    expect(partita.esploratore.posizione).toEqual({ x: 0, y: 0 });
    expect(muoviEsploratore(partita, { x: 3, y: 0 }).riuscita).toBe(true);
  });

  it('non supera 3 passi nello stesso turno, anche a pezzi', () => {
    const partita = partitaScoperta(['PPPPPPP'], { x: 0, y: 0 });
    expect(muoviEsploratore(partita, { x: 1, y: 0 }).riuscita).toBe(true);
    expect(muoviEsploratore(partita, { x: 3, y: 0 }).riuscita).toBe(true);
    expect(partita.esploratore.passiRimasti).toBe(0);
    const esito = muoviEsploratore(partita, { x: 4, y: 0 });
    expect(esito.riuscita).toBe(false);
    if (!esito.riuscita) expect(esito.motivo).toContain('Fine turno');
    expect(destinazioniEsploratore(partita).size).toBe(0);
  });

  it('a fine turno i passi tornano 3', () => {
    const partita = partitaScoperta(['PPPPPPP'], { x: 0, y: 0 });
    muoviEsploratore(partita, { x: 3, y: 0 });
    fineTurno(partita);
    expect(partita.turno).toBe(2);
    expect(partita.esploratore.passiRimasti).toBe(3);
    expect(muoviEsploratore(partita, { x: 6, y: 0 }).riuscita).toBe(true);
    expect(partita.esploratore.passiRimasti).toBe(0);
  });

  it("non entra nell'acqua", () => {
    const partita = partitaScoperta(['PAP'], { x: 0, y: 0 });
    const esito = muoviEsploratore(partita, { x: 1, y: 0 });
    expect(esito.riuscita).toBe(false);
    if (!esito.riuscita) expect(esito.motivo).toContain('acqua');
  });

  it("non attraversa l'acqua: deve aggirarla, e i passi contano", () => {
    // La casella a destra dista 2 in linea d'aria, ma a piedi servono 6 passi.
    const partita = partitaScoperta(['PAP', 'PAP', 'PPP'], { x: 0, y: 0 });
    expect(muoviEsploratore(partita, { x: 2, y: 0 }).riuscita).toBe(false);
    expect(destinazioniEsploratore(partita).has(2)).toBe(false);
    // Passando sotto: 3 passi fino all'angolo in basso.
    expect(destinazioniEsploratore(partita).get(indice(partita.mappa, { x: 1, y: 2 }))).toBe(3);
  });

  it('non entra alla cieca nella nebbia', () => {
    const partita = creaPartita(mappaDaTesto(['PPPPPP']));
    const esito = muoviEsploratore(partita, { x: 3, y: 0 });
    expect(esito.riuscita).toBe(false);
    if (!esito.riuscita) expect(esito.motivo).toContain('nebbia');
  });

  it('le caselle evidenziate sono terra scoperta entro i passi rimasti, su molte mappe', () => {
    for (let seme = 1; seme <= 100; seme++) {
      const partita = creaPartita(generaMappa(seme));
      const { mappa } = partita;
      for (const [i, passi] of destinazioniEsploratore(partita)) {
        const p = { x: i % mappa.larghezza, y: Math.floor(i / mappa.larghezza) };
        expect(eTerra(mappa.terreni[i]), `seme ${seme}`).toBe(true);
        expect(partita.scoperte[i], `seme ${seme}`).toBe(true);
        expect(passi).toBeLessThanOrEqual(ESPLORATORE.passiPerTurno);
        expect(passi).toBeGreaterThanOrEqual(distanza(p, partita.esploratore.posizione));
        // Ogni casella evidenziata si può davvero raggiungere.
        const prova = structuredClone(partita);
        expect(muoviEsploratore(prova, p).riuscita, `seme ${seme}`).toBe(true);
      }
    }
  });
});
