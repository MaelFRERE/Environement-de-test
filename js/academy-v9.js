/* Learner preferences, permanent companion and local competency evidence. */
function academyAddress(text){return window.PC_COACH?.address?PC_COACH.address(text):text}
function academyNextTarget(next=nextLesson()){
 const count=completed(next.id),q=s.review[next.id]||[],review=count>=5&&q.length>0,replay=count>=5&&!review;
 const index=review?q[0]:replay?0:Math.min(count,4);
 return {l:next,index,review,replay,a:activityMeta(next,index)};
}
function academyDailyMarkup(){
 const count=window.PC_LEARNING?.dailyCount()||0;
 return `<section class="academy-daily ${count?'is-complete':''}" aria-label="Objectif quotidien"><span class="daily-symbol">${ic(count?'check':'flame')}</span><div><strong>${count?'Objectif du jour atteint':'Un petit pas chaque jour'}</strong><span>${count?`${count} activité${count>1?'s':''} réalisée${count>1?'s':''} · Continuez si vous le souhaitez`:'Objectif : une activité aujourd’hui'}</span></div><span class="daily-count">${Math.min(count,1)} / 1</span></section>`;
}
function academyRevisionMarkup(){
 const due=window.PC_LEARNING?.dueReviews()||[],item=due[0];
 if(!item)return '';
 const a=activityMeta(item.lesson,item.index);
 return `<section class="academy-revision" aria-label="Suggestion de révision"><span class="revision-symbol">${ic('refresh')}</span><div><span class="kicker">UNE RÉVISION POUR CONSOLIDER</span><strong>${esc(a.title)}</strong><p>${esc(item.lesson.name)} · Une nouvelle situation après quelques jours.</p></div><button class="quiet outline" data-spaced-review="${item.lesson.id}:${item.index}">Réviser</button></section>`;
}
function academyMasteryMarkup(){
 const recap=window.PC_LEARNING?.masteryRecap()||{acquired:[],review:[],badges:[]};
 return `<section class="profile-mastery" aria-label="Récapitulatif de mes acquis"><div class="profile-section-heading"><h2>Mes acquis, en un regard</h2><span class="profile-badge-count">${recap.badges.length} badge${recap.badges.length>1?'s':''}</span></div><p class="profile-mastery-intro">Un badge représente une compétence validée en finale, avec ses corrections terminées.</p>${recap.badges.length?`<div class="mastery-badges">${recap.badges.map(badge=>`<button class="mastery-badge" data-badge-details="${badge.id}" aria-label="Voir les acquis de ${esc(badge.name)}"><span class="mastery-badge-icon">${ic(badge.icon)}<i>${ic('check')}</i></span><strong>${esc(badge.name)}</strong><small>Compétence acquise</small></button>`).join('')}</div>`:'<div class="mastery-empty">Votre premier badge apparaîtra après une mission finale réussie et ses éventuelles corrections.</div>'}${recap.review.length?`<div class="mastery-review"><strong>À consolider</strong><p>${recap.review.map(item=>esc(item.lesson.name)).join(' · ')}</p><span>Les activités à corriger restent disponibles gratuitement.</span></div>`:''}</section>`;
}
function openMasteryBadge(id){
 const lesson=lessons.find(item=>item.id===id);if(!lesson||!isDone(lesson))return;
 const badge=window.PC_LEARNING?.badges().find(item=>item.id===id),outcomes=window.PC_COMPETENCIES?.outcomes(id,4)||[lesson.name];
 const date=badge?.earnedAt?new Date(badge.earnedAt).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'';
 openModal(`<div class="badge-detail-emblem">${ic(lesson.icon)}</div><span class="kicker">COMPÉTENCE MAÎTRISÉE</span><h2>${esc(lesson.name)}</h2><p>Vous avez validé cette compétence et terminé ses corrections.</p><h3>Ce que je sais faire</h3><ul class="badge-outcomes">${outcomes.map(text=>`<li>${esc(text)}</li>`).join('')}</ul>${date?`<p class="small-muted">Badge obtenu le ${esc(date)}.</p>`:''}${s.assessments?.[id]?`<button class="quiet outline" id="badgeReport">Voir le bilan de la finale</button>`:''}<button class="action" data-close>Revenir à mon profil</button>`);
 if($('badgeReport'))$('badgeReport').onclick=()=>window.openFinalReport?.(id);
}

let pageCompanion=null,lastPageCompanionContext='';
function destroyPageCompanion(preserveContext=false){pageCompanion?.destroy();pageCompanion=null;if(!preserveContext)lastPageCompanionContext='';}
function mountPageCompanion(){
 if(!$('mission').hidden)return;
 let host=$('pageCompanion');
 if(!host){host=document.createElement('aside');host.id='pageCompanion';host.setAttribute('aria-label','Votre guide');$('app').insertBefore(host,$('bottom'));}
 const target=academyNextTarget(),{l,index,review,replay,a}=target;
 const contexts={
  learn:{title:'Votre prochaine activité',text:`La prochaine activité est « ${a.title} ». ${index===4?'Vous la réaliserez en autonomie.':'Lancez-la pour commencer.'}`,onStart:()=>startActivity(l,index,review)},
  catalog:{title:'Les thèmes',text:'Choisissez un thème pour découvrir ses activités.'},
  offers:{title:'Votre formule',text:'Découvrez les trois offres de l’Académie.'},
  profile:{title:'Vos acquis',text:'Retrouvez vos badges et les compétences à consolider.'},
  settings:{title:'À votre rythme',text:'Adaptez les préférences pour apprendre confortablement.'}
 };
 const context=contexts[page]||contexts.learn,signature=`${page}:${page==='learn'?l.id+':'+index+':'+review+':'+replay:''}`;
 const ready=s.avatar!==null&&['tu','vous'].includes(s.addressMode)&&s.placementStatus!=='unseen'&&$('modal').hidden&&$('onboarding').hidden&&!document.getElementById('learnerSetup');
 const autoSpeak=page==='learn'&&ready&&signature!==lastPageCompanionContext;
 if(ready)lastPageCompanionContext=signature;
 if(window.PC_COACH?.createPresence){pageCompanion=PC_COACH.createPresence({host,mode:'page',...context,text:academyAddress(context.text),autoSpeak,voiceEnabled:s.coachVoiceEnabled!==false});}
 else{host.innerHTML=`<div class="page-companion-fallback"><img src="assets/guide/guide-ressource.webp" alt="" width="78" height="90"><h2>${esc(context.title)}</h2><p>${esc(academyAddress(context.text))}</p></div>`;}
}
function academyLearnMarkup(){
 const next=nextLesson(),focus=focusedMapLesson();
 return `<div class="learn-wrap academy-v9-learn"><div class="map-heading"><div><span class="kicker">MON PARCOURS</span><h1>${s.name?'Bonjour, '+esc(s.name):'Votre parcours'}</h1></div><button class="avatar-small" data-page="profile" aria-label="Mon profil">${avatarSVG(s.avatar??0)}</button></div>${academyDailyMarkup()}${academyNextMarkup(next)}${academyRevisionMarkup()}<div class="map-intro"><span>${lessons.filter(isDone).length}/${lessons.length} compétences validées</span>${focus.id!==next.id?'<button class="text-link" data-map-current>Revenir à mon thème en cours</button>':'<span>Quatre entraînements, une finale</span>'}</div>${mapMarkup()}<div class="academy-practice-card"><div>${PC.icon('computer-line')}<div><strong>Bureau libre</strong><p>${s.premium?'Pratiquez sans mission. Vos fichiers sont conservés automatiquement.':'Un espace pour pratiquer librement avec Premium.'}</p></div></div><button class="quiet outline" id="freeDesktopButton">${s.premium?'Ouvrir le bureau':ic('lock')+' Découvrir Premium'}</button></div><div class="academy-secondary-links"><button class="quiet" id="tryDesktop">Essayer un atelier Internet</button><button class="quiet" id="placementLearn">${(s.placementResults||[]).length?'Mon test de départ':'Trouver mon niveau de départ'}</button></div></div><button class="resume-float" hidden data-lesson="${next.id}">${ic('play')} Continuer<span>${esc(next.name)}</span></button>`;
}
function competencyStatus(l){
 if(isDone(l))return {key:'acquired',label:'Acquise',detail:'Mission finale et corrections validées'};
 const queue=s.review[l.id]||[];
 if(queue.length)return {key:'review',label:'À revoir',detail:`${queue.length} activité${queue.length>1?'s':''} à corriger`};
 if(completed(l.id)>0)return {key:'ongoing',label:'En cours',detail:`${completed(l.id)}/5 activités réalisées`};
 if((s.placementValidated||[]).includes(l.id))return {key:'positioned',label:'Repérée au test',detail:'Finale non encore validée'};
 return {key:'new',label:'À découvrir',detail:'Aucune activité réalisée'};
}
function academyProfileMarkup(){
 return `<div class="content-wrap"><span class="kicker">MON PROFIL</span><div class="profile-head"><div class="profile-avatar">${avatarSVG(s.avatar??0)}</div><div><h1>${esc(s.name||'Mon profil')}</h1><p>${s.premium?'Premium · démonstration':'Découverte'}</p><div class="profile-actions"><button class="quiet outline" id="editAvatar">Changer mon avatar</button><button class="quiet outline" id="addressPreferences">Le guide me dit « ${s.addressMode==='tu'?'tu':'vous'} »</button></div></div></div><div class="profile-grid"><div class="metric">${ic('flame')}<strong>${streak()}</strong><span>jours de série</span></div><div class="metric">${ic('award')}<strong>${s.xp}</strong><span>points XP</span></div><div class="metric">${ic('check')}<strong>${lessons.filter(isDone).length}/13</strong><span>compétences validées</span></div></div>${academyMasteryMarkup()}<div class="profile-section-heading"><h2>Mes compétences</h2><button class="quiet" id="placementProfile">${(s.placementResults||[]).length?'Bilan du test de départ':'Faire le test de départ'}</button></div><div class="skills-list">${lessons.map(l=>{const status=competencyStatus(l);return `<article class="skill-row"><span class="skill-symbol">${ic(l.icon)}</span><div><strong>${esc(l.name)}</strong><small>${esc(status.detail)}</small></div><span class="skill-status status-${status.key}">${status.label}</span>${s.assessments?.[l.id]?`<button class="quiet" data-final-report="${l.id}" aria-label="Bilan de ${esc(l.name)}">Voir le bilan</button>`:'<span class="skill-no-report">—</span>'}</article>`}).join('')}</div></div>`;
}
function academyBindV9(){
 document.querySelectorAll('[data-map-index]').forEach(button=>button.onclick=()=>{const l=lessons[Number(button.dataset.mapIndex)];if(!l)return;mapFocusId=l.id;render();document.querySelector('.focused-map')?.scrollIntoView({block:'start'});});
 document.querySelectorAll('[data-map-current]').forEach(button=>button.onclick=()=>{mapFocusId=null;render();$('page').scrollTop=0;});
 document.querySelectorAll('[data-spaced-review]').forEach(button=>button.onclick=()=>{const [id,value]=button.dataset.spacedReview.split(':');const l=lessons.find(item=>item.id===id),i=Number(value);if(l&&allowed(l)&&i<completed(id)&&!(s.review[id]||[]).includes(i))startActivity(l,i,false,false,{spacedRevision:true});});
 document.querySelectorAll('[data-badge-details]').forEach(button=>button.onclick=()=>openMasteryBadge(button.dataset.badgeDetails));
 document.querySelectorAll('[data-final-report]').forEach(button=>button.onclick=()=>window.openFinalReport?.(button.dataset.finalReport));
 if($('freeDesktopButton'))$('freeDesktopButton').onclick=()=>{if(!s.premium){navigate('offers');return}window.startFreeDesktop?.()};
 if($('addressPreferences'))$('addressPreferences').onclick=()=>showLearningPreferences(true);
 for(const id of ['placementSettings','placementLearn','placementProfile'])if($(id))$(id).onclick=()=>(s.placementResults||[]).length?openPlacementSummary():offerPlacementTest(true);
}

let learnerDialogCleanup=null;
function createLearnerDialog(html,{onEscape}={}){
 learnerDialogCleanup?.();
 window.PC_VOICE?.stop();
 const app=$('app'),priorInert=app.inert,opener=document.activeElement;
 const overlay=document.createElement('div');overlay.id='learnerSetup';overlay.className='learner-setup-backdrop';
 overlay.innerHTML=`<section class="learner-setup-card" role="dialog" aria-modal="true" aria-labelledby="learnerSetupTitle" tabindex="-1">${html}</section>`;
 app.inert=true;document.body.append(overlay);
 let closed=false;const close=()=>{if(closed)return;closed=true;overlay.remove();app.inert=priorInert;if(learnerDialogCleanup===close)learnerDialogCleanup=null;if(opener?.isConnected)opener.focus();};learnerDialogCleanup=close;
 overlay.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&onEscape){event.preventDefault();onEscape(close);return;}
  if(event.key!=='Tab')return;
  const nodes=[...overlay.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')].filter(el=>el.type!=='radio'||el.checked);
  const first=nodes[0],last=nodes[nodes.length-1];
  if(event.shiftKey&&(document.activeElement===first||document.activeElement===overlay.firstElementChild)){event.preventDefault();last?.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
 });
 overlay.querySelector('input:checked,button,input')?.focus();
 return {overlay,close};
}
function beginLearnerSetup(){
 if(!['tu','vous'].includes(s.addressMode)){showLearningPreferences(false,()=>offerPlacementTest());return}
 if(s.placementStatus==='unseen'){offerPlacementTest();return}
 s.coachWelcomeSeen=true;save();
}
function showLearningPreferences(force=false,callback){
 if(!force&&['tu','vous'].includes(s.addressMode)){callback?.();return}
 const selected=s.addressMode||'vous';
 const modal=createLearnerDialog(`<span class="kicker">VOTRE GUIDE, À VOTRE FAÇON</span><h1 id="learnerSetupTitle">Comment dois-je m’adresser à vous ?</h1><p>Choisissez le ton qui vous met à l’aise. Ce choix reste modifiable dans votre profil.</p><form id="addressForm"><div class="address-options">${[['vous','Avec « vous »','« Ouvrez le navigateur, je vous accompagne. »'],['tu','Avec « tu »','« Ouvre le navigateur, je t’accompagne. »']].map(([value,title,text])=>`<label class="address-choice"><input type="radio" name="addressMode" value="${value}" ${selected===value?'checked':''}><span><strong>${title}</strong><small>${text}</small></span></label>`).join('')}</div><div class="learner-setup-actions"><button class="action" type="submit">${force?'Enregistrer':'Continuer'} ${ic('arrow')}</button>${force?'<button class="quiet" type="button" id="cancelAddress">Annuler</button>':''}</div></form>`,{onEscape:force?close=>close():null});
 modal.overlay.querySelector('#addressForm').onsubmit=event=>{event.preventDefault();s.addressMode=new FormData(event.currentTarget).get('addressMode')==='tu'?'tu':'vous';save();modal.close();render();callback?.();};
 modal.overlay.querySelector('#cancelAddress')?.addEventListener('click',modal.close);
}
function offerPlacementTest(force=false){
 if(!force&&s.placementStatus!=='unseen'){s.coachWelcomeSeen=true;save();return}
 const prior=s.placementStatus;
 const skip=close=>{if(prior==='unseen')s.placementStatus='skipped';s.coachWelcomeSeen=true;save();close();render();};
 const modal=createLearnerDialog(`<span class="kicker">UN POINT DE DÉPART ADAPTÉ</span><h1 id="learnerSetupTitle">Où en êtes-vous avec l’ordinateur ?</h1><p>Quatre petits essais pratiques permettent de repérer les bases déjà maîtrisées. Le test est facultatif et se fait sans aide.</p><div class="placement-details"><span>${ic('monitor')} Manipulations sur le bureau</span><span>${ic('bolt')} Aucun éclair utilisé</span><span>${ic('shield')} La progression actuelle est conservée</span></div><div class="learner-setup-actions"><button class="action" id="beginPlacement">${prior==='done'?'Refaire le test':'Faire le test de départ'} ${ic('arrow')}</button><button class="quiet outline" id="skipPlacement">${prior==='done'?'Revenir au parcours':'Ignorer pour le moment'}</button></div><p class="learner-setup-footnote">Ce test reste disponible dans les paramètres.</p>`,{onEscape:skip});
 modal.overlay.querySelector('#skipPlacement').onclick=()=>skip(modal.close);
 modal.overlay.querySelector('#beginPlacement').onclick=()=>{s.coachWelcomeSeen=true;save();modal.close();window.startPlacementTest?.();};
}
function openPlacementSummary(){
 const results=Array.isArray(s.placementResults)?s.placementResults:[];
 if(!results.length){offerPlacementTest(true);return}
 const next=nextLesson(),passed=results.filter(r=>r.passed&&!r.hadError).length;
 openModal(`<span class="kicker">MON TEST DE DÉPART</span><h2>Un point de départ pour apprendre</h2><p>${passed} base${passed>1?'s':''} repérée${passed>1?'s':''} sur ${results.length}. Ce repérage permet d’adapter le parcours ; il ne remplace pas les missions finales.</p><div class="placement-result-list">${results.map(r=>{const l=lessons.find(l=>l.id===r.lessonId),acquired=r.passed&&!r.hadError;return `<div><strong>${esc(l?.name||r.lessonId)}</strong><span class="skill-status ${acquired?'status-positioned':'status-review'}">${acquired?'Base repérée':r.skipped?'À découvrir':'À consolider'}</span></div>`}).join('')}</div><div class="placement-recommendation"><small>POINT DE DÉPART CONSEILLÉ</small><strong>${esc(next.name)}</strong><p>Les thèmes précédents restent accessibles pour revoir les bases.</p></div><button class="action" id="placementReturnMap">Voir mon parcours ${ic('arrow')}</button><button class="quiet" id="retakePlacement">Refaire le test</button><button class="quiet" data-close>Fermer</button>`);
 $('placementReturnMap').onclick=()=>{mapFocusId=null;navigate('learn')};
 $('retakePlacement').onclick=()=>{closeModal();offerPlacementTest(true)};
}
function showLearningHelp(){
 openModal(`<span class="kicker">VOTRE PARCOURS</span><h2>Apprendre en pratiquant</h2><div class="learning-help-steps"><p><strong>1. Une activité à la fois.</strong> La pastille allumée indique où commencer.</p><p><strong>2. Un guide toujours à droite.</strong> Pendant les entraînements, il donne une consigne à la fois. Les repères et les démonstrations s’ouvrent à votre demande.</p><p><strong>3. Une finale en autonomie.</strong> Après quatre entraînements, une mission sans aide vérifie les acquis. Le personnage peut seulement relire l’objectif à votre demande.</p><p><strong>4. Une activité par jour.</strong> C’est l’objectif proposé. Vous pouvez continuer ; des révisions sont suggérées après quelques jours.</p></div><p>Chaque réussite affiche Bravo, puis la suite commence après trois secondes.</p><button class="action" data-close>Revenir au parcours</button>`);
}
function openStructuresDashboard(){
 const acquired=lessons.filter(isDone).length,review=lessons.filter(l=>(s.review[l.id]||[]).length).length;
 openModal(`<div class="structures-dashboard"><span class="kicker">STRUCTURES · SUIVI DES COMPÉTENCES</span><h2>Les compétences d’un apprenant</h2><div class="structures-learner"><div class="structures-avatar">${avatarSVG(s.avatar??0)}</div><div><span>APPRENANT SÉLECTIONNÉ</span><strong>${esc(s.name||'Mon profil apprenant')}</strong><small>${s.premium?'Premium · démonstration':'Découverte'}</small></div></div><p class="structures-local-note">Profil local de démonstration : ces résultats proviennent des activités réalisées dans ce navigateur. Aucun autre compte apprenant n’est connecté.</p><div class="structures-metrics"><div><strong>${acquired}/13</strong><span>compétences acquises</span></div><div><strong>${review}</strong><span>thèmes à revoir</span></div><div><strong>${(s.placementValidated||[]).length}</strong><span>bases repérées au test</span></div></div><label class="structures-filter">Afficher<select id="structureFilter"><option value="all">Toutes les compétences</option><option value="acquired">Compétences acquises</option><option value="review">À revoir</option><option value="ongoing">En cours</option></select></label><div id="structuresSkills" class="structures-skills"></div><p class="small-muted">« Acquise » signifie que les cinq activités et les corrections sont validées. Le test de départ est présenté séparément.</p><button class="quiet" data-close>Fermer le tableau de bord</button></div>`);
 const draw=()=>{const filter=$('structureFilter').value,visible=lessons.filter(l=>filter==='all'||competencyStatus(l).key===filter);$('structuresSkills').innerHTML=visible.length?`<table><thead><tr><th>Compétence</th><th>État</th><th>Activités</th><th>Bilan</th></tr></thead><tbody>${visible.map(l=>{const status=competencyStatus(l);return `<tr><th scope="row">${esc(l.name)}</th><td><span class="skill-status status-${status.key}">${status.label}</span></td><td>${completed(l.id)}/5</td><td>${s.assessments?.[l.id]?`<button class="quiet" data-structure-report="${l.id}">Consulter</button>`:'<span class="small-muted">Pas de finale</span>'}</td></tr>`}).join('')}</tbody></table>`:'<p class="structures-empty">Aucune compétence dans cette catégorie pour le moment.</p>';$('structuresSkills').querySelectorAll('[data-structure-report]').forEach(button=>button.onclick=()=>window.openFinalReport?.(button.dataset.structureReport));};
 $('structureFilter').onchange=draw;draw();
}
