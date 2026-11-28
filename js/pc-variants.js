/* V10 — a second practical situation for every PC training activity (48).
 * Finals, corrections and placement keep their reference situation; the caller
 * decides when a completed training should use this module. Validators are
 * regenerated: changing text never leaves an old literal answer behind.
 */
(() => {
  'use strict';
  const eq=(a,b)=>String(a??'').normalize('NFC').trim()===String(b??'').normalize('NFC').trim();
  const low=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const same=(a,b)=>low(a)===low(b), num=v=>Number(String(v??'').replace(',','.'));
  const spec=(type,test=()=>true)=>({type,test});
  const app=id=>spec('app:open',d=>d.app===id);
  const folder=id=>spec('folder:open',d=>d.folder===id||d.id===id);
  const action=(type,id)=>spec(type,d=>d.app===id);
  const openMail=id=>spec('mail:open',d=>d.id===id);
  function endOf(events,chain,start=0){let at=start-1;for(const rule of chain){let found=-1;for(let n=at+1;n<events.length;n++)if(events[n].type===rule.type&&rule.test(events[n].detail||{},events[n])){found=n;break;}if(found<0)return -1;at=found;}return at;}
  const ordered=(events,chain)=>endOf(events,chain)>=0;
  const copyConfig=config=>JSON.parse(JSON.stringify(config||{}));
  function make(base,definition,milestones){
    let prefix=[];
    const steps=milestones.map(([label,rules,check],n)=>{
      prefix=prefix.concat(Array.isArray(rules)?rules:[rules]);const chain=prefix.slice();
      return {id:base.id+'-plus-'+n,label,test:(events,state,files)=>ordered(events,chain)&&(!check||check(events,state,files))};
    });
    return {...base,...definition,goal:definition.goal||definition.info||base.goal,id:base.id+':plus',variant:true,variantLabel:'Aller plus loin',estimatedMinutes:5,
      config:{...copyConfig(base.config),...(definition.config||{})},steps,
      finalMessage:definition.finalMessage||'Bravo, vous avez réussi cette nouvelle situation, un peu plus complète.'};
  }
  function extend(base,extra,milestones,helpSteps,config={}){
    const all=(events,state,files)=>base.steps.every(step=>step.test(events,state,files));
    let prefix=[];
    const more=milestones.map(([label,rules,check],n)=>{
      prefix=prefix.concat(Array.isArray(rules)?rules:[rules]);const chain=prefix.slice();
      return {id:base.id+'-plus-extra-'+n,label,test:(events,state,files)=>{
        if(!all(events,state,files))return false;
        let boundary=-1;
        for(let k=0;k<events.length;k++)if(all(events.slice(0,k+1),state,files)){boundary=k;break;}
        return boundary>=0&&endOf(events,chain,boundary+1)>=0&&(!check||check(events,state,files));
      }};
    });
    return {...base,id:base.id+':plus',variant:true,variantLabel:'Aller plus loin',estimatedMinutes:5,
      info:base.info+' '+extra,goal:base.info+' '+extra,
      config:{...copyConfig(base.config),...config},steps:[...base.steps,...more],
      variantHelpOffset:base.steps.length,variantHelp:helpSteps,
      finalMessage:'Bravo, vous avez réussi cette nouvelle situation, un peu plus complète.'};
  }
  const factories={};

  factories.computer=(base)=>{
    if(base.index===0)return extend(base,'Réduisez ensuite Bloc-notes, puis retrouvez sa fenêtre dans la barre des tâches.',[
      ['Réduire Bloc-notes',action('app:minimize','notes')],['Retrouver Bloc-notes',app('notes')]
    ],[{kind:'window',app:'notes',action:'minimize'},{kind:'app',app:'notes'}]);
    if(base.index===1)return extend(base,'Pour finir, fermez l’Explorateur.',[['Fermer l’Explorateur',action('app:close','files')]], [{kind:'window',app:'files',action:'close'}]);
    if(base.index===2)return make(base,{
      title:'Retrouver le bon téléchargement',info:'Dans Téléchargements, ouvrez Programme-atelier.pdf. Attention : un ancien programme porte un nom proche.',
      config:{files:[{id:'guide',name:'Programme-atelier.pdf',content:'Programme actuel — atelier numérique, mardi à 14 h.'},{id:'old-program',name:'Programme-atelier-ancien.pdf',kind:'pdf',parent:'downloads',content:'Ancien programme — document conservé pour comparaison.'}]}
    },[['Ouvrir l’Explorateur',app('files')],['Consulter Téléchargements',folder('downloads')],['Ouvrir le programme actuel',spec('file:open',d=>eq(d.name,'Programme-atelier.pdf'))]]);
    return make(base,{title:'Protéger puis arrêter la session',info:'Verrouillez le PC d’entraînement, revenez à la session, puis arrêtez-le avec le menu d’alimentation.',
      variantHelpOffset:0,variantHelp:[{kind:'power',action:'lock'},{kind:'resume'},{kind:'power',action:'shutdown'}]},[
      ['Verrouiller la session',spec('system:lock')],['Revenir à la session',spec('system:resume')],['Arrêter le PC',spec('system:shutdown')]
    ]);
  };

  factories.mouse=(base)=>{
    if(base.index===0){const sequence=['files','browser','settings','mail'];return make(base,{title:'Sélectionner quatre applications',info:'Sélectionnez, dans cet ordre, Explorateur, Navigateur, Paramètres et Messagerie. Un seul clic suffit sur chaque icône.',variantHelpOffset:0,variantHelp:sequence.map(id=>({kind:'select',app:id}))},sequence.map(id=>['Sélectionner '+id,spec('desktop:select',d=>(d.id||d.app)===id)]));}
    if(base.index===1)return extend(base,'Ajustez ensuite la taille de la fenêtre avec son coin inférieur droit.',[['Redimensionner la fenêtre',action('window:resize','files')]], [{kind:'resize',app:'files'}]);
    if(base.index===2)return make(base,{title:'Renommer une note de rendez-vous',info:'Dans Bureau, renommez Notes.txt en Rendez-vous-atelier.txt avec le menu du clic droit.',config:{renameTarget:'Rendez-vous-atelier.txt'}},[
      ['Ouvrir Bureau',[app('files'),folder('desktop')]],['Renommer la note',spec('file:rename',d=>eq(d.oldName,'Notes.txt')&&eq(d.name,'Rendez-vous-atelier.txt'))]
    ]);
    return extend(base,'Ouvrez ensuite un nouvel onglet, puis fermez-le avec sa petite croix pour retrouver les ateliers.',[['Ouvrir un nouvel onglet',spec('browser:newtab')],['Fermer cet onglet',spec('browser:closetab')]], [{kind:'new-tab'},{kind:'close-tab'}]);
  };

  factories.keyboard=(base)=>{
    const targets=['bonjour à toutes et à tous','Paris, Rouen et Le Havre','Rendez-vous : 28/11/2026 à 09:45.','Bonjour, je suis prêt.\nMerci pour votre aide.'];
    const target=targets[base.index],initial=base.index===3?'Bonjor, je sui pré.\nMerci pour votr aide.':'';
    return make(base,{title:base.title+' · Nouvelle situation',info:'Dans Bloc-notes, '+(initial?'corrigez le texte pour obtenir':'saisissez')+' : « '+target+' ».',config:{targetText:target,initialText:initial}},[
      ['Ouvrir Bloc-notes',app('notes')],['Saisir le nouveau texte',spec('notes:input',d=>eq(d.text,target))]
    ]);
  };

  factories.shortcuts=(base)=>{
    const source='Atelier numérique mardi à 14 h.\nPensez à apporter votre carnet.';
    let milestones=[['Ouvrir Bloc-notes',app('notes')]],info;
    if(base.index===0){info='Dans Bloc-notes, sélectionnez les deux lignes avec Ctrl+A.';milestones.push(['Sélectionner les deux lignes',spec('text:selectall',d=>eq(d.text,source))]);}
    if(base.index===1){info='Dans Bloc-notes, sélectionnez puis copiez les deux lignes avec Ctrl+A et Ctrl+C.';milestones.push(['Copier les deux lignes',spec('clipboard:copy',d=>eq(d.text,source))]);}
    if(base.index===2){info='Dans Bloc-notes, copiez les deux lignes puis collez-les une seconde fois, sur une nouvelle ligne à la fin du document.';milestones.push(['Copier les deux lignes',spec('clipboard:copy',d=>eq(d.text,source))],['Dupliquer le texte',spec('clipboard:paste',d=>eq(d.text,source)),(events,state)=>eq(state.notes?.text,source+'\n'+source)]);}
    if(base.index===3){info='Dans Bloc-notes, ajoutez quelques lettres aux deux lignes puis annulez la modification avec Ctrl+Z.';milestones.push(['Modifier le texte',spec('notes:input',d=>!eq(d.text,source))],['Retrouver le texte initial',spec('notes:undo',d=>eq(d.text,source))]);}
    return make(base,{title:base.title+' · Deux lignes',info,config:{initialText:source,targetText:source}},milestones);
  };

  factories.internet=(base)=>{
    if(base.index===0)return extend(base,'Consultez les horaires de la mairie et ajoutez cette page aux favoris.',[
      ['Consulter les horaires',spec('browser:navigate',d=>d.page==='town-hours')],['Garder les horaires en favori',spec('browser:bookmark',d=>/mairie\.exemple\.fr\/horaires/.test(d.url||''))]
    ],[{kind:'browser-link',url:'https://mairie.exemple.fr/horaires',label:'Voir les horaires'},{kind:'bookmark'}]);
    if(base.index===1)return extend(base,'Dans le premier onglet, ouvrez mairie.exemple.fr. Revenez au deuxième onglet et ouvrez-y mediatheque.exemple.fr.',[
      ['Afficher la mairie',spec('browser:navigate',d=>d.page==='town')],['Retrouver le deuxième onglet',spec('browser:switchtab',d=>d.index===1)],['Afficher la médiathèque',spec('browser:navigate',d=>d.page==='library')]
    ],[{kind:'address',url:'mairie.exemple.fr'},{kind:'tab',index:1},{kind:'address',url:'mediatheque.exemple.fr'}]);
    if(base.index===2)return extend(base,'Utilisez ensuite la flèche Suivant pour retrouver les horaires, puis revenez une nouvelle fois à l’accueil.',[
      ['Avancer dans l’historique',spec('browser:forward')],['Revenir à l’accueil',spec('browser:back')]
    ],[{kind:'history',direction:'forward'},{kind:'history',direction:'back'}]);
    return extend(base,'Téléchargez également le Guide pratique depuis le site de la médiathèque.',[['Télécharger le guide',spec('browser:download',d=>eq(d.name,'Guide.pdf'))]], [{kind:'download',name:'Guide.pdf'}]);
  };

  factories.security=(base)=>{
    if(base.index===0)return make(base,{title:'Protéger le compte avant de partir',info:'Dans Paramètres, activez la vérification en deux étapes. Verrouillez ensuite la session du PC d’entraînement.',variantHelpOffset:0,variantHelp:[{kind:'app',app:'settings'},{kind:'setting',key:'twoFactor',value:true},{kind:'power',action:'lock'}]},[
      ['Ouvrir Paramètres',app('settings')],['Activer la seconde protection',spec('settings:change',d=>d.key==='twoFactor'&&d.value===true)],['Verrouiller la session',spec('system:lock'),(events,state)=>state.settings?.twoFactor===true]
    ]);
    if(base.index===1)return extend(base,'Redémarrez ensuite le PC d’entraînement depuis le menu d’alimentation.',[['Redémarrer après la mise à jour',spec('system:restart')]], [{kind:'power',action:'restart'}]);
    if(base.index===2)return extend(base,'Dans Confidentialité, refusez également la localisation à l’application Calculatrice.',[['Limiter la localisation',spec('settings:change',d=>d.key==='location'&&d.value===false)]], [{kind:'setting',key:'location',value:false}]);
    return extend(base,'Quand ce réglage est terminé, verrouillez la session pour quitter votre bureau.',[['Verrouiller la session',spec('system:lock')]], [{kind:'power',action:'lock'}]);
  };

  factories.email=(base)=>{
    const i=base.index;
    if(i===3)return extend(base,'Archivez également le message Rendez-vous après l’avoir consulté.',[
      ['Consulter Rendez-vous',openMail('appointment')],['Archiver Rendez-vous',spec('mail:archive',d=>d.id==='appointment')]
    ],[{kind:'mail-open',id:'appointment'},{kind:'mail-action',id:'appointment',action:'archive'}]);
    const mailTo=i===1?'atelier@exemple.fr':i===2?'inscriptions@exemple.fr':'accueil@exemple.fr';
    const mailSubject=i===1?'Re: Rendez-vous':i===2?'Attestation pour mon inscription':'Informations sur un atelier';
    const mailBody=i===1?'Bonjour, je confirme ma présence mardi à 14 h. Dois-je apporter un carnet ?':i===2?'Bonjour, vous trouverez mon attestation en pièce jointe. Merci pour votre aide.':'Bonjour, je souhaite participer à votre prochain atelier numérique. Merci pour votre réponse.';
    const mailAttachment=i===2?'Attestation.pdf':undefined;
    const config={mailTo,mailSubject,mailBody,mailAttachment};
    if(i===2)config.files=[{id:'attestation',parent:'downloads'}];
    const milestones=i===1?[
      ['Ouvrir le rendez-vous',[app('mail'),openMail('appointment')]],['Préparer la réponse',spec('mail:reply',d=>d.id==='appointment')]
    ]:[['Ouvrir Messagerie',app('mail')],['Créer le message',spec('mail:compose')]];
    if(i===2)milestones.push(['Joindre l’attestation',spec('mail:attach',d=>eq(d.name,mailAttachment))]);
    milestones.push(['Envoyer le message complet',spec('mail:send',d=>same(d.to,mailTo)&&eq(d.subject,mailSubject)&&eq(d.body,mailBody)&&(!mailAttachment||eq(d.attachment,mailAttachment)))]);
    return make(base,{title:base.title+' · Nouvelle situation',info:i===1?'Répondez au message Rendez-vous : « '+mailBody+' ».':`Écrivez à ${mailTo}, objet « ${mailSubject} », avec le texte « ${mailBody} ».${i===2?' Joignez Attestation.pdf, rangé dans Téléchargements.':''}`,config,variantHelpOffset:i===2?0:undefined,variantHelp:i===2?[{kind:'app',app:'mail'},{kind:'mail-compose'},{kind:'mail-writing'},{kind:'mail-writing'}]:undefined},milestones);
  };

  factories.files=(base)=>{
    const i=base.index;
    if(i===0)return make(base,{title:'Créer et retrouver un dossier',info:'Dans Documents, créez un dossier nommé Archives 2027, puis ouvrez-le.',config:{createFolder:'Archives 2027'},variantHelpOffset:2,variantHelp:[{kind:'created-folder',name:'Archives 2027'}]},[
      ['Ouvrir Documents',[app('files'),folder('documents')]],['Créer Archives 2027',spec('folder:create',d=>eq(d.name,'Archives 2027')&&d.parent==='documents')],['Ouvrir le nouveau dossier',spec('folder:open'),(events,state,files)=>{const dest=files.find(f=>eq(f.name,'Archives 2027')&&f.parent==='documents');return !!dest&&events.some(e=>e.type==='folder:open'&&(e.detail?.folder===dest.id||e.detail?.id===dest.id));}]
    ]);
    if(i===1)return make(base,{title:'Donner un nom précis au document',info:'Dans Documents, renommez scan.pdf en Assurance-habitation.pdf.',config:{renameTarget:'Assurance-habitation.pdf'}},[
      ['Ouvrir Documents',[app('files'),folder('documents')]],['Renommer l’assurance',spec('file:rename',d=>eq(d.oldName,'scan.pdf')&&eq(d.name,'Assurance-habitation.pdf'))]
    ]);
    if(i===2){const names=['Contrat.pdf','Identité.pdf','Attestation.pdf','Inscription.pdf'];const s=make(base,{title:'Ranger un dossier plus complet',info:'Dans Documents, rangez Contrat.pdf, Identité.pdf, Attestation.pdf et Inscription.pdf dans Administration 2027.',config:{moveTargets:names,moveFolder:'Administration 2027',files:[{id:'admin',name:'Administration 2027'}]}},[
      ['Ouvrir Documents',[app('files'),folder('documents')]],['Ranger les quatre documents',spec('file:move')]
    ]);s.steps[1].test=(events,state,files)=>names.every(name=>files.some(f=>eq(f.name,name)&&f.parent==='admin')&&ordered(events,[app('files'),folder('documents'),spec('file:move',d=>eq(d.name,name)&&d.to==='admin')]));return s;}
    const original=make(base,{title:'Restaurer puis renommer une note',info:'Dans la Corbeille, restaurez Notes-atelier.txt. Dans Documents, renommez-le Rendez-vous.txt.',config:{files:[{id:'trash-note',name:'Notes-atelier.txt'}],renameTarget:'Rendez-vous.txt'}},[
      ['Ouvrir la Corbeille',[app('files'),folder('trash')]],['Restaurer la note',spec('file:restore',d=>eq(d.name,'Notes-atelier.txt')&&d.to==='documents')]
    ]);
    return extend(original,'', [['Renommer la note restaurée',spec('file:rename',d=>eq(d.oldName,'Notes-atelier.txt')&&eq(d.name,'Rendez-vous.txt'))]], [{kind:'rename',id:'trash-note',name:'Rendez-vous.txt'}]);
  };

  factories.scam=(base)=>{
    if(base.index===0)return extend(base,'Conservez aussi le message « Des nouvelles du week-end » de Camille dans Archives.',[
      ['Consulter le message de Camille',openMail('family')],['Conserver le message utile',spec('mail:archive',d=>d.id==='family')]
    ],[{kind:'mail-open',id:'family'},{kind:'mail-action',id:'family',action:'archive'}]);
    if(base.index===1)return extend(base,'Revenez ensuite à l’e-mail suspect et signalez-le.',[['Signaler l’alerte frauduleuse',spec('mail:report',d=>d.id==='bank')]], [{kind:'mail-action',id:'bank',action:'report'}]);
    if(base.index===2){const result=make(base,{title:'Distinguer une fausse amende d’un SMS utile',info:'Dans Messages, examinez « Dernier rappel avant majoration » et signalez la demande suspecte sans ouvrir son lien. Archivez ensuite le message de Camille.',config:{suspiciousSMS:'sms-fine'},variantHelpOffset:4,variantHelp:[{kind:'sms-open',id:'sms-family'},{kind:'sms-archive',id:'sms-family'}]},[
      ['Ouvrir la demande d’amende',[app('sms'),spec('sms:open',d=>d.id==='sms-fine')]],['Vérifier l’expéditeur',spec('sms:inspect',d=>d.id==='sms-fine')],['Examiner la destination',spec('sms:linkInspect',d=>d.id==='sms-fine')],['Signaler la demande',spec('sms:report',d=>d.id==='sms-fine')],['Consulter le message utile',spec('sms:open',d=>d.id==='sms-family')],['Conserver le message utile',spec('sms:archive',d=>d.id==='sms-family')]
    ]);
      result.steps[2].test=events=>ordered(events,[app('sms'),spec('sms:open',d=>d.id==='sms-fine'),spec('sms:linkInspect',d=>d.id==='sms-fine')]);
      result.steps[3].test=(events,state)=>{
        const at=events.findIndex(e=>e.type==='sms:report'&&e.detail?.id==='sms-fine'),before=at<0?[]:events.slice(0,at);
        return ordered(before,[app('sms'),spec('sms:open',d=>d.id==='sms-fine'),spec('sms:inspect',d=>d.id==='sms-fine')])&&ordered(before,[spec('sms:open',d=>d.id==='sms-fine'),spec('sms:linkInspect',d=>d.id==='sms-fine')])&&state.sms?.messages?.some(m=>m.id==='sms-fine'&&m.folder==='reported');
      };
      result.steps[4].test=(events,state)=>result.steps[3].test(events,state)&&ordered(events,[spec('sms:report',d=>d.id==='sms-fine'),spec('sms:open',d=>d.id==='sms-family')]);
      result.steps[5].test=(events,state)=>result.steps[4].test(events,state)&&ordered(events,[spec('sms:report',d=>d.id==='sms-fine'),spec('sms:open',d=>d.id==='sms-family'),spec('sms:archive',d=>d.id==='sms-family')])&&state.sms?.messages?.some(m=>m.id==='sms-family'&&m.folder==='archive');
      return result;
    }
    return extend(base,'Vérifiez également l’expéditeur de « Votre code de connexion », puis signalez cette demande de code confidentiel.',[
      ['Examiner la demande de code',[openMail('code'),spec('mail:inspect',d=>d.id==='code')]],['Écarter la demande de code',spec('mail:report',d=>d.id==='code')]
    ],[{kind:'mail-action',id:'code',action:'inspect'},{kind:'mail-action',id:'code',action:'report'}]);
  };

  factories.word=(base)=>{
    const i=base.index;
    if(i===0){const title='Demande d’inscription',body='Madame, Monsieur,\nJe souhaite participer à votre atelier.';return make(base,{title:'Préparer une demande d’inscription',info:'Dans Bloc-notes, saisissez le titre « '+title+' », puis le texte « '+body+' ».',config:{noteTitle:title,targetText:body}},[
      ['Ouvrir Bloc-notes',app('notes')],['Rédiger la demande',spec('notes:input',d=>eq(d.title,title)&&eq(d.text,body))]
    ]);}
    if(i===1){const title='Mon planning de la semaine';const s=make(base,{title:'Mettre en forme et conserver un planning',info:'Dans Bloc-notes, saisissez le titre « '+title+' », mettez-le en gras et centrez-le.',config:{noteTitle:title,saveName:'Planning.txt'}},[
      ['Ouvrir Bloc-notes',app('notes')],['Saisir le titre',spec('notes:input',d=>eq(d.title,title))],['Mettre le titre en forme',spec('notes:format',d=>d.bold===true&&d.align==='center')]
    ]);return extend(s,'Enregistrez ensuite le document sous Planning.txt.',[['Enregistrer le planning',spec('notes:save',d=>eq(d.name,'Planning.txt')&&eq(d.title,title)&&d.bold===true&&d.align==='center')]], [{kind:'save-note',name:'Planning.txt'}]);}
    if(i===2){const items=['Pain','Lait','Pommes'];return make(base,{title:'Rédiger une liste à trois éléments',info:'Dans Bloc-notes, créez une liste à puces nommée Courses du week-end. Inscrivez Pain, Lait et Pommes, chacun sur sa ligne.',config:{noteTitle:'Courses du week-end',targetText:items.join('\n'),listItems:items}},[
      ['Ouvrir Bloc-notes',app('notes')],['Activer les puces',spec('notes:format',d=>d.bullets===true)],['Rédiger les trois éléments',spec('notes:input',d=>eq(d.title,'Courses du week-end')&&eq(String(d.text).replace(/^\s*[•·*-]\s*/gm,''),items.join('\n'))),(events,state)=>state.notes?.bullets===true]
    ]);}
    return make(base,{title:'Enregistrer une lettre plus complète',info:'Dans Bloc-notes, rédigez au moins 35 caractères pour demander une inscription. Enregistrez sous Lettre-inscription.txt dans Documents.',config:{noteTitle:'Inscription',saveName:'Lettre-inscription.txt',minTextLength:35}},[
      ['Ouvrir Bloc-notes',app('notes')],['Rédiger la demande',spec('notes:input',d=>String(d.text).trim().length>=35)],['Enregistrer la lettre',spec('notes:save',d=>eq(d.name,'Lettre-inscription.txt')&&String(d.text).trim().length>=35)]
    ]);
  };

  factories.excel=(base)=>{
    const values=[['125','38',null,null],['24,5','17,25','=B2+B3',41.75],['250','87,5','=B2-B3',162.5],['12,5','27,5','=MOYENNE(B2:B3)',20]][base.index];
    const [a,b,formula,result]=values;
    const milestones=[['Ouvrir Tableur',app('sheet')]];
    if(base.index===0)milestones.push(['Renseigner les nouveaux montants',spec('sheet:edit')]);
    else milestones.push(['Calculer les nouveaux montants',spec('sheet:calculate',d=>String(d.formula).replace(/\s/g,'').toUpperCase()===formula&&num(d.values?.B2)===num(a)&&num(d.values?.B3)===num(b)&&Math.abs(Number(d.result)-result)<1e-8)]);
    const s=make(base,{title:base.title+' · Nouveaux montants',info:'Dans Tableur, '+(base.index===0?`saisissez ${a} en B2 et ${b} en B3.`:`les cellules B2 et B3 contiennent ${a} et ${b}. En B4, calculez avec ${formula}.`),config:{values:{B2:a,B3:b},formula:formula||'',prefill:base.index!==0}},milestones);
    if(base.index===0)s.steps[1].test=events=>['B2','B3'].every(cell=>ordered(events,[app('sheet'),spec('sheet:edit',d=>d.cell===cell&&num(d.value)===num(cell==='B2'?a:b))]));
    return s;
  };

  factories.flow=(base)=>{
    const choices=[
      {nodes:['Ordinateur','Serveur','Imprimante','Base de données'],order:[0,1,3]},
      {nodes:['Serveur','Base de données','Clavier','Tableau de bord'],order:[0,1,3]},
      {nodes:['Écran','Serveur','Base de données','Imprimante','Tableau de bord'],order:[2,1,4,0]},
      {nodes:['Smartphone','Serveur','Base de données','Tableau de bord','Imprimante'],order:[0,1,2,3,4]}
    ];
    const {nodes,order}=choices[base.index], description=order.slice(0,-1).map((from,n)=>nodes[from]+' vers '+nodes[order[n+1]]).join(', puis ');
    return make(base,{title:base.title+' · Une étape de plus',info:'Dans Flux de données, reliez '+description+'. Exécutez ensuite le trajet.',config:{nodes,order}},[
      ['Ouvrir l’atelier',app('flow')],['Tester le trajet plus complet',spec('flow:run',d=>d.valid===true)]
    ]);
  };

  function get(base){
    if(!base||Number(base.index)>3||Number(base.index)<0)return null;
    const factory=factories[base.lessonId],result=factory?factory(base):null;
    if(result&&base.lessonId==='security'){
      const key=base.index===3?'location':'twoFactor',desired=base.index!==3;
      if([0,2,3].includes(base.index)){
        const step=result.steps[1],original=step.test;
        result.steps[1]={...step,test:(events,state,files)=>original(events,state,files)&&state.settings?.[key]===desired};
      }
      if(base.index===0){const step=result.steps[2],original=step.test;result.steps[2]={...step,test:(events,state,files)=>{
        let lastFactor=-1,lastSystem=-1;events.forEach((e,n)=>{if(e.type==='settings:change'&&e.detail?.key==='twoFactor')lastFactor=n;if(/^system:(lock|resume|restart|shutdown)$/.test(e.type))lastSystem=n;});
        return original(events,state,files)&&lastSystem>lastFactor&&events[lastSystem]?.type==='system:lock';
      }};}
    }
    return result;
  }

  // This contextual help only describes a gesture. It never executes one.
  function help(desk,progress=[]){
    const scenario=desk?.scenario;if(!scenario?.variant||!scenario.variantHelp)return null;
    const step=progress.length?progress.findIndex(done=>!done):0,offset=scenario.variantHelpOffset||0;
    if(step<offset||step<0)return null;
    const instruction=scenario.variantHelp[step-offset];if(!instruction)return null;
    const root=desk.root,q=s=>root.querySelector(s),val=s=>q(s)?.value||'',inApp=(id,s)=>`.pc-window[data-app="${id}"] ${s}`;
    const names={notes:'Bloc-notes',files:'Explorateur',browser:'Navigateur',mail:'Messagerie',settings:'Paramètres',sms:'Messages',sheet:'Tableur'};
    const say=(title,text,targets=[],gesture)=>({title,text,spoken:text,targets:Array.isArray(targets)?targets:[targets],...(gesture?{gesture}:{})});
    const shown=s=>{const e=q(s);return !!e&&!e.hidden&&e.getClientRects().length>0;};
    function appReady(id){const w=desk.windows.get(id);if(w&&!w.minimized&&desk.activeApp===id)return null;const task=`[data-task-app="${id}"]`;
      if(shown(task)&&(w||desk.activeApp))return say('Retrouver '+names[id],'Cliquez sur « '+names[id]+' » dans la barre des tâches.',task);
      if(desk.activeApp&&!shown(task))return say('Retrouver le bureau','Cliquez sur « Afficher le bureau », à droite de la barre des tâches.','.pc-show-desktop');
      return say('Ouvrir '+names[id],'Double-cliquez sur l’icône « '+names[id]+' » du bureau.',`[data-desktop-app="${id}"]`,'doubleclick');
    }
    function power(kind){const labels={lock:'Verrouiller',restart:'Redémarrer',shutdown:'Arrêter'};if(shown(`.pc-power-menu [data-power="${kind}"]`))return say(labels[kind]+' la session','Cliquez sur « '+labels[kind]+' ».','[data-power="'+kind+'"]');
      if(shown('.pc-start-menu'))return say('Ouvrir l’alimentation','Cliquez sur « Marche / Arrêt ».','.pc-power');
      return say('Ouvrir Démarrer','Cliquez sur Démarrer, en bas à gauche.','.pc-start');
    }
    function mailReady(id){const ready=appReady('mail');if(ready)return ready;const record=desk.state.mail?.inbox?.find(m=>m.id===id);const button=inApp('mail',`[data-mail-id="${id}"]`),heading=q(inApp('mail','.pc-mail-message h2'));
      if(record&&heading?.textContent===record.subject)return null;
      if(shown(button))return say('Consulter le message','Cliquez sur « '+(record?.subject||id)+' ».',button);
      const where=record?.folder||'inbox';return say('Retrouver le message','Cliquez sur « '+({inbox:'Boîte de réception',archive:'Archives',spam:'Indésirables'}[where]||'Boîte de réception')+' ». ',inApp('mail',`[data-mail-folder="${where}"]`));
    }
    function smsReady(id){const ready=appReady('sms');if(ready)return ready;const record=desk.state.sms?.messages?.find(m=>m.id===id),heading=q(inApp('sms','.pc-sms-message-head>div>span'));
      if(record&&heading?.textContent===record.subject)return null;
      const button=inApp('sms',`[data-sms-open="${id}"]`);if(shown(button))return say('Consulter le SMS','Cliquez sur le message de '+(record?.sender||'Camille')+'.',button);
      return say('Retrouver les messages','Cliquez sur « Réception ». ',inApp('sms','[data-sms-folder="inbox"]'));
    }
    if(shown('.pc-lockscreen:not([hidden])'))return say('Revenir au bureau','Cliquez sur « '+q('.pc-lockscreen button').textContent+' ».','.pc-lockscreen button');
    switch(instruction.kind){
      case 'app':return appReady(instruction.app)||say('Ouvrir l’application','Cliquez sur son icône dans la barre des tâches.',`[data-task-app="${instruction.app}"]`);
      case 'window':return appReady(instruction.app)||say(instruction.action==='close'?'Fermer la fenêtre':'Réduire la fenêtre','Cliquez sur '+(instruction.action==='close'?'la croix':'le trait horizontal')+' en haut à droite de la fenêtre.',inApp(instruction.app,`[data-window="${instruction.action}"]`));
      case 'resume':return say('Revenir au bureau','Cliquez sur « Revenir à la session ».','.pc-lockscreen button');
      case 'power':return power(instruction.action);
      case 'select':if(desk.activeApp)return say('Retrouver les icônes','Cliquez sur « Afficher le bureau », à droite de la barre des tâches.','.pc-show-desktop');return say('Sélectionner '+names[instruction.app],'Cliquez une seule fois sur « '+names[instruction.app]+' ». ',`[data-desktop-app="${instruction.app}"]`);
      case 'resize':{const ready=appReady(instruction.app);if(ready)return ready;if(desk.windows.get(instruction.app)?.maximized)return say('Restaurer la taille de la fenêtre','Cliquez sur le carré en haut à droite.',inApp(instruction.app,'[data-window="maximize"]'));return say('Ajuster la fenêtre','Faites glisser le coin inférieur droit de la fenêtre pour changer sa taille.',inApp(instruction.app,'.pc-window-resize'),'drag');}
      case 'new-tab':return appReady('browser')||say('Ouvrir un onglet','Cliquez sur le bouton + à droite des onglets.',inApp('browser','.pcb-newtab'));
      case 'close-tab':return appReady('browser')||say('Fermer l’onglet','Cliquez sur la petite croix de l’onglet actif.',inApp('browser','.pcb-tab.active .pcb-tab-close'));
      case 'address':{const ready=appReady('browser');if(ready)return ready;const sel=inApp('browser','.pcb-address');if(val(sel).replace(/^https?:\/\//,'').replace(/\/$/,'')===instruction.url)return say('Ouvrir le site','Appuyez sur Entrée.',sel,'key');return say('Saisir une adresse','Dans la barre d’adresse, saisissez « '+instruction.url+' ». ',sel,'type');}
      case 'browser-link':{const ready=appReady('browser');if(ready)return ready;const target=inApp('browser',`.pcsite-primary[data-url="${instruction.url}"]`);return say('Consulter la page','Cliquez sur « '+instruction.label+' ». ',shown(target)?target:inApp('browser',`[data-url="${instruction.url}"]`));}
      case 'bookmark':return appReady('browser')||say('Conserver la page','Cliquez sur l’étoile « Ajouter aux favoris ». ',inApp('browser','[data-browser="bookmark"]'));
      case 'tab':return appReady('browser')||say('Retrouver l’onglet','Cliquez sur le '+(instruction.index===1?'deuxième':'premier')+' onglet.',inApp('browser',`[data-tab="${instruction.index}"]`));
      case 'history':return appReady('browser')||say('Utiliser l’historique','Cliquez sur la flèche '+(instruction.direction==='forward'?'vers la droite, « Page suivante ».':'vers la gauche, « Page précédente ». '),inApp('browser',`[data-browser="${instruction.direction}"]`));
      case 'download':return appReady('browser')||say('Télécharger le document','Cliquez sur « Guide pratique », sur le site de la médiathèque.',inApp('browser',`[data-download="${instruction.name}"]`));
      case 'setting':{const ready=appReady('settings');if(ready)return ready;const section=instruction.key==='location'?'privacy':'security',label=section==='privacy'?'Confidentialité':'Sécurité';if(!q(inApp('settings',`[data-section="${section}"]`))?.classList.contains('active'))return say('Ouvrir '+label,'Cliquez sur « '+label+' », à gauche.',inApp('settings',`[data-section="${section}"]`));return say('Régler la protection','Cliquez sur l’interrupteur « '+(section==='privacy'?'Localisation':'Vérification en deux étapes')+' » pour '+(instruction.value?'l’activer.':'le désactiver.'),inApp('settings',`[data-toggle="${instruction.key}"]`));}
      case 'mail-open':return mailReady(instruction.id)||say('Lire le message','Consultez le message affiché.',inApp('mail','.pc-mail-message'));
      case 'mail-action':return mailReady(instruction.id)||say('Traiter le message','Cliquez sur « '+({archive:'Archiver',report:'Signaler',inspect:'Afficher l’adresse de l’expéditeur'}[instruction.action])+' ». ',inApp('mail',instruction.action==='inspect'?'[data-inspect]':`.pc-mail-message-tools [data-act="${instruction.action}"]`));
      case 'sms-open':return smsReady(instruction.id)||say('Lire le SMS','Consultez le message affiché.',inApp('sms','.pc-sms-bubble'));
      case 'sms-archive':return smsReady(instruction.id)||say('Conserver le message','Cliquez sur « Archiver ». ',inApp('sms','[data-sms-archive]'));
      case 'created-folder':{const ready=appReady('files');if(ready)return ready;const file=desk.files.find(f=>f.kind==='folder'&&eq(f.name,instruction.name));return say('Ouvrir le nouveau dossier','Double-cliquez sur « '+instruction.name+' ». ',inApp('files',`[data-file="${file?.id}"]`),'doubleclick');}
      case 'rename':{const ready=appReady('files');if(ready)return ready;const file=desk.files.find(f=>f.id===instruction.id),input=inApp('files','.pc-app-dialog [name="fileName"]');
        if(shown(input))return eq(val(input),instruction.name)?say('Valider le nom','Cliquez sur « Enregistrer ». ',inApp('files','.pc-app-dialog button[type="submit"]')):say('Nommer la note','Saisissez « '+instruction.name+' ». ',input,'type');
        if(!q(inApp('files',`[data-folder="${file?.parent}"]`))?.classList.contains('active'))return say('Retrouver la note','Cliquez sur « Documents ». ',inApp('files','[data-folder="documents"]'));
        if(q(inApp('files',`[data-file="${file?.id}"]`))?.getAttribute('aria-selected')!=='true')return say('Choisir la note','Cliquez sur « '+file?.name+' ». ',inApp('files',`[data-file="${file?.id}"]`));return say('Renommer le fichier','Cliquez sur « Renommer ». ',inApp('files','.pc-file-toolbar [data-act="rename"]'));
      }
      case 'save-note':{const ready=appReady('notes');if(ready)return ready;const input=inApp('notes','.pc-app-dialog [name="name"]');if(shown(input))return eq(val(input),instruction.name)?say('Enregistrer le document','Cliquez sur « Enregistrer ». ',inApp('notes','.pc-app-dialog button[type="submit"]')):say('Nommer le fichier','Saisissez « '+instruction.name+' ». ',input,'type');return say('Enregistrer le document','Cliquez sur « Enregistrer », en haut de Bloc-notes.',inApp('notes','.pc-notes-toolbar [data-act="save"]'));}
      case 'mail-compose':return appReady('mail')||say('Créer un message','Cliquez sur « Nouveau message ». ',inApp('mail','.pc-compose'));
      case 'mail-writing':return window.PC_COACH_CONTENT?.get({...scenario,index:0},2,desk)||null;
      default:return null;
    }
  }
  window.PC_VARIANTS=Object.freeze({get,help,coverage:()=>Object.keys(factories).flatMap(id=>[0,1,2,3].map(index=>id+':'+index))});
})();
