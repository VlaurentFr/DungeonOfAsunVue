// Toutes les images du site, résolues par Vite au build
const images = import.meta.glob<string>('/src/assets/images/**/*.{png,jpg,jpeg,svg,webp}', {
  eager: true,
  import: 'default'
})

/** URL d'une image à partir de son nom de fichier (« Valm.png »), ou '' si elle n'existe pas */
export const getImageUrl = (name?: string) => {
  const key = Object.keys(images).find((k) => k.endsWith(`/${name}`))
  return key ? images[key] : ''
}
