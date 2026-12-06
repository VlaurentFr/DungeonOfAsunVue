import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valideInscription } from '../src/auth.js';

test('accepte un pseudo et un mot de passe corrects', () => {
  assert.equal(valideInscription({ pseudo: 'Asun_42', password: 'motdepasse10' }), null);
});

test('refuse les pseudos trop courts, trop longs ou avec des caractères spéciaux', () => {
  assert.ok(valideInscription({ pseudo: 'ab', password: 'motdepasse10' }));
  assert.ok(valideInscription({ pseudo: 'a'.repeat(25), password: 'motdepasse10' }));
  assert.ok(valideInscription({ pseudo: 'nom<script>', password: 'motdepasse10' }));
});

test('refuse un mot de passe trop court ou non textuel', () => {
  assert.ok(valideInscription({ pseudo: 'Asun', password: 'court' }));
  assert.ok(valideInscription({ pseudo: 'Asun', password: 12345678901 }));
  assert.ok(valideInscription({ pseudo: 'Asun' }));
});
