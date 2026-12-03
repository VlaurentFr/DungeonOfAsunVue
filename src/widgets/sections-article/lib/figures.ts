// Numéro de figure : rang de la section image parmi les images de l'article
export const numFigure = (sections: { type: string }[], sIndex: number) =>
  sections.slice(0, sIndex + 1).filter((s) => s.type === 'image').length
