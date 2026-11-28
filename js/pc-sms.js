/* Messages synced to the training PC. Entirely fictional and offline.
 * No SMS is sent, and no embedded link is ever opened on the real Internet.
 * Message icon: original vector drawn for this prototype (not a Remix asset).
 */
(() => {
  'use strict';
  window.PC_REMIX = window.PC_REMIX || {};
  window.PC_REMIX['lrit-messages'] = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3v-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10M7 13h7"/></svg>';
  PC.register('sms', { title:'Messages', icon:'lrit-messages', mount(ctx) {
    const E=ctx.escape, I=ctx.icon, q=s=>ctx.root.querySelector(s), qa=s=>Array.from(ctx.root.querySelectorAll(s));
    const config=ctx.desk.scenario?.config || {};
    const state=ctx.desk.state.sms || (ctx.desk.state.sms={});
    if(!Array.isArray(state.messages))state.messages=[
      {id:'sms-parcel',sender:'Service livraison',number:'+33 6 •• •• •• 42',subject:'Votre colis attend',body:'Nous n’avons pas pu déposer votre colis. Choisissez un nouveau créneau avant ce soir et réglez 1,95 € de frais.',link:'Reprogrammer ma livraison',url:'https://suivi-colis.exemple.invalid/livraison',time:'10:26',suspicious:true,folder:'inbox'},
      {id:'sms-fine',sender:'Service des amendes',number:'+33 7 •• •• •• 81',subject:'Dernier rappel avant majoration',body:'Votre amende de 35 € reste impayée. Réglez dans les 24 heures pour éviter une majoration. Consultez votre dossier avec le lien ci-dessous.',link:'Consulter mon dossier',url:'https://amendes-reglement.exemple.invalid/dossier',time:'09:48',suspicious:true,folder:'inbox'},
      {id:'sms-family',sender:'Camille',number:'Contact enregistré · Camille',subject:'À tout à l’heure',body:'Bonjour, je serai à l’atelier à 14 h. On se retrouve devant la médiathèque ? À tout à l’heure !',time:'09:12',suspicious:false,folder:'inbox'}
    ];
    let selected=null, folder='inbox', senderOpen=false, linkOpen=false;
    const inspectedSenders=new Set(state.inspectedSenders || []), inspectedLinks=new Set(state.inspectedLinks || []);
    const active=()=>state.messages.find(m=>m.id===selected);
    ctx.root.classList.add('pc-sms-app');
    function remember(){state.inspectedSenders=[...inspectedSenders];state.inspectedLinks=[...inspectedLinks];}
    function open(id){selected=id;senderOpen=false;linkOpen=false;render();const m=active();if(m)ctx.emit('sms:open',{id:m.id,subject:m.subject});}
    function error(message){ctx.toast(ctx.desk.assessment?'Cette action ne correspond pas à l’objectif.':message,'error');}
    function inspectSender(){const m=active();if(!m)return;senderOpen=!senderOpen;render();if(senderOpen){inspectedSenders.add(m.id);remember();ctx.emit('sms:inspect',{id:m.id,sender:m.sender,number:m.number});}}
    function inspectLink(){const m=active();if(!m?.url)return;linkOpen=true;render();inspectedLinks.add(m.id);remember();ctx.emit('sms:linkInspect',{id:m.id,url:m.url});}
    function followLink(){const m=active();if(!m)return;ctx.emit('sms:link',{id:m.id,url:m.url});error('Le SMS vous pousse à agir dans l’urgence. N’ouvrez pas son lien : examinez son adresse, puis signalez la demande suspecte.');}
    function report(){const m=active();if(!m)return;
      if(!m.suspicious)return error('Ce message de Camille ne réclame ni paiement ni donnée confidentielle. Revenez à la demande à examiner.');
      if(config.suspiciousSMS===m.id && (!inspectedSenders.has(m.id)||!inspectedLinks.has(m.id)))return error('Examinez d’abord les détails de l’expéditeur et l’adresse du lien, sans l’ouvrir.');
      m.folder='reported';render();ctx.emit('sms:report',{id:m.id});ctx.toast('Message signalé dans cet entraînement. Aucun signalement réel n’a été envoyé.','success');
    }
    function archive(){const m=active();if(!m)return;if(m.suspicious)return error('Cette demande de paiement inattendue doit être signalée, sans utiliser son lien.');m.folder='archive';render();ctx.emit('sms:archive',{id:m.id});ctx.toast('Message conservé dans Archives.','success');}
    function render(){const m=active(), messages=state.messages.filter(x=>x.folder===folder);
      ctx.root.innerHTML=`<div class="pc-sms-layout"><aside class="pc-sms-sidebar"><header>${I('lrit-messages')}<strong>Messages</strong></header><span class="pc-sms-sync">Téléphone d’entraînement</span><nav aria-label="Dossiers des messages">${[['inbox','Réception'],['reported','Signalés'],['archive','Archives']].map(([id,label])=>`<button type="button" data-sms-folder="${id}" class="${folder===id?'active':''}">${E(label)}<span>${state.messages.filter(x=>x.folder===id).length}</span></button>`).join('')}</nav><div class="pc-sms-conversations">${messages.map(x=>`<button type="button" data-sms-open="${E(x.id)}" class="${m?.id===x.id?'active':''}"><span class="pc-sms-avatar">${I(x.id==='sms-family'?'user-3-line':'lrit-messages')}</span><span><strong>${E(x.sender)}</strong><small>${E(x.subject)}</small></span><time>${E(x.time)}</time></button>`).join('')||'<p class="pc-sms-empty-list">Aucun message ici.</p>'}</div></aside><section class="pc-sms-reader">${m?`<header class="pc-sms-message-head"><div><strong>${E(m.sender)}</strong><span>${E(m.subject)}</span></div><button type="button" data-sms-sender aria-expanded="${senderOpen}">${I('information-line')} Détails</button></header><div class="pc-sms-thread">${senderOpen?`<aside class="pc-sms-details"><span>Expéditeur affiché</span><strong>${E(m.sender)}</strong><span>Numéro ou contact</span><strong>${E(m.number)}</strong><p>Le nom affiché, à lui seul, ne confirme pas l’identité.</p></aside>`:''}<time class="pc-sms-date">Aujourd’hui · ${E(m.time)}</time><article class="pc-sms-bubble"><p>${E(m.body)}</p>${m.url?`<button type="button" class="pc-sms-message-link" data-sms-link>${E(m.link)}</button>`:''}</article>${m.url?`<button type="button" class="pc-sms-inspect" data-sms-link-inspect>${I('search-line')} Voir l’adresse sans ouvrir</button>${linkOpen?`<aside class="pc-sms-address"><span>Adresse contenue dans le message</span><code>${E(m.url)}</code></aside>`:''}`:''}${m.folder==='reported'?'<p class="pc-sms-reported">Ce message figure dans les signalements de l’entraînement.</p>':''}</div><footer class="pc-sms-actions">${m.folder!=='reported'?`<button type="button" data-sms-report>${I('spam-2-line')} Signaler</button>`:''}${m.folder!=='archive'?`<button type="button" data-sms-archive>${I('archive-line')} Archiver</button>`:''}<span>Simulation · Aucun envoi réel</span></footer>`:`<div class="pc-sms-empty">${I('lrit-messages')}<h2>Vos conversations</h2><p>Choisissez un message pour le consulter.</p></div>`}</section></div>`;
      qa('[data-sms-folder]').forEach(b=>b.onclick=()=>{folder=b.dataset.smsFolder;selected=null;render();ctx.emit('sms:folder',{folder});});
      qa('[data-sms-open]').forEach(b=>b.onclick=()=>open(b.dataset.smsOpen));
      q('[data-sms-sender]')?.addEventListener('click',inspectSender);
      q('[data-sms-link-inspect]')?.addEventListener('click',inspectLink);
      q('[data-sms-link]')?.addEventListener('click',followLink);
      q('[data-sms-report]')?.addEventListener('click',report);
      q('[data-sms-archive]')?.addEventListener('click',archive);
    }
    render();
    return {update(params={}){if(params.id)open(params.id);},destroy(){remember();}};
  }});
})();
