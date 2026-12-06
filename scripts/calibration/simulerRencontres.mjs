// Simulateur de combat : calibre le budget de rencontre par PJ (monsterBuilder.json) d'un rang.
// Modèle retenu (il retrouve les budgets de B, A et S à ~0,2 près) : 4 prétirés montés au rang,
// attaques de base seulement, PR au plafond du rang, monstres Ordinaires composés comme
// composer() (rencontre.ts), PJ qui concentrent leurs coups, monstres qui frappent au hasard.
// Les débutants (rangs E à C mélangés) ne sont pas reproduits.
//
//   TPL=standard node scripts/calibration/simulerRencontres.mjs src/data/rules check
//   TPL=standard N=5000 node scripts/calibration/simulerRencontres.mjs src/data/rules calibrer S M H
// check : taux de victoire aux budgets actuels ; calibrer : budget qui donne, par difficulté,
// le même taux simulé que la moyenne de B, A et S. Variantes : PJ=random, MJ=focus, PRFIX=n, DEB=E.
import fs from 'node:fs'
import path from 'node:path'

const dir = process.argv[2] || 'src/data/rules'
const B = JSON.parse(fs.readFileSync(path.join(dir, 'monsterBuilder.json'), 'utf8'))
const C = JSON.parse(fs.readFileSync(path.join(dir, 'creation.json'), 'utf8'))
const N = +(process.env.N || 4000)

// --- dés -----------------------------------------------------------------
const d = (n) => 1 + Math.floor(Math.random() * n)
const roll = (expr) => {
  if (!expr) return 0
  const m = expr.match(/^(\d+)d(\d+)(?:\+(\d+))?$/)
  let s = +(m[3] || 0)
  for (let i = 0; i < +m[1]; i++) s += d(+m[2])
  return s
}
const ECHELLE = [['1d4',2.5],['1d6',3.5],['1d6+1',4.5],['1d6+2',5.5],['1d8+2',6.5],['1d6+4',7.5],['2d6+1',8],['2d6+2',9],['1d10+4',9.5],['2d6+3',10],['2d6+4',11],['2d8+3',12],['2d8+4',13],['2d10+3',14],['2d10+4',15],['2d10+5',16],['3d8+3',16.5],['3d8+5',18.5],['3d10+3',19.5],['3d10+5',21.5],['4d8+6',24],['4d10+4',26],['4d10+8',30],['4d10+10',32],['5d10+8',35.5],['5d10+12',39.5]]
const formatDegats = (moy) => ECHELLE.reduce((b, e) => (Math.abs(e[1] - moy) < Math.abs(b[1] - moy) ? e : b))[0]

// --- PJ : les 4 prétirés, montés au rang voulu ----------------------------
const PRETIRES = [
  { for: 10, agi: 7, int: 3, cha: 6, att: 'for', arme: '1d10', prBouclier: 0 },
  { for: 5, agi: 10, int: 4, cha: 7, att: 'agi', arme: '1d10', prBouclier: 0 },
  { for: 3, agi: 6, int: 11, cha: 6, att: 'int', arme: '1d8', prBouclier: 0 },
  { for: 5, agi: 4, int: 7, cha: 10, att: 'int', arme: '1d6', prBouclier: 0 }
]
const malusEsquive = (dex) => C.esquive.find((p) => dex >= p.dex_min)?.malus ?? 0
const malusJoueur = (agi) => (agi <= 5 ? 0 : agi <= 8 ? -2 : -4)

function equipe(rangLettre) {
  const r = C.rangs.find((x) => x.rang === rangLettre)
  // un point libre par palier B, S, H atteint, mis dans l'attribut d'arme (plafond brut 12)
  const libres = C.attributs.point_libre_aux_rangs.filter(
    (p) => C.rangs.findIndex((x) => x.rang === p) <= C.rangs.indexOf(r)
  ).length
  return PRETIRES.map((p) => {
    const a = { ...p }
    a[p.att] = Math.min(C.attributs.plafond_brut, a[p.att] + libres)
    return {
      pvMax: a.for + a.agi + 10 + r.bonus_pv,
      seuil: a[p.att] + r.touche,
      degats: () => roll(p.arme) + roll(r.de),
      // PR au plafond du rang ; PRFIX=n : PR d'armure fixe, toujours bornée par le plafond
      pr: process.env.PRFIX ? Math.min(r.pr_max, +process.env.PRFIX) : r.pr_max,
      esquive: malusEsquive(a.agi)
    }
  })
}

// --- monstres : candidats = toutes les combinaisons Menace × rôle × modèle ----
const CANDIDATS = []
for (const m of Object.keys(B.menace))
  for (const role of Object.keys(B.roles))
    for (const tpl of Object.keys(B.templates)) {
      const base = B.menace[m], r = B.roles[role], t = B.templates[tpl]
      CANDIDATS.push({
        cout: B.budget.cout_menace[m] * r.cout * t.cout,
        poids: tpl === 'pietaille' ? 0.5 : 1,
        pvMax: Math.max(1, Math.round(base.pv * r.pv_mult * (t.pv_mult ?? 1))),
        bonus: Math.min(B.plafonds.bonus_attaque_max, Math.max(0, base.bonus + r.bonus_mod + (t.bonus_mod ?? 0))),
        degats: formatDegats(base.degats * r.degats_mult * (t.degats_mult ?? 1)),
        agi: Math.min(B.plafonds.agi_max, r.agi),
        actions: tpl === 'elite' || tpl === 'boss' ? 2 : 1,
        boss: tpl === 'boss',
        menace: +m, role, tpl
      })
    }

// Même logique que composer() (rencontre.ts), en mélange libre, effectif max 8
const FILTRE_ENV = process.env.TPL ? (m) => process.env.TPL.split(',').includes(m.tpl) : () => true
function composer(budget, filtre = FILTRE_ENV) {
  const libres = CANDIDATS.filter(filtre)
  const pioche = (l) => l[Math.floor(Math.random() * l.length)]
  const plafond = budget * 1.1
  const sous = libres.filter((m) => m.cout <= budget * 0.6)
  const base = sous.length ? sous : libres.filter((m) => m.cout <= plafond)
  if (!base.length) return []
  const fort = Math.max(...base.map((m) => m.cout))
  const lignes = [pioche(base.filter((m) => m.cout >= fort * 0.5))]
  const total = () => lignes.reduce((s, m) => s + m.cout, 0)
  const eff = () => lignes.reduce((s, m) => s + m.poids, 0)
  for (let t = 0; t < 50 && total() < budget * 0.9; t++) {
    const opts = libres.filter((m) => m.cout <= plafond - total() && eff() + m.poids <= 8)
    if (!opts.length) break
    const pres = opts.filter((m) => lignes.includes(m))
    lignes.push(pres.length && Math.random() < 0.5 ? pioche(pres) : pioche(opts))
  }
  return lignes
}

// --- combat ------------------------------------------------------------------
function combat(pjs, monstres) {
  const P = pjs.map((p) => ({ ...p, pv: p.pvMax, camp: 0 }))
  const M = monstres.map((m) => ({ ...m, pv: m.pvMax, camp: 1 }))
  const tous = [...P, ...M]
  for (let round = 0; round < 60; round++) {
    const ordre = tous.slice().sort(() => Math.random() - 0.5)
    for (const u of ordre) {
      if (u.pv <= 0) continue
      const vivantsM = M.filter((m) => m.pv > 0), vivantsP = P.filter((p) => p.pv > 0)
      if (!vivantsM.length) return true
      if (!vivantsP.length) return false
      if (u.camp === 0) {
        // les PJ concentrent leurs coups sur la créature la plus entamée
        const c = process.env.PJ === 'random' ? vivantsM[Math.floor(Math.random() * vivantsM.length)] : vivantsM.reduce((a, b) => (b.pv < a.pv ? b : a))
        const de = d(20)
        if (de === 20 || de > u.seuil + malusJoueur(c.agi)) continue
        c.pv -= u.degats() * (de === 1 ? 2 : 1)
      } else {
        for (let a = 0; a < u.actions; a++) {
          const vp = P.filter((p) => p.pv > 0)
          if (!vp.length) return false
          const c = process.env.MJ === 'focus' ? vp.reduce((a, b) => (b.pv < a.pv ? b : a)) : vp[Math.floor(Math.random() * vp.length)]
          const bonus = u.bonus + (u.boss && u.pv < u.pvMax / 2 ? 1 : 0)
          const seuil = bonus + 10 + c.esquive
          const de = d(20)
          if (seuil < 20 && (de === 20 || de > seuil)) continue
          const brut = roll(u.degats) * (de === 1 ? 2 : 1)
          c.pv -= Math.max(1, brut - c.pr)
        }
      }
    }
  }
  return false
}

export function victoire(rangLettre, budgetParPj, filtre) {
  const pjs = equipe(rangLettre)
  let v = 0
  for (let i = 0; i < N; i++) v += combat(pjs, composer(4 * budgetParPj, filtre))
  return v / N
}

// --- calibration : même taux de victoire simulé que B, A et S (leur moyenne) --
if (process.argv[3] === 'calibrer') {
  const refs = B.budget.rangs.filter((r) => ['B', 'A', 'S'].includes(r.id))
  for (const diff of Object.keys(refs[0].budgets)) {
    const cible = refs.reduce((s, r) => s + victoire(r.id, r.budgets[diff]), 0) / refs.length
    const res = {}
    for (const rang of process.argv.slice(4)) {
      let lo = 3, hi = 60
      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) / 2
        if (victoire(rang, mid) > cible) lo = mid
        else hi = mid
      }
      res[rang] = ((lo + hi) / 2).toFixed(1)
    }
    console.log(diff, 'cible', (cible * 100).toFixed(1), '%', JSON.stringify(res))
  }
}

// --- rapport : taux de victoire aux budgets actuels --------------------------
if (process.argv[3] === 'check') {
  const lettre = { debutant: process.env.DEB || 'C', B: 'B', A: 'A', S: 'S', M: 'M', H: 'H' }
  for (const r of B.budget.rangs) {
    const ligne = Object.entries(r.budgets).map(
      ([diff, b]) => `${diff} ${b} → ${(victoire(lettre[r.id], b) * 100).toFixed(0)} %`
    )
    console.log(r.id.padEnd(9), ligne.join(' | '))
  }
}
