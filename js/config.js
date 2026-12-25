/* =====================================================================
   DAY FRANCE — RÉGLAGES
   C'est le premier fichier à remplir. Tout ce qui est entre guillemets
   vides ("") est à compléter : tant qu'un lien est vide, le site affiche
   « lien à ajouter » au lieu d'un faux lien.
   ===================================================================== */
const CONFIG = {

  /* Nom exact du serveur dans la liste des serveurs du jeu */
  nomEnJeu: "DayFrance",

  /* Serveur des comptes staff, du service et des actualités (Cloudflare Worker) */
  serveurStaff: "https://dayfrance-auth.elliosfr.workers.dev",

  /* Liens : colle l'adresse complète, par exemple "https://discord.gg/xxxxxxx" */
  liens: {
    discord:   "https://discord.gg/Wjzt8sEZYn",
    tiktok:    "",
    instagram: "",
    youtube:   "",
    twitch:    "",
    x:         ""
  },

  formulaires: {
    /* Envoi automatique des candidatures et messages.
       1. Crée un formulaire gratuit sur formspree.io
       2. Colle ici son adresse, par exemple "https://formspree.io/f/abcdwxyz"
       Si c'est vide, le site prépare un texte à copier dans un ticket Discord.
       N'y mets jamais un webhook Discord : tout le monde pourrait le lire et s'en servir. */
    envoi: "",

    /* Si tu préfères un Google Form pour un recrutement, colle son lien ici :
       le bouton « Postuler » ouvrira ce lien à la place du formulaire du site. */
    externes: { staff: "", services: "" }
  }
};
