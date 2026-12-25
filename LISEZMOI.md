# Site DAY FRANCE

Site statique : aucun serveur ni installation à prévoir. Ouvre `index.html` pour le voir sur un ordinateur.

## Ce qu'il faut remplir en premier

| Quoi | Où |
|---|---|
| Liens Discord, TikTok, Instagram, YouTube, Twitch, X | `js/config.js` |
| Nom du serveur dans la liste du jeu | `js/config.js` |
| Réception des candidatures (Formspree) ou liens Google Forms | `js/config.js` |
| Pseudos et photos de l'équipe | `js/contenu.js`, photos dans `images/equipe/` |
| Actualités | `js/contenu.js`, partie ACTUS |
| Règlement et sanctions | `js/contenu.js`, partie REGLEMENT |
| Recrutements ouverts ou fermés, âge minimum | `js/contenu.js`, partie POLES |
| Couleurs du site | `css/style.css`, tout en haut |
| Logo | `images/logo.webp`, `images/logo-petit.webp`, `images/icone.png` |

Tant qu'un lien est vide, le site affiche « lien à ajouter ». Dès qu'il est rempli, la mention disparaît partout.

## Mise en ligne

Le site est servi par GitHub Pages : https://elliosfr-code.github.io/DayfranceRp/
Toute modification envoyée sur la branche `main` apparaît en ligne au bout d'une à deux minutes.

`espace.html` est l'espace joueurs : connexion Steam, fiche personnage, entreprises, journal et espace staff. Ses réglages (Worker, IP, port) sont dans `const CONFIG`, à l'intérieur du fichier.

## Recevoir les candidatures automatiquement

1. Crée un compte gratuit sur formspree.io, puis un formulaire.
2. Copie son adresse (`https://formspree.io/f/...`) dans `formulaires.envoi`, dans `js/config.js`.

Sans cela, le joueur obtient un texte prêt à coller dans un ticket Discord.
Ne mets jamais un webhook Discord dans ces fichiers : ils sont lisibles par tous les visiteurs.

## Images

Toutes les images du site sont des captures du jeu fournies par DAY FRANCE. Pour en changer une, garde le même nom de fichier dans `images/`.
