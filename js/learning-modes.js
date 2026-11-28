/* Practical placement, a Premium sandbox, and final competency reports. */
const PLACEMENT_LESSONS=['computer','mouse','keyboard','shortcuts'];
let placementRun=null;

function startPlacementTest(){
 if(session)closeMission();
 closeModal();
 placementRun={index:0,results:[],startedAt:new Date().toISOString()};
 const lesson=lessons.find(l=>l.id===PLACEMENT_LESSONS[0]);
 return startActivity(lesson,4,false,false,{placement:true,placementIndex:0});
}
function placementNextTarget(current){
 if(!placementRun||!current.placement)return null;
 const index=current.placementIndex+1,id=PLACEMENT_LESSONS[index];
 return id?{l:lessons.find(l=>l.id===id),i:4,review:false,demo:false,placement:true,placementIndex:index}:null;
}
function recordPlacementResult(current,skipped=false){
 if(!placementRun||!current?.placement||current.placementIndex!==placementRun.index)return;
 placementRun.results[current.placementIndex]={
  lessonId:current.l.id,passed:!skipped&&current.passed&&!current.hadError,
  skipped:!!skipped,hadError:!!current.hadError,completedAt:new Date().toISOString()
 };
}
function commitPlacementRun(complete){
 if(!placementRun)return;
 const results=placementRun.results.filter(Boolean);
 s.placementResults=results;
 s.placementValidated=results.filter(result=>result.passed).map(result=>result.lessonId);
 s.placementStatus=complete?'done':'skipped';
 s.placementCompletedAt=new Date().toISOString();
 s.placementRecommended=PLACEMENT_LESSONS.find(id=>!s.placementValidated.includes(id))||'internet';
 placementRun=null;save();
}
function advancePlacementTest(current){
 if(!placementRun||current.placementIndex!==placementRun.index)return;
 const target=placementNextTarget(current);
 if(target){
  placementRun.index=target.placementIndex;
  startActivity(target.l,4,false,false,{placement:true,placementIndex:target.placementIndex});
 }else{
  commitPlacementRun(true);closeMission();window.openPlacementSummary?.();
 }
}
function skipPlacementActivity(){
 const current=session;
 if(!current?.placement||current.passed||current.transitioning)return;
 current.transitioning=true;recordPlacementResult(current,true);advancePlacementTest(current);
}
function abandonPlacementRun(){
 if(!placementRun)return;
 if(session?.placement&&!placementRun.results[session.placementIndex])recordPlacementResult(session,true);
 commitPlacementRun(placementRun.results.filter(Boolean).length===PLACEMENT_LESSONS.length);
}
function stopPlacementTest(){
 abandonPlacementRun();closeMission();window.openPlacementSummary?.();
}

function updateFreeSaveStatus(result){
 const status=$('freeSaveStatus');
 if(!status)return;
 status.textContent=result.ok?'Fichiers conservés automatiquement sur ce navigateur.':result.error;
 status.classList.toggle('save-error',!result.ok);
}
function persistFreeDesktop(desk=activeDesktop){
 if(!desk?.options?.free)return;
 // An unreadable older save must not be silently overwritten on opening/exiting.
 if(session?.free&&session.storageBlocked)return;
 const result=PC_FREE_STORAGE.save(desk);updateFreeSaveStatus(result);return result;
}
function startFreeDesktop(){
 if(!s.premium){
  openModal(`<span class="kicker">BUREAU LIBRE · PREMIUM</span><h2>Un espace pour pratiquer librement</h2><p>Le bureau libre est réservé à Premium. Les activités du parcours Découverte restent accessibles avec les éclairs quotidiens.</p><button class="action" data-page="offers">Voir l’offre Premium</button><button class="quiet" data-close>Fermer</button>`);
  return false;
 }
 if(session)closeMission();
 closeModal();window.destroyPageCompanion?.();disposeExercise();
 session={free:true,assessment:false,placement:false,passed:false,recorded:true,errors:[],progress:[],changed:false,storageBlocked:false};
 const current=session;
 $('app').inert=true;$('mission').hidden=false;
 $('mission').className='layer pc-mode mission-free mission-with-coach coach-visible';
 $('mission').innerHTML=`<header class="mission-header"><button class="screen-button" id="quitMission" aria-label="Quitter le bureau libre">${ic('close')}</button><span class="mission-category">Bureau libre · Premium</span><span class="counter energy">${ic('bolt')} ∞</span><button class="screen-button" id="missionFullscreen" aria-label="Plein écran">${ic('fullscreen')}</button></header><div class="mission-main"><aside class="mission-guide"><div class="pc-guide-text"><span class="kicker">PRATIQUER SANS MISSION</span><h1 id="mission-title">Votre ordinateur, à explorer librement</h1><p>${esc(learnerText('Ouvrez les applications, créez des fichiers et essayez les commandes à votre rythme.'))}</p></div><span class="free-mode-badge">Toutes les commandes</span></aside><div class="pc-learning-layout"><section id="fit-area" aria-label="Ordinateur en pratique libre"><div id="exercise"></div></section><aside id="activityCoach" class="pc-coach-panel" aria-label="Votre guide à la demande"></aside></div></div><footer class="mission-footer"><div class="free-footer-status"><div id="feedback" role="status">Aucun éclair utilisé · Pas de score.</div><small id="freeSaveStatus" role="status">Les fichiers enregistrés restent disponibles entre vos visites.</small></div><button class="quiet outline" id="freeReset">${ic('refresh')} Réinitialiser le bureau</button></footer>`;
 const mount=(reset=false)=>{
  activeCoach?.destroy();activeCoach=null;
  activeDesktop?.destroy();
  const saved=reset?{files:null,error:null}:PC_FREE_STORAGE.load();
  current.storageBlocked=!!saved.error;
  activeDesktop=PC.create($('exercise'),{
   free:true,assessment:false,progressive:false,files:saved.files,
   scenario:{id:'free:0',lessonId:'free',index:0,title:'Bureau libre',config:{},steps:[]},
   onEvent:(event,desk)=>{
    if(session!==current)return;
    activeCoach?.onEvent?.(event);
    if(/^(notes:save|sheet:save|browser:download|file:(rename|move|delete|restore|copy)|folder:create)$/.test(event.type)){
     current.changed=true;persistFreeDesktop(desk);
    }
   },
   onFeedback:message=>{if(session===current)$('feedback').textContent=message;}
  });
  activeCoach=PC_COACH.createPresence({
   host:$('activityCoach'),mode:'free',title:'À votre rythme',
   text:learnerText('Explorez librement. Demandez-moi de l’aide lorsque vous en avez besoin.'),
   desk:activeDesktop,autoSpeak:false,voiceEnabled:s.coachVoiceEnabled!==false
  });
  if(saved.error)updateFreeSaveStatus({ok:false,error:saved.error});
  else if(reset||saved.files)persistFreeDesktop(activeDesktop);
  current.changed=false;
 };
 $('quitMission').onclick=()=>closeMission();
 $('missionFullscreen').onclick=toggleFullscreen;
 $('freeReset').onclick=()=>{if(confirm('Effacer les fichiers conservés du bureau libre et retrouver le bureau initial ?')){mount(true);$('feedback').textContent='Bureau réinitialisé. Toutes les commandes restent disponibles.';}};
 mount();$('quitMission').focus();return true;
}
window.addEventListener('pagehide',()=>{if(session?.free)persistFreeDesktop();});

function storeAssessmentResult(current,completedAttempt=true){
 if(!current?.assessment||current.placement||current.demo||current.free)return null;
 // Leaving a revision without a new error does not erase a completed final.
 const previous=s.assessments?.[current.l.id];
 if(!completedAttempt&&!current.hadError&&previous?.completed)return previous;
 const progress=current.progress||[],pending=s.review[current.l.id]||[];
 const data={lessonId:current.l.id,progress,hadError:current.hadError,errors:current.errors||[],completed:completedAttempt};
 const built=window.PC_COMPETENCIES?.build(data)||{acquired:completedAttempt&&!current.hadError?[current.l.name]:[],review:completedAttempt&&!current.hadError?[]:[current.l.name]};
 const finalReview=[...(built.review||[])];
 const trainingReview=pending.filter(i=>i!==4).map(i=>'Reprendre : '+activityMeta(current.l,i).title);
 const review=[...finalReview,...trainingReview];
 const status=completedAttempt&&!current.hadError&&!pending.length?'validated':completedAttempt?'review':'incomplete';
 const report={
  lessonId:current.l.id,lessonName:current.l.name,status,passed:status==='validated',completed:completedAttempt,
  hadError:!!current.hadError,progress:progress.slice(),acquired:[...new Set(built.acquired||[])],finalReview,trainingReview,review:[...new Set(review)],
  completedAt:new Date().toISOString(),updatedAt:new Date().toISOString()
 };
 s.assessments=s.assessments||{};s.assessments[current.l.id]=report;current.report=report;save();return report;
}
function refreshAssessmentSummary(lessonId){
 const report=s.assessments?.[lessonId],lesson=lessons.find(l=>l.id===lessonId);
 if(!report||!lesson)return;
 const pending=s.review[lessonId]||[];
 report.finalReview=report.finalReview||(report.review||[]).filter(text=>!text.startsWith('Reprendre : '));
 report.trainingReview=pending.filter(i=>i!==4).map(i=>'Reprendre : '+activityMeta(lesson,i).title);
 report.review=[...new Set([...report.finalReview,...report.trainingReview])];
 report.status=report.completed&&!report.hadError&&!pending.length&&!report.finalReview.length?'validated':report.completed?'review':'incomplete';
 report.passed=report.status==='validated';report.updatedAt=new Date().toISOString();
}
function assessmentSummaryMarkup(report,compact=false){
 if(!report)return '';
 const list=(items,empty,limit=99)=>items.length?`<ul>${items.slice(0,limit).map(text=>`<li>${esc(text)}</li>`).join('')}</ul>${items.length>limit?`<p class="summary-more">Et ${items.length-limit} autre(s) point(s).</p>`:''}`:`<p class="summary-empty">${empty}</p>`;
 return `<div class="competency-summary ${compact?'is-compact':''}"><section><h3>${ic('check')} Acquis observés</h3>${list(report.acquired,'Pas encore de geste validé sur cet essai.',compact?3:99)}</section><section class="competency-review"><h3>${ic('refresh')} À revoir</h3>${list(report.review,'Aucun point à reprendre dans cette mission.',compact?3:99)}</section></div>`;
}
function openFinalReport(lessonId){
 const lesson=lessons.find(l=>l.id===lessonId),report=s.assessments?.[lessonId];
 if(!lesson)return;
 const fromMission=!$('mission').hidden;
 if(fromMission)closeMission();
 const status=report?.status==='validated'?'Compétence validée':report?.status==='review'?'À confirmer après correction':'Mission à terminer';
 openModal(`<span class="kicker">BILAN DE COMPÉTENCE</span><h2>${esc(lesson.name)}</h2>${report?`<p class="report-state ${report.status==='validated'?'is-validated':''}">${esc(status)}</p>${assessmentSummaryMarkup(report)}<p class="small-muted">Dernier essai : ${new Date(report.completedAt).toLocaleDateString('fr-FR')}.${fromMission?' Le passage automatique est suspendu.':''}</p>`:'<p>Le bilan apparaîtra après une mission finale réalisée dans le parcours. Un aperçu ou le test de départ ne valide pas cette compétence.</p>'}<button class="action" data-close>${fromMission?'Retour au parcours':'Fermer le bilan'}</button>`);
}
