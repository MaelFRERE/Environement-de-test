/* Outcome descriptions for the final report. Never used as in-mission hints. */
(() => {
  'use strict';
  const finals = Object.freeze({
    computer:['Navigation dans les dossiers','Consultation d’un document','Fermeture d’une application'],
    mouse:['Accès à un dossier','Rangement de plusieurs fichiers'],
    keyboard:['Ouverture d’un éditeur','Saisie précise des lettres, accents et signes','Enregistrement d’un fichier'],
    shortcuts:['Préparation d’un document','Sélection et copie d’un texte','Collage au bon endroit','Enregistrement du résultat'],
    internet:['Ouverture du navigateur','Recherche avec des mots utiles','Choix du site attendu','Repérage de l’information','Création d’une note','Conservation de l’information trouvée'],
    security:['Accès aux réglages de sécurité','Création d’un mot de passe fictif long','Activation d’une seconde protection'],
    phone:['Connexion à un réseau Wi-Fi'],
    email:['Recherche d’un document','Rédaction d’un e-mail','Ajout d’une pièce jointe','Envoi au bon destinataire'],
    files:['Accès aux documents','Renommage d’un fichier','Création d’un dossier','Classement d’un document'],
    scam:['Vérification de l’identité de l’expéditeur','Examen de la destination d’un lien','Signalement d’une demande suspecte','Conservation d’un message utile'],
    word:['Ouverture d’un document','Saisie du titre','Mise en forme du titre','Enregistrement du document'],
    excel:['Ouverture d’un tableau','Saisie des montants','Calcul avec une formule','Enregistrement du budget'],
    flow:['Ouverture de l’atelier de données','Construction et vérification du trajet des données']
  });
  function outcomes(lessonId, index = 4) {
    if (Number(index) === 4 && finals[lessonId]) return [...finals[lessonId]];
    const scenario = window.PC_SCENARIOS?.get(lessonId,Number(index));
    return scenario?.steps.map(step=>step.label) || [...(finals[lessonId] || ['Réalisation de la mission'])];
  }
  function build({lessonId,index=4,progress=[],hadError=false,errors=[],completed=false} = {}) {
    const names=outcomes(lessonId,index), mistakes=new Set();
    for(const entry of errors){
      const step=typeof entry==='number'?entry:entry?.step;
      if(Number.isInteger(step)&&step>=0&&step<names.length)mistakes.add(step);
    }
    const acquired=[],review=[];
    names.forEach((name,n)=>{
      const observed=progress[n]===true || (completed && !progress.length);
      (observed&&!mistakes.has(n)?acquired:review).push(name);
    });
    if(hadError&&!mistakes.size)review.push('Réalisation autonome sans erreur');
    return {lessonId,index:Number(index),acquired,review,completed:!!completed,clean:!!completed&&!hadError&&review.length===0};
  }
  window.PC_COMPETENCIES=Object.freeze({build,outcomes});
})();
