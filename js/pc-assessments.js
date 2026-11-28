/* Final mission briefs give the required outcome, never the solution or click path. */
(() => {
  'use strict';
  const objectives=Object.freeze({
    computer:'Retrouvez le document Bienvenue.txt dans Documents, consultez-le, puis fermez la fenêtre dans laquelle il s’est ouvert.',
    mouse:'Rangez Contrat.pdf, Identité.pdf et Attestation.pdf dans le dossier Administratif situé dans Documents. Les trois fichiers doivent se trouver dans ce dossier à la fin.',
    keyboard:'Créez un fichier Message.txt contenant exactement : « Bonjour, je découvre le numérique ! ». Respectez les lettres, les accents, les espaces et la ponctuation.',
    shortcuts:'Dans Bloc-notes, dupliquez la phrase « Rendez-vous mardi à 14 h. » par copier-coller pour la faire apparaître deux fois, sur deux lignes. Enregistrez le document sous Rendez-vous.txt.',
    internet:'Effectuez une recherche sur Internet pour trouver les horaires du samedi de la médiathèque sur son site officiel. Conservez cette information dans une note nommée Horaires.txt.',
    security:'Protégez le compte fictif avec un nouveau mot de passe d’au moins 14 caractères, comprenant une lettre et un chiffre, puis activez la vérification en deux étapes. Inventez un mot de passe uniquement pour cet exercice.',
    phone:'Connectez le smartphone au réseau Wi-Fi fictif Maison.',
    email:'Retrouvez d’abord Inscription.pdf dans Documents. Envoyez ensuite ce fichier à accueil@exemple.fr dans un e-mail avec l’objet Inscription et un court message poli.',
    files:'Dans Documents, le fichier scan001.pdf doit devenir Facture.pdf. Créez ensuite un dossier Factures dans Documents et rangez-y cette facture.',
    scam:'Examinez l’identité complète de l’expéditeur et la destination du lien de « Votre remboursement est disponible », puis écartez cette demande sans suivre son lien. Conservez « Confirmation de votre inscription » dans Archives.',
    word:'Préparez un document portant le titre Invitation en gras et un message d’au moins dix caractères. Enregistrez le résultat sous Invitation.txt.',
    excel:'Créez un budget avec 25 en B2 et 15 en B3. B4 doit calculer leur total à l’aide d’une formule. Enregistrez le tableau sous Budget.csv.',
    flow:'Dans Flux de données, construisez puis testez le trajet d’un formulaire envoyé depuis l’ordinateur pour être enregistré dans la base de données. Choisissez les éléments utiles et le sens des connexions.'
  });
  window.PC_ASSESSMENTS=Object.freeze({
    get(lessonId,activity){return objectives[lessonId]||activity?.info||'Réalisez la mission en autonomie.';}
  });
})();
