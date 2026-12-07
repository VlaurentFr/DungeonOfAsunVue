import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valideResume, vueFiche } from '../src/campagnes.js';

const resume = { rang: 'C', pv: 30, pa: 12 };
const copie = { id: 7, owner_id: 2, pseudo: 'Alice', nom: 'Thorin', base_version: 3, data: { pv: 10 }, resume };

test('le MJ voit la fiche complète de chaque joueur', () => {
  assert.deepEqual(vueFiche(copie, 'mj', 99), {
    id: 7,
    pseudo: 'Alice',
    nom: 'Thorin',
    resume,
    base_version: 3,
    data: { pv: 10 },
  });
});

test('le résumé public ne garde que trois entiers', () => {
  assert.deepEqual(valideResume({ ...resume, secret: 'x' }), resume);
  assert.equal(valideResume({ rang: 'C', pv: '30', pa: 12 }), null);
  assert.equal(valideResume({ ...resume, rang: '<b>C</b>' }), null);
  assert.equal(valideResume([1, 2, 3]), null);
  assert.equal(valideResume(null), null);
});

test('un résumé absent vaut null, même en texte JSON', () => {
  assert.equal(vueFiche({ ...copie, resume: null }, 'membre', 99).resume, null);
  assert.deepEqual(vueFiche({ ...copie, resume: JSON.stringify(resume) }, 'membre', 99).resume, resume);
});

test('le propriétaire voit sa propre fiche complète', () => {
  assert.deepEqual(vueFiche(copie, 'membre', 2).data, { pv: 10 });
});

test('un autre joueur ne voit que la fiche réduite', () => {
  assert.deepEqual(vueFiche(copie, 'membre', 99), { id: 7, pseudo: 'Alice', nom: 'Thorin', resume });
});

test('les données complètes sont lues même si la base renvoie du JSON en texte', () => {
  const enTexte = { ...copie, data: '{"pv":10}' };
  assert.deepEqual(vueFiche(enTexte, 'mj', 99).data, { pv: 10 });
});
