import { describe, expect, it } from 'vitest';
import { MAPPA } from '../src/config.ts';
import { creaCasuale } from '../src/regole/casuale.ts';
import {
  caselleRaggiungibili,
  centroMappa,
  distanza,
  eTerra,
  generaMappa,
  generaMappaDiRiserva,
  risorseVicine,
  terrenoIn,
  type Mappa,
  type Terreno,
} from '../src/regole/mappa.ts';

const SEMI_DA_PROVARE = Array.from({ length: 300 }, (_, i) => i + 1);

/** Controlla tutte le regole della mappa e restituisce gli errori trovati. */
function erroriDellaMappa(m: Mappa): string[] {
  const errori: string[] = [];
  if (m.larghezza !== 20 || m.altezza !== 20 || m.terreni.length !== 400) {
    errori.push('la griglia non è 20 x 20');
  }
  if (terrenoIn(m, m.accampamento) !== 'prato') errori.push("l'accampamento non è su un prato");
  if (distanza(m.accampamento, centroMappa()) > MAPPA.distanzaMassimaDalCentro) {
    errori.push("l'accampamento è lontano dal centro");
  }
  const { prati, boschi } = risorseVicine(m);
  if (prati < 3) errori.push(`solo ${prati} prati vicini`);
  if (boschi < 3) errori.push(`solo ${boschi} boschi vicini`);

  const raggiungibili = caselleRaggiungibili(m, m.accampamento);
  const terra = m.terreni.filter(eTerra).length;
  if (raggiungibili.size !== terra) {
    errori.push(`${terra - raggiungibili.size} caselle di terra irraggiungibili`);
  }
  return errori;
}

describe('numeri casuali', () => {
  it('lo stesso seme dà la stessa sequenza', () => {
    const a = creaCasuale(42);
    const b = creaCasuale(42);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });

  it('i numeri stanno tra 0 e 1', () => {
    const c = creaCasuale(7);
    for (let i = 0; i < 1000; i++) {
      const v = c();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('mappa', () => {
  it('lo stesso seme dà la stessa mappa', () => {
    for (const seme of [1, 123, 98765]) {
      expect(generaMappa(seme)).toEqual(generaMappa(seme));
    }
  });

  it('semi diversi danno mappe diverse', () => {
    expect(generaMappa(1).terreni).not.toEqual(generaMappa(2).terreni);
  });

  it('rispetta le regole su molti semi', () => {
    for (const seme of SEMI_DA_PROVARE) {
      expect(erroriDellaMappa(generaMappa(seme)), `seme ${seme}`).toEqual([]);
    }
  });

  it('contiene tutti e quattro i terreni', () => {
    for (const seme of SEMI_DA_PROVARE) {
      const presenti = new Set(generaMappa(seme).terreni);
      for (const t of ['prato', 'bosco', 'collina', 'acqua'] as Terreno[]) {
        expect(presenti.has(t), `seme ${seme}: manca ${t}`).toBe(true);
      }
    }
  });

  it('anche la mappa di riserva rispetta le regole', () => {
    for (const seme of SEMI_DA_PROVARE.slice(0, 50)) {
      expect(erroriDellaMappa(generaMappaDiRiserva(seme)), `seme ${seme}`).toEqual([]);
    }
  });
});

describe('raggiungibilità', () => {
  it("l'acqua blocca il passaggio", () => {
    // P P A P
    // P P A P   <- la colonna di destra è separata dall'acqua
    const m: Mappa = {
      seme: 0,
      larghezza: 4,
      altezza: 2,
      terreni: ['prato', 'prato', 'acqua', 'prato', 'prato', 'bosco', 'acqua', 'collina'],
      accampamento: { x: 0, y: 0 },
    };
    expect(caselleRaggiungibili(m, { x: 0, y: 0 }).size).toBe(4);
    expect(caselleRaggiungibili(m, { x: 3, y: 0 }).size).toBe(2);
  });
});
