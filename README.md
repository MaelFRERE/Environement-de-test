# La Ressource IT — Académie V10

Un prototype de formation au numérique par la pratique : l’apprenant manipule un PC simulé, suit un parcours progressif et valide ses acquis en autonomie.

La V10 intègre le second questionnaire : **personnage toujours à droite, consignes étape par étape, préférence pour une voix masculine, démonstrations à la demande, SMS frauduleux, entraînements de reprise plus complets, révisions, badges et fichiers conservés dans le bureau libre**.

**Livraison :** HTML, CSS et JavaScript séparés, images et icônes incluses. Aucune compilation ni installation de dépendances n’est nécessaire.

## Version optimisée

Les 15 images matricielles (logo, 12 portraits et 2 illustrations du guide) sont livrées au format **WebP sans perte** pour réduire le poids du projet. Les dimensions, le cadrage, les pixels et la transparence sont conservés. Les références du site ont été mises à jour ; les illustrations vectorielles SVG et les fonctionnalités restent inchangées. Les mentions de PNG dans les prompts documentent la création initiale des images.

## Démarrer

1. Extraire entièrement le ZIP et conserver les fichiers dans le même dossier.
2. Ouvrir `index.html` dans un navigateur de bureau récent.
3. Choisir l’un des 12 portraits, puis le tutoiement ou le vouvoiement.
4. Faire le test pratique de départ ou choisir de l’ignorer.
5. Depuis le parcours, lancer l’activité présentée par le personnage.
6. Activer le son si le navigateur le demande. La consigne écrite reste toujours disponible.

Pour un usage régulier avec une adresse stable, le dossier peut être servi par n’importe quel serveur statique. Exemple local, avec Python installé :

```bash
python3 -m http.server 8000
```

Ouvrir ensuite `http://localhost:8000`. Aucune opération du bureau simulé n’agit sur le véritable système d’exploitation.

## Les 20 choix de la V10

| Choix | Comportement |
|---|---|
| 1. Présenter directement la suite | Sur le parcours, le personnage annonce la prochaine activité et propose de la commencer. |
| 2. Réagir à un geste réalisé pendant la parole | La lecture précédente est interrompue ; un bref « Bien joué » précède la nouvelle consigne. |
| 3. Texte étape par étape | Une seule instruction courante apparaît dans la bulle et évolue avec les gestes. |
| 4. Voix masculine | Préférence pour une voix française masculine reconnue parmi celles disponibles ; choix manuel possible. |
| 5. Consigne concise | La parole porte sur le geste à réaliser, sans ajouter systématiquement une explication. |
| 6. Définition illustrée | Les mots techniques cliquables ouvrent un court texte accompagné d’une illustration SVG. |
| 7. Démonstration après plusieurs erreurs | Après trois erreurs sur le même geste, un bouton propose une courte démonstration séparée du bureau. |
| 8. Aide après 30 secondes | Le personnage fait un geste et affiche « Besoin d’aide », sans parler ni entourer la cible automatiquement. |
| 9. Présence en mission finale | Le personnage reste à droite, neutre ; il lit uniquement l’objectif à la demande. |
| 10. Présence dans le bureau libre | Le personnage répond seulement aux demandes d’aide. |
| 11. Entraînement autour de 5 minutes | Durée indicative affichée ; aucun délai imposé. Les tout premiers gestes peuvent être plus courts. |
| 12. Rejouer avec une difficulté supplémentaire | Les entraînements déjà réussis proposent une situation enrichie du même thème. Les finales conservent leur référentiel de validation. |
| 13. Révisions après quelques jours | Après trois jours, une révision est proposée dans l’application à partir des réussites enregistrées. |
| 14. SMS de colis ou d’amende | L’application Messages permet d’examiner un SMS de colis ; une situation de fausse amende est également disponible. |
| 15. Reprise d’une activité interrompue | L’activité repart du début avec un bureau initial propre. |
| 16. Fichiers du bureau libre conservés | Les créations, modifications enregistrées, déplacements et suppressions sont mémorisés automatiquement dans ce navigateur. |
| 17. Objectif quotidien | Une activité par jour par défaut, avec possibilité de continuer. |
| 18. Badges | Un badge correspond à une compétence validée, sans correction en attente. |
| 19. Récapitulatif des acquis | Le profil présente les badges, leur détail, les compétences et les bilans de finale. |
| 20. Structures | La vue commence par les compétences d’un apprenant à la fois ; le POC présente les données du profil local. |

## Le personnage reste à droite

Le parcours, le catalogue, les offres, le profil et les paramètres disposent d’une colonne droite fixe. Le contenu principal peut défiler sans déplacer le personnage.

Pendant une activité, le bureau et le guide occupent deux colonnes distinctes. Le guide ne recouvre pas les commandes. Sa colonne peut se réduire pendant les manipulations, mais le personnage reste visible. La réduction attend la fin du geste pour ne pas déplacer une cible entre deux clics ou pendant un glisser-déposer.

Le panneau reste à droite sur une fenêtre étroite. L’application reste conçue en priorité pour un ordinateur avec souris et clavier. Les petits écrans réduisent fortement l’espace de travail disponible.

### Entraînement : une consigne à la fois

Exemple : pour ouvrir un téléchargement, le personnage indique successivement l’Explorateur, le dossier Téléchargements et le document à ouvrir. Il attend chaque geste avant de passer à la suite.

- **Réécouter** lit la consigne courante.
- **Montrer où cliquer** affiche un repère, uniquement à la demande.
- Les **mots soulignés** ouvrent leur définition et une illustration.
- Après trois erreurs sur le même geste, **Voir la démonstration** montre un exemple animé. L’exemple ne clique pas dans le bureau réel de l’exercice et ne valide aucune étape.
- Après trente secondes sans action, le personnage propose silencieusement son aide. L’utilisateur peut l’accepter ou continuer seul.
- La voix peut être coupée sans faire disparaître le personnage.

Les consignes sont produites par des règles locales qui examinent les fenêtres, les dossiers et les gestes effectués. Le prototype n’est pas connecté à un service de conversation générative.

### Voix masculine et animation

Le moteur vocal cherche une voix française masculine parmi celles effectivement exposées par le navigateur. Les noms reconnus comprennent notamment Paul, Henri, Claude et Guillaume lorsqu’ils sont proposés par le système. Un sélecteur permet de choisir une autre voix disponible.

La lecture conserve une vitesse fixe de `0.82`. Le personnage anime sa bouche pendant la parole et accompagne les messages de mouvements de bras et d’expressions. Les préférences de réduction des animations sont respectées. Il n’y a pas de synchronisation phonémique précise ni de piste enregistrée en studio.

**Le timbre dépend du navigateur et des voix installées.** L’API ne fournit pas de propriété indiquant le genre d’une voix. Si aucune voix masculine française reconnue n’est disponible, le guide utilise une voix française disponible et laisse le choix manuel. En cas d’absence ou de blocage de la synthèse, les consignes restent lisibles et les activités fonctionnent. Certaines voix du système peuvent utiliser un service distant.

Le navigateur peut exiger un clic avant la première lecture. Le bouton **Activer le son** permet de la déclencher. Une nouvelle consigne annule la lecture devenue obsolète ; les phrases ne s’accumulent pas dans une file d’attente.

## Parcours et progression

Le catalogue comporte **13 compétences et 65 activités** : quatre entraînements puis une mission finale par thème. Soixante activités utilisent le PC simulé ; cinq activités Smartphone conservent leur simulateur spécifique. Les entraînements de reprise enrichissent ces activités sans ajouter une nouvelle pastille au parcours.

La carte verticale sinueuse montre principalement le thème courant. Le catalogue et la navigation entre les thèmes restent disponibles. Les prérequis et les limites des offres sont appliqués.

### Éclairs, XP et flammes

- **Découverte :** sept compétences, 35 activités et cinq éclairs par jour.
- **Premium :** les six compétences supplémentaires, soit 30 activités, une énergie illimitée et le bureau libre.
- Un lancement normal, y compris un rejeu ou une révision espacée, consomme un éclair en Découverte.
- Recommencer l’activité déjà ouverte ne consomme pas un second éclair.
- Les corrections en attente, les aperçus et le test de départ sont gratuits en énergie.
- La recharge s’effectue au changement de date locale de l’appareil.
- À zéro éclair, l’utilisateur peut attendre le lendemain ou activer Premium démo.
- Une première réussite rapporte 10 XP pour un entraînement et 30 XP pour une finale.
- Rejouer ou réviser ne redonne pas les XP déjà obtenus.

L’objectif quotidien est **une activité réussie**. Les entraînements, reprises et corrections réellement réussis comptent pour cet objectif et les flammes. Les aperçus, le test de départ et le bureau libre ne comptent pas. Une réussite ne peut être comptée deux fois par un double-clic.

### Bravo et passage automatique

La réussite est enregistrée immédiatement. Le message Bravo annonce la suite et l’ouvre après **trois secondes**. Il reste possible de continuer immédiatement, de suspendre la suite, de lire le bilan d’une finale ou de retourner au parcours.

À la fin d’un thème, les corrections en attente reviennent gratuitement. Une correction doit être réussie sans nouvelle erreur pour quitter cette file. Une révision espacée isolée revient au parcours après le message de réussite.

### Révisions et badges

Une activité réussie sans erreur devient éligible à une révision après trois jours. Une carte dans l’application propose un entraînement à reprendre. Les dates sont enregistrées à partir de cette version ; aucune date de pratique antérieure n’est inventée pour un ancien profil. Aucun e-mail ni notification externe n’est envoyé.

Les 52 entraînements disposent chacun d’une seconde situation, plus complète, avec des noms, contenus ou manipulations supplémentaires adaptés au même thème. Cette variante reste stable lors des rejeux suivants ; il ne s’agit pas d’une génération illimitée d’exercices. Les corrections reprennent leur consigne initiale et les finales conservent des critères stables.

Le badge d’un thème apparaît lorsque ses cinq activités sont terminées et qu’il ne reste aucune correction. Le test de départ seul n’attribue pas de badge. Si une compétence nécessite à nouveau une correction, elle est présentée comme à consolider jusqu’à une nouvelle réussite.

Les badges du profil donnent accès au détail des compétences. Les bilans des finales présentent les gestes observés et les points à revoir. Ce récapitulatif reste dans le profil ; aucun export PDF automatique n’est ajouté.

## Missions finales et test de départ

La finale se fait en autonomie. Le personnage reste à droite mais ne donne ni instruction de geste, ni définition, ni repère, ni démonstration, ni proposition d’aide après inactivité. Il peut **lire l’objectif sur demande**. Les commandes des applications restent toutes disponibles pour ne pas suggérer la réponse par leur filtrage.

Les erreurs de finale affichent un retour neutre sans révéler la solution. Le bilan est présenté après l’essai. La règle reste identique en correction, en aperçu et pendant le test pratique.

Le test de départ facultatif propose quatre essais : Ordinateur, Souris, Clavier et Raccourcis. Il ne consomme pas d’éclair et ne donne pas d’XP. Ses résultats orientent vers un point de départ ; ils ne remplissent pas artificiellement les activités et ne valent pas validation finale. Les essais peuvent être passés et le test interrompu.

Une activité du parcours quittée avant sa réussite repart intégralement du début lors de son prochain lancement. L’éclair du premier lancement n’est pas remboursé. Les réussites déjà enregistrées restent acquises.

## Bureau simulé et applications

Le bureau reprend les usages familiers d’un PC Windows : Démarrer, barre des tâches, fenêtres déplaçables, réduction, agrandissement, fermeture et double-clic. Il s’agit d’un environnement pédagogique original ; ce n’est pas le véritable Windows de l’utilisateur.

| Application | Gestes disponibles |
|---|---|
| Navigateur | Adresse, recherche dans le corpus, onglets, historique, favoris et téléchargement simulé. |
| Explorateur | Dossiers, recherche, ouverture, renommage, déplacement, création, copie, corbeille et restauration. |
| Bloc-notes | Saisie, sélection, copier/coller, annulation, titre, gras, alignement, listes et enregistrement. |
| Messagerie | Lecture, expéditeur, lien, rédaction, réponse, pièce jointe, envoi simulé, archives et signalement. |
| Messages | Conversations SMS, détails de l’expéditeur, inspection de l’adresse, signalement et archivage. |
| Paramètres | Système, mises à jour, sécurité et confidentialité simulées. |
| Tableur | Cellules, formules simples et enregistrement d’un classeur. |
| Flux de données | Nœuds, connexions dirigées, exécution du trajet et retours d’erreur. |

Les commandes apparaissent progressivement dans les premiers entraînements. Les finales, le test de départ et le bureau libre disposent de toutes les commandes. La visibilité dépend du thème et du niveau, pas de la réponse à l’étape courante.

## Bureau libre Premium : fichiers conservés

Le bureau libre permet de pratiquer sans mission, sans score et sans éclair. Le personnage n’intervient que lorsqu’on lui demande de l’aide.

Les fichiers créés ou modifiés avec **Enregistrer** sont conservés automatiquement entre les visites. Leur titre, contenu, mise en forme, emplacement, renommage et passage dans la corbeille sont mémorisés. Les téléchargements et les classeurs enregistrés sont aussi conservés. Une saisie qui n’a pas encore été enregistrée dans un fichier reste un brouillon de la visite en cours.

Le stockage est séparé de celui des activités : un fichier libre ne modifie pas la réponse d’une mission. Le bouton **Réinitialiser le bureau** efface volontairement ce bureau après confirmation. Réinitialiser le profil et la progression ne supprime pas ces fichiers.

La conservation utilise ce navigateur, à cette adresse ou à cet emplacement. Elle ne synchronise pas plusieurs appareils. La navigation privée, l’effacement des données du navigateur ou un changement d’adresse peuvent empêcher de retrouver les fichiers. Le comportement de stockage d’une page ouverte directement avec `file:` dépend du navigateur ; une adresse statique stable est préférable pour un usage prolongé. Si une écriture échoue, un message l’indique ; une sauvegarde précédente illisible n’est pas écrasée silencieusement.

## Arnaques et sécurité numérique

Le thème Cybersécurité comprend un avis de livraison par e-mail, une alerte bancaire à vérifier par une adresse connue, **un SMS de colis**, une facture inattendue et une finale mêlant demande de remboursement frauduleuse et confirmation légitime.

Dans Messages, l’apprenant ouvre le SMS, consulte les détails de l’expéditeur, examine l’adresse **sans l’ouvrir**, puis signale la demande suspecte. Le corpus contient également un SMS d’amende et une conversation ordinaire pour travailler la distinction entre les situations.

Les messages et adresses sont fictifs. Les boutons ne déclenchent aucun paiement, aucun SMS et aucun signalement réel. Les textes sont reformulés à partir des références de Cybermalveillance.gouv.fr, décrites dans `SECURITE_PEDAGOGIQUE.md`.

## Trois offres et espace Structures

Les offres restent **Découverte, Premium et Structures**. « Pro » désigne Premium dans ce prototype. Les boutons Premium activent uniquement une démonstration ; aucun paiement n’est traité.

La vue Structures commence par l’identité et les compétences **d’un apprenant à la fois**. Dans ce POC, il s’agit du profil enregistré dans le navigateur. Les acquis, points à revoir et bilans sont réels au regard de ses manipulations enregistrées. Il n’y a pas de faux groupe d’apprenants ni de données serveur.

Les comptes, paiements, classes, invitations, synchronisation entre appareils et gestion des accès devront être développés pour une mise en production. Les contrôles locaux de ce POC ne constituent pas une protection commerciale des contenus payants.

## Organisation du dossier

- `index.html` : point d’entrée.
- `css/` : interface, parcours, applications, guide et adaptations V10.
- `js/` : état, énergie, parcours, activités, variantes, PC, guide, voix et stockage du bureau libre.
- `assets/` : logo, 12 portraits, personnage et icônes locales.
- `PARCOURS_PC.md` : inventaire des scénarios destiné au concepteur/formateur, hors interface apprenant.
- `SECURITE_PEDAGOGIQUE.md` : principes, situations et sources de sécurité.
- `ATTRIBUTIONS.md` : sources et licences des actifs.
- `RECETTE.md` : vérifications de cette version et leurs limites.
- `RECETTE_HISTORIQUE.md` : contrôles documentés des versions précédentes.

## Références techniques

- [MDN — SpeechSynthesisVoice](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice) : voix disponibles et propriétés exposées.
- [Microsoft — Langues et voix prises en charge](https://support.microsoft.com/en-gb/accessibility/windows/narrator/appendix-a-supported-languages-and-voices?nochrome=true) : noms des voix françaises masculines.
- [MDN — localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) : persistance par navigateur et limites des pages `file:`.

Version réalisée le 27 novembre 2026.
