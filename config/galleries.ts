import { mediaUrl, type MediaAsset } from "@/config/media";

const campaign = (number: string, alt: string): MediaAsset => ({
  src: mediaUrl(`/images/carousel/campagne-${number}.jpg`),
  alt,
});

/**
 * Starter galleries, by project address (/projets/<slug>). Used only while a project has no photos of its own:
 * as soon as photos are added in the backoffice, they replace these.
 */
export const projectGalleries: Record<string, MediaAsset[]> = {
  nyx: [
    campaign("01", "Portrait au cache-oreilles en fausse fourrure, maquillage vert"),
    campaign("02", "Gros plan sur un maquillage vert, cache-oreilles blanc"),
  ],
  iconic: [
    campaign("02", "Gros plan sur un maquillage vert, cache-oreilles blanc"),
    campaign("01", "Portrait au cache-oreilles en fausse fourrure, maquillage vert"),
  ],
  "get-your-mouth-ready": [
    campaign("06", "Mannequin souriant avec un paquet de Doritos"),
    campaign("07", "Mannequin tenant une chips au-dessus d'un paquet de Doritos"),
    { src: mediaUrl("/images/hero.jpg"), alt: "Mannequin croquant une chips, photographié en contre-plongée" },
  ],
  "look-at-me": [campaign("05", "Portrait avec lunettes de soleil et foulard")],
  heavenly: [campaign("04", "Mannequin en pull bleu devant un ciel d'été")],
  "walk-moon": [
    campaign("14", "Mannequin en costume brun dans un champ de blé"),
    campaign("15", "Mannequin en costume brun sautant dans un champ de blé"),
  ],
};
