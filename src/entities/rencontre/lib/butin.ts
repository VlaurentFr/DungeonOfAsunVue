import REWARDS from '@/data/rules/rewards.json'

// Prix de revente du butin : barème des Récompenses, selon la rareté
export const prixRevente = (rarete: string) => {
  if (rarete === 'Légendaire') return 'Invendable'
  const ligne = REWARDS.butin.find((b) => b.rarete === rarete)
  if (!ligne) return null
  return `${rarete === 'Variable' ? '~' : ''}${ligne.valeur} EC`
}
