// Disegna la mappa su un canvas: quadratini colorati e qualche emoji.
import type { Mappa, Terreno } from '../regole/mappa.ts';

export const LATO_CASELLA = 30;

export const ASPETTO: Record<Terreno, { colore: string; simbolo: string; nome: string }> = {
  prato: { colore: '#9cc46a', simbolo: '', nome: 'Prato' },
  bosco: { colore: '#3f7a3c', simbolo: '🌲', nome: 'Bosco' },
  collina: { colore: '#b39466', simbolo: '⛰️', nome: 'Collina' },
  acqua: { colore: '#4a7fb8', simbolo: '', nome: 'Acqua' },
};

export const SIMBOLO_ACCAMPAMENTO = '🔥';

export function disegnaMappa(canvas: HTMLCanvasElement, mappa: Mappa): void {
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
  ctx.font = `${Math.round(lato * 0.6)}px sans-serif`;

  for (let y = 0; y < mappa.altezza; y++) {
    for (let x = 0; x < mappa.larghezza; x++) {
      const aspetto = ASPETTO[mappa.terreni[y * mappa.larghezza + x]];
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

  // Accampamento
  const a = mappa.accampamento;
  ctx.fillStyle = 'rgba(255, 230, 160, 0.6)';
  ctx.fillRect(a.x * lato, a.y * lato, lato, lato);
  ctx.fillText(SIMBOLO_ACCAMPAMENTO, a.x * lato + lato / 2, a.y * lato + lato / 2 + 1);
}
