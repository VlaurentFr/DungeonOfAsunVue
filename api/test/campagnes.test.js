import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vueFiche } from '../src/campagnes.js';

const copie = { id: 7, owner_id: 2, pseudo: 'Alice', nom: 'Thorin', base_version: 3, data: { pv: 10 } };

test('le MJ voit la fiche complète de chaque joueur', () => {
  assert.deepEqual(vueFiche(copie, 'mj', 99), { id: 7, pseudo: 'Alice', nom: 'Thorin', base_version: 3, data: { pv: 10 } });
});

test('le propriétaire voit sa propre fiche complète', () => {
  assert.deepEqual(vueFiche(copie, 'membre', 2).data, { pv: 10 });
});

test('un autre joueur ne voit que la fiche réduite', () => {
  assert.deepEqual(vueFiche(copie, 'membre', 99), { id: 7, pseudo: 'Alice', nom: 'Thorin' });
});

test('les données complètes sont lues même si la base renvoie du JSON en texte', () => {
  const enTexte = { ...copie, data: '{"pv":10}' };
  assert.deepEqual(vueFiche(enTexte, 'mj', 99).data, { pv: 10 });
});
