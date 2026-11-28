// Chaque compétence comporte quatre ateliers distincts, puis une mission complète.
const task=(title,info,kind,config)=>({title,info,kind,config});
const seq=(title,info,steps)=>task(title,info,'sequence',{steps});
const field=(title,info,fields,button='Valider')=>task(title,info,'fields',{fields,button});
const f=(label,value,placeholder='')=>({label,value,placeholder});
const type=(title,info,text)=>task(title,info,'typing',{text});
const drag=(title,info,items,dest)=>task(title,info,'drag',{items,dest});
const final=kind=>({kind:'legacy',legacy:kind});
const lessons=[
{id:'computer',name:'Ordinateur',icon:'monitor',group:0,activities:[
seq('Ouvrir une application','Sur le bureau fictif, ouvrez le bloc-notes.',[['Bureau','Bloc-notes','Corbeille','Photos']]),
seq('Changer de fenêtre','Ouvrez Documents puis réduisez la fenêtre à l’aide du bouton Réduire.',[['Bureau','Documents','Paramètres','Corbeille'],['Fenêtre Documents','Réduire','Fermer','Agrandir']]),
seq('Retrouver un fichier','Ouvrez Téléchargements, puis le fichier Guide.pdf.',[['Explorateur','Téléchargements','Images','Musique'],['Téléchargements','Guide.pdf','Photo.jpg','Notes.txt']]),
seq('Éteindre correctement','Ouvrez le menu Démarrer, accédez à Marche/Arrêt et choisissez Arrêter.',[['Barre des tâches','Démarrer','Horloge','Wi-Fi'],['Menu Démarrer','Marche/Arrêt','Documents','Recherche'],['Alimentation','Arrêter','Mettre en veille','Redémarrer']]),final('desktop')]},
{id:'mouse',name:'Souris',icon:'mouse',group:0,activities:[
task('Cliquer avec précision','Cliquez sur les cinq cibles qui apparaissent dans l’espace de pratique.','targets',{}),
task('Double-cliquer','Double-cliquez sur chacun des trois dossiers pour les ouvrir. Sur écran tactile, touchez deux fois rapidement.','double',{}),
task('Utiliser le menu contextuel','Faites un clic droit sur le fichier Notes.txt (ou utilisez le bouton tactile), puis choisissez Renommer.','context',{}),
final('scroll'),final('mouse')]},
{id:'keyboard',name:'Clavier',icon:'keyboard',group:0,activities:[
type('Les lettres et les espaces','Recopiez les mots en respectant les espaces.','bonjour tout le monde'),
type('Les majuscules','Saisissez le texte avec ses majuscules.','Paris et Rouen'),
type('Les chiffres et la ponctuation','Saisissez la date et l’heure affichées.','27/11/2026 - 14:30'),
task('Corriger un texte','Corrigez les deux erreurs dans le texte existant.','edit',{start:'Bonjor, je suis pré.',text:'Bonjour, je suis prêt.'}),final('typing')]},
{id:'shortcuts',name:'Raccourcis',icon:'keyboard',group:0,activities:[
task('Tout sélectionner','Dans le champ texte, sélectionnez tout avec Ctrl+A (Cmd+A sur Mac).','shortcut',{key:'a'}),
task('Copier','Sélectionnez la phrase, puis copiez-la avec Ctrl+C ou le bouton Copier.','shortcut',{key:'c'}),
task('Coller','Copiez le texte source puis collez-le dans la destination.','shortcut',{key:'v'}),
task('Annuler une modification','Tapez un caractère en plus, puis annulez votre modification avec Ctrl+Z.','shortcut',{key:'z'}),final('copy')]},
{id:'internet',name:'Internet',icon:'globe',group:0,activities:[
field('Saisir une adresse','Dans la barre d’adresse du navigateur fictif, ouvrez https://mairie.exemple.fr.',[f('Adresse','https://mairie.exemple.fr','https://')],'Ouvrir'),
seq('Ouvrir un onglet','Créez un nouvel onglet, puis revenez au premier.',[['Navigateur · Onglet 1','Nouvel onglet','Fermer','Actualiser'],['Navigateur · Onglet 2','Onglet 1','Onglet 3','Fermer']]),
seq('Revenir en arrière','Ouvrez la page Horaires puis revenez à l’accueil avec Précédent.',[['Site de la mairie','Horaires','Contact','Actualités'],['Horaires','Précédent','Actualiser','Fermer']]),
seq('Ajouter un favori','Ouvrez la page de la bibliothèque puis ajoutez-la à vos favoris.',[['Résultats de recherche','Bibliothèque municipale','Annonce sponsorisée','Offre de cadeaux'],['Bibliothèque municipale','Ajouter aux favoris','Télécharger','Fermer']]),final('browser')]},
{id:'security',name:'Sécurité',icon:'shield',group:0,activities:[
seq('Verrouiller son ordinateur','Vous quittez votre bureau : ouvrez le menu utilisateur et verrouillez l’écran.',[['Bureau','Compte utilisateur','Documents','Corbeille'],['Compte utilisateur','Verrouiller','Changer de photo','Se déconnecter']]),
seq('Installer une mise à jour','Ouvrez les paramètres, recherchez les mises à jour et installez celle disponible.',[['Paramètres','Mises à jour','Affichage','Son'],['Mises à jour','Rechercher','Ignorer','Fermer'],['Mise à jour disponible','Installer','Annuler','Plus tard']]),
seq('Activer la double authentification','Dans le compte fictif, activez la vérification en deux étapes.',[['Compte','Sécurité','Apparence','Notifications'],['Sécurité','Vérification en deux étapes','Changer de nom','Historique'],['Vérification','Activer','Désactiver','Annuler']]),
seq('Contrôler les permissions','Une application de calcul demande votre position. Ouvrez les permissions et refusez la localisation.',[['Application Calcul','Permissions','Thème','À propos'],['Permissions de localisation','Refuser','Toujours autoriser','Partager']]),final('password')]},
{id:'phone',name:'Smartphone',icon:'phone',group:0,activities:[
seq('Régler la luminosité','Ouvrez Réglages puis Affichage et choisissez une luminosité de 50 %.',[['Accueil','Réglages','Photos','Messages'],['Réglages','Affichage','Batterie','Wi-Fi'],['Affichage','50 %','100 %','0 %']]),
field('Enregistrer un contact','Créez le contact Alex avec le numéro fictif 0600000000.',[f('Nom','Alex'),f('Téléphone','0600000000')],'Enregistrer'),
field('Envoyer un SMS','Écrivez à Alex le message exact « Je suis arrivé. ».',[f('Destinataire','Alex'),f('Message','Je suis arrivé.')],'Envoyer'),
seq('Retrouver une photo','Ouvrez Photos, choisissez l’album Vacances et ouvrez Plage.jpg.',[['Accueil','Photos','Téléphone','Horloge'],['Photos','Vacances','Captures','Favoris'],['Vacances','Plage.jpg','Forêt.jpg','Ville.jpg']]),final('phone')]},
{id:'email',name:'Messagerie',icon:'mail',group:1,activities:[
field('Rédiger un premier e-mail','Envoyez à contact@exemple.fr un message d’objet Bonjour et de texte « Bonjour, je vous remercie. ».',[f('À','contact@exemple.fr'),f('Objet','Bonjour'),f('Message','Bonjour, je vous remercie.')],'Envoyer'),
seq('Répondre à un message','Ouvrez l’e-mail Rendez-vous et choisissez Répondre (pas Transférer).',[['Boîte de réception','Rendez-vous','Publicité','Newsletter'],['Rendez-vous','Répondre','Transférer','Supprimer']]),
seq('Ajouter une pièce jointe','Dans le nouveau message, joignez le document Justificatif.pdf.',[['Nouveau message','Joindre un fichier','Envoyer','Supprimer'],['Sélecteur de fichiers','Justificatif.pdf','Vacances.jpg','Notes.txt']]),
seq('Classer ses e-mails','Sélectionnez le message Confirmation et déplacez-le dans le dossier Archives.',[['Boîte de réception','Confirmation','Publicité','Brouillon'],['Message sélectionné','Déplacer','Répondre','Supprimer'],['Dossiers','Archives','Indésirables','Corbeille']]),final('mail')]},
{id:'files',name:'Fichiers',icon:'folder',group:1,activities:[
field('Créer un dossier','Créez un nouveau dossier nommé Documents 2026.',[f('Nom du nouveau dossier','Documents 2026')],'Créer'),
field('Renommer un document','Le document scan.pdf doit devenir Assurance.pdf.',[f('Nouveau nom','Assurance.pdf','scan.pdf')],'Renommer'),
drag('Ranger les documents','Déplacez les trois fichiers dans le dossier Administratif.',['Contrat.pdf','Identité.pdf','Attestation.pdf'],'Administratif'),
seq('Restaurer un fichier','Ouvrez la Corbeille, sélectionnez Notes.txt et restaurez-le.',[['Bureau','Corbeille','Documents','Photos'],['Corbeille','Notes.txt','Ancien.jpg','Archive.zip'],['Notes.txt','Restaurer','Supprimer définitivement','Annuler']]),final('files')]},
{id:'scam',name:'Cybersécurité',icon:'shield',group:1,activities:[
seq('Inspecter un expéditeur','Ouvrez le message Colis urgent, affichez son expéditeur et signalez-le comme indésirable.',[['Messagerie','Colis urgent','Message de famille','Bibliothèque'],['Colis urgent','Afficher expéditeur','Ouvrir le lien','Répondre'],['Expéditeur inconnu : colis@alerte.exemple.fr','Signaler','Payer','Transférer']]),
seq('Vérifier une adresse web','Vous recevez un faux message de banque. Fermez le lien suspect puis ouvrez vous-même l’adresse connue banque.exemple.fr.',[['Alerte fictive','Fermer le lien','Saisir mon code','Payer'],['Navigateur','banque.exemple.fr','banque-cadeau.exemple.fr','alerte-paiement.exemple.fr']]),
seq('Refuser une demande abusive','Un inconnu demande le code SMS de votre compte. Bloquez son numéro.',[['Messages','Message inconnu','Contacts','Photos'],['Demande de code SMS','Bloquer le numéro','Partager le code','Répondre avec le code']]),
seq('Vérifier avant de payer','Un vendeur demande un paiement hors plateforme. Fermez la conversation et signalez-la.',[['Conversation vendeur','Fermer','Payer','Partager ma carte'],['Options de conversation','Signaler','Supprimer mon compte','Envoyer un code']]),final('scam')]},
{id:'word',name:'Documents',icon:'book',group:1,activities:[
field('Créer un document','Saisissez le titre Lettre et le texte « Madame, Monsieur, ».',[f('Titre','Lettre'),f('Texte','Madame, Monsieur,')],'Créer'),
task('Mettre un titre en forme','Sélectionnez le titre et appliquez le gras et le centrage.','format',{}),
seq('Créer une liste','Dans le traitement de texte, activez une liste à puces puis insérez un élément.',[['Barre d’outils','Liste à puces','Imprimer','Couleur'],['Liste à puces','Ajouter un élément','Fermer','Supprimer']]),
field('Enregistrer sous','Enregistrez le document avec le nom Lettre.txt.',[f('Nom du fichier','Lettre.txt')],'Enregistrer'),final('word')]},
{id:'excel',name:'Tableur',icon:'sheet',group:1,activities:[
task('Remplir des cellules','Saisissez 12 en B2 et 8 en B3.','grid',{a:'12',b:'8',mode:'input'}),
task('Faire une addition','Dans B4, saisissez =B2+B3 pour additionner 12 et 8.','grid',{a:'12',b:'8',mode:'sum'}),
task('Calculer une différence','Dans B4, saisissez =B2-B3 pour soustraire 25 à 100.','grid',{a:'100',b:'25',mode:'sub'}),
task('Calculer une moyenne','Dans B4, saisissez =MOYENNE(B2:B3) pour obtenir la moyenne de 10 et 20.','grid',{a:'10',b:'20',mode:'avg'}),final('sheet')]},
{id:'flow',name:'Flux de données',icon:'flow',group:1,activities:[
task('Transmettre une requête','Connectez l’ordinateur au serveur, puis lancez la simulation.','connect',{nodes:['Ordinateur','Serveur','Imprimante'],order:[0,1]}),
task('Enregistrer une information','Connectez le serveur à la base de données.','connect',{nodes:['Serveur','Base de données','Clavier'],order:[0,1]}),
task('Recevoir une réponse','Connectez la base au serveur, puis le serveur à l’écran.','connect',{nodes:['Écran','Serveur','Base de données','Imprimante'],order:[2,1,0]}),
task('Construire un flux complet','Connectez le smartphone au serveur, le serveur à la base et la base au tableau de bord.','connect',{nodes:['Tableau de bord','Base de données','Smartphone','Serveur'],order:[2,3,1,0]}),final('flow')]}
];
function activityMeta(l,i){const scenario=window.PC_SCENARIOS?.get(l.id,i);if(scenario)return {kind:'pc',title:scenario.title,info:scenario.info,why:scenario.finalMessage,scenario};const a=l.activities[i];return a.kind==='legacy'?{...a,...activities[a.legacy]}:a}
