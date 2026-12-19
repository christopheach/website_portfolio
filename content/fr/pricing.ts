import type { BookingContent, FaqContent, PricingContent } from "@/types/content";

export const pricing = {
  id: "pricing",
  eyebrow: "Tarifs",
  title: "Des tarifs simples.",
  description:
    "Un forfait créatif mensuel pour les marques et les artistes qui ont besoin de contenus frais et cohérents, sans jongler entre plusieurs freelances.",
  plans: [
    {
      name: "Forfait créatif",
      badge: "Plus que 2 places",
      price: 2400,
      currency: "EUR",
      period: "/mois",
      description: "Deux jours de tournage par mois, photo et vidéo, entièrement produits.",
      cta: { label: "Commencer", href: "#contact" },
      features: [
        "2 jours de tournage par mois à Paris",
        "40 photos retouchées",
        "4 films courts ou reels",
        "Étalonnage sur chaque livrable",
        "Moodboards et listes de plans",
        "Livraison via une galerie privée",
        "Droits d'utilisation pour les réseaux sociaux et le web",
      ],
    },
  ],
  footnote: {
    text: "Besoin d'un seul tournage ? Tarif à la journée à partir de 750 €.",
    link: { label: "Demander un devis", href: "#contact" },
  },
} satisfies PricingContent;

export const booking = {
  id: "contact",
  eyebrow: "Contact",
  title: "Réserver un appel",
  description:
    "Choisissez un jour pour un appel gratuit de 15 minutes sur votre projet, vos dates et votre budget. Je réponds sous 24 heures.",
  emailLabel: "E-mail",
  followLabel: "Suivez-moi sur",
  calendar: {
    title: "Choisissez une date",
    timezone: "Heure de Paris (CET)",
    unavailableWeekdays: [0],
    slots: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"],
    emptyState: "Sélectionnez une date pour voir les créneaux disponibles.",
    timesLabel: "Créneaux disponibles le {date}",
    selectTimeLabel: "Choisissez un horaire",
    requestLabel: "Demander le {date} à {time}",
    mailSubject: "Demande d'appel : {date} à {time}",
    mailBody:
      "Bonjour,\n\nJe souhaiterais réserver un appel de 15 minutes le {date} à {time} (heure de Paris).\n\nÀ propos de mon projet :\n",
    form: {
      nameLabel: "Votre nom",
      emailInputLabel: "Votre e-mail",
      messageLabel: "Votre projet (facultatif)",
      messagePlaceholder: "Quelques mots sur votre projet, vos dates, votre budget…",
      sendingLabel: "Réservation en cours…",
      successTitle: "C'est réservé !",
      successText: "Votre appel du {date} à {time} est bien enregistré. Vous allez recevoir un e-mail de confirmation.",
      invalidText: "Vérifiez votre nom et votre e-mail, puis réessayez.",
      errorText: "La réservation n'a pas pu être envoyée. Réessayez, ou envoyez votre demande par e-mail :",
      fallbackLabel: "Envoyer ma demande par e-mail",
      newBookingLabel: "Réserver un autre créneau",
    },
  },
} satisfies BookingContent;

export const faq = {
  id: "faq",
  eyebrow: "FAQ",
  title: "Questions fréquentes.",
  description: "Tournages, délais et livraison : les réponses.",
  items: [
    {
      question: "Vous déplacez-vous en dehors de Paris ?",
      answer:
        "Oui. Je tourne régulièrement partout en France et en Europe. Le transport et l'hébergement sont chiffrés à part, et je peux souvent regrouper les déplacements pour limiter les coûts.",
    },
    {
      question: "Quels sont vos délais de livraison ?",
      answer:
        "Une première sélection arrive sous 48 heures. Les photos finales prennent environ une semaine, et les films montés une à deux semaines selon leur durée.",
    },
    {
      question: "Combien de retours sont inclus ?",
      answer:
        "Une série complète de retours est incluse sur chaque montage et chaque retouche. Les séries supplémentaires sont facturées à l'heure, et je vous préviens toujours avant.",
    },
    {
      question: "Pouvez-vous reprendre l'identité visuelle de ma marque ?",
      answer:
        "Oui. Envoyez-moi votre charte graphique ou quelques campagnes passées : je construis une lumière et un étalonnage qui collent, ou je vous aide à définir un nouveau style.",
    },
  ],
} satisfies FaqContent;
