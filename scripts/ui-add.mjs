/* eslint-env node */
// npm run ui:add -- dialog tabs … : ajoute des composants shadcn-vue dans src/shared/ui.
// La CLI réécrit l'import de cn en « from "cn" » et installe le paquet npm « cn » (sans rapport) :
// on corrige l'import et on retire ce paquet après chaque ajout.
import { execSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const composants = process.argv.slice(2)
if (!composants.length) throw new Error('Usage : npm run ui:add -- <composant> [...]')

// La CLI sort souvent en erreur après avoir écrit les fichiers (son npm install bute sur la
// politique des scripts d'installation) : on poursuit pour corriger et retirer « cn » quand même
try {
  execSync(`npx --yes shadcn-vue@2 add ${composants.join(' ')} --yes`, { stdio: 'inherit' })
} catch {
  console.warn('\nshadcn-vue a signalé une erreur : vérifiez les fichiers générés.\n')
}

for (const f of readdirSync('src/shared/ui', { recursive: true })) {
  const chemin = join('src/shared/ui', f)
  if (!/\.(vue|ts)$/.test(chemin)) continue
  const avant = readFileSync(chemin, 'utf8')
  const apres = avant
    .replaceAll('from "cn"', 'from "@/shared/lib/utils"')
    // La CLI oublie le préfixe tw: dans les classes entre accents graves…
    .replace(/cn\((\s*)`([^`]*)`/g, (_, espace, classes) => {
      const prefixees = classes.replace(/(^|\s)(?!tw:)(\S+)/g, '$1tw:$2')
      return 'cn(' + espace + '`' + prefixees + '`'
    })
    // … et le met à tort sur des valeurs comparées (position === 'tw:popper')
    .replace(/=== 'tw:/g, "=== '")
  if (apres !== avant) writeFileSync(chemin, apres)
}

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
if (pkg.dependencies?.cn) execSync('npm uninstall cn', { stdio: 'inherit' })
