// Disegna la partita su un canvas: quadratini colorati e qualche emoji.
import type { Terreno } from '../regole/mappa.ts';
import type { Partita } from '../regole/partita.ts';

export const LATO_CASELLA = 30;

export const ASPETTO: Record<Terreno, { colore: string; simbolo: string; nome: string }> = {
  prato: { colore: '#9cc46a', simbolo: '', nome: 'Prato' },
  bosco: { colore: '#3f7a3c', simbolo: '🌲', nome: 'Bosco' },
  collina: { colore: '#b39466', simbolo: '⛰️', nome: 'Collina' },
  acqua: { colore: '#4a7fb8', simbolo: '', nome: 'Acqua' },
};

export const SIMBOLO_ACCAMPAMENTO = '🔥';
export const SIMBOLO_ESPLORATORE = '🚶';
export const COLORE_NEBBIA = '#2e2a24';
export const COLORE_RAGGIUNGIBILE = 'rgba(255, 240, 150, 0.45)';

export interface CosaEvidenziare {
  esploratoreSelezionato: boolean;
  /** Indici delle caselle dove l'esploratore può andare. */
  raggiungibili: Set<number>;
}

export function disegnaPartita(
  canvas: HTMLCanvasElement,
  partita: Partita,
  evidenzia: CosaEvidenziare,
): void {
  const { mappa } = partita;
  const lato = LATO_CASELLA;
  const scala = window.devicePixelRatio || 1;
  canvas.width = mappa.larghezza * lato * scala;
  canvas.height = mappa.altezza * lato * scala;
  canvas.style.width = `${mappa.larghezza * lato}px`;
  canvas.style.height = `${mappa.altezza * lato}px`;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(scala, 0, 0, scala, 0, 0);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const font = (quota: number) => `${Math.round(lato * quota)}px sans-serif`;
  ctx.font = font(0.6);

  // Terreni e nebbia
  for (let y = 0; y < mappa.altezza; y++) {
    for (let x = 0; x < mappa.larghezza; x++) {
      const i = y * mappa.larghezza + x;
      if (!partita.scoperte[i]) {
        ctx.fillStyle = COLORE_NEBBIA;
        ctx.fillRect(x * lato, y * lato, lato, lato);
        continue;
      }
      const aspetto = ASPETTO[mappa.terreni[i]];
      ctx.fillStyle = aspetto.colore;
      ctx.fillRect(x * lato, y * lato, lato, lato);
      if (aspetto.simbolo) {
        ctx.fillText(aspetto.simbolo, x * lato + lato / 2, y * lato + lato / 2 + 1);
      }
    }
  }

  // Righe sottili della griglia
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= mappa.larghezza; i++) {
    ctx.beginPath();
    ctx.moveTo(i * lato + 0.5, 0);
    ctx.lineTo(i * lato + 0.5, mappa.altezza * lato);
    ctx.stroke();
  }
  for (let i = 0; i <= mappa.altezza; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * lato + 0.5);
    ctx.lineTo(mappa.larghezza * lato, i * lato + 0.5);
    ctx.stroke();
  }

  // Caselle raggiungibili dall'esploratore selezionato
  if (evidenzia.esploratoreSelezionato) {
    ctx.strokeStyle = 'rgba(255, 240, 150, 0.9)';
    ctx.lineWidth = 1;
    for (const i of evidenzia.raggiungibili) {
      const x = i % mappa.larghezza;
      const y = Math.floor(i / mappa.larghezza);
      ctx.fillStyle = COLORE_RAGGIUNGIBILE;
      ctx.fillRect(x * lato, y * lato, lato, lato);
      ctx.strokeRect(x * lato + 1.5, y * lato + 1.5, lato - 3, lato - 3);
    }
  }

  // Accampamento
  const a = mappa.accampamento;
  const e = partita.esploratore.posizione;
  const insieme = a.x === e.x && a.y === e.y;
  ctx.fillStyle = 'rgba(255, 230, 160, 0.6)';
  ctx.fillRect(a.x * lato, a.y * lato, lato, lato);
  if (insieme) {
    // Fuoco piccolo in alto a sinistra, l'esploratore accanto.
    ctx.font = font(0.4);
    ctx.fillText(SIMBOLO_ACCAMPAMENTO, a.x * lato + lato * 0.28, a.y * lato + lato * 0.3);
  } else {
    ctx.fillText(SIMBOLO_ACCAMPAMENTO, a.x * lato + lato / 2, a.y * lato + lato / 2 + 1);
  }

  // Esploratore
  if (evidenzia.esploratoreSelezionato) {
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.strokeRect(e.x * lato + 1.5, e.y * lato + 1.5, lato - 3, lato - 3);
  }
  ctx.font = font(insieme ? 0.5 : 0.65);
  const spostamento = insieme ? lato * 0.15 : 0;
  ctx.fillText(
    SIMBOLO_ESPLORATORE,
    e.x * lato + lato / 2 + spostamento,
    e.y * lato + lato / 2 + 1 + spostamento,
  );
}

/** Da un punto cliccato sul canvas alla casella sotto il mouse. */
export function casellaSotto(evento: MouseEvent): { x: number; y: number } {
  return {
    x: Math.floor(evento.offsetX / LATO_CASELLA),
    y: Math.floor(evento.offsetY / LATO_CASELLA),
  };
}
