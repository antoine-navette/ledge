# TODO

Ce qu'il reste à faire sur le projet, par catégorie. Les conventions sont celles des plugins `api-conventions`,
`web-conventions` et `docker-conventions` (`antoine-navette/claude-plugins`, déclarés dans `.claude/settings.json`). Une
entrée terminée est retirée dans le commit qui la termine.

## Fonctionnalités

- **Revoir l'authentification**, dans une même branche :
  - **Mot de passe oublié**, par lien envoyé par email, sur le modèle de l'inscription (`POST /password-resets`,
    `GET /password-resets/current`, `POST /password-resets/current/complete`, le jeton dans l'en-tête et le lien
    vérifié dès l'arrivée sur la page). Même réponse et même temps de réponse que l'email ait un compte ou non : un
    email part dans les deux cas, le lien ou « aucun compte avec cette adresse, voulez-vous en créer un ? ». La demande
    rangée par email, comme `Registration`, pour que l'attente vaille aussi pour un email inconnu. À la fin, toutes les
    sessions sont supprimées, et l'email « votre mot de passe a été modifié » gagne un bouton pour le réinitialiser.
  - **Modifier son email**, confirmé par un lien envoyé à la nouvelle adresse.
  - **2FA** (TOTP, avec une application d'authentification), demandée seulement à la connexion pour commencer. Plus
    tard, peut-être un « mode sudo » qui la redemande pour les actions sensibles (changer son mot de passe ou son
    email), si une session ouverte et le mot de passe ne semblent plus suffire. Une réinitialisation ne change que le
    mot de passe, jamais la 2FA : le code reste demandé à la connexion suivante, sinon une boîte mail compromise
    suffirait à prendre le compte. Des codes de secours, donnés à l'activation, pour qui perd son téléphone. Un cookie
    d'appareil (`HttpOnly`, longue durée, gardé après la déconnexion) permettrait aussi de « faire confiance à cet
    appareil » quelques semaines, et d'envoyer un email « nouvelle connexion depuis Firefox sur Linux » depuis un
    appareil inconnu.
  - **La liste des sessions actives** dans le profil, pour repérer et supprimer une session qu'on ne reconnaît pas :
    l'appareil déduit du User-Agent à la création (« Firefox sur Linux »), la dernière utilisation (`updatedAt`, au
    jour près), la session en cours marquée « cet appareil » et non supprimable. `GET /sessions`,
    `GET /sessions/current` et `DELETE /sessions/:id`, sur le modèle des transactions, et un bouton « déconnecter mes
    autres appareils ». Pas d'empreinte de navigateur : une session recréée sur le même appareil apparaît deux fois,
    et l'ancienne expire ou se supprime à la main.
  - **Une politique de rate limiting par route** : seule une limite globale existe aujourd'hui (60 requêtes par minute
    et par IP, dans `app.ts`). Brider fortement les routes sensibles (connexion, inscription, mot de passe oublié),
    qui envoient des emails ou vérifient un mot de passe, et laisser les autres à la limite globale.
  - **Les passkeys** (WebAuthn), à découvrir : une connexion sans mot de passe, par une clé liée à l'appareil, en plus
    du mot de passe plutôt qu'à sa place.
  - **Se connecter avec Google** (OpenID Connect, au-dessus d'OAuth : Ledge y est le client), après le reste de cette
    série, dont il a besoin (le mot de passe oublié permet de définir un mot de passe). Une bibliothèque légère pour le
    protocole (`arctic` ou `openid-client`), l'application déclarée dans la console Google. Pas de `Registration` :
    Google a déjà vérifié l'email, le compte est créé ou connecté directement. À trancher : `passwordHash` devient
    optionnel (un compte créé par Google n'en a pas, et le login doit le refuser proprement), et relier
    automatiquement un compte existant avec le même email, quand Google garantit l'email.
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

- **Un serveur MCP distant**, pour analyser son budget avec une IA (Claude, par exemple) : des outils en lecture seule
  pour commencer (les transactions d'un mois, les résumés mensuels), qui réutilisent les queries existantes. Le vrai
  sujet est l'authentification : un client comme claude.ai s'y connecte depuis ses serveurs, et la spécification MCP
  demande OAuth. Ledge y devient le fournisseur (l'inverse de « Se connecter avec Google ») : se connecter, accepter
  l'accès demandé, puis des tokens limités à cet accès et révocables. Après la refonte de l'authentification et la
  connexion avec Google. Un bon test de l'architecture. Les données envoyées à l'IA quittent Ledge : à dire clairement
  à l'utilisateur.

## API

- **Faire respecter l'architecture par le lint** (`eslint-plugin-boundaries` ou `dependency-cruiser`, par exemple), d'un
  coup plutôt que règle par règle : le domaine n'importe rien, l'application seulement le domaine, l'infrastructure et
  la présentation jamais l'une l'autre, et une commande n'importe pas de reader, puisque commandes et queries partagent
  maintenant un dossier par ressource. Rien de tout ça n'est vérifié aujourd'hui. Durcir la config au passage, côté API
  comme web : partir des presets stricts de `typescript-eslint` (`strictTypeChecked`, `stylisticTypeChecked`) plutôt que
  des recommandés, ce qui demande d'activer le lint avec les types (`parserOptions.projectService`), et activer
  `@typescript-eslint/no-deprecated`, qui aurait signalé la forme dépréciée de `createIndex` dès la montée de `mongodb`
  en v7.
- **Passer les migrations à la nouvelle forme de `createIndex`** : depuis `mongodb` v7, `createIndex(keys, options)` est
  dépréciée au profit de `createIndex(keys, indexOptions, commandOptions)`, qui sépare les options de l'index
  (`unique`, `expireAfterSeconds`) de celles de la commande. L'ancienne forme disparaîtra dans une future version
  majeure, et les migrations ne compileraient plus. Un changement de syntaxe sans effet sur ce qui s'exécute : on peut
  donc toucher aux migrations déjà jouées. Avant ou avec `no-deprecated`.
- **Des conventions pour les schémas Zod de la présentation** : `presentation/schemas/` mélange aujourd'hui des schémas
  qui ne servent qu'en sortie (les erreurs, une entité, un read model), d'autres en entrée, parfois écrits directement
  dans la route plutôt que dans un fichier, d'autres qui transforment (`plainDateSchema` vers un `PlainDate`), et
  d'autres qui servent dans les deux sens (`transactionKindSchema`). Sans convention de nommage pour les distinguer.
  À trancher : un dossier ou un suffixe par sens (entrée, sortie, partagé), quand un schéma d'entrée sort de sa route,
  et comment nommer ceux qui transforment.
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
- **Valider les formulaires en JS plutôt qu'en HTML** : toute l'application s'appuie sur la validation du navigateur
  (`required`, `minLength`, `pattern`), simple mais limitée. Ses messages sont génériques (« respectez le format
  demandé » pour un `pattern`), dans la langue du navigateur plutôt que celle choisie, et impossibles à styler. En JS :
  des messages clairs sous chaque champ, et par exemple, pour le choix du mot de passe, la liste de ses règles cochées
  au fil de la saisie.
  Les règles iraient dans `constants/`, groupées par sorte de champ plutôt que par formulaire (`newPassword`,
  `existingPassword`, `email`, `amount`…), puisqu'un même champ a les mêmes règles partout ; les textes restent dans
  les traductions, qui reçoivent en paramètre les valeurs qu'elles citent (une longueur minimale). D'ici là, les
  règles du nouveau mot de passe restent dans `PasswordInput`.
- **Remplacer `GuestGuard` par un message** : connecté, `/login` et `/register` afficheraient « vous êtes déjà
  connecté », avec un lien vers l'accueil, plutôt que de rediriger d'office. Un lien d'email ouvert en étant connecté
  ne serait plus perdu, et la connexion et l'inscription redirigeraient elles-mêmes après leur succès (vers la page
  d'origine, par exemple), plutôt que de compter sur le guard.

## Infra

- **Passer à TypeScript 7**, le compilateur réécrit en Go : une vérification des types bien plus rapide, en CI comme
  dans l'éditeur. Il supprime les options dépréciées par TypeScript 6, que notre config stricte n'utilise pas. À faire
  quand `typescript-eslint` le supportera : il s'arrête aujourd'hui à TypeScript 6.0 (`<6.1.0`). Un `overrides` ne
  suffit pas : TypeScript 7 n'exporte plus l'API JavaScript du compilateur (`createProgram`, le vérificateur de types),
  sur laquelle reposent les règles typées de `typescript-eslint`.
- **Retirer `temporal-polyfill`** du web (son import dans `main.tsx`, environ 20 kB gzippés) quand tous les navigateurs
  visés auront Temporal nativement : Safari est le dernier.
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

- **Tests unitaires des entités et des use cases** (`Transaction.validate`, `User.register`, `Registration.complete`,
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
