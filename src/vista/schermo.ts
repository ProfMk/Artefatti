// Disegno e clic: costruisce lo schermo del gioco.
import { MAPPA } from '../config.ts';
import { destinazioniEsploratore, muoviEsploratore } from '../regole/esplorazione.ts';
import { dentro, generaMappa } from '../regole/mappa.ts';
import { creaPartita, fineTurno, type Partita } from '../regole/partita.ts';
import { titoloGioco } from '../regole/titolo.ts';
import {
  ASPETTO,
  COLORE_NEBBIA,
  COLORE_RAGGIUNGIBILE,
  SIMBOLO_ACCAMPAMENTO,
  SIMBOLO_ESPLORATORE,
  casellaSotto,
  disegnaPartita,
} from './disegnaMappa.ts';

export function avviaSchermo(contenitore: HTMLElement): void {
  const titolo = document.createElement('h1');
  titolo.textContent = titoloGioco();

  const barra = document.createElement('div');
  barra.className = 'barra';
  const testoSeme = document.createElement('span');
  const pulsanteNuova = document.createElement('button');
  pulsanteNuova.textContent = 'Nuova mappa';
  const testoTurno = document.createElement('span');
  const testoPassi = document.createElement('span');
  const pulsanteFineTurno = document.createElement('button');
  pulsanteFineTurno.textContent = 'Fine turno';
  barra.append(testoSeme, pulsanteNuova, testoTurno, testoPassi, pulsanteFineTurno);

  const messaggio = document.createElement('p');
  messaggio.className = 'messaggio';

  const canvas = document.createElement('canvas');

  const legenda = document.createElement('div');
  legenda.className = 'legenda';
  for (const aspetto of Object.values(ASPETTO)) {
    legenda.append(voceLegenda(aspetto.colore, aspetto.simbolo, aspetto.nome));
  }
  legenda.append(
    voceLegenda('#f3e0a8', SIMBOLO_ACCAMPAMENTO, 'Accampamento'),
    voceLegenda('transparent', SIMBOLO_ESPLORATORE, 'Esploratore'),
    voceLegenda(COLORE_NEBBIA, '', 'Nebbia'),
    voceLegenda(COLORE_RAGGIUNGIBILE, '', 'Dove può andare'),
  );

  contenitore.replaceChildren(titolo, barra, messaggio, canvas, legenda);

  let partita: Partita;
  let selezionato = false;

  const aggiorna = () => {
    const n = partita.esploratore.passiRimasti;
    testoTurno.textContent = `Turno ${partita.turno}`;
    testoPassi.textContent = `${SIMBOLO_ESPLORATORE} ${n} ${n === 1 ? 'passo' : 'passi'}`;
    const raggiungibili = selezionato
      ? new Set(destinazioniEsploratore(partita).keys())
      : new Set<number>();
    disegnaPartita(canvas, partita, { esploratoreSelezionato: selezionato, raggiungibili });
  };

  const dici = (testo: string) => {
    messaggio.textContent = testo;
  };

  const mostra = (seme: number) => {
    partita = creaPartita(generaMappa(seme));
    selezionato = false;
    testoSeme.textContent = `Seme: ${seme}`;
    dici(`Clicca l'esploratore ${SIMBOLO_ESPLORATORE} per selezionarlo.`);
    aggiorna();
    // Il seme va nell'indirizzo: ricaricando la pagina si ritrova la stessa mappa.
    const url = new URL(window.location.href);
    url.searchParams.set('seme', String(seme));
    window.history.replaceState(null, '', url);
  };

  const avvisoPassi = () => {
    const n = partita.esploratore.passiRimasti;
    if (n === 0) return "L'esploratore ha finito i passi. Premi «Fine turno».";
    return `L'esploratore può fare ancora ${n} ${n === 1 ? 'passo' : 'passi'}: clicca una casella evidenziata.`;
  };

  canvas.addEventListener('click', (evento) => {
    const p = casellaSotto(evento);
    if (!dentro(partita.mappa, p)) return;
    const e = partita.esploratore.posizione;
    const suEsploratore = p.x === e.x && p.y === e.y;

    if (!selezionato) {
      if (suEsploratore) {
        selezionato = true;
        dici(avvisoPassi());
      } else {
        dici(`Clicca l'esploratore ${SIMBOLO_ESPLORATORE} per selezionarlo.`);
      }
    } else if (suEsploratore) {
      selezionato = false;
      dici('Esploratore deselezionato.');
    } else {
      const esito = muoviEsploratore(partita, p);
      if (esito.riuscita) {
        dici(avvisoPassi());
        if (partita.esploratore.passiRimasti === 0) selezionato = false;
      } else {
        dici(esito.motivo);
      }
    }
    aggiorna();
  });

  pulsanteFineTurno.addEventListener('click', () => {
    fineTurno(partita);
    dici(
      selezionato
        ? avvisoPassi()
        : `Turno ${partita.turno}. Clicca l'esploratore ${SIMBOLO_ESPLORATORE} per muoverlo.`,
    );
    aggiorna();
  });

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
