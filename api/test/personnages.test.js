import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valideFiche } from '../src/personnages.js';

test('accepte une fiche avec un nom et un objet de données', () => {
  assert.equal(valideFiche({ nom: 'Thorin', data: { pv: 10 } }), null);
});

test('refuse un nom vide ou trop long', () => {
  assert.ok(valideFiche({ nom: '   ', data: {} }));
  assert.ok(valideFiche({ nom: 'a'.repeat(101), data: {} }));
});

test('refuse des données qui ne sont pas un objet', () => {
  assert.ok(valideFiche({ nom: 'Thorin', data: null }));
  assert.ok(valideFiche({ nom: 'Thorin', data: [1, 2] }));
  assert.ok(valideFiche({ nom: 'Thorin', data: 'texte' }));
});
