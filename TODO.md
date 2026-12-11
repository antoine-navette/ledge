# TODO

Ce qu'il reste à faire sur le projet, par catégorie. Les conventions sont celles des plugins `api-conventions`,
`web-conventions` et `docker-conventions` (`antoine-navette/claude-plugins`, déclarés dans `.claude/settings.json`). Une
entrée terminée est retirée dans le commit qui la termine.

## Alignement sur les conventions

- Prolonger la session au plus une fois par jour (`EXTENSION_INTERVAL`, comme dans Saffy), au lieu d'une écriture en
  base à chaque requête authentifiée.

## Fonctionnalités

- **Revoir l'authentification**, dans une même branche :
  - **Inscription par lien envoyé par email** : on saisit son email, le lien mène au choix du mot de passe, et le compte
    est créé avec un email forcément vérifié. Le formulaire répond toujours « vérifie ta boîte mail » (si le compte
    existe, l'email le dit à son propriétaire) : il ne révèle plus quels emails sont utilisés, et `EmailVerification`
    disparaît. À trancher : garder le mot de passe pour la connexion, ou se connecter par lien à chaque fois et le
    supprimer (les deux points suivants disparaissent alors).
  - **Modifier son mot de passe** depuis le profil, et **mot de passe oublié** par lien envoyé par email.
  - **Modifier son email**, confirmé par un lien envoyé à la nouvelle adresse.
  - **Un bouton pour afficher le mot de passe** dans les formulaires d'inscription et de connexion, si le mot de passe
    est conservé.
  - **2FA** (TOTP, avec une application d'authentification).
  - **Une case « Se souvenir de moi »** à la connexion. Cochée, la session dure comme aujourd'hui. Décochée, le cookie
    n'a plus de date d'expiration et disparaît à la fermeture du navigateur, avec une durée plus courte côté serveur,
    puisque certains navigateurs restaurent ces cookies avec leurs onglets. À trancher : la case cochée par défaut
    ou non, et la durée d'une session sans « se souvenir ».
  - **La langue dans les liens des emails** (`?lang=fr`), lue en priorité par la page d'arrivée : un lien ouvert dans
    un navigateur non connecté, dans une autre langue que la locale du compte, affiche aujourd'hui la page dans la
    langue du navigateur.
  - À envisager : des value objects **`Email`** et **`Password`** (`Email.create(raw)`, comme `CalendarDate`), si la
    même règle finit par servir à plusieurs use cases (inscription, changement d'email ou de mot de passe,
    réinitialisation). `Password` ne serait jamais stocké, seulement validé. Les paramètres des use cases restent des
    `string`, puisque ce sont des données brutes.
- **Une page d'accueil**, qui répondrait à « où en suis-je ce mois-ci ? » sans naviguer : le mois en cours en résumé
  (avec la barre besoins / envies / épargne), un ajout rapide d'une transaction datée d'aujourd'hui, les dernières
  transactions saisies, une comparaison avec le mois précédent ou la moyenne, un rappel si rien n'a été saisi depuis
  plusieurs jours. À trancher après la page de statistiques, qui en couvrira une partie. `/` redirige aujourd'hui vers
  l'année en cours.
- **Une heatmap des dépenses par jour**, façon GitHub, d'après la date des transactions (quand l'argent bouge, pas
  quand il est saisi) : pour voir à quels moments du mois on dépense. Le plus simple serait un petit calendrier dans la
  page d'un mois, qui a déjà toutes ses transactions ; une grille annuelle dans les statistiques demanderait un reader
  qui somme par jour. À trancher : l'intensité. Le montant dépensé dit plus que le nombre de transactions, mais un gros
  montant écrase tout le reste (le loyer, les deux tiers des dépenses du mois, ferait de chaque 1er un point vif et des
  autres jours une teinte uniforme). Pistes : des paliers calculés sur les jours du mois (quartiles, comme GitHub), une
  échelle logarithmique, ou seulement les envies.

## API

- **Faire respecter l'architecture par le lint** (`eslint-plugin-boundaries` ou `dependency-cruiser`, par exemple), d'un
  coup plutôt que règle par règle : le domaine n'importe rien, l'application seulement le domaine, l'infrastructure et la
  présentation jamais l'une l'autre, et une commande n'importe pas de reader, puisque commandes et queries partagent
  maintenant un dossier par ressource. Rien de tout ça n'est vérifié aujourd'hui.
- **Des conventions pour les schémas Zod de la présentation** : `presentation/schemas/` mélange aujourd'hui des schémas
  qui ne servent qu'en sortie (les erreurs, une entité, un read model), d'autres en entrée, parfois écrits directement
  dans la route plutôt que dans un fichier, d'autres qui transforment (`plainDateSchema` vers un `PlainDate`), et
  d'autres qui servent dans les deux sens (`transactionKindSchema`). Sans convention de nommage pour les distinguer.
  À trancher : un dossier ou un suffixe par sens (entrée, sortie, partagé), quand un schéma d'entrée sort de sa route,
  et comment nommer ceux qui transforment.
- **Reader CQRS pour l'authentification**, si besoin d'optimiser : charger la session et son user en une seule requête,
  au lieu de deux lectures dans `AuthenticateCommand`.
- **Passer les instants en `Temporal.Instant`** (`now`, `createdAt`, `updatedAt`, les expirations de session…), à la
  place de `Date` : immuable, sans heure locale implicite, et jamais invalide. Aucun changement de comportement
  aujourd'hui, puisque nos `Date` viennent toujours de `new Date()`. Les mappers Mongo convertiront, puisque Mongo stocke
  des `Date`.
- **Un script de seed** pour remplir la base de développement en une commande (`npm run seed`, à côté des scripts de
  migration) : un utilisateur de test et quelques mois de transactions variées (revenus, dépenses de chaque catégorie,
  plusieurs « Courses » le même mois). Passe par les entités, donc les données respectent les règles, et refuse de
  tourner hors développement. Avec une option pour vider ce qu'il a créé.

## Web

- **Remplacer `openapi-typescript`**, en mode maintenance : il ne recevra plus de mises à jour. Ses peer dependencies
  s'arrêtent à TypeScript 5, ce qui fait échouer `npm ci` avec TypeScript 6 : un `overrides` dans `web/package.json` lui
  donne notre TypeScript, avec lequel il génère les types sans problème. Vérifier aussi `openapi-fetch`, du même
  projet. Pistes : `@hey-api/openapi-ts`, Orval, Kubb, à comparer sur le poids côté client et la qualité des types.
- **Indenter le front à 2 espaces** au lieu de 4 : la norme de l'écosystème React et la valeur par défaut de Prettier, et
  le JSX s'imbrique vite. Un réglage dans la config Prettier du web, puis un `prettier --write`, dans un commit à part
  qui ne contient que ça.
- **Surligner la transaction ajoutée ou modifiée** une seconde ou deux, avec un fond qui s'estompe : la liste est
  triée par montant, donc une petite dépense ajoutée atterrit souvent hors de l'écran. Complète le toast, qui confirme
  l'action sans montrer où est la transaction.
- **Des onglets sur mobile dans la page d'un mois** (revenus, dépenses, investissements) : les trois colonnes s'y
  empilent, et il faut défiler longtemps pour atteindre la dernière.
- **Une navbar pour mobile** : sur un petit écran (iPhone SE), les liens se touchent et le bouton de déconnexion prend
  trop de place. Par exemple un menu compact, ou des icônes à la place des textes.
- **Découper les longues pages en sections**, si elles deviennent difficiles à lire : la page des statistiques mêle les
  cartes, la répartition, le graphique et le tableau. Chaque section deviendrait un composant qui reçoit ses données en
  props, la page gardant son état et son chargement. À trancher avec la convention actuelle, qui garde le HTML d'une page
  dans la page plutôt que dans des composants utilisés une seule fois.
- **Une vraie fenêtre pour l'échec du logout**, à la place de l'`alert()` du navigateur : c'est une erreur, pas une
  simple confirmation comme les toasts, mais l'`alert()` ne suit pas le style de l'application.

## Infra

- **Passer `mongodb` en v7** : seule la v7 corrige quatre CVE du driver, dont trois ne nous concernent pas :
  CVE-2026-126837 (URL `mongodb+srv://`), CVE-2026-126835 (authentification OIDC) et CVE-2026-129929 (authentification
  SASL PLAIN). CVE-2026-129930 nous concerne en théorie : une `MONGO_URL` mal formée met son mot de passe dans le message
  d'erreur, que le démarrage journalise jusqu'à Better Stack. Il faudrait une erreur de configuration au déploiement, et
  seul nous lisons ces logs. Corrigées en 7.9.1. Montée de version majeure du driver, à faire à part.
- **Passer à TypeScript 7**, le compilateur réécrit en Go : une vérification des types bien plus rapide, en CI comme
  dans l'éditeur. Il supprime les options dépréciées par TypeScript 6, que notre config stricte n'utilise pas. À faire
  quand `typescript-eslint` le supportera : il s'arrête aujourd'hui à TypeScript 6.0 (`<6.1.0`).
- **Retirer `temporal-polyfill`** du web (son import dans `main.tsx`, environ 20 kB gzippés) quand tous les navigateurs
  visés auront Temporal nativement : Safari est le dernier.
- **Approuver les scripts d'installation de `bcrypt` et `esbuild`** (`npm install-scripts approve`, côté API et web) :
  npm 11 prévient qu'ils ne sont pas couverts par `allowScripts`, mais les exécute encore. S'il finit par les bloquer
  par défaut, `bcrypt` ne compilera plus son module natif. Les approuver explicitement protège aussi d'un script ajouté
  par une dépendance compromise.
- **Sauvegardes de Mongo** :
  - Les copier hors du serveur, chiffrées (par exemple une étape `rclone` à la fin de `backup/backup.sh`) : elles ne
    protègent aujourd'hui que d'une erreur ou d'une migration ratée, pas d'une panne du serveur ni de son disque.
  - Être prévenu si celle de la nuit échoue (par exemple un heartbeat Better Stack).
- **CI/CD** :
  - **Politique de rétention sur GHCR** : chaque build y pousse trois images (API, web, backup), jamais supprimées.
    Chacune y apparaît en trois versions : l'index taggé `sha-…`, l'image `linux/arm64` et l'attestation de provenance
    (`unknown/unknown`). Désactiver les attestations (`provenance: false` dans `build.yaml`) diviserait par trois le
    nombre de versions et simplifierait le nettoyage ; à trancher, personne ne les lit aujourd'hui.
  - Plus tard : des tests d'intégration avec un Mongo jetable (`services: mongo`) dans `checks.yaml`, et des tests E2E
    après le build, contre les images lancées dans le runner, avant tout déploiement.
  - À terme : déployer depuis un runner GitHub par SSH à travers un tunnel (Cloudflare Access ou Tailscale, sans port
    ouvert), pour ne plus avoir de runner auto-hébergé sur le serveur, risqué pour un repo public.

## Tests

- **Tests unitaires des entités et des use cases** (`Transaction.validate`, `User.register` / `verifyEmail`,
  `Session.extend`…). Seuls les adapters sont couverts pour l'instant.

## Documentation

- **Écrire une vraie doc**, à l'occasion (voir `docs/` dans Saffy).

## Limites connues

De simples détails, notés pour ne pas les redécouvrir, sans action prévue.

- **`bcrypt` ignore tout ce qui dépasse 72 octets d'un mot de passe.** La troncature a lieu à la création du hash comme
  à la comparaison, donc la connexion fonctionne normalement : seuls les octets au-delà ne comptent pas. 72 octets, c'est
  72 caractères ASCII (moins avec des accents ou des emojis), largement assez pour un mot de passe sûr. Le vrai danger
  de cette troncature, concaténer quelque chose avant le mot de passe pour le hacher, ne nous concerne pas : seul le mot
  de passe est haché. À revoir si on passe un jour à argon2, comme Saffy, qui n'a pas cette limite.
- **La staging envoie ses emails depuis le même domaine que la prod.** Une erreur en staging (des envois en boucle, des
  adresses de test qui rebondissent) entame la réputation du domaine de la prod. Pour les séparer, ajouter
  `staging.ledge.ovh` comme domaine dans Resend, avec ses propres enregistrements DNS, puis passer `EMAIL_FROM` à
  `no-reply@staging.ledge.ovh` dans le `.env` de la staging. Aucun changement de code.
- **Le démarrage en développement ralentit avec les vulnérabilités.** Après un `docker compose down`, le conteneur
  repart sans cache npm, et l'audit du `npm install` retélécharge les fiches de chaque paquet vulnérable : environ 30
  secondes avec une vingtaine de vulnérabilités, une demi-seconde avec aucune. `--no-audit` est écarté exprès : cette
  lenteur sert d'alerte qu'il y a des dépendances à corriger.
- **Les investissements ne suivent que l'argent versé.** Ledge suit un budget, pas un patrimoine : ni la valeur des
  placements ni leurs performances. Un investissement n'est pas une dépense, donc l'argent qui en revient n'est pas un
  revenu, sauf ce qui est réellement gagné : les intérêts, les dividendes versés en liquide et la plus-value d'une vente
  sont des revenus, le capital récupéré n'est noté nulle part (sinon il serait compté deux fois dans l'épargne), une
  moins-value non plus. Les impôts sur ces gains sont une dépense, notée quand ils sont payés. Le capital récupéré ne
  fait donc pas baisser le total investi : s'il faut un jour le suivre, ce sera un type « désinvestissement », sans
  rien changer aux données existantes.
