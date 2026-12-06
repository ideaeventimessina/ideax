import test from 'node:test';
import assert from 'node:assert/strict';
import { domandaImmagine, promptCorretto, verificaVerdetto, escludeSenzaRichiesta, modoVerifica, verdettoAllegato } from '../lib/qualita-immagine.js';

test('una scena incompleta viene scartata con evidenza utile per rigenerare', () => {
  const original = 'Winged kitten surfing in space, with duck feet, chased by a toddler riding a pony';
  const missing = 'Visible webbed duck feet and a separate pony carrying a toddler';
  assert.ok(domandaImmagine(original).endsWith(JSON.stringify(original)));
  assert.throws(() => verificaVerdetto({ coerente: false, motivo: 'Mancano piedi e inseguitore.', dettaglio: missing }),
    error => error.fuoriBrief && error.dettaglio === missing);
  assert.ok(promptCorretto(original, missing).includes(missing));
  assert.ok(promptCorretto(original, missing).endsWith(original));
  assert.equal(promptCorretto(original, ''), original);
  assert.throws(() => verificaVerdetto({ coerente: 'true', motivo: '', dettaglio: '' }), /non ha restituito un verdetto valido/);
  assert.doesNotThrow(() => verificaVerdetto({ coerente: true, motivo: 'Dettagli visibili.', dettaglio: '' }));
  assert.equal(escludeSenzaRichiesta(original, 'Do not show the Earth.'), true);
  assert.equal(escludeSenzaRichiesta('A scene without clouds', 'Do not show clouds.'), false);
});

test('chi chiama può saltare il controllo visivo o farsi restituire le bocciate', () => {
  const p1 = { verifica: false, seed: 7 };
  assert.equal(modoVerifica(p1), 'tecnica');
  assert.deepEqual(p1, { seed: 7 }); // le chiavi non arrivano al motore
  assert.equal(modoVerifica({ verifica: 'no' }), 'tecnica');
  const p2 = { restituisci_bocciate: 'true' };
  assert.equal(modoVerifica(p2), 'annota');
  assert.deepEqual(p2, {});
  assert.equal(modoVerifica({}), 'completa');
  assert.equal(modoVerifica(undefined), 'completa');
  assert.equal(modoVerifica({ verifica: true, restituisci_bocciate: false }), 'completa');
  // Bill vuole sempre il controllo completo
  const p3 = { verifica: false };
  assert.equal(modoVerifica(p3, { bill: true }), 'completa');
  assert.deepEqual(p3, {});
  assert.deepEqual(verdettoAllegato({ coerente: false, motivo: 'Manca il faro.', dettaglio: 'a lighthouse' }),
    { coerente: false, motivo: 'Manca il faro.', dettaglio: 'a lighthouse' });
  assert.equal(verdettoAllegato({ coerente: true, motivo: 'ok', dettaglio: '' }).coerente, true);
  assert.throws(() => verdettoAllegato({ coerente: 'boh' }), /verdetto valido/);
});
