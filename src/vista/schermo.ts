// Disegno e clic: costruisce lo schermo del gioco.
import { MAPPA } from '../config.ts';
import { generaMappa } from '../regole/mappa.ts';
import { titoloGioco } from '../regole/titolo.ts';
import { ASPETTO, SIMBOLO_ACCAMPAMENTO, disegnaMappa } from './disegnaMappa.ts';

export function avviaSchermo(contenitore: HTMLElement): void {
  const titolo = document.createElement('h1');
  titolo.textContent = titoloGioco();

  const barra = document.createElement('div');
  barra.className = 'barra';
  const testoSeme = document.createElement('span');
  const pulsanteNuova = document.createElement('button');
  pulsanteNuova.textContent = 'Nuova mappa';
  barra.append(testoSeme, pulsanteNuova);

  const canvas = document.createElement('canvas');

  const legenda = document.createElement('div');
  legenda.className = 'legenda';
  for (const aspetto of Object.values(ASPETTO)) {
    legenda.append(voceLegenda(aspetto.colore, aspetto.simbolo, aspetto.nome));
  }
  legenda.append(voceLegenda('#f3e0a8', SIMBOLO_ACCAMPAMENTO, 'Accampamento'));

  contenitore.replaceChildren(titolo, barra, canvas, legenda);

  const mostra = (seme: number) => {
    const mappa = generaMappa(seme);
    testoSeme.textContent = `Seme: ${seme}`;
    disegnaMappa(canvas, mappa);
    // Il seme va nell'indirizzo: ricaricando la pagina si ritrova la stessa mappa.
    const url = new URL(window.location.href);
    url.searchParams.set('seme', String(seme));
    window.history.replaceState(null, '', url);
  };

  pulsanteNuova.addEventListener('click', () => mostra(nuovoSeme()));
  mostra(semeDallIndirizzo() ?? nuovoSeme());
}

function voceLegenda(colore: string, simbolo: string, nome: string): HTMLElement {
  const voce = document.createElement('span');
  const quadrato = document.createElement('span');
  quadrato.className = 'quadrato';
  quadrato.style.background = colore;
  quadrato.textContent = simbolo;
  voce.append(quadrato, ` ${nome}`);
  return voce;
}

function nuovoSeme(): number {
  return 1 + Math.floor(Math.random() * MAPPA.semeMassimo);
}

function semeDallIndirizzo(): number | null {
  const testo = new URLSearchParams(window.location.search).get('seme');
  if (testo === null) return null;
  const seme = Number(testo);
  return Number.isInteger(seme) && seme >= 0 ? seme : null;
}
