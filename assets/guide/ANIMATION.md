# Personnage animé — V9

## Ressources

- `guide-ressource.webp` : illustration originale conservée, également utilisée en secours si la base animée ne peut pas être chargée.
- `mascot-body.webp` : base locale transparente, 1 254 × 1 254 pixels, RGBA. Même personnage, même pose et mêmes proportions ; les traits peints du visage ont été effacés par édition d’image.
- `../../js/pc-mascot.js` : illustration du visage en SVG superposée à la base et contrôleur d’animation.
- `../../css/pc-mascot.css` : respiration, clignements, mouvements de bouche et petites réactions.

Les yeux, sourcils et bouches sont des éléments séparés. Le personnage peut donc cligner des yeux ou parler sans simplement déplacer une image figée. Les repères SVG utilisent le même canevas de 1 254 pixels que l’image WebP. Aucun fond opaque n’est ajouté, y compris à l’intérieur de l’ouverture circulaire de la main.

## Utilisation

Charger le CSS et le JavaScript, puis placer un élément hôte dans le document. Sa largeur règle la taille du personnage.

```js
const mascot = PC_MASCOT.create(host);
mascot.setState('idle');       // Respiration légère et clignements espacés.
mascot.setState('speaking');   // Mouvement indépendant de la bouche.
mascot.setState('happy');      // Sourire et petite réaction de réussite.
mascot.setState('attention');  // Sourcil et légère inclinaison.
mascot.destroy();              // Nettoyage complet lors d’un changement d’écran.
```

Une seule instance peut être active : créer la suivante détruit automatiquement la précédente. Le module n’émet aucun son et ne déclenche aucune action pédagogique. L’application lui transmet l’état `speaking` pendant la lecture vocale et rétablit ensuite l’état de repos.

Les clignements sont espacés de façon variable, avec quelques doubles clignements. Les mouvements s’arrêtent quand le personnage sort de l’écran ou que l’onglet est masqué. `prefers-reduced-motion` et la classe `body.no-motion` désactivent les animations. La destruction annule les temporisateurs, débranche les observateurs et les événements.

La bouche suit un rythme visuel pendant la parole ; il ne s’agit pas d’une synchronisation phonémique des lèvres. Le corps garde un mouvement léger ; les deux bras possèdent désormais des gestes indépendants, plus expressifs pendant la parole, l’accueil, la proposition d’aide et la réussite. Les illustrations d’accueil peuvent continuer à utiliser l’illustration d’origine, livrée en WebP sans perte.

## Gestes ajoutés en V9

Les bras gauche et droit sont isolés à l’affichage par des masques et des découpes SVG appliqués à l’image existante. Chaque couche tourne autour de son épaule, sans entraîner le visage ou l’autre bras. Une petite continuité de couleur est dessinée sous l’articulation gauche. Aucun nouveau bitmap n’est nécessaire et les pixels de l’image source restent inchangés.

Les états `speaking`, `attention` et `happy` déclenchent des gestes différents. Les mouvements restent purement visuels : ils n’indiquent jamais une cible pendant une finale et ne réalisent aucune action à la place de l’apprenant. Les préférences de réduction des mouvements s’appliquent aussi aux bras.

## Création de la base

Édition réalisée avec l’outil intégré de génération d’images, à partir de `guide-ressource.png` inspecté au préalable. Lors de la création initiale, le PNG retenu a été copié sans retouche ni conversion. Transparence réelle vérifiée, avec une plage alpha de 0 à 255. Dans cette livraison optimisée, les deux PNG du guide sont remplacés par leurs équivalents WebP sans perte, avec les mêmes dimensions, pixels et transparence. Les prompts de création ci-dessous restent inchangés.

### Prompt utilisé

```text
Use case: precise-object-edit.
Asset type: transparent character base for a website mascot with a separately animated face.
Input Image 1 is the edit target. Preserve this exact orange hand-shaped mascot, its full body, three raised fingers, round finger/thumb opening, outer silhouette, limbs, small hands, shoes, position, proportions, comic texture, warm shading and composition. Change ONLY the facial features painted on the lower left palm: remove both eyes, eye highlights, both eyebrows, the smiling mouth, mouth-corner strokes and cheek marks. Fill those removed facial strokes seamlessly with the surrounding orange palm texture and shading. The face area must become completely blank orange without any residual eyes, mouth, brows, nose, dimples or cheek lines. Do not remove or reshape the circular opening on the right side of the hand; it is part of the logo and must remain transparent. Do not change any anatomy, hand pose, shading outside the erased strokes, raised gesture or shoes. Keep the entire canvas and character scale the same as the source. Truly transparent background with clean alpha, including the inner hand opening. No text, no border, no extra objects.
```

## Vérification

Contrôles V8 dans Chromium : mouvement de bouche mesuré entre deux instants, clignement puis réouverture des yeux, état heureux, deux préférences de réduction des animations, remplacement d’une instance et nettoyage à la destruction. Aucune erreur JavaScript relevée. Les captures de recette restent hors du livrable.


Les contrôles V9 vérifient la présence de deux couches de bras, un changement effectif de transformation du bras pendant la parole, et zéro animation active avec la préférence de mouvements réduits. La voix a été simulée pour contrôler les événements ; aucun son réel n’a été évalué.
