// Moteur des ateliers. Aucun formulaire n'envoie de données hors du navigateur.
function mountActivity(a,ex,pass,msg){
 if(a.kind==='legacy')return mountLegacy(a.legacy,ex,pass,msg);
 const c=a.config,show=(title,body)=>ex.innerHTML=`<div class="sim"><div class="simbar"><span class="simdots">● ● ●</span>${esc(title)}<span class="simtag">SIMULATION</span></div><div class="simbody">${body}</div></div>`,btn=(id,t)=>`<button class="simbtn" id="${id}">${esc(t)}</button>`,on=(id,fn)=>$(id).onclick=fn;
 if(a.kind==='sequence'){let stage=0;function draw(){const [label,...options]=c.steps[stage];const order=options.map((v,i)=>({v,i})).sort((a,b)=>((a.i+stage+1)%options.length)-((b.i+stage+1)%options.length));show(label,`<div class="sim-steps">${c.steps.map((_,i)=>`<span class="${i<=stage?'filled':''}"></span>`).join('')}</div><div class="sim-menu">${order.map(({v,i})=>`<button class="simbtn menu-item" data-option="${i}">${esc(v)} <span>›</span></button>`).join('')}</div>`);ex.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{if(b.dataset.option!=='0')return msg('Ce bouton ne réalise pas l’action demandée. Relisez la consigne et essayez à nouveau.');stage++;if(stage===c.steps.length){b.classList.add('chosen');pass()}else draw()})}draw()}
 if(a.kind==='fields'){show(a.title,`${c.fields.map((f,i)=>`<label class="field">${esc(f.label)}${f.label==='Message'||f.label==='Texte'?`<textarea rows="2" id="f${i}" placeholder="${esc(f.placeholder)}"></textarea>`:`<input autocomplete="off" id="f${i}" placeholder="${esc(f.placeholder)}">`}</label>`).join('')}${btn('fieldOk',c.button)}`);on('fieldOk',()=>{const bad=c.fields.findIndex((f,i)=>$('f'+i).value.trim()!==f.value);if(bad!==-1){$('f'+bad).focus();msg('Vérifiez le champ « '+c.fields[bad].label+' ».');return}pass()})}
 if(a.kind==='typing'||a.kind==='edit'){show('Bloc-notes',`<div class="typing-target">${esc(c.text)}</div><label class="field">Votre texte<textarea id="typed" rows="3" spellcheck="false" autocomplete="off">${esc(c.start||'')}</textarea></label>${btn('typecheck','Valider le texte')}`);on('typecheck',()=> $('typed').value===c.text?pass():msg('Le texte ne correspond pas encore au modèle. Vérifiez les lettres, espaces et signes.'))}
 if(a.kind==='targets'){let n=0;const coords=[[22,22],[75,24],[55,65],[18,70],[85,65]];show('Atelier de précision',`<p id="hits">0 / 5 cibles</p><div class="target-board"><button id="target" aria-label="Cible"></button></div>`);function move(){const [x,y]=coords[n];$('target').style.left=x+'%';$('target').style.top=y+'%'}move();on('target',()=>{n++;$('hits').textContent=n+' / 5 cibles';if(n===5)pass();else move()})}
 if(a.kind==='double'){let opened=new Set();show('Explorateur de fichiers',`<div class="filegrid">${['Photos','Documents','Musique'].map((x,i)=>`<button class="filetile" data-double="${i}">${ic('folder')}<span>${x}</span></button>`).join('')}</div><p id="doubleCount">0 / 3 dossiers ouverts</p>`);ex.querySelectorAll('[data-double]').forEach(b=>{b.ondblclick=()=>{opened.add(b.dataset.double);b.classList.add('chosen');$('doubleCount').textContent=opened.size+' / 3 dossiers ouverts';if(opened.size===3)pass()};b.onclick=e=>{if(e.detail===0)msg('Utilisez le double-clic pour ouvrir ce dossier.')}})}
 if(a.kind==='context'){show('Explorateur de fichiers',`<button class="filetile" id="contextFile">${ic('file')}<span>Notes.txt</span></button>${btn('contextOpen','Menu contextuel (tactile)')}<div id="contextMenu"></div>`);function menu(){ $('contextMenu').innerHTML=`<div class="sim-menu">${btn('renameCtx','Renommer')}${btn('deleteCtx','Supprimer')}${btn('copyCtx','Copier')}</div>`;on('renameCtx',pass);on('deleteCtx',()=>msg('Ne supprimez pas le fichier.'));on('copyCtx',()=>msg('Choisissez Renommer.'))} $('contextFile').oncontextmenu=e=>{e.preventDefault();menu()};on('contextOpen',menu)}
 if(a.kind==='drag'){let chosen=null,done=new Set();show('Explorateur de fichiers',`<div class="filegrid">${c.items.map((x,i)=>`<button class="filetile" draggable="true" data-drag="${i}">${ic('file')}<span>${esc(x)}</span></button>`).join('')}</div><button id="drop" class="dropzone">${ic('folder')} ${esc(c.dest)} <span id="count">0 / ${c.items.length}</span></button>`);function move(i){if(i==null||i===''||!c.items[Number(i)]||done.has(i))return msg('Sélectionnez un fichier à déplacer.');done.add(i);ex.querySelector(`[data-drag="${i}"]`).disabled=true;chosen=null;$('count').textContent=done.size+' / '+c.items.length;if(done.size===c.items.length)pass()}ex.querySelectorAll('[data-drag]').forEach(b=>{b.onclick=()=>{chosen=b.dataset.drag;ex.querySelectorAll('[data-drag]').forEach(x=>x.classList.toggle('chosen',x===b))};b.ondragstart=e=>e.dataTransfer.setData('text/plain',b.dataset.drag)});$('drop').ondragover=e=>e.preventDefault();$('drop').ondrop=e=>{e.preventDefault();move(e.dataTransfer.getData('text/plain'))};on('drop',()=>move(chosen))}
 if(a.kind==='shortcut'){const text='Le numérique à mon rythme.';let copied=false,changed=false;show('Bloc-notes',`<label class="field">Texte source<input id="source" ${c.key==='z'?'':'readonly'} value="${text}"></label>${c.key==='v'?`<label class="field">Destination<input id="destination"></label>`:''}<div class="simactions">${btn('selectAll','Tout sélectionner')}${btn('copyBtn','Copier')}${c.key==='v'?btn('pasteBtn','Coller'):''}${btn('shortCheck','Vérifier')}</div><p id="clipstatus">Utilisez votre clavier.</p>`);const src=$('source');on('selectAll',()=>{src.focus();src.select()});function copy(){copied=src.selectionStart===0&&src.selectionEnd===text.length;$('clipstatus').textContent=copied?'Texte copié.':'Sélectionnez la phrase entière.';if(copied&&c.key==='c')pass()}on('copyBtn',copy);src.oncopy=e=>{copy();if(copied&&e.clipboardData){e.clipboardData.setData('text/plain',text);e.preventDefault()}};src.oninput=()=>{if(src.value!==text)changed=true;if(c.key==='z'&&changed&&src.value===text)pass()};if(c.key==='v'){on('pasteBtn',()=>{if(!copied)return msg('Copiez la phrase avant de la coller.');$('destination').value=text;pass()});$('destination').onpaste=e=>{if(copied&&e.clipboardData.getData('text/plain')===text)setTimeout(pass,0)}}on('shortCheck',()=>{if(c.key==='a'&&src.selectionStart===0&&src.selectionEnd===text.length)pass();else if(c.key==='z'&&changed&&src.value===text)pass();else msg('Le raccourci attendu n’a pas encore été réalisé.')})}
 if(a.kind==='format'){let bold=false,center=false;show('Traitement de texte',`<div class="simactions">${btn('bold','B · Gras')}${btn('center','Centrer')}</div><div class="paper"><h3 id="formatTitle" tabindex="0">Mon premier document</h3><p>Bienvenue dans cet atelier.</p></div>${btn('formatCheck','Valider')}`);let selected=false;$('formatTitle').onclick=()=>{selected=true;$('formatTitle').classList.add('chosen')};function apply(k){if(!selected)return msg('Sélectionnez d’abord le titre en cliquant dessus.');if(k==='b'){bold=!bold;$('formatTitle').style.fontWeight=bold?'800':'400'}else{center=!center;$('formatTitle').style.textAlign=center?'center':'left'}}on('bold',()=>apply('b'));on('center',()=>apply('c'));on('formatCheck',()=>bold&&center?pass():msg('Le titre doit être en gras et centré.'))}
 if(a.kind==='grid'){const formula={sum:'=B2+B3',sub:'=B2-B3',avg:'=MOYENNE(B2:B3)'}[c.mode];show('Tableur',`<table class="sheet"><thead><tr><th></th><th>A</th><th>B</th></tr></thead><tbody><tr><th>1</th><td>Élément</td><td>Valeur</td></tr><tr><th>2</th><td>Premier</td><td><input id="b2" aria-label="B2" value="${c.mode==='input'?'':c.a}"></td></tr><tr><th>3</th><td>Second</td><td><input id="b3" aria-label="B3" value="${c.mode==='input'?'':c.b}"></td></tr>${formula?'<tr><th>4</th><td>Résultat</td><td><input id="b4" aria-label="B4" placeholder="=..."></td></tr>':''}</tbody></table>${btn('calc','Valider')}`);on('calc',()=>{if($('b2').value!==c.a||$('b3').value!==c.b)return msg('Vérifiez les valeurs de B2 et B3.');if(formula&&$('b4').value.toUpperCase().replace(/\s/g,'')!==formula)return msg('Vérifiez la formule dans B4.');if(formula){$('b4').value=c.mode==='sum'?Number(c.a)+Number(c.b):c.mode==='sub'?Number(c.a)-Number(c.b):(Number(c.a)+Number(c.b))/2}pass()})}
 if(a.kind==='connect'){let from=null,links=[];show('Atelier réseau',`<div class="flow-board">${c.nodes.map((x,i)=>`<button class="flow-node" data-flow="${i}">${ic('flow')}<strong>${esc(x)}</strong></button>`).join('')}</div><div id="links" class="flow-links">Sélectionnez deux éléments pour les relier.</div><div class="simactions">${btn('clear','Effacer')}${btn('run','Lancer la simulation')}</div>`);function draw(){$('links').textContent=links.map(([a,b])=>c.nodes[a]+' → '+c.nodes[b]).join(' | ')||'Aucune connexion';ex.querySelectorAll('[data-flow]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.flow)===from))}ex.querySelectorAll('[data-flow]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.flow);if(from===null){from=n}else{if(from!==n&&!links.some(([a,b])=>a===from&&b===n))links.push([from,n]);from=null}draw()});on('clear',()=>{from=null;links=[];draw()});on('run',()=>links.length===c.order.length-1&&c.order.slice(0,-1).every((x,i)=>links.some(([a,b])=>a===x&&b===c.order[i+1]))?pass():msg('Le chemin des données ne correspond pas à la mission. Effacez les connexions incorrectes.'))}
}
let session=null,fitObserver=null,resizeObserver=null,activeDesktop=null,activeCoach=null;
function disposeExercise(){
 cancelActivitySuccess();
 if(activeDesktop?.options?.free)persistFreeDesktop(activeDesktop);
 if(activeCoach){activeCoach.destroy();activeCoach=null;}
 fitObserver?.disconnect();resizeObserver?.disconnect();fitObserver=null;resizeObserver=null;
 if(activeDesktop){activeDesktop.destroy();activeDesktop=null;}
}
function learnerText(text){return window.PC_COACH?.address?.(text)||text;}
function startActivity(l,i,review=false,demo=false,options={}){
 if(!l||!l.activities[i])return false;
 clearTimeout(toastTimer);$('toast').classList.remove('show');
 const placement=options.placement===true;
 if(!review&&!demo&&!placement&&!consumeEnergy()){if(session)closeMission();emptyEnergy();return false;}
 window.destroyPageCompanion?.();
 disposeExercise();
 const replay=!review&&!demo&&!placement&&completed(l.id)>i;
 const base=activityMeta(l,i);
 const variant=replay&&base.kind==='pc'?window.PC_VARIANTS?.get(base.scenario):null;
 const activityOverride=variant?{...base,scenario:variant,title:variant.title,info:variant.info}:replay?phoneReplayActivity(l,i,base):null;
 session={l,i,review,demo,placement,wasMastered:isDone(l),replay,spacedRevision:options.spacedRevision===true,activityOverride,assessment:i===4||placement,started:!!options.automatic&&i!==4&&!placement,hadError:false,passed:false,recorded:false,transitioning:false,attempt:0,progress:[],errors:[],placementIndex:options.placementIndex??0};
 $('app').inert=true;$('mission').hidden=false;renderMission();renderHeader();return true;
}
function fitExercise(){
 if(!$('mission')||$('mission').hidden||$('mission').classList.contains('pc-mode')||!$('fit-area')||!$('exercise'))return;
 const box=$('fit-area'),ex=$('exercise');ex.style.transform='none';const w=Math.min(740,Math.max(180,box.clientWidth));ex.style.width=w+'px';const h=ex.offsetHeight||1;const ratio=Math.min(1,box.clientWidth/w,box.clientHeight/h);ex.style.transform=`scale(${ratio})`;ex.style.marginLeft=Math.max(0,(box.clientWidth-w*ratio)/2)+'px';ex.style.marginTop=Math.max(0,(box.clientHeight-h*ratio)/2)+'px';
}
function renderMission(){
 disposeExercise();
 const {l,i,review,demo,placement}=session,assessment=i===4||placement,a={...(session.activityOverride||activityMeta(l,i))},pc=a.kind==='pc';
 session.assessment=assessment;session.progress=[];
 if(assessment)a.info=PC_ASSESSMENTS.get(l.id,a);
 a.info=learnerText(a.info);
 const thisSession=session,attempt=++session.attempt,current=()=>session===thisSession&&session.attempt===attempt;
 $('mission').classList.remove('mission-free');
 $('mission').classList.toggle('pc-mode',pc);$('mission').classList.add('mission-with-coach');$('mission').classList.toggle('mission-assessment',assessment);$('mission').classList.toggle('mission-placement',placement);
 const tools=`<button id="missionBrief" class="quiet">${ic('book')} <span>Ma mission</span></button>${assessment?'<span class="assessment-label">En autonomie</span>':`<button id="coachToggle" class="quiet" aria-pressed="true" aria-controls="activityCoach">${ic('help')} <span>Voix du guide</span></button>${pc?`<button id="showSteps" class="quiet pc-progress-badge" aria-label="Afficher les étapes de la mission" aria-expanded="false" aria-controls="stepPanel">${ic('check')} <span id="stepCount">0/${a.scenario.steps.length}</span></button><button id="hintTask" class="quiet" aria-label="Afficher un indice">${ic('help')} <span>Indice</span></button>`:''}`}<button id="restartTask" class="quiet" title="Recommencer sans utiliser d’éclair">${ic('refresh')} <span>Recommencer</span></button>`;
 const category=placement?`Test de départ · ${session.placementIndex+1}/4`:l.name+' · '+(assessment?'Mission finale'+(review?' · Correction':demo?' · Aperçu':''):demo?'Aperçu gratuit':review?'Correction':session.activityOverride?'Entraînement + · '+(i+1)+'/5':session.spacedRevision?'Révision · '+(i+1)+'/5':'Activité '+(i+1)+'/5');
 const initialFeedback=placement?'Réalisez cet essai en autonomie, ou choisissez « Je ne sais pas encore ».':assessment?'Réalisez la mission en autonomie. L’objectif reste disponible dans « Ma mission ».':pc?'Les étapes se valident au fil de vos gestes.':'Réalisez les manipulations pour continuer.';
 $('mission').innerHTML=`<header class="mission-header"><button class="screen-button" id="quitMission" aria-label="Quitter la mission">${ic('close')}</button><span class="mission-category">${esc(category)}</span><div class="mission-track">${Array.from({length:placement?4:5},(_,j)=>`<span class="${j<=(placement?session.placementIndex:i)?'filled':''}"></span>`).join('')}</div><span class="counter energy">${ic('bolt')} ${demo||review||placement?'Gratuit':s.premium?'∞':s.energy}</span><button class="screen-button" id="missionFullscreen" title="Plein écran" aria-label="Plein écran">${ic('fullscreen')}</button></header><div class="mission-main"><aside class="mission-guide"><div class="pc-guide-text"><span class="kicker">${placement?'TEST DE DÉPART':assessment?'VALIDATION EN AUTONOMIE':review?'À REVOIR':'À VOUS DE JOUER'}</span><h1 id="mission-title">${esc(a.title)}</h1><p>${esc(a.info)}</p></div><div class="mission-tools">${tools}</div>${pc&&!assessment?`<div class="pc-step-panel" id="stepPanel" hidden><strong>Votre mission</strong><ol>${a.scenario.steps.map((step,n)=>`<li data-step="${n}">${esc(step.label)}</li>`).join('')}</ol><div class="pc-hint" id="taskHint" hidden></div></div>`:''}</aside><div class="pc-learning-layout"><section id="fit-area" aria-label="${pc?'Ordinateur d’entraînement':'Simulateur'}"><div id="exercise"></div></section><aside id="activityCoach" class="pc-coach-panel" aria-label="Votre guide pour cette activité" hidden></aside></div></div><footer class="mission-footer"><div id="feedback" role="status" aria-live="polite">${esc(learnerText(initialFeedback))}</div><div class="mission-footer-actions">${placement?'<button class="quiet outline" id="placementSkip">Je ne sais pas encore</button>':''}<button class="action" id="nextTask" disabled>${placement?'Essai suivant':demo&&i===4?'Terminer l’aperçu':'Passer à la suite'} ${ic('arrow')}</button></div></footer>`;
 $('quitMission').onclick=()=>{
  if(!current())return;
  if(placement){stopPlacementTest();return;}
  if(session.passed||demo||review||confirm('Quitter cette activité ? Vous pourrez la recommencer. L’éclair utilisé ne sera pas remboursé.'))closeMission();
 };
 $('missionFullscreen').onclick=toggleFullscreen;
 $('restartTask').onclick=()=>{if(!current()||session.passed)return;session.passed=false;renderMission();};
 if(placement)$('placementSkip').onclick=()=>skipPlacementActivity();
 let hint=0;
 if(pc&&!assessment){
  $('showSteps').onclick=()=>{const panel=$('stepPanel');panel.hidden=!panel.hidden;$('showSteps').setAttribute('aria-expanded',String(!panel.hidden));};
  $('hintTask').onclick=()=>{$('stepPanel').hidden=false;$('showSteps').setAttribute('aria-expanded','true');$('taskHint').hidden=false;$('taskHint').textContent=learnerText(a.scenario.hints[hint++%a.scenario.hints.length]);};
 }
 const msg=t=>{
  if(!current()||session.passed)return;
  session.hadError=true;
  const pendingStep=session.progress.findIndex(done=>!done);
  session.errors.push({step:pendingStep<0?Math.max(0,session.progress.length-1):pendingStep,message:String(t||'Résultat à vérifier')});
  if(session.errors.length>30)session.errors.shift();
  const message=learnerText(assessment?'Le résultat ne correspond pas encore à la consigne. Vérifiez votre travail puis réessayez.':t);
  $('feedback').className='is-error';$('feedback').textContent=message+(demo||placement?'':assessment?' Cette mission devra être réussie sans erreur pour valider la compétence.':' Cet exercice reviendra en correction.');
  activeCoach?.showError(message);
  if(!session.review&&!demo&&!placement){const q=s.review[l.id]||[];if(!q.includes(i))q.push(i);s.review[l.id]=q;refreshAssessmentSummary(l.id);save();}
 };
 const pass=t=>{
  if(!current()||session.passed)return;
  session.passed=true;
  if(!pc)session.progress=[true];
  recordActivitySuccess(session);
  const message=learnerText((typeof t==='string'?t:a.why)||'La manipulation est réussie.');
  $('feedback').className='is-success';$('feedback').textContent=(placement&&session.hadError?'Essai terminé. ':'Bravo ! ')+message;
  $('nextTask').disabled=false;$('restartTask').disabled=true;if(placement)$('placementSkip').disabled=true;
  activeCoach?.success(message);
  if(!pc)$('exercise').querySelectorAll('button,input,textarea,select').forEach(b=>b.disabled=true);
  presentActivitySuccess(session,message);
 };
 $('nextTask').onclick=()=>{if(current())completeActivity();};
 if(pc){
  activeDesktop=PC.create($('exercise'),{
   scenario:a.scenario,assessment,placement,progressive:!assessment&&!a.scenario.variant,
   onSuccess:pass,onFeedback:msg,
   onEvent:event=>{if(current())activeCoach?.onEvent(event);},
   onProgress:(progress,steps)=>{
    if(!current())return;
    session.progress=progress.slice();activeCoach?.setProgress(progress);
    if(!assessment){$('stepCount').textContent=progress.filter(Boolean).length+'/'+steps.length;$('stepPanel').querySelectorAll('[data-step]').forEach((el,n)=>el.classList.toggle('done',progress[n]));}
   }
  });
 }else{
  mountActivity(a,$('exercise'),pass,msg);fitObserver=new MutationObserver(()=>requestAnimationFrame(fitExercise));fitObserver.observe($('exercise'),{childList:true,subtree:true,characterData:true});resizeObserver=new ResizeObserver(fitExercise);resizeObserver.observe($('fit-area'));requestAnimationFrame(fitExercise);
 }
 activeCoach=PC_COACH.create({
  host:$('activityCoach'),mission:$('mission'),desk:pc?activeDesktop:null,activity:a,assessment,placement,demo,review,
  enabled:s.guideEnabled!==false,voiceEnabled:s.coachVoiceEnabled!==false,
  showIntro:assessment?!session.started:!review&&!session.started,
  onBegin:()=>{if(current())session.started=true;},
  onEnabled:enabled=>{if(!assessment){s.guideEnabled=enabled;save();}},
  onVoiceEnabled:enabled=>{if(!assessment){s.coachVoiceEnabled=enabled;save();}}
 });
 if(pc){session.progress=a.scenario.steps.map(step=>step.test(activeDesktop.events,activeDesktop.state,activeDesktop.files));activeCoach.setProgress(session.progress);}
 if(!assessment)$('coachToggle').onclick=()=>activeCoach?.setVoiceEnabled?.(!activeCoach.voiceEnabled);
 $('missionBrief').onclick=()=>activeCoach?.openIntro();
 if(!activeCoach.intro)$('quitMission').focus();
}
function completeActivity(){
 const current=session;if(!current?.passed||current.transitioning)return;
 current.transitioning=true;cancelActivitySuccess();
 if(current.placement){advancePlacementTest(current);return;}
 const target=nextActivityTarget(current);
 if(target){startActivity(target.l,target.i,target.review,target.demo,{automatic:true});return;}
 closeMission();
}
function closeMission(){
 if(session?.placement&&placementRun)abandonPlacementRun();
 if(session?.assessment&&!session.placement&&!session.demo&&!session.passed&&(session.progress.some(Boolean)||session.errors.length))storeAssessmentResult(session,false);
 disposeExercise();window.PC_VOICE?.stop();
 $('mission').hidden=true;$('mission').innerHTML='';
 $('mission').classList.remove('pc-mode','mission-with-coach','coach-visible','mission-assessment','mission-free','mission-placement','coach-condensed','coach-collapsed');
 $('app').inert=false;session=null;render();$('page').focus();
}
