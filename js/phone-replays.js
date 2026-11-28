// The smartphone's four training tasks also have a distinct, slightly richer replay.
function phoneReplayActivity(lesson,index,base){
 if(lesson.id!=='phone'||index===4)return null;
 const variants=[
  seq('Préparer l’écran pour la lecture','Dans Réglages, ouvrez Affichage, choisissez 65 % de luminosité, puis activez le confort visuel.',[
   ['Accueil','Réglages','Photos','Messages'],['Réglages','Affichage','Batterie','Wi-Fi'],
   ['Affichage','65 %','50 %','100 %'],['Confort visuel','Activer','Désactiver','Retour']
  ]),
  field('Enregistrer un contact complet','Créez le contact Camille Martin avec le numéro fictif 0600000001 et l’adresse camille@example.org.',[
   f('Prénom','Camille'),f('Nom','Martin'),f('Téléphone','0600000001'),f('Adresse e-mail','camille@example.org')
  ],'Enregistrer'),
  field('Confirmer un rendez-vous par SMS','Écrivez à Camille Martin : « Bonjour Camille, je serai là à 14 h. À bientôt ! ».',[
   f('Destinataire','Camille Martin'),f('Message','Bonjour Camille, je serai là à 14 h. À bientôt !')
  ],'Envoyer'),
  seq('Retrouver et marquer une photo','Dans Photos, ouvrez l’album Famille, ouvrez Anniversaire.jpg, puis ajoutez cette photo aux favoris.',[
   ['Accueil','Photos','Téléphone','Horloge'],['Photos','Famille','Vacances','Captures'],
   ['Famille','Anniversaire.jpg','Repas.jpg','Jardin.jpg'],['Anniversaire.jpg','Ajouter aux favoris','Supprimer','Partager']
  ])
 ];
 return {...base,...variants[index],replay:true};
}
