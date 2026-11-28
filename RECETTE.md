# Vérifications de la V10

Date : 27 novembre 2026.

Cette recette concerne la V10 livrée. Les contrôles des versions antérieures sont conservés séparément dans `RECETTE_HISTORIQUE.md`.

## Résultat observé

**96 groupes de vérification fonctionnelle réussis dans dix suites ciblées, sans erreur JavaScript observée.** À cela s’ajoutent l’analyse syntaxique des 30 fichiers JavaScript du dossier `js`, le contrôle des ressources HTML/CSS locales et les vérifications de l’archive.

Les tests ont été réalisés dans Chromium automatisé, principalement à 1280 × 720, 1440 × 900 et 1600 × 1000. Des contrôles de disposition ont également été effectués à 1024, 768 et 390 pixels de largeur. Les captures ont été inspectées pour le parcours, l’entraînement, la démonstration, la finale et le bureau libre.

| Suite | Groupes réussis | Portée |
|---|---:|---|
| Activités et variantes | 50 | Les 48 variantes PC jouées par les commandes de l’interface, couverture des variantes et SMS de colis. |
| Corrections des variantes | 5 | État réel des protections, mise en forme effective, inspections SMS dans les deux ordres. |
| Guide | 10 | Colonne droite, parole, glossaire, démonstration, finale, délai réel de 30 secondes et animations. |
| Présence du personnage | 4 | Parcours, bureau libre, démonstration visible et lecture de l’objectif. |
| Synthèse native indisponible | 1 | Consigne lisible et exercice utilisable sans voix disponible. |
| Consignes des variantes | 2 | Treize consignes successives du téléchargement et de la pièce jointe, avec cibles exactes. |
| Félicitation après un champ | 2 | « Bien joué » après un champ correctement rempli ; aucune félicitation si le champ reste incorrect. |
| Progression | 6 | Objectif quotidien, révisions, badges, profil, Structures et disposition du parcours. |
| Modes et transitions | 12 | Énergie, placement, corrections, reprise, transition automatique, badge et persistance. |
| Intégration et stockage | 4 | Révision complète depuis le parcours, migration des badges, fichiers et erreurs de stockage. |

## Activités pratiques et variantes

Les 48 variantes PC ont été réalisées avec les boutons, champs, fenêtres, raccourcis et gestes de l’interface jusqu’à leur réussite. Les contrôles comprennent les pièces jointes dans Téléchargements, les formules à montants décimaux, les graphes de données plus longs, les changements de fenêtre, les enregistrements et les gestes de souris.

Les anciens textes des entraînements Clavier ne valident pas leurs nouvelles situations. Les protections doivent être effectivement actives à la fin. Une liste doit conserver son état de mise en forme. Les inspections d’un SMS peuvent être faites dans les deux ordres avant son signalement.

Le scénario SMS a aussi été testé après un signalement prématuré et après un clic sur le faux lien : les erreurs sont récupérables, l’adresse de la page ne change pas et aucune navigation réelle n’est déclenchée.

Le simulateur Smartphone dispose de quatre variantes construites sur ses moteurs existants. La variante Contact a été parcourue jusqu’à la réussite, avec ses quatre champs et sans XP supplémentaire. Les trois autres variantes utilisent les mêmes moteurs de formulaires et de séquences ; elles n’ont pas fait l’objet d’un essai utilisateur distinct dans cette recette.

## Guide à droite, parole et aide

- Le personnage reste à droite du bureau et du parcours. Le document n’acquiert pas de défilement global ; le contenu du parcours conserve son défilement propre.
- Une consigne à la fois suit la situation et la manipulation réelle.
- La lecture en cours est annulée lorsque le bon geste fait avancer la consigne. « Bien joué » précède une seule lecture de la suite, y compris après un champ d’e-mail.
- Les repères n’apparaissent qu’à la demande et n’agissent pas sur le bureau. Examiner le repère d’un lien ne simule pas son survol à la place de l’apprenant.
- Le glossaire ouvre un texte court et une illustration SVG.
- Après trois erreurs sur le même geste, la démonstration est proposée. Son ouverture et sa lecture ne changent ni les événements, ni les fichiers, ni les champs, ni la progression du bureau.
- Le délai de trente secondes a été attendu réellement : le geste et le bouton d’aide apparaissent, sans nouvelle parole et sans repère automatique.
- Les bras et expressions sont animés. Les préférences de réduction des mouvements arrêtent les animations concernées.

### Limite des essais vocaux

Les scénarios de parole utilisent une simulation déclarée des événements de synthèse vocale pour vérifier les interruptions, la sélection d’une voix, les états du personnage, la vitesse et l’absence de phrases obsolètes.

Un essai supplémentaire emploie l’API native de Chromium automatisé : aucune voix n’était installée dans cet environnement. Le prototype affiche correctement l’indisponibilité et laisse les consignes et l’exercice accessibles.

**Le timbre masculin réel, sa qualité sonore et son rendu sur les haut-parleurs n’ont pas été écoutés dans cet environnement.** La préférence se fonde sur les voix effectivement proposées par le navigateur et peut être remplacée dans le sélecteur. Un essai sur le PC cible reste nécessaire pour apprécier le rendu sonore.

## Finales, test de départ et correction

Les treize finales ont été ouvertes dans l’application intégrée. Le personnage reste visible, sans cible, définition, démonstration, liste d’étapes ou lecture automatique. La lecture de l’objectif reste disponible à la demande. Les intitulés des acquis des douze finales PC concordent avec leurs jalons de validation.

Le test de départ a été réalisé avec réussite, saut d’un essai, erreur et interruption. Il ne consomme pas d’énergie et ne modifie pas les XP ou les activités réalisées. Une réussite de placement seule ne donne pas de badge.

Une finale comportant une erreur produit un bilan à revoir. Une correction gratuite propre met à jour le bilan. Ouvrir le bilan suspend la transition et ne déclenche pas tardivement une nouvelle activité.

## Énergie, objectif quotidien et révisions

Une réussite est enregistrée une seule fois. Le double-clic sur Continuer ne débite pas deux éclairs. La transition automatique est vérifiée après trois secondes, y compris lorsque le dernier éclair vient d’être utilisé.

Les reprises et corrections réussies comptent pour l’objectif quotidien sans doubler les XP. Les aperçus, le test de départ et le bureau libre n’ajoutent pas de journée de pratique.

Le seuil de révision à trois jours est vérifié avec des dates contrôlées. Une révision lancée depuis sa carte ouvre réellement la variante, met à jour son historique, quitte la liste des révisions dues et revient au parcours après réussite.

Un badge déjà visible dans un ancien profil n’est pas annoncé comme nouvellement gagné lors de sa première reprise en V10. Aucune date d’obtention historique n’est inventée.

## Fichiers du bureau libre

Vérifications réalisées par les manipulations du bureau :

- création et enregistrement d’un texte ;
- conservation du titre et de la mise en forme ;
- renommage, passage dans la corbeille et restauration ;
- fermeture, réouverture et rechargement de la page ;
- séparation complète des fichiers libres et de ceux d’une activité ;
- absence d’effet sur les XP, l’énergie et les compétences ;
- message d’erreur lors d’un stockage indisponible ou plein ;
- conservation intacte d’une sauvegarde précédente illisible, jusqu’à une réinitialisation explicite.

Des contrôles de sérialisation couvrent également l’isolement du mode, les identifiants dupliqués et le maintien d’une sauvegarde précédente lorsqu’une nouvelle écriture est refusée.

## Limites de la recette

La durée d’environ cinq minutes est une cible de conception ; elle n’a pas été mesurée auprès d’apprenants. Les premiers gestes peuvent être beaucoup plus courts. Aucun délai artificiel n’allonge l’exercice.

Le prototype est conçu pour un ordinateur. Le maintien du personnage à droite sur petite largeur a été contrôlé, mais ne transforme pas ce bureau PC en application mobile native.

Ces vérifications ne constituent ni un audit complet d’accessibilité, ni un test sur toutes les combinaisons de systèmes et navigateurs, ni une validation auprès de seniors. Les comptes, paiements et données Structures partagées ne sont pas connectés à un service de production.
