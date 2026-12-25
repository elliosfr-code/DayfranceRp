/* =====================================================================
   DAY FRANCE — CONTENU
   Actualités, équipe, recrutements et règlement se modifient ici.
   Garde bien les guillemets, les virgules et les accolades.
   ===================================================================== */

/* ---------------------------------------------------------------------
   ACTUALITÉS DE BASE
   Les nouvelles actualités se publient depuis l'espace staff (staff.html) :
   elles s'ajoutent toutes seules à celles-ci, classées par date.
   --------------------------------------------------------------------- */
const ACTUS = [
  {
    titre: "Le site de DAY FRANCE est en ligne",
    date: "2026-12-24", categorie: "Annonce", image: "images/accueil.webp",
    resume: "Présentation, règlement, recrutements, équipe : vous pouvez maintenant tout retrouver ici.",
    texte: [
      "DAY FRANCE a son site. Vous y trouverez la présentation du serveur, le règlement, les recrutements et l'équipe.",
      "Pour discuter ou ouvrir un ticket, ça se passe toujours sur Discord.",
      "Si vous voyez une erreur, dites-le au staff et on corrige."
    ]
  },
  {
    titre: "Les candidatures se font sur le site",
    date: "2026-12-24", categorie: "Nouveauté", image: "images/facade.webp",
    resume: "Staff, police, EMS, entreprises et factions : les formulaires sont en ligne.",
    texte: [
      "Vous pouvez postuler depuis la page Recrutement. Choisissez le service, répondez aux questions, et c'est bon.",
      "Le brouillon reste enregistré sur votre appareil, donc pas de panique si vous fermez la page.",
      "Prenez le temps de répondre à la mise en situation, c'est ce qu'on regarde en premier."
    ]
  },
  {
    titre: "Le règlement est en ligne",
    date: "2026-12-24", categorie: "Mise à jour", image: "images/mairie.webp",
    resume: "Il est classé par catégorie, avec une recherche pour retrouver une règle.",
    texte: [
      "Le règlement complet est sur le site, classé par catégorie. Pensez à le lire avant de jouer.",
      "Chaque règle a un numéro. Si vous ouvrez un ticket, indiquez-le, ça nous fait gagner du temps."
    ]
  }
];

/* ---------------------------------------------------------------------
   ÉQUIPE — remplace "Pseudo à compléter" et ajoute une photo.
   photo : mets l'image dans le dossier images/equipe/ puis écris
           "images/equipe/nom.jpg". Vide = logo du serveur.
   Copie-colle une ligne pour ajouter un membre.
   --------------------------------------------------------------------- */
const EQUIPE = [
  { rang: "Fondateur", role: "À l'origine du serveur.", membres: [
    { pseudo: "Elliosfr", fonction: "Fondateur général", photo: "" }
  ]},
  { rang: "Responsable", role: "Suit les factions et le RP illégal.", membres: [
    { pseudo: "Ghost laytix", fonction: "Responsable illégal", photo: "" }
  ]},
  { rang: "Administrateurs", role: "Entreprises, factions et sanctions.", membres: [
    { pseudo: "", fonction: "Administrateur", photo: "" },
    { pseudo: "", fonction: "Administrateur", photo: "" },
    { pseudo: "", fonction: "Administrateur", photo: "" }
  ]},
  { rang: "Modérateurs", role: "Tickets et aide aux joueurs.", membres: [
    { pseudo: "", fonction: "Modérateur", photo: "" },
    { pseudo: "", fonction: "Modérateur", photo: "" },
    { pseudo: "", fonction: "Modérateur", photo: "" },
    { pseudo: "", fonction: "Modérateur", photo: "" }
  ]},
  { rang: "Développeurs", role: "Plugins, bugs et mises à jour.", membres: [
    { pseudo: "", fonction: "Développeur", photo: "" },
    { pseudo: "", fonction: "Développeur", photo: "" }
  ]}
];

/* ---------------------------------------------------------------------
   RECRUTEMENTS — ouvert: false ferme les candidatures d'un service.
   --------------------------------------------------------------------- */
const POLES = [
  {
    id: "staff", nom: "Staff", titre: "Recrutement staff", ouvert: true, ageMin: 13, image: "images/equipe.webp",
    texte: "Tu réponds aux tickets, tu aides les nouveaux et tu fais respecter le règlement.",
    attendu: ["13 ans minimum", "Connaître le règlement et savoir l'expliquer calmement", "Être présent plusieurs soirs par semaine"],
    situation: "Deux joueurs se plaignent l'un de l'autre pour la même scène, et l'un des deux est ton ami. Comment traites-tu le ticket ?"
  },
  {
    id: "services", nom: "Services et factions", titre: "Police, EMS, services et factions", ouvert: true, ageMin: 11, image: "images/facade.webp",
    texte: "Police, gendarmerie, EMS, justice, mairie, entreprises ou faction : tout passe par la même candidature. Tu choisis le service dans le formulaire.",
    attendu: ["11 ans minimum", "Un casier judiciaire vierge en jeu pour la police et la gendarmerie", "Suivre la formation du service", "Pour une entreprise ou une faction : un projet écrit"],
    /* Un service = son nom, puis la question posée dans le formulaire. */
    services: {
      "Police": "Lors d'un contrôle routier, le conducteur refuse de présenter ses papiers et commence à te filmer. Que fait ton personnage ?",
      "Gendarmerie": "Tu es appelé pour une dispute entre voisins qui commence à dégénérer. Comment interviens-tu ?",
      "EMS": "Tu arrives sur une fusillade. Un suspect et un policier sont blessés, la zone n'est pas sécurisée. Par quoi commences-tu ?",
      "Sapeurs-pompiers": "Accident sur la route : deux voitures, un blessé coincé. Que fais-tu en arrivant ?",
      "Justice et avocats": "Ton client te dit qu'il est coupable, mais veut plaider innocent. Que lui réponds-tu ?",
      "Mairie": "Un habitant s'énerve au guichet parce que son dossier est refusé. Comment réagis-tu ?",
      "Entreprise ou agriculture": "Présente ton projet : l'activité, les employés, les horaires et ce que ça apporte aux autres joueurs.",
      "Faction illégale": "Présente ton projet : l'histoire du groupe, ses membres, sa hiérarchie et son activité.",
      "Autre": "Explique ce que tu veux faire et avec qui."
    }
  }
];

/* ---------------------------------------------------------------------
   UNE JOURNÉE — textes de la section interactive de l'accueil.
   --------------------------------------------------------------------- */
const JOURNEE = [
  { de: 6,  nom: "Matin",   repere: 8,     titre: "Début de service", texte: "Les commerces ouvrent, les premières livraisons partent et la patrouille de nuit rentre." },
  { de: 11, nom: "Journée", repere: 14,    titre: "Au travail", texte: "Livraisons, chantiers, récoltes, audiences, contrôles routiers. Chacun gagne sa vie avec son métier." },
  { de: 18, nom: "Soir",    repere: 21,    titre: "On sort", texte: "Boîte de nuit, restos, soirées privées. C'est souvent là que les nouveaux rencontrent du monde." },
  { de: 24, nom: "Nuit",    repere: 26.57, titre: "Encore du monde dehors", texte: "Il est 2 h 34 devant la mairie et ça discute toujours. Même le staff traîne en ville." }
];

/* ---------------------------------------------------------------------
   RÈGLEMENT — une base complète, à relire et ajuster par le staff.
   Chaque article : t = titre, c = paragraphes.
   Les numéros (1.1, 1.2…) se calculent tout seuls.
   --------------------------------------------------------------------- */
const REGLEMENT = [
  { id: "general", titre: "Règlement général", court: "Général", intro: "Ces règles s'appliquent partout : en jeu, en vocal et sur Discord.", articles: [
    { t: "Respect de chacun", c: ["Les insultes, le harcèlement, les menaces et tout propos raciste, sexiste, homophobe ou discriminatoire sont interdits, en jeu comme sur Discord.", "Un personnage peut être désagréable, mais « c'était du RP » n'excuse pas une attaque contre le joueur."] },
    { t: "Accepter le règlement", c: ["Se connecter au serveur vaut acceptation du règlement. Ne pas l'avoir lu n'est pas une excuse.", "Le règlement peut évoluer. Les changements sont annoncés dans les actualités."] },
    { t: "Micro obligatoire", c: ["Un micro fonctionnel et audible est nécessaire pour jouer. Pas de musique, de modificateur de voix ni de bruit de fond gênant sans raison liée à la scène."] },
    { t: "Un seul compte par joueur", c: ["Les doubles comptes sont interdits. Contourner une sanction avec un autre compte entraîne un bannissement définitif des deux."] },
    { t: "Triche et exploitation de bugs", c: ["Tout logiciel de triche, macro ou script extérieur mène au bannissement définitif.", "Tu découvres un bug ? Signale-le en ticket. En profiter, même une fois, est sanctionné."] },
    { t: "Publicité et argent réel", c: ["La publicité pour un autre serveur est interdite. Vendre des biens, de l'argent ou des services du jeu contre de l'argent réel l'est aussi."] },
    { t: "Discrétion et vie privée", c: ["Diffuser une information personnelle sur un joueur (nom, adresse, photo, compte privé) est interdit, sans exception."] },
    { t: "Streams et vidéos", c: ["Tu peux filmer et diffuser tes scènes. Tu restes responsable de ton chat : une information lue en direct ne peut pas servir à ton personnage."] }
  ]},
  { id: "roleplay", titre: "Règlement roleplay", court: "Roleplay", intro: "Les bases du Serious RP. En cas de doute, demande au staff.", articles: [
    { t: "Rester dans son personnage", c: ["Tant que tu es connecté, tu joues ton personnage. On ne parle pas du jeu, des touches ou de Discord au milieu d'une scène.", "Un problème de règlement ? Termine la scène, puis ouvre un ticket avec tes preuves."] },
    { t: "Identité crédible", c: ["Prénom et nom réalistes, histoire cohérente. Les noms de célébrités, de personnages de fiction et les jeux de mots sont refusés."] },
    { t: "Peur pour sa vie (fear RP)", c: ["Ton personnage tient à la vie. Face à une arme ou en infériorité évidente, il réagit comme une vraie personne : il obéit, négocie ou fuit si c'est crédible."] },
    { t: "Actions impossibles (powergaming)", c: ["Pas d'action qu'une vraie personne ne pourrait pas accomplir, ni d'action imposée à l'autre sans lui laisser une chance de répondre."] },
    { t: "Informations hors jeu (metagaming)", c: ["Une information apprise sur Discord, en stream ou en vocal ne peut pas être utilisée en jeu. Ton personnage sait ce qu'il a vu, lu ou entendu en scène."] },
    { t: "Tuer ou agresser sans raison (freekill, carkill)", c: ["Toute agression demande un motif construit en RP et un échange clair avant de passer à l'acte. Se servir d'un véhicule comme d'une arme est interdit."] },
    { t: "Perte de mémoire", c: ["Après un coma, ton personnage oublie les minutes qui l'ont précédé et ne revient pas sur les lieux pour se venger.", "La mort définitive d'un personnage se fait avec l'accord du joueur ou sur décision du staff, dossier à l'appui."] },
    { t: "Déconnexion en scène", c: ["Se déconnecter pour échapper à une scène est interdit. En cas de crash, reviens vite et préviens les joueurs concernés ou le staff."] },
    { t: "Blessures et accidents", c: ["Un accident se joue : on s'arrête, on constate, on appelle les secours. On ne repart pas en courant après un choc à 90 km/h."] }
  ]},
  { id: "interactions", titre: "Interactions entre joueurs", court: "Interactions", intro: "Comment jouer avec les autres sans gâcher leur scène.", articles: [
    { t: "Laisser jouer l'autre", c: ["Pose une action, puis laisse le temps de répondre. Une scène se joue à plusieurs."] },
    { t: "Scènes sensibles", c: ["Toute scène à caractère sexuel, toute violence sexuelle et toute apologie du terrorisme sont interdites.", "Torture, séquestration longue ou contenu choquant demandent l'accord clair de chaque joueur. Un refus met fin à la scène, sans justification."] },
    { t: "Braquages et prises d'otage", c: ["Il faut un motif, un nombre suffisant de forces de l'ordre en service et de vrais échanges avec les négociateurs. Un complice ne peut pas jouer l'otage."] },
    { t: "Vols et rackets", c: ["On ne vole pas un nouveau joueur, ni un agent des secours en intervention. Le butin doit rester cohérent avec la scène jouée."] },
    { t: "Zones neutres", c: ["L'hôpital, la mairie et le lieu d'arrivée des nouveaux joueurs sont des zones neutres : aucune agression n'y est lancée."] },
    { t: "Conduite et circulation", c: ["Le code de la route s'applique. Une conduite dangereuse a des conséquences en jeu, et des conséquences avec le staff si elle est répétée sans raison RP."] },
    { t: "Litiges", c: ["Un désaccord se règle en ticket, avec preuves vidéo si possible, dans les 48 heures qui suivent la scène. Pas de règlement de comptes en vocal public."] }
  ]},
  { id: "factions", titre: "Factions et métiers", court: "Factions et métiers", intro: "Règles propres aux services, aux entreprises et aux organisations.", articles: [
    { t: "Prise et fin de service", c: ["On porte la tenue et on utilise le matériel uniquement en service. Quitter son poste avec du matériel professionnel est une faute."] },
    { t: "Forces de l'ordre", c: ["Les procédures sont jouées : motif du contrôle, droits de la personne, rapport. L'arme est le dernier recours.", "Un agent corrompu, ça se joue seulement avec l'accord préalable du staff."] },
    { t: "Secours et EMS", c: ["Les secours sont neutres et soignent tout le monde. Les agresser ou les prendre pour cible est interdit hors scénario validé."] },
    { t: "Justice", c: ["Une décision de justice s'applique en jeu. Avocats, magistrats et prévenus préparent leurs audiences avant de venir."] },
    { t: "Entreprises", c: ["Un patron tient ses comptes, paie ses salariés et ouvre régulièrement. Une entreprise inactive plus de 14 jours sans prévenir peut être reprise."] },
    { t: "Factions illégales", c: ["Toute organisation illégale est déclarée et validée par le staff avant de se lancer. Elle doit avoir une histoire, une hiérarchie et une activité."] },
    { t: "Guerres et territoires", c: ["Un conflit entre factions suit une montée progressive et se déclare au staff. Les joueurs extérieurs ne doivent pas en devenir les victimes."] },
    { t: "Cumul des rôles", c: ["Un même joueur ne peut pas cumuler forces de l'ordre et activité illégale, même avec deux personnages, sans accord écrit du staff."] }
  ]},
  { id: "sanctions", titre: "Sanctions et avertissements", court: "Sanctions", intro: "La sanction dépend de la gravité, du passé du joueur et de sa bonne foi.", 
    echelle: [
      { n: "Rappel à la règle", d: "Première erreur, sans gravité. Le staff explique, rien n'est inscrit." },
      { n: "Avertissement", d: "Inscrit au dossier. Il s'efface après 30 jours sans nouvel incident." },
      { n: "Suspension courte", d: "De 1 à 3 jours : récidive, ou faute qui a gâché une scène." },
      { n: "Suspension longue", d: "De 7 à 30 jours : faute grave ou accumulation d'avertissements." },
      { n: "Bannissement définitif", d: "Triche, discrimination, harcèlement, divulgation d'informations personnelles." }
    ],
    articles: [
    { t: "Trois avertissements", c: ["Trois avertissements actifs entraînent une suspension automatique, dont la durée dépend des faits."] },
    { t: "Contester une sanction", c: ["Tu as 7 jours pour contester en ticket. Ta demande est lue par un autre membre du staff que celui qui a sanctionné."] },
    { t: "Fausses preuves et mensonge", c: ["Une vidéo coupée pour tromper ou un faux témoignage alourdit la sanction. Reconnaître une erreur l'allège."] },
    { t: "Le staff aussi", c: ["Les membres du staff suivent le même règlement. Un abus se signale directement à un responsable, en privé."] }
  ]}
];

/* ---------------------------------------------------------------------
   ESPACE STAFF — règlement staff et réponses toutes prêtes.
   Attention : ce fichier est lisible par n'importe quel visiteur.
   N'y mets ni mot de passe, ni information confidentielle.
   --------------------------------------------------------------------- */
const RAPPELS_STAFF = [
  "Mets-toi en service avant d'intervenir, et hors service quand tu arrêtes.",
  "Écoute les deux versions avant de décider.",
  "Demande une preuve : vidéo, capture ou témoin.",
  "Tu connais un des joueurs ? Passe le ticket à un collègue."
];
const REGLEMENT_STAFF = [
  { titre: "Comportement", regles: [
    "Tu représentes le serveur. Reste poli, même avec un joueur énervé.",
    "Pas de moquerie, ni en jeu, ni en vocal, ni dans les tickets.",
    "Un désaccord entre membres du staff se règle en privé, jamais devant les joueurs.",
    "Ce qui se dit dans les salons staff reste dans les salons staff."
  ]},
  { titre: "Pendant le service", regles: [
    "Les commandes staff servent uniquement à modérer ou à dépanner un joueur.",
    "Pas d'avantage pour ton personnage : argent, véhicule, objet ou information.",
    "N'interromps pas une scène en cours, sauf triche ou comportement grave.",
    "Ne joue pas ton personnage pendant que tu traites un ticket."
  ]},
  { titre: "Tickets", regles: [
    "Réponds vite, même juste pour dire que tu prends le ticket.",
    "Cite le numéro de la règle concernée, par exemple « article 2.3 ».",
    "Explique ta décision en deux ou trois phrases avant de fermer.",
    "Tu ne sais pas ? Demande à un responsable au lieu d'improviser."
  ]},
  { titre: "Sanctions", regles: [
    "Suis l'échelle du règlement : rappel, avertissement, suspension, bannissement.",
    "Note chaque sanction avec la date, la raison et la preuve.",
    "Un bannissement définitif se décide avec un responsable ou le fondateur.",
    "Si le joueur conteste, c'est un autre membre du staff qui relit le dossier."
  ]}
];
const REPONSES_STAFF = [
  { titre: "Prise en charge", texte: "Bonjour, je prends ton ticket. Peux-tu m'expliquer ce qui s'est passé, avec l'heure et le nom des personnes présentes ?" },
  { titre: "Demande de preuve", texte: "Merci pour ton message. As-tu une vidéo ou une capture de la scène ? Sans preuve, je ne pourrai pas aller plus loin." },
  { titre: "Sanction appliquée", texte: "Après vérification, la règle [numéro] n'a pas été respectée. Sanction : [sanction]. Tu as 7 jours pour contester en ouvrant un ticket." },
  { titre: "Fermeture", texte: "Le problème est réglé de mon côté, je ferme le ticket. S'il revient, ouvre-en un nouveau et on regardera. Bon jeu !" }
];
