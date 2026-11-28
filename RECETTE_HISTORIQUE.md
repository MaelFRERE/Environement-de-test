# Recette de la V8

## V8 — contenu pédagogique vérifié

Le module de consignes V8 a été exécuté dans les véritables applications du bureau, au sein d’un environnement de recette séparé de l’accueil de l’Académie.

- **60 parcours réalisés**, avec **449 contrôles** de consignes, de cibles existantes et visibles et d’absence de mutation des événements, fichiers ou états par le module d’aide.
- Quatre parcours de récupération vérifiés : fenêtre passée derrière une autre, sauvegarde prématurée, renommage incorrect et liaison incorrecte.
- Chaque réponse d’action possède un champ `spoken` qui contient uniquement sa consigne, sans répéter le titre. Longueur maximale observée : **96 caractères**.
- **Trois parcours ciblés supplémentaires et 17 contrôles** : arrêt du PC, accès à Téléchargements et copier-coller.
- Pour l’arrêt : Démarrer → Marche / Arrêt → Arrêter, avec le libellé et l’emplacement de chaque commande.
- Pour le téléchargement : Explorateur → Téléchargements → Guide.pdf.
- Reprise vérifiée après un menu Démarrer ouvert puis filtré, un écran verrouillé et les déplacements du curseur au clavier.
- Aucune erreur JavaScript dans ces contrôles.

Les 12 définitions finales sont incluses dans cette non-régression du contenu historique ; le produit n’active leur guide à aucun moment. Seuls les 48 entraînements PC et les quatre entraînements Smartphone sont accompagnés.

### V8 — intégration du personnage et de la voix

La recette intégrée du 27 novembre 2026 utilise le véritable fichier `index.html` dans Chromium headless avec Playwright. **Les 11 contrôles ont réussi, sans erreur JavaScript relevée.**

- Un ancien profil dont le guide était masqué retrouve le nouvel accompagnement une seule fois ; un masquage explicite ultérieur reste mémorisé au rechargement.
- La voix démarre après le choix de l’utilisateur et suit les sous-actions réelles de l’arrêt du PC et de l’accès aux téléchargements.
- Une même consigne n’est pas relue lors d’un changement de focus ou d’une saisie incomplète.
- Les commandes couper la voix, réactiver la voix, réécouter, masquer le guide et quitter la mission contrôlent correctement la lecture.
- Entrer en mission finale arrête la voix du guide ; aucun personnage, repère ou accompagnement automatique n’y apparaît.
- Les événements vocaux simulés `onstart` et `onend` activent respectivement la bouche parlante et le visage au repos.
- **Commencer en silence** conserve la bulle visible et désactive la lecture automatique.
- Les animations du personnage respectent la préférence de réduction des mouvements.
- Les affichages à **1280 × 720**, **2048 × 1080** et **390 × 844** ont été examinés : bulle lisible, zone réservée au personnage, aucune commande recouverte et aucun débordement global.
- Une réussite conserve le passage automatique à l’activité suivante, sans double débit d’énergie ni double attribution d’XP.
- Le moteur natif du navigateur de recette expose zéro voix : le message de secours s’affiche, la consigne reste lisible et l’activité continue sans erreur.

Le composant du personnage a également été contrôlé séparément : changement des formes de bouche, clignements, réaction de réussite, réduction des mouvements et nettoyage lors du remplacement ou de la destruction.

Les essais vocaux automatisés utilisent des événements de synthèse vocale simulés pour contrôler les transitions et annulations, ainsi que le comportement de secours du navigateur. **Ils ne constituent pas une vérification de l’audio effectivement entendu sur l’appareil de l’utilisateur.** La disponibilité et la qualité d’une voix française doivent être appréciées sur le navigateur et le système utilisés.

Lors du conditionnement de V8, la syntaxe de tous les fichiers JavaScript, les ressources locales référencées, les empreintes des icônes, les images PNG et SVG et l’intégrité du ZIP ont également été contrôlées.

## Historique V7 — enchaînement et finales sans aide

Recette ciblée du 27 novembre 2026 dans Chromium headless avec Playwright, sur le véritable fichier `index.html`. Les réussites des parcours représentatifs ont été obtenues par des manipulations dans l’interface.

- Premier exercice Ordinateur : message Bravo, progression et XP sauvegardés immédiatement, puis ouverture automatique du deuxième exercice après trois secondes.
- Passage immédiat par double-clic : un seul lancement et un seul débit d’énergie, même après l’expiration du délai initial.
- Pause puis sortie : réussite conservée, minuterie annulée et aucun lancement tardif.
- Dernier éclair utilisé : réussite créditée, énergie maintenue à zéro et prochain exercice normal bloqué avec les options prévues.
- Premium : enchaînement sans débit d’énergie.
- Les 13 finales ont été ouvertes, leur objectif relu et leur bureau ou simulateur redémarré : aucun guide, indice, panneau d’étapes ou repère. La préférence de guidage est conservée et l’aide revient dans un entraînement.
- Finale Clavier avec erreur, réussite puis correction propre : correction sans aide, gratuite et sans XP supplémentaire ; compétence validée après résolution de la file de corrections.
- Bouton Essayer le bureau : premier puis deuxième entraînement Internet ouverts automatiquement, avec guide et sans variation de l’énergie, de l’XP ou de la progression.
- Écran Bravo et présentation finale examinés à 1280 × 720 et 390 × 844 : boutons accessibles et absence de défilement global.
- Aucune erreur JavaScript dans ces parcours.

Des contrôles complémentaires des applications ont vérifié la neutralité des retours pédagogiques pendant une finale : absence de formule suggérée dans le Tableur, nom de classeur non prérempli avec la réponse, retours du Bloc-notes sans solution, absence de désignation pédagogique des e-mails suspects, aide numérique du navigateur inaccessible et erreurs du Flux sans révélation des connexions attendues. Un graphe correct reste validé. Les aides d’entraînement et les erreurs ordinaires des logiciels restent disponibles.

La syntaxe JavaScript, les références locales, les empreintes des icônes et l’intégrité de l’archive ont été vérifiées au conditionnement. Les 13 finales ont fait l’objet d’un contrôle d’absence d’aide ; leur réussite complète n’a pas été rejouée pour chaque thème dans cette recette.

Les sections historiques conservent les résultats des versions précédentes. Elles ne constituent pas une nouvelle exécution de tous ces contrôles sur V8. Les captures utilisées pendant les recettes ne sont pas incluses dans le livrable.

## Historique V6 — portraits et accompagnement

Vérifications effectuées le 27 novembre 2026 dans Chromium headless 158 avec Playwright.

### Avatars

- Les 12 PNG sont valides, distincts, carrés et présents localement ; total des portraits : 29,6 Mo.
- Inspection visuelle du style cohérent, du cadrage, des visages et des différents profils.
- Les 12 images se chargent dans le sélecteur, sans recours au dessin de secours.
- Choix au clavier, focus visible, aperçu actualisé, prénom facultatif et validation par Entrée.
- Conservation d’un ancien profil avec index 10 ; édition et annulation par Échap sans mutation.
- Écran PC à 1280 × 720 sans défilement ; présentation mobile sans débordement horizontal.

### Accompagnement

- Parcours intégré : avatar → accueil → prochaine activité → présentation → guide → réussite.
- Mission Internet complète dans l’index réel : bureau, recherche, résultat, horaires, note et enregistrement.
- 60 missions PC exécutées dans un environnement de recette utilisant les véritables applications et le contenu du guide : 449 contrôles de consignes, de cibles existantes et d’absence de modifications de l’état par le module d’aide.
- Quatre parcours de récupération complémentaires : fenêtre cachée derrière une autre, sauvegarde prématurée, renommage incorrect et liaison incorrecte.
- Instructions concrètes et courtes ; adaptation aux champs renseignés et aux dialogues ouverts.
- Aucune action réalisée par le guide à la place de l’apprenant.
- Tabulation, tabulation inverse, Échap et restauration du focus dans l’accueil et la présentation.
- Masquage et réaffichage du guide, repère et conseil : aucune étape validée et aucun éclair consommé.
- Préférence de guidage conservée au rechargement.
- Finale Clavier avec erreur puis correction gratuite : énergie et XP conservés selon les règles prévues.
- Guide et applications placés dans des zones distinctes à 1280 × 720 et 390 × 844 ; pas de barre de défilement globale.
- Les cinq activités Smartphone affichent une consigne adaptée et un repère sur une commande visible.
- Audit visuel de six écrans à 1280 × 720, 1440 × 900 et 390 × 844 : avatars, accueil, présentation de mission, bureau guidé, navigateur et résultats. Aucune commande masquée ni image absente après décodage.
- Dernier contrôle dans le fichier d’entrée réel : ressources locales, absence de requêtes réseau, aide sans effet sur les événements ou l’énergie et absence de débordement global.
- Aucune erreur JavaScript dans les parcours vérifiés.

La recette V5 ci-dessous constitue le socle historique du bureau. La V6 a modifié les avatars, l’accueil, le cadrage des missions et l’accompagnement. La V7 modifie ensuite l’enchaînement et désactive cet accompagnement pendant les finales.

## Historique V5 — bureau et applications

### Chargement et fichiers

- Chargement de l’`index.html` réel, avec ses fichiers séparés, en `file://`.
- Chargement du même projet via un serveur statique HTTP local.
- Aucune requête externe pendant le parcours Internet complet.
- Accès de démonstration des 60 missions vérifié depuis les Paramètres.
- Activation de Premium démo vérifiée : lancement sans débit d’énergie.
- Favoris et page courante conservés à la réouverture du Navigateur.
- Recherches hors corpus et domaines non reconnus dirigés vers une explication.
- Les cinq activités Smartphone héritées se montent sans erreur.
- Syntaxe JavaScript vérifiée.
- Références locales et archive contrôlées.
- SVG Remix Icon issus d’une révision figée du dépôt officiel ; empreintes conservées dans le manifeste.

### Bureau et navigateur : parcours exécutés dans l’interface

- Onboarding avec choix d’avatar.
- Ouverture, agrandissement, réduction et restauration d’une fenêtre.
- Déplacement de fenêtre à la souris.
- Consultation d’un PDF dans Téléchargements.
- Menu Démarrer et arrêt simulé.
- Ouverture d’un fichier texte dans Bloc-notes et fermeture de sa fenêtre.
- Saisie d’une adresse web ; nouvel onglet et retour au premier.
- Navigation vers une page secondaire et retour par l’historique.
- Recherche, ouverture d’un résultat et ajout aux favoris.
- Renommage par menu contextuel ; nom également actualisé sur le bureau.
- Défilement d’une page à l’intérieur du navigateur sans défilement de la mission.
- Mission Internet complète : bureau, recherche de la médiathèque, ouverture du site, consultation des horaires, ouverture du Bloc-notes, enregistrement de Horaires.txt.
- Copie du texte d’une page par Ctrl+C et collage dans Bloc-notes par Ctrl+V.

### Applications de productivité

Quatorze parcours représentatifs exécutés : saisie et sauvegarde de texte, mauvais nom puis correction, fichiers partagés, sélection/copie/collage, annulation, liste à puces, e-mail incorrect puis correct, réponse, pièce jointe, renommage/création/déplacement/restauration, paramètres de sécurité et confidentialité, mise à jour simulée, budget avec calcul et enregistrement.

Les cinq missions Flux de données ont été exécutées. Tests des liaisons manquantes ou incorrectes, liens supplémentaires, déplacement souris/clavier, suppression, effacement, fermeture/réouverture et panneau compact.

### Énergie, progression et corrections

- Les cinq activités Ordinateur consomment cinq éclairs et rapportent au total 70 XP.
- À zéro éclair, le lancement normal est bloqué et présente les choix prévus.
- L’aperçu gratuit garde l’énergie et la progression inchangées.
- Une erreur lors de l’enregistrement d’un texte attendu crée une correction et maintient Continuer désactivé.
- La réussite suivante valide la mission et lance la correction gratuitement à la fin de la compétence.
- La correction réussie efface la file sans attribuer d’XP supplémentaire ni consommer d’énergie.
- Rechargement de la page : conservation de l’énergie, des XP, de la progression et des corrections.
- Date sauvegardée à la veille : recharge à cinq éclairs, puis persistance de cette recharge.

### Montage, dimensions et examen visuel

Les 60 scénarios PC ont été ouverts à **1280 × 720** et **390 × 844**. Pour chaque scénario : bureau initial, aucune fenêtre ouverte, zéro étape initialement validée, puis montage des sept applications. Cela représente **120 ouvertures de scénario et 840 montages d’applications**.

Aucune erreur JavaScript ou console détectée dans ces contrôles. Le document global et la mission restent dans le viewport, sans débordement extérieur. Les contenus internes disposent de leur propre défilement.

Le bureau, le navigateur, les résultats, les pages, les fichiers, les notes, la messagerie, sa composition et l’atelier réseau ont été examinés visuellement. La composition et l’envoi d’un e-mail ont été réalisés aux deux tailles.

### Validation logique

Les 60 définitions de scénario ont été vérifiées avec des jeux d’événements :

- 60 parcours positifs acceptés.
- 60 états initiaux refusés.
- 186 suppressions d’un événement obligatoire refusées.
- 58 inversions d’ordre refusées.
- 21 erreurs de valeur ou de destination refusées.
- Cinq contrôles de normalisation de texte réussis.
- 30 contrôles complémentaires de graphes de données réussis.

## Portée des résultats

La recette du contenu et la recette intégrée sont distinguées : la première exécute les applications et le module de consignes dans un environnement de test ; la seconde utilise les écrans réels de l’Académie sur des parcours représentatifs. Les contrôles propres à V8 sont décrits en tête du document. Les historiques V7, V6 et V5 ne constituent pas une recette exhaustive de chaque combinaison d’écran et de profil.

Safari, Firefox, lecteurs d’écran et tous les raccourcis natifs des différents systèmes n’ont pas fait l’objet d’une recette exhaustive. Le plein écran et la synthèse vocale dépendent des autorisations et des fonctions disponibles dans le navigateur utilisé. L’usage accompagné avec le public de l’association reste à valider avant une version de production.


# Recette V9 conservée

Ces contrôles concernent la V9, avant les modifications V10.

# Recette de la V9

Vérifications effectuées le 27 novembre 2026 sur le véritable `index.html`, dans Chromium headless avec Playwright. Les essais sont locaux, sans compte, paiement ni envoi de message externe. Les captures et scripts de test sont conservés hors du livrable.

## Accompagnement et personnage

- Guide dans une colonne à droite du bureau, sans recouvrir les commandes.
- Réduction après une manipulation ; réouverture à une nouvelle consigne, une erreur ou une demande d’aide.
- Le double-clic, le glisser-déposer et une touche maintenue ne sont pas interrompus par un changement de largeur.
- Consigne visible dans le panneau réduit, et affichage adapté aux petites fenêtres.
- Aucun repère avant une demande explicite ; demander un repère n’effectue ni clic, ni survol, ni validation à la place de l’apprenant.
- Définitions au clic, sans effet sur l’énergie ou la progression.
- Choix tu/vous appliqué aux consignes ; les textes littéraux à saisir restent inchangés.
- Erreur d’entraînement expliquée et lue immédiatement quand le son est activé.
- Deux bras animés indépendamment, mouvement de bouche et expressions ; arrêt des animations avec la préférence de mouvements réduits.
- Attente réelle de 30 secondes pour vérifier la proposition d’aide ; aucune cible automatiquement révélée.
- Finales et test de départ : aucun guide, définition pédagogique, indice, repère ou voix automatique.
- Survol de sécurité : le bouton d’aide ne déclenche pas lui-même l’inspection du lien.

Le module de guide a passé **13 groupes de contrôles**, sans erreur JavaScript.

## Accueil, carte et suivi

- Choix tu/vous proposé aux anciens profils, sauvegardé, modifiable et annulable sans modifier la progression.
- Proposition du test facultatif, possibilité de passer et accès ultérieur au bilan ou au nouveau test.
- Cinq pastilles du thème actuel ; navigation entre thèmes, catalogue et verrous fonctionnels.
- Les bases repérées au test sont distinctes des compétences acquises en finale et ne donnent pas d’XP.
- Entrée du bureau libre réservée à Premium.
- Tableau Structures construit avec les résultats réels du profil local et filtrable par état.
- Affichages examinés à 1280 × 720 et 390 × 844, sans débordement global.

Ces écrans ont passé **huit groupes de contrôles**. Leurs essais de lancement du bureau libre et du test utilisaient des callbacks instrumentés ; les manipulations réelles sont couvertes ci-dessous.

Deux contrôles réels supplémentaires ont vérifié qu’une erreur sur une base auparavant repérée au test rétablit la nécessité de correction, et que seule l’activité réellement en file de correction est gratuite. Une autre activité propre consomme bien un éclair.

## Test pratique et bureau libre — manipulations réelles

- Tentative d’ouverture du bureau libre en Découverte refusée, avec accès aux offres.
- Activation de Premium démo depuis l’interface, ouverture du bureau libre, rédaction et sauvegarde d’un fichier libre.
- Aucune variation de l’énergie, des XP ou de la progression dans le bureau libre.
- Test de départ : réussite réelle d’Ordinateur, passage de Souris, erreur puis résultat correct en Clavier, et réussite réelle du copier-coller/enregistrement en Raccourcis.
- Une réussite obtenue après erreur reste à consolider dans le bilan du test.
- Aucun éclair, XP ou finale principale attribué par le test ; le point de départ recommandé correspond aux bases encore à travailler.
- Passage des quatre essais sans réussite : la progression principale antérieure est conservée.
- Sortie pendant un test partiel : résultats terminés sauvegardés, aucun exercice lancé tardivement.

## Enchaînement, finales et bilans — manipulations réelles

- Une réussite normale est sauvegardée une seule fois puis la suite démarre après trois secondes.
- Un double-clic sur Continuer ne dépense pas deux éclairs.
- À zéro éclair, la réussite reste créditée et aucune nouvelle activité normale ne démarre.
- Finale Clavier avec erreur puis correction propre : correction gratuite, pas d’XP dupliqué et bilan actualisé.
- Un bilan peut être ouvert en suspendant la suite automatique ; aucun exercice ne démarre derrière ce bilan.
- Les 13 finales ont été ouvertes : aucun guide, indice, repère, définition ou liste d’étapes.
- Le nombre de résultats pédagogiques du bilan correspond aux étapes réelles de validation de chaque finale PC.
- Après une finale propre suivie de la dernière correction d’entraînement, le bilan passe de « À confirmer » à « Compétence validée » et retire le point à reprendre.
- La suite automatique saute les bases déjà repérées au test, sans leur attribuer de validation finale.
- Interrompre une révision sans nouvelle erreur conserve le bilan final précédemment obtenu.

La recette principale des modes a passé **neuf groupes de contrôles**. Les contrôles ciblés de cohérence des bilans et de la suite du parcours sont consignés séparément dans les rapports internes.

## Arnaques et commandes progressives

- Les cinq activités Cybersécurité ont été réalisées dans les véritables applications.
- Inspection d’un lien par survol ou focus clavier, sans ouvrir de page ni effectuer de requête réseau.
- Navigation indépendante vers l’adresse connue d’une banque fictive.
- Demande de code confidentiel traitée dans la messagerie simulée.
- Facture inattendue, erreur de pièce jointe et récupération du signalement.
- Finale avec faux remboursement et confirmation légitime : plusieurs ordres de manipulation valides acceptés, aucune note donnant la solution.
- Récupération d’un message utile envoyé par erreur dans Indésirables, sans redémarrer le bureau.
- Commandes essentielles, quotidiennes et complètes selon le thème ; toutes les commandes disponibles en finale, test et bureau libre.
- Les 60 scénarios PC conservent une première consigne avec une cible existante et visible.
- Le bilan distingue les gestes réussis, non terminés et associés à une erreur.

Cette recette a passé **dix groupes de contrôles**, sans erreur JavaScript. Le contrôle des 60 scénarios porte sur leur état initial et leur première cible ; il ne signifie pas que les 60 parcours complets ont été rejoués en V9.

## Voix : portée des vérifications

Les événements de lecture, le rythme fixé et l’animation du visage ont été testés avec une voix simulée. **Aucun son réellement audible n’a été évalué.**

Le moteur natif de Chromium headless expose zéro voix dans l’environnement de recette. Un essai séparé a vérifié le message « La voix n’est pas disponible ici. Suivez la bulle. », la conservation de la consigne et l’absence de blocage ou d’erreur JavaScript. Le timbre, la disponibilité et le fonctionnement hors connexion dépendent du navigateur et de l’appareil.

## Conditionnement et limites

Avant livraison : syntaxe JavaScript, chargement des ressources locales, validité des PNG et SVG, empreintes des icônes et intégrité du ZIP vérifiés. Les fichiers de recette et captures ne sont pas inclus dans le projet livré.

La version reste un POC local : il n’existe pas de gestion multi-comptes, synchronisation serveur, paiement réel ou envoi d’e-mail. Le tableau Structures montre les données du seul profil local. Le corpus du navigateur est simulé.

Les essais historiques V5 à V8 sont conservés dans `RECETTE_HISTORIQUE.md` ; ils ne constituent pas une réexécution de tous ces contrôles sur V9. Safari, Firefox, lecteurs d’écran et la totalité des raccourcis natifs ne font pas l’objet d’une recette exhaustive. Une validation d’usage avec les apprenants de l’association reste à mener avant une mise en production.
