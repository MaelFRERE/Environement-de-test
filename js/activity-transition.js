// Save success once, then move on. A countdown never spends energy itself.
let activitySuccess=null;
const SUCCESS_DELAY_MS=3000;

function recordActivitySuccess(current){
 if(current.recorded)return;
 current.recorded=true;current.reward=0;
 const {l,i,review,demo,hadError}=current;
 if(current.placement){recordPlacementResult(current);return;}
 if(demo)return;
 if(review){if(!hadError)s.review[l.id]=(s.review[l.id]||[]).filter(n=>n!==i);}
 else if(i===completed(l.id)){
  s.progress[l.id]=i+1;current.reward=i===4?30:10;s.xp+=current.reward;
 }
 if(current.assessment)storeAssessmentResult(current,true);
 else refreshAssessmentSummary(l.id);
 window.PC_LEARNING?.recordSuccess(current);
 save();renderHeader();
}

function nextActivityTarget(current){
 const {l,i,review,demo}=current;
 if(current.placement)return placementNextTarget(current);
 if(demo)return i<4?{l,i:i+1,review:false,demo:true}:null;
 if(current.spacedRevision)return null;
 if(!review&&i<4)return{l,i:i+1,review:false,demo:false};
 const pending=s.review[l.id]||[];
 if(pending.length)return{l,i:pending.find(n=>n!==i)??pending[0],review:true,demo:false};
 const next=lessons.find(candidate=>allowed(candidate)&&!isReady(candidate));
 if(!next)return null;
 const queue=s.review[next.id]||[];
 return{l:next,i:completed(next.id)>=5?queue[0]:completed(next.id),review:completed(next.id)>=5,demo:false};
}

function cancelActivitySuccess(){
 if(!activitySuccess)return;
 const current=activitySuccess;activitySuccess=null;
 clearInterval(current.timer);document.removeEventListener('visibilitychange',current.onVisibility);
 current.overlay.remove();current.inertBefore.forEach(([el,value])=>{if(el.isConnected)el.inert=value;});
}

function presentActivitySuccess(current,message){
 cancelActivitySuccess();
 const target=nextActivityTarget(current),mission=$('mission');
 refreshEnergy();
 const exhausted=target&&!target.placement&&!target.review&&!target.demo&&!s.premium&&s.energy<=0;
 const validated=!current.demo&&!current.placement&&(current.i===4||current.review)&&isDone(current.l);
 const title=current.placement?(current.hadError?'Essai terminé, ce thème sera repris.':'Bravo, essai réussi !'):validated?'Bravo, compétence validée !':current.review&&!current.hadError?'Bravo, correction réussie !':'Bravo, exercice réussi !';
 const nextTitle=target?activityMeta(target.l,target.i).title:'';
 const nextType=target?.placement?'Test de départ · Sans aide':target?.review?'Correction gratuite':target?.i===4?'Mission finale · Sans aide':target?'Activité '+(target.i+1)+'/5':'';
 const badge=current.placement?'Test de départ · Sans éclair':current.demo?'Aperçu gratuit':current.review?'Correction gratuite':current.reward?'+'+current.reward+' XP':'Activité révisée';
 const pending=s.review[current.l.id]||[];
 const detail=current.placement?'Le résultat sert à choisir un point de départ. Il ne valide pas une compétence du parcours.':current.demo?'Cet aperçu ne modifie pas votre progression.':pending.length&&current.i===4?'Votre réussite est enregistrée. Les exercices à revoir reviennent maintenant, gratuitement.':'Votre réussite est enregistrée.';
 const destination=exhausted?`<div class="success-next"><small>UNE PAUSE BIEN MÉRITÉE</small><strong>Vos 5 éclairs ont été utilisés.</strong><p>Revenez demain ou passez en Premium pour poursuivre.</p></div>`:target?`<div class="success-next"><small>À SUIVRE · ${esc(target.l.name)}</small><strong>${esc(nextTitle)}</strong><p>${esc(nextType)}${!target.placement&&!target.review&&!target.demo?' · '+(s.premium?'Énergie illimitée':'1 éclair'):''}</p></div>`:`<div class="success-next"><small>${current.placement?'TEST TERMINÉ':current.demo?'APERÇU TERMINÉ':'PARCOURS'}</small><strong>${current.placement?'Votre point de départ est prêt.':current.demo?'Vous avez terminé cet aperçu.':validated?'Cette compétence est acquise.':'Votre progression est à jour.'}</strong><p>${current.placement?'Le bilan du test va s’afficher.':'Retour à votre carte de progression.'}</p></div>`;
 const overlay=document.createElement('div');overlay.className='activity-success';
 overlay.innerHTML=`<section class="activity-success-card" role="dialog" aria-modal="true" aria-labelledby="successTitle" aria-describedby="successBody" tabindex="-1"><button type="button" id="successExit" class="success-close" aria-label="Retour au parcours">${ic('close')}</button><div class="success-emblem" aria-hidden="true">${ic('check')}</div><span class="success-badge">${esc(badge)}</span><h2 id="successTitle">${esc(title)}</h2><p id="successBody">${esc(message)}</p><p class="success-saved">${esc(detail)}</p>${current.newBadge?`<p class="success-new-badge">${ic('check')} Badge « ${esc(current.l.name)} » obtenu</p>`:''}${current.report?assessmentSummaryMarkup(current.report,true)+'<button type="button" class="success-report-link" id="successReport">Lire mon bilan et suspendre la suite</button>':''}${destination}<div class="success-countdown"><p id="successCountdown">${exhausted?'Les options s’affichent':target?'La suite commence':'Retour au parcours'} dans <strong id="successSeconds">3</strong> s.</p><div class="success-timeline" aria-hidden="true"><i></i></div></div><div class="success-buttons"><button type="button" id="successNow" class="action">${exhausted?'Voir mes options':target?'Continuer maintenant':'Retour au parcours'} ${ic('arrow')}</button><button type="button" id="successStay" class="quiet">Rester sur cet exercice</button></div></section>`;
 const inertBefore=[...mission.children].map(el=>[el,el.inert]);inertBefore.forEach(([el])=>el.inert=true);mission.append(overlay);
 const record={overlay,inertBefore,timer:null,onVisibility:null};activitySuccess=record;
 const advance=()=>{if(activitySuccess===record&&session===current&&current.passed)completeActivity();};
 const stay=()=>{if(activitySuccess!==record)return;cancelActivitySuccess();$('feedback').textContent='Bravo ! '+message+' La suite est en pause.';$('nextTask').focus();};
 overlay.querySelector('#successNow').onclick=advance;
 overlay.querySelector('#successStay').onclick=stay;
 overlay.querySelector('#successExit').onclick=()=>{if(activitySuccess===record){if(current.placement)stopPlacementTest();else closeMission();}};
 overlay.querySelector('#successReport')?.addEventListener('click',()=>openFinalReport(current.l.id));
 overlay.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();stay();return;}
  if(event.key!=='Tab')return;
  const buttons=[...overlay.querySelectorAll('button')],first=buttons[0],last=buttons[buttons.length-1];
  if(event.shiftKey&&(document.activeElement===first||document.activeElement===overlay.firstElementChild)){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
 overlay.firstElementChild.focus();
 if('speechSynthesis'in window)speechSynthesis.cancel();
 let remaining=SUCCESS_DELAY_MS,lastTick=performance.now();
 record.onVisibility=()=>{lastTick=performance.now();};document.addEventListener('visibilitychange',record.onVisibility);
 record.timer=setInterval(()=>{
  if(activitySuccess!==record){clearInterval(record.timer);return;}
  if(session!==current){cancelActivitySuccess();return;}
  const now=performance.now();if(!document.hidden)remaining-=now-lastTick;lastTick=now;
  overlay.querySelector('#successSeconds').textContent=String(Math.max(0,Math.ceil(remaining/1000)));
  overlay.querySelector('.success-timeline i').style.width=Math.max(0,remaining/SUCCESS_DELAY_MS*100)+'%';
  if(remaining<=0)advance();
 },100);
}
