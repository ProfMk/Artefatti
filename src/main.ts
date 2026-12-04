import { avviaSchermo } from './vista/schermo.ts';

const app = document.querySelector<HTMLElement>('#app');
if (!app) {
  throw new Error('Manca il contenitore #app nella pagina.');
}
avviaSchermo(app);
