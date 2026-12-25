# Site DAY FRANCE

Site statique : aucun serveur ni installation à prévoir. Ouvre `index.html` pour le voir sur un ordinateur.

## Ce qu'il faut remplir en premier

| Quoi | Où |
|---|---|
| Liens Discord, TikTok, Instagram, YouTube, Twitch, X | `js/config.js` |
| Nom du serveur dans la liste du jeu | `js/config.js` |
| Pseudos et photos de l'équipe | `js/contenu.js`, photos dans `images/equipe/` |
| Actualités | depuis l'espace staff : `staff.html` |
| Règlement staff, rappels, réponses types | depuis l'espace staff, bouton Modifier (fondateur) |
| Règlement et sanctions | `js/contenu.js`, partie REGLEMENT |
| Recrutements ouverts ou fermés, âge minimum | `js/contenu.js`, partie POLES |
| Comptes du staff | espace staff, onglet Comptes (fondateur) |
| Couleurs du site | `css/style.css`, tout en haut |
| Logo | `images/logo.webp`, `images/logo-petit.webp`, `images/icone.png` |

Tant qu'un lien est vide, le site affiche « lien à ajouter ». Dès qu'il est rempli, la mention disparaît partout.

## Mise en ligne

Le site est servi par GitHub Pages : https://elliosfr-code.github.io/DayfranceRp/
Toute modification envoyée sur la branche `main` apparaît en ligne au bout d'une à deux minutes.

## Tickets et candidatures

Tout arrive dans l'espace staff (`staff.html`). Les tickets « Fondateur » et les candidatures ne sont visibles que par le fondateur. Les candidatures s'effacent après 90 jours, les tickets 60 jours après le dernier message.

## Entreprises

Tu les crées et tu les modifies dans l'espace staff, onglet Entreprises (fondateur seulement). Chaque patron ouvre ou ferme la sienne, et ses recrutements, depuis `patron.html`.

Pour relier Discord, ajoute dans Cloudflare (Worker `dayfrance-auth`, Settings, Variables and Secrets) : `DISCORD_CLIENT_ID` et `DISCORD_CLIENT_SECRET` pour la connexion, `DISCORD_WEBHOOK` pour les annonces. Ne mets jamais ces clés dans les fichiers du site.

## Images

Toutes les images du site sont des captures du jeu fournies par DAY FRANCE. Pour en changer une, garde le même nom de fichier dans `images/`.
