# Sources, illustrations et références — V9

Les icônes fonctionnelles de l’interface proviennent du dépôt officiel [Remix Icon](https://github.com/Remix-Design/RemixIcon), publié par Remix Design.

- Site : https://remixicon.com/
- Révision figée : `9fb7967c0a4c09910161192bde99efd3df09f5eb`
- Date de récupération : 27 novembre 2026
- Licence des icônes : **Remix Icon License v1.0** (janvier 2026). Copie complète : `licenses/Remix-Icon-License-v1.0.txt`.
- Les SVG individuels ont été conservés sans modification. Le fichier `assets/icons/remix-symbols.js` en contient une copie pour affichage local sans requête réseau.
- Le manifeste `asset-manifest.json` fournit pour chaque icône le chemin, l’URL source figée, le poids et l’empreinte SHA-256.

Les icônes sont utilisées comme éléments de commande et de repérage du simulateur pédagogique. Elles ne constituent pas une identité de marque. Aucun logo Microsoft, Windows, Google ou Chrome n’est inclus dans ce lot. Le navigateur du POC est une simulation générique.

Le logo de l’association est un élément fourni dans la conversation et ne provient pas de Remix Icon.


## Illustrations V6

Les 12 portraits d’avatar et le personnage guide ont été créés pour ce prototype avec l’outil intégré de génération d’images. Les portraits représentent des personnages fictifs, dans une direction artistique BD semi-réaliste commune. Le guide s’inspire du logo fourni par l’utilisateur ; le logo original est conservé.

Dans cette livraison optimisée, les images PNG d’origine sont remplacées par leurs équivalents WebP sans perte : dimensions, cadrage, pixels et transparence sont conservés. Les prompts et indications de production sont documentés dans `assets/avatars/AVATARS.md` et `assets/guide/GUIDE.md`.

## Personnage animé : base V8 et gestes V9

La base, initialement nommée `assets/guide/mascot-body.png` et livrée ici sous `assets/guide/mascot-body.webp`, a été produite par édition de l’illustration originale avec l’outil intégré de génération d’images. Les traits peints du visage ont été retirés pour accueillir des yeux, sourcils et bouches dessinés en SVG. Le personnage original reste inclus séparément.

Le visage SVG et ses animations CSS/JavaScript ont été créés pour le prototype. Le clignement des yeux et le mouvement de bouche utilisent des éléments distincts. En V9, les deux bras de la même image sont isolés à l’affichage avec des masques et découpes SVG, puis animés indépendamment autour des épaules. Un raccord vectoriel de couleur assure la continuité du bras gauche. Aucun nouveau bitmap n’a été produit ou modifié pour ces gestes V9.

La bouche s’anime pendant l’état de parole signalé par le moteur vocal ; aucun alignement phonémique n’est réalisé. Les réactions, clignements et bras respectent les préférences de réduction des mouvements. La fabrication, les prompts et les états disponibles sont décrits dans `assets/guide/ANIMATION.md`.

## Lecture vocale — historique V9

Le prototype utilise l’API de synthèse vocale du navigateur, sans piste audio préenregistrée. Il interroge les voix disponibles sur l’appareil, privilégie une voix française locale et gère le début, la fin, les erreurs et l’annulation de la lecture. La voix peut dépendre des services proposés par le système et le navigateur. La consigne écrite reste disponible indépendamment de l’audio.

La V9 fixe la vitesse à `0.82` et la hauteur à `1.02`. Le caractère rassurant repose sur les formulations et le rythme de lecture ; le timbre effectif dépend de la voix choisie parmi celles installées. Aucune voix de studio, voix clonée ou piste humaine personnalisée n’est incluse. Les formulations tu/vous et le glossaire sont des contenus locaux du prototype.

Références techniques consultées dans la documentation MDN :

- [SpeechSynthesis.getVoices()](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices) — liste des voix disponibles sur l’appareil.
- [SpeechSynthesisUtterance](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance) — texte, langue, voix et événements de la lecture.
- [SpeechSynthesis.cancel()](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/cancel) — interruption de la lecture et suppression des énoncés en attente.

## Conventions du bureau et références d’interface

Le bureau reprend des conventions d’usage familières de Windows : menu Démarrer, barre des tâches, fenêtres et Explorateur. Il s’agit d’un simulateur pédagogique original, pas de Windows lui-même ni d’un produit Microsoft. Les changements de V9 portent sur ces conventions et sur les niveaux de commandes ; aucun nouvel actif de marque Microsoft n’est ajouté.

- Association et identité de référence : https://www.laressourceit.org/
- Recommandations W3C pour les dialogues, leur focus et la navigation au clavier : https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- Préférences de réduction des animations : https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html

Ces références ont guidé certains choix d’interaction. Le prototype ne fait pas l’objet d’une certification d’accessibilité.


## Références pédagogiques de sécurité

Le parcours Cybersécurité utilise des scénarios originaux et des organismes fictifs. Le contenu pédagogique a été reformulé à partir de sources primaires consultées par l’équipe de réalisation le 27 novembre 2026 :

- [Cybermalveillance.gouv.fr — Hameçonnage : prévention et réaction](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing).
- [Cybermalveillance.gouv.fr — Comment reconnaître un mail de phishing](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/actualites/comment-reconnaitre-un-mail-de-phishing-ou-dhameconnage).

Les messages, domaines, destinataires et fichiers du simulateur ne reproduisent pas de banque ou d’organisme réel. Le document `SECURITE_PEDAGOGIQUE.md` détaille les choix de scénario et leurs limites. Les opérations de signalement et d’archivage restent locales au bureau d’entraînement.

## Données et résultats présentés

Les portraits illustrés sont fictifs. Les résultats du profil et du tableau Structures proviennent, eux, des activités enregistrées dans le navigateur de l’utilisateur. Aucun résultat d’apprenant fictif n’est présenté comme une donnée réelle. Le tableau reste un prototype local et ne représente pas un service multi-comptes connecté.


## Ajouts V10

- Les illustrations SVG du glossaire, l’aperçu animé des gestes et l’icône `lrit-messages` de l’application Messages sont des créations vectorielles originales du prototype. Aucun nouvel avatar bitmap n’est généré pour cette version.
- Le personnage, ses portraits et ses bras animés reprennent les actifs déjà documentés ci-dessus.
- La préférence de voix masculine se fonde sur des noms de voix françaises documentés par [Microsoft](https://support.microsoft.com/en-gb/accessibility/windows/narrator/appendix-a-supported-languages-and-voices?nochrome=true), uniquement lorsqu’ils apparaissent parmi les voix réellement proposées par le navigateur. Le choix reste modifiable. L’interface [SpeechSynthesisVoice](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice) ne fournit pas de champ de genre.
- Les scénarios SMS sont des reformulations originales inspirées de [Cybermalveillance.gouv.fr — Hameçonnage par SMS](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/actualites/smishing-hameconnage-sms), consulté le 27 novembre 2026. Les noms, conversations, numéros masqués et adresses en `.invalid` sont fictifs.
- La persistance des fichiers libres utilise le stockage local du navigateur, selon les propriétés et limites documentées par [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).

En V10, la vitesse reste à `0.82` et la hauteur native est à `1.0`. Les tests du moteur vocal décrits dans `RECETTE.md` n’attestent pas d’une écoute audio sur le poste de l’utilisateur.
