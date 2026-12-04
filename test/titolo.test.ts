import { describe, expect, it } from 'vitest';
import { titoloGioco } from '../src/regole/titolo.ts';

describe('titolo', () => {
  it('il gioco ha il suo titolo', () => {
    expect(titoloGioco()).toBe('Gli artefatti degli dèi');
  });
});
