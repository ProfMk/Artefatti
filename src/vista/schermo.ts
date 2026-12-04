// Disegno e clic.
import { titoloGioco } from '../regole/titolo.ts';

export function mostraTitolo(contenitore: HTMLElement): void {
  const titolo = document.createElement('h1');
  titolo.textContent = titoloGioco();
  contenitore.replaceChildren(titolo);
}
