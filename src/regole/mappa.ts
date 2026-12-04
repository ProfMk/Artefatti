// La mappa: griglia di terreni e accampamento. Logica pura, senza browser.
import { MAPPA } from '../config.ts';
import { creaCasuale, type Casuale } from './casuale.ts';

export type Terreno = 'prato' | 'bosco' | 'collina' | 'acqua';

export interface Posizione {
  x: number;
  y: number;
}

export interface Mappa {
  seme: number;
  larghezza: number;
  altezza: number;
  /** Terreni riga per riga: l'indice è y * larghezza + x. */
  terreni: Terreno[];
  accampamento: Posizione;
}

// ---------- Strumenti sulla griglia ----------

export function indice(mappa: Mappa, p: Posizione): number {
  return p.y * mappa.larghezza + p.x;
}

export function dentro(mappa: Mappa, p: Posizione): boolean {
  return p.x >= 0 && p.y >= 0 && p.x < mappa.larghezza && p.y < mappa.altezza;
}

export function terrenoIn(mappa: Mappa, p: Posizione): Terreno {
  return mappa.terreni[indice(mappa, p)];
}

export function eTerra(terreno: Terreno): boolean {
  return terreno !== 'acqua';
}

/** Distanza a passi in orizzontale e verticale, senza diagonali. */
export function distanza(a: Posizione, b: Posizione): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** Le caselle confinanti in orizzontale e verticale, dentro la mappa. */
export function vicini(mappa: Mappa, p: Posizione): Posizione[] {
  return [
    { x: p.x + 1, y: p.y },
    { x: p.x - 1, y: p.y },
    { x: p.x, y: p.y + 1 },
    { x: p.x, y: p.y - 1 },
  ].filter((q) => dentro(mappa, q));
}

/** Tutte le caselle entro un certo numero di passi (centro compreso). */
export function caselleEntro(mappa: Mappa, centro: Posizione, raggio: number): Posizione[] {
  const risultato: Posizione[] = [];
  for (let y = centro.y - raggio; y <= centro.y + raggio; y++) {
    for (let x = centro.x - raggio; x <= centro.x + raggio; x++) {
      const p = { x, y };
      if (dentro(mappa, p) && distanza(centro, p) <= raggio) risultato.push(p);
    }
  }
  return risultato;
}

/** Indici delle caselle di terra raggiungibili a piedi partendo da `da`. */
export function caselleRaggiungibili(mappa: Mappa, da: Posizione): Set<number> {
  const visti = new Set<number>();
  if (!eTerra(terrenoIn(mappa, da))) return visti;
  const coda: Posizione[] = [da];
  visti.add(indice(mappa, da));
  while (coda.length > 0) {
    const p = coda.shift()!;
    for (const q of vicini(mappa, p)) {
      const i = indice(mappa, q);
      if (!visti.has(i) && eTerra(mappa.terreni[i])) {
        visti.add(i);
        coda.push(q);
      }
    }
  }
  return visti;
}

/** Quanti prati e boschi ci sono vicino all'accampamento (esclusa la sua casella). */
export function risorseVicine(mappa: Mappa): { prati: number; boschi: number } {
  let prati = 0;
  let boschi = 0;
  for (const p of caselleEntro(mappa, mappa.accampamento, MAPPA.raggioRisorseVicine)) {
    if (p.x === mappa.accampamento.x && p.y === mappa.accampamento.y) continue;
    const t = terrenoIn(mappa, p);
    if (t === 'prato') prati++;
    if (t === 'bosco') boschi++;
  }
  return { prati, boschi };
}

export function centroMappa(): Posizione {
  return { x: Math.floor(MAPPA.larghezza / 2), y: Math.floor(MAPPA.altezza / 2) };
}

// ---------- Generazione ----------

/** Crea la mappa dal seme. Lo stesso seme dà sempre la stessa mappa. */
export function generaMappa(seme: number): Mappa {
  const casuale = creaCasuale(seme);
  for (let t = 0; t < MAPPA.tentativiMassimi; t++) {
    const mappa = provaAGenerare(casuale, seme);
    if (mappa) return mappa;
  }
  return generaMappaDiRiserva(seme);
}

/**
 * Se tutti i tentativi falliscono (molto raro), si usa questa:
 * l'accampamento sta al centro, in una radura senz'acqua,
 * con prati e boschi messi apposta accanto.
 */
export function generaMappaDiRiserva(seme: number): Mappa {
  const casuale = creaCasuale(seme);
  const mappa = vuota(seme, generaTerreni(casuale));
  const c = centroMappa();
  mappa.accampamento = c;

  for (const p of caselleEntro(mappa, c, MAPPA.raggioRisorseVicine)) {
    if (terrenoIn(mappa, p) === 'acqua') mappa.terreni[indice(mappa, p)] = 'prato';
  }
  const imposta = (dx: number, dy: number, t: Terreno) => {
    mappa.terreni[indice(mappa, { x: c.x + dx, y: c.y + dy })] = t;
  };
  imposta(0, 0, 'prato');
  imposta(1, 0, 'prato');
  imposta(-1, 0, 'prato');
  imposta(0, -2, 'prato');
  imposta(0, 1, 'bosco');
  imposta(0, -1, 'bosco');
  imposta(0, 2, 'bosco');

  togliIsole(mappa);
  return mappa;
}

function vuota(seme: number, terreni: Terreno[]): Mappa {
  return {
    seme,
    larghezza: MAPPA.larghezza,
    altezza: MAPPA.altezza,
    terreni,
    accampamento: { x: 0, y: 0 },
  };
}

function provaAGenerare(casuale: Casuale, seme: number): Mappa | null {
  const mappa = vuota(seme, generaTerreni(casuale));

  const campo = scegliAccampamento(mappa);
  if (!campo) return null;
  mappa.accampamento = campo;

  togliIsole(mappa);

  const terra = mappa.terreni.filter(eTerra).length;
  if (terra < mappa.terreni.length * MAPPA.quotaMinimaTerra) return null;

  const { prati, boschi } = risorseVicine(mappa);
  if (prati < MAPPA.minimoPratiVicini || boschi < MAPPA.minimoBoschiVicini) return null;

  return mappa;
}

/** Il prato più vicino al centro, se è abbastanza vicino. */
function scegliAccampamento(mappa: Mappa): Posizione | null {
  const c = centroMappa();
  let migliore: Posizione | null = null;
  for (const p of caselleEntro(mappa, c, MAPPA.distanzaMassimaDalCentro)) {
    if (terrenoIn(mappa, p) !== 'prato') continue;
    if (!migliore || distanza(c, p) < distanza(c, migliore)) migliore = p;
  }
  return migliore;
}

/** Le terre che non si possono raggiungere dall'accampamento diventano acqua. */
function togliIsole(mappa: Mappa): void {
  const raggiungibili = caselleRaggiungibili(mappa, mappa.accampamento);
  mappa.terreni.forEach((t, i) => {
    if (eTerra(t) && !raggiungibili.has(i)) mappa.terreni[i] = 'acqua';
  });
}

/**
 * Due "rumori" lisci: altezza e umidità.
 * In basso c'è acqua, in alto colline; in mezzo boschi dove è umido, prati altrove.
 */
function generaTerreni(casuale: Casuale): Terreno[] {
  const w = MAPPA.larghezza;
  const h = MAPPA.altezza;
  const n = w * h;
  const altezze = rumore(casuale, w, h);
  const umidita = rumore(casuale, w, h);

  const perAltezza = [...Array(n).keys()].sort((a, b) => altezze[a] - altezze[b]);
  const quanteAcqua = Math.round(n * MAPPA.quotaAcqua);
  const quanteColline = Math.round(n * MAPPA.quotaColline);

  const terreni: Terreno[] = new Array(n).fill('prato');
  perAltezza.slice(0, quanteAcqua).forEach((i) => (terreni[i] = 'acqua'));
  perAltezza.slice(n - quanteColline).forEach((i) => (terreni[i] = 'collina'));

  const resto = perAltezza.slice(quanteAcqua, n - quanteColline);
  resto.sort((a, b) => umidita[b] - umidita[a]);
  const quantiBoschi = Math.round(resto.length * MAPPA.quotaBoschiNelResto);
  resto.slice(0, quantiBoschi).forEach((i) => (terreni[i] = 'bosco'));

  return terreni;
}

/** Valori lisci tra le caselle: macchie grandi e piccole sommate. */
function rumore(casuale: Casuale, w: number, h: number): number[] {
  const valori = new Array<number>(w * h).fill(0);
  for (const { passo, peso } of MAPPA.ottave) {
    const gw = Math.ceil(w / passo) + 1;
    const gh = Math.ceil(h / passo) + 1;
    const griglia = Array.from({ length: gw * gh }, () => casuale());
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const fx = x / passo;
        const fy = y / passo;
        const x0 = Math.floor(fx);
        const y0 = Math.floor(fy);
        const tx = morbido(fx - x0);
        const ty = morbido(fy - y0);
        const g = (gx: number, gy: number) => griglia[gy * gw + gx];
        const sopra = g(x0, y0) * (1 - tx) + g(x0 + 1, y0) * tx;
        const sotto = g(x0, y0 + 1) * (1 - tx) + g(x0 + 1, y0 + 1) * tx;
        valori[y * w + x] += peso * (sopra * (1 - ty) + sotto * ty);
      }
    }
  }
  return valori.map((v) => v + (casuale() - 0.5) * MAPPA.ruvidezza);
}

function morbido(t: number): number {
  return t * t * (3 - 2 * t);
}
