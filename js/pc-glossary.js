/* Local wording and definitions. These helpers never inspect or change an exercise. */
(() => {
  'use strict';
  const escape = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const verbs = {
    'double-cliquez':'double-clique','cliquez':'clique','ouvrez':'ouvre','saisissez':'saisis','écrivez':'écris','renseignez':'renseigne','appuyez':'appuie','maintenez':'maintiens','sélectionnez':'sélectionne','choisissez':'choisis','déplacez':'déplace','consultez':'consulte','tapez':'tape','enregistrez':'enregistre','fermez':'ferme','retrouvez':'retrouve','vérifiez':'vérifie','réessayez':'réessaie','ajoutez':'ajoute','supprimez':'supprime','glissez':'glisse','faites':'fais','entrez':'entre','copiez':'copie','collez':'colle','remplacez':'remplace','changez':'change','revenez':'reviens','allez':'va','prenez':'prends','attendez':'attends','observez':'observe','reprenez':'reprends','envoyez':'envoie','répondez':'réponds','activez':'active','désactivez':'désactive','suivez':'suis','utilisez':'utilise','commencez':'commence','lancez':'lance','continuez':'continue','parcourez':'parcours','essayez':'essaie','lisez':'lis','manipulez':'manipule','réussissez':'réussis','survolez':'survole','montrez-moi':'montre-moi','voulez-vous':'veux-tu','réalisez':'réalise','corrigez':'corrige','validez':'valide','écoutez':'écoute','apprenez':'apprends','relisez':'relis','faites-le':'fais-le','découvrez':'découvre','testez':'teste','rédigez':'rédige','renommez':'renomme','terminez':'termine','repérez':'repère','ignorez':'ignore','touchez':'touche','réglez':'règle','regardez':'regarde','observez':'observe','consultez-le':'consulte-le'
  };
  const upper = (source, target) => source[0] === source[0].toUpperCase() ? target[0].toUpperCase()+target.slice(1) : target;
  function address(text) {
    const value=String(text??'');
    if(typeof s==='undefined'||s.addressMode!=='tu')return value;
    // Quoted labels and text to type are literal learning data; do not rewrite them.
    return value.split(/(«[^»]*»|“[^”]*”|"[^"]*")/g).map(part=>{
      if(/^[«“"]/.test(part))return part;
      return part.replace(/Voulez-vous/g,'Veux-tu').replace(/voulez-vous/g,'veux-tu').replace(/\bVous avez\b/gi,m=>upper(m,'tu as')).replace(/\bVous êtes\b/gi,m=>upper(m,'tu es')).replace(/\bVous pouvez\b/gi,m=>upper(m,'tu peux')).replace(/\bVous allez\b/gi,m=>upper(m,'tu vas')).replace(/\bVous souhaitez\b/gi,m=>upper(m,'tu souhaites')).replace(/\bVous avez réussi\b/gi,m=>upper(m,'tu as réussi')).replace(/\bJe vous\b/gi,m=>upper(m,'je te')).replace(/\bà vous\b/gi,'à toi').replace(/\b(pour|avec|de|chez) vous\b/gi,'$1 toi').replace(/vous-même/gi,'toi-même').replace(/\bVotre (?=(?:mission|consigne|saisie|note|fenêtre|progression|sélection|réponse|voix|connexion|session|touche|souris|messagerie|lettre|ligne|formule|liste|recherche|première|prochaine|boîte)\b)/gi,m=>upper(m,'ta ')).replace(/\bVotre\b/gi,m=>upper(m,'ton')).replace(/\bVos\b/gi,m=>upper(m,'tes')).replace(/\bVous ([\p{L}]+)\b/giu,(match,verb)=>{const form=verbs[verb.toLowerCase()];return form?upper(match,'tu')+' '+(/[sx]$/.test(form)?form:form+'s'):match;}).replace(/\bVous\b/gi,m=>upper(m,'tu')).replace(/[\p{L}]+(?:-[\p{L}]+)?/gu,word=>{const lower=word.toLowerCase();if(verbs[lower])return upper(word,verbs[lower]);const parts=lower.split('-');return parts.length===2&&verbs[parts[0]]&&/^(le|la|les|moi|nous|vous|y|en)$/.test(parts[1])?upper(word,verbs[parts[0]]+'-'+(parts[1]==='vous'?'toi':parts[1])):word;});
    }).join('');
  }
  const definitions={
    navigateur:{label:'Navigateur',text:'Le logiciel qui permet de consulter des sites et de chercher des informations sur Internet. Il possède une barre d’adresse et des onglets.'},
    explorateur:{label:'Explorateur',text:'L’application qui permet de retrouver et de ranger les fichiers et les dossiers de l’ordinateur.'},
    'pièce jointe':{label:'Pièce jointe',text:'Un fichier envoyé avec un e-mail : par exemple une photo ou un document PDF.'},
    dossier:{label:'Dossier',text:'Un emplacement pour regrouper et ranger des fichiers, comme une pochette contenant des documents.'},
    fichier:{label:'Fichier',text:'Un élément enregistré sur l’ordinateur : un texte, une image, une vidéo ou un autre document.'},
    onglet:{label:'Onglet',text:'Une page ouverte à l’intérieur du navigateur. Plusieurs onglets permettent de garder plusieurs pages ouvertes.'},
    'barre d’adresse':{label:'Barre d’adresse',text:'Le champ en haut du navigateur où apparaît l’adresse de la page. On peut y écrire une adresse ou les mots d’une recherche.'},
    téléchargements:{label:'Téléchargements',text:'Le dossier où sont généralement rangés les fichiers récupérés depuis Internet.'},
    télécharger:{label:'Télécharger',text:'Récupérer un fichier depuis Internet pour l’enregistrer sur son appareil.'},
    'double-clic':{label:'Double-clic',text:'Deux clics rapides sur le même élément, sans déplacer la souris entre les deux. Sur le bureau, cela ouvre une application ou un fichier.'},
    'clic droit':{label:'Clic droit',text:'Un clic avec le bouton droit de la souris. Il ouvre souvent un menu de commandes liées à l’élément choisi.'},
    'barre des tâches':{label:'Barre des tâches',text:'La barre située en bas du bureau. Elle permet notamment d’ouvrir les applications et de retrouver les fenêtres réduites.'},
    'presse-papiers':{label:'Presse-papiers',text:'Une mémoire temporaire qui garde ce qui vient d’être copié ou coupé, avant de le coller ailleurs.'},
    raccourci:{label:'Raccourci clavier',text:'Une combinaison de touches qui permet de réaliser rapidement une commande, comme copier ou enregistrer.'},
    'e-mail':{label:'E-mail',text:'Un message envoyé par Internet à une adresse électronique. On dit aussi courriel.'},
    'mot de passe':{label:'Mot de passe',text:'Un secret qui protège l’accès à un compte. Il doit rester personnel et être différent pour chaque compte important.'},
    'mise à jour':{label:'Mise à jour',text:'Une nouvelle version d’un logiciel qui peut corriger des problèmes, améliorer son fonctionnement et renforcer sa sécurité.'},
    expéditeur:{label:'Expéditeur',text:'La personne ou le service qui envoie le message. Le nom affiché peut être différent de l’adresse électronique réelle.'},
    destinataire:{label:'Destinataire',text:'La personne à qui le message est envoyé. Son adresse se place dans le champ « À ».'},
    hameçonnage:{label:'Hameçonnage',text:'Un message ou un site trompeur qui cherche à faire communiquer des informations confidentielles ou à faire agir dans la précipitation.'},
    'lien':{label:'Lien',text:'Un texte, une image ou un bouton qui ouvre une autre page ou un autre contenu lorsqu’on clique dessus.'},
    'PDF':{label:'PDF',text:'Un format de document qui conserve sa présentation sur différents appareils. Il est souvent utilisé pour les formulaires et documents à lire.'}
  };
  const aliases={navigateurs:'navigateur',dossiers:'dossier',fichiers:'fichier',onglets:'onglet','pièces jointes':'pièce jointe','barre d\'adresse':'barre d’adresse',raccourcis:'raccourci',liens:'lien',pdf:'PDF'};
  const words=[...Object.keys(definitions),...Object.keys(aliases)].sort((a,b)=>b.length-a.length);
  const pattern=new RegExp('(?<![\\p{L}])('+words.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}])','giu');
  function markup(text){
    const copy=address(text);let cursor=0,html='';
    for(const match of copy.matchAll(pattern)){
      html+=escape(copy.slice(cursor,match.index));
      const raw=match[0],lower=raw.toLocaleLowerCase('fr'),key=aliases[lower]|| (definitions[lower]?lower:lower==='pdf'?'PDF':raw);
      html+=`<button type="button" class="coach-term" data-glossary="${escape(key)}" aria-label="Définition : ${escape(raw)}">${escape(raw)}</button>`;
      cursor=match.index+raw.length;
    }
    return html+escape(copy.slice(cursor));
  }
  // These diagrams are explanatory vector drawings, never interactive copies of the exercise.
  let illustrationId=0;
  function illustration(key){
    const def=definitions[key];if(!def)return'';
    const id='glossary-picture-'+(++illustrationId);
    const label=(x,y,text,small=false)=>`<text x="${x}" y="${y}" font-size="${small?10:12}" fill="#27313b">${escape(text)}</text>`;
    const box=(x,y,w,h,fill='#fff',stroke='#9aa9b8',rx=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
    const line=(x,y,x2,y2,color='#62758a')=>`<path d="M${x} ${y}H${x2}" transform="rotate(${Math.atan2(y2-y,x2-x)*180/Math.PI},${x},${y})" stroke="${color}" stroke-width="2"/>`;
    const arrow=(x,y)=>`<path d="M${x} ${y}h28m-7-6 7 6-7 6" fill="none" stroke="#a96b29" stroke-width="2.5"/>`;
    const page=(x,y,name='Fichier')=>`${box(x,y,46,54,'#fff')}<path d="M${x+10} ${y+14}h25m-25 9h25m-25 9h17" stroke="#9aa9b8" stroke-width="2"/>${label(x-1,y+70,name,true)}`;
    const folder=(x,y,name)=>`<path d="M${x} ${y+12}v-9h24l8 9h36v48H${x}Z" fill="#ebc479" stroke="#aa7a33" stroke-width="1.5"/>${label(x+1,y+78,name,true)}`;
    const browser=`${box(13,14,234,106,'#fff')}<path d="M13 40h234" stroke="#9aa9b8"/>${box(23,20,70,16,'#e3ebf3')}${label(30,32,'Onglet',true)}${box(24,47,210,21,'#eef3f7')}${label(33,61,'exemple.fr',true)}`;
    let art='';
    if(['navigateur','onglet','barre d’adresse','lien'].includes(key)){
      art=browser;
      if(key==='navigateur')art+=label(30,92,'Une page Internet');
      if(key==='onglet')art+=box(96,20,70,16,'#f3d3a9','#aa773d')+label(102,32,'Autre page',true);
      if(key==='barre d’adresse')art+=`<rect x="23" y="46" width="212" height="23" rx="5" fill="none" stroke="#b97a37" stroke-width="3"/>`+label(32,94,'Adresse ou recherche',true);
      if(key==='lien')art+=label(30,91,'Lire la suite')+'<path d="M30 95h80" stroke="#546e91" stroke-width="1.5"/>'+arrow(121,87)+label(163,91,'Page',true);
    } else if(['dossier','explorateur','téléchargements','télécharger'].includes(key)){
      if(key==='télécharger')art+=box(14,30,63,47,'#e4edf5')+label(22,58,'Internet',true)+arrow(92,55)+folder(146,27,'Sur l’ordinateur');
      else art+=folder(25,25,key==='téléchargements'?'Téléchargements':'Dossier')+arrow(105,54)+page(157,27,'Document');
    } else if(['fichier','PDF'].includes(key)){
      art+=page(32,19,key==='PDF'?'Document.pdf':'Fichier.txt')+arrow(108,52)+box(154,22,78,77,'#fff')+label(165,46,'Titre')+'<path d="M165 57h52m-52 10h52m-52 10h38" stroke="#9aa9b8" stroke-width="2"/>';
    } else if(['pièce jointe','e-mail','expéditeur','destinataire'].includes(key)){
      art=box(18,14,224,106,'#fff')+label(30,35,'De : Camille',true)+label(30,53,'À : vous',true)+'<path d="M30 63h197m-197 12h165" stroke="#b6c2cf"/>';
      if(key==='pièce jointe')art+=box(31,85,134,23,'#f4dbb9','#bd8f57')+label(41,101,'Document.pdf',true);
      if(key==='e-mail')art+=label(30,102,'Bonjour !',true);
      if(key==='expéditeur')art+='<rect x="26" y="22" width="194" height="19" rx="4" fill="none" stroke="#b97a37" stroke-width="2"/>';
      if(key==='destinataire')art+='<rect x="26" y="41" width="194" height="18" rx="4" fill="none" stroke="#b97a37" stroke-width="2"/>';
    } else if(['double-clic','clic droit'].includes(key)){
      art='<path d="M103 31c0-22 54-22 54 0v52c0 29-54 29-54 0Z" fill="#fff" stroke="#7f91a3" stroke-width="2"/><path d="M130 15v36m-27 0h54" fill="none" stroke="#7f91a3" stroke-width="2"/>';
      art+=key==='double-clic'?'<path d="M105 33c0-16 15-18 23-18v34h-23Z" fill="#eac28d"/>'+label(28,42,'1 · 2')+arrow(65,36):'<path d="M132 15c16 0 23 8 23 18v16h-23Z" fill="#eac28d"/>'+arrow(172,37)+label(177,61,'Menu',true);
      art+=label(52,127,key==='double-clic'?'Deux clics rapprochés':'Bouton droit de la souris',true);
    } else if(key==='barre des tâches'){
      art=box(17,13,226,111,'#dfe8ee')+box(18,94,224,29,'#f9fafb')+box(29,101,15,15,'#d9b174')+box(70,101,15,15,'#a9c9db')+box(99,101,15,15,'#bdd3bc')+label(38,53,'Le bureau')+'<rect x="18" y="94" width="224" height="29" rx="5" fill="none" stroke="#b97a37" stroke-width="2"/>';
    } else if(['presse-papiers','raccourci'].includes(key)){
      art=box(24,35,73,40,'#fff')+label(44,60,'Ctrl')+label(108,60,'+')+box(133,35,47,40,'#fff')+label(150,60,key==='raccourci'?'S':'C')+label(49,108,key==='raccourci'?'Enregistrer':'Copier dans la mémoire',true);
      if(key==='presse-papiers')art+=arrow(191,55);
    } else if(['mot de passe','hameçonnage','mise à jour'].includes(key)){
      art=box(25,25,210,79,'#fff');
      if(key==='mot de passe')art+=label(43,48,'Mot de passe',true)+box(41,58,175,28,'#edf3f7')+label(54,77,'• • • • • • • • • •');
      if(key==='hameçonnage')art+=label(43,49,'Message inattendu',true)+label(43,76,'Identité à vérifier',true)+'<path d="M200 39l14 26h-28Z" fill="#ebc479" stroke="#a4722c"/><path d="M200 46v9m0 4v2" stroke="#684614" stroke-width="2"/>';
      if(key==='mise à jour')art+=label(46,49,'Version 1')+arrow(110,45)+label(153,49,'Version 2')+label(50,82,'Corrections et nouveautés',true);
    }
    return `<svg class="coach-definition-illustration" viewBox="0 0 260 140" role="img" aria-labelledby="${id}"><title id="${id}">Illustration : ${escape(def.label)}</title><rect width="260" height="140" rx="9" fill="#eff3f6"/>${art}</svg>`;
  }
  window.PC_TEXT={address,markup,definitions,escape,illustration};
})();
