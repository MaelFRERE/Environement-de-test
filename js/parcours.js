/* A completed final and a starting-level result remain distinct. */
function isDone(l){return completed(l.id)>=5&&!(s.review[l.id]||[]).length}
function isReady(l){return isDone(l)||((s.placementValidated||[]).includes(l.id)&&!(s.review[l.id]||[]).length)}
function allowed(l){
 if(l.group&&!s.premium)return false;
 const group=lessons.filter(x=>x.group===l.group),position=group.indexOf(l);
 return group.slice(0,position).every(isReady);
}
function nextLesson(){return lessons.find(l=>!isReady(l)&&allowed(l))||lessons.find(l=>allowed(l)&&!isDone(l))||lessons[0]}
let mapFocusId=null;
function focusedMapLesson(){return lessons.find(l=>l.id===mapFocusId)||nextLesson()}
function mapMarkup(){
 const l=focusedMapLesson(),count=completed(l.id),queue=s.review[l.id]||[],ready=allowed(l),position=lessons.indexOf(l);
 const positioned=(s.placementValidated||[]).includes(l.id)&&!queue.length&&!isDone(l),current=count>=5&&queue.length?queue[0]:Math.min(count,4);
 const shifts=[-56,38,92,20,-62],row=144,ys=shifts.map((_,i)=>58+i*row),xs=shifts.map(x=>240+x);
 const lines=shifts.slice(1).map((_,i)=>`<path class="${i<count?'road-done':''}" d="M${xs[i]} ${ys[i]} C${xs[i]} ${ys[i]+76} ${xs[i+1]} ${ys[i+1]-76} ${xs[i+1]} ${ys[i+1]}"/>`).join('');
 return `<section class="map-unit focused-map" aria-label="Les activités du thème ${esc(l.name)}">
  <header class="unit-header"><div><span class="kicker">THÈME ${String(position+1).padStart(2,'0')} · ${l.group?'PREMIUM':'DÉCOUVERTE'}</span><h2>${esc(l.name)}</h2></div><span class="unit-count">${count}/5</span></header>
  <div class="map-theme-navigation"><button class="quiet" data-map-index="${position-1}" ${position===0?'disabled':''} aria-label="Thème précédent">‹ Précédent</button><span>${isDone(l)?'Compétence validée':positioned?'Bases repérées au test':ready?'Un geste après l’autre':'Thème à débloquer'}</span><button class="quiet" data-map-index="${position+1}" ${position===lessons.length-1?'disabled':''} aria-label="Thème suivant">Suivant ›</button></div>
  ${!ready?`<div class="map-locked-message">${ic('lock')}<p>${l.group&&!s.premium?'Ce thème fait partie de Premium.':'Terminez les thèmes précédents pour commencer celui-ci.'}</p><button class="quiet outline" ${l.group&&!s.premium?'data-page="offers"':'data-map-current'}>${l.group&&!s.premium?'Voir Premium':'Mon thème en cours'}</button></div>`:''}
  ${positioned?'<p class="map-positioned-note">Le test permet de poursuivre plus loin. Ces activités restent disponibles pour revoir les bases ; leur finale reste à valider.</p>':''}
  <div class="trail activity-trail" style="--rows:5"><svg class="trail-svg" viewBox="0 0 480 720" aria-hidden="true">${lines}</svg>${l.activities.map((_,i)=>{
   const a=activityMeta(l,i),review=queue.includes(i),done=i<count&&!review,available=ready&&i<=count,active=ready&&i===current;
   return `<div class="trail-row" style="--shift:${shifts[i]}px"><button class="lesson-node activity-node ${done?'complete':active?'current':'locked'}" ${available?`data-guided-start="${l.id}:${i}"`:`data-lesson="${l.id}"`} aria-label="Activité ${i+1} : ${esc(a.title)}${i===4?', mission finale sans aide':''}${!available?', à débloquer':''}"><span class="node-ring" style="--angle:${done?360:0}deg"><span class="node-core">${ic(done?'check':i===4?'shield':available?'play':'lock')}</span></span><span class="node-label">${esc(a.title)}</span><small class="node-activity-meta">${review?'À revoir':i===4?'Mission finale · Sans aide':done?'Réviser · Nouvelle situation':`Entraînement ${i+1}/4 · ~5 min`}</small>${active?`<span class="start-tag">${review?'CORRIGER':count?'CONTINUER':'COMMENCER'}</span>`:''}</button></div>`;
  }).join('')}</div>
  <div class="milestone ${isDone(l)?'earned':''}">${ic(isDone(l)?'check':'shield')}<span>${isDone(l)?'Compétence acquise':count===5&&queue.length?'Les corrections vous attendent':'Une finale en autonomie pour valider'}</span>${s.assessments?.[l.id]?`<button class="quiet" data-final-report="${l.id}">Voir mon bilan</button>`:''}</div>
  <button class="map-all-themes quiet" data-page="catalog">Voir tous les thèmes dans le catalogue ${ic('arrow')}</button>
 </section>`;
}
function openLesson(id){
 const l=lessons.find(x=>x.id===id);if(!l)return;
 if(l.group&&!s.premium){openModal(`<div class="modal-icon">${ic('lock')}</div><span class="kicker">PREMIUM</span><h2>${esc(l.name)}</h2><p>Cette compétence comprend cinq ateliers pratiques. Débloquez les simulateurs avancés avec Premium.</p><button class="action" data-page="offers">Découvrir Premium</button><button class="quiet" data-close>Retour</button>`);return}
 if(!allowed(l)){notify('Terminez la compétence précédente pour débloquer celle-ci.');return}
 const count=completed(id),q=s.review[id]||[],positioned=(s.placementValidated||[]).includes(id)&&!q.length&&!isDone(l);
 openModal(`<span class="kicker">${l.group?'PREMIUM':'DÉCOUVERTE'} · ${count}/5 ACTIVITÉS</span><h2>${esc(l.name)}</h2>${positioned?'<p>Ces bases ont été repérées au test de départ. Vous pouvez les revoir et valider la mission finale.</p>':''}<div class="activity-list">${l.activities.map((_,i)=>{const a=activityMeta(l,i);return `<button class="activity-row ${i===count?'next':''}" data-guided-start="${l.id}:${i}" ${i>count?'disabled':''}><span class="activity-number">${i<count?ic('check'):i+1}</span><span><strong>${esc(a.title)}</strong><small>${i===4?'Mission finale':i<count?'Réviser · Nouvelle situation':i===count?'Prête à commencer':'À débloquer'}</small></span>${ic(i>count?'lock':'play')}</button>`}).join('')}</div>${count===5&&q.length?`<button class="action" data-review="${l.id}">Corriger mes ${q.length} exercice(s)</button>`:''}<p class="small-muted">${s.premium?'Énergie illimitée':'1 éclair par activité · Corrections gratuites'}</p><button class="quiet" data-close>Fermer</button>`);
}
