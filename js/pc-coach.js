/* A local, deterministic guide. Guidance never performs or validates an action for the learner. */
(() => {
  'use strict';
  const picture = 'assets/guide/guide-ressource.webp';
  const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = name => window.PC?.icon(name) || '';
  const visible = el => !!el && !el.closest('[hidden]') && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden' && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
  const focusables = root => [...root.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]')].filter(el => !el.disabled && visible(el));
  const address = text => window.PC_TEXT?.address(text) ?? String(text ?? '');
  function speak(text) { return window.PC_VOICE?.read(address(text)); }
  const objectiveSentence = text => address(text).split(/(«[^»]*»|“[^”]*”|"[^"]*")/g).map(part=>/^[«“"]/.test(part)?part:part.replace(/\.\s+([A-ZÀÂÉÈÊÎÏÔÙÛÇ])/g,(_,letter)=>'; '+letter.toLocaleLowerCase('fr'))).join('');
  function trap(event, dialog, close) {
    if (event.key === 'Escape') { event.preventDefault();event.stopPropagation();close();return; }
    if (event.key !== 'Tab') return;
    const nodes=focusables(dialog);if(!nodes.length){event.preventDefault();return;}
    const first=nodes[0],last=nodes[nodes.length-1];
    if(event.shiftKey && (document.activeElement===first || !dialog.contains(document.activeElement))){event.preventDefault();last.focus();}
    else if(!event.shiftKey && (document.activeElement===last || !dialog.contains(document.activeElement))){event.preventDefault();first.focus();}
  }
  // The companion also stays in the reserved right-hand column outside training.
  // Page and free modes do not instantiate an exercise observer or target marker.
  class Presence {
    constructor(options={}){
      this.options=options;this.host=options.host;this.mode=options.mode||'page';this.disposed=false;
      this.title=options.title||'Votre guide';this.text=options.text||'';this.voiceEnabled=options.voiceEnabled??(typeof s==='undefined'||s.coachVoiceEnabled!==false);
      this.autoSpeak=this.mode==='page'&&options.autoSpeak===true;this.readKey='';this.helpRequested=false;
      this.host.hidden=false;this.host.classList.add('pc-presence-panel');this.host.dataset.companionMode=this.mode;
      this.host.innerHTML=`<header class="coach-panel-heading"><span>${esc(address('Votre guide'))}</span><span class="presence-mode">${this.mode==='assessment'?'EN AUTONOMIE':this.mode==='free'?'À LA DEMANDE':'À VOTRE RYTHME'}</span></header><div class="coach-conversation"><div class="coach-character" aria-hidden="true"></div><div class="coach-dialogue"><div class="coach-bubble"><div class="coach-bubble-meta"><span class="coach-speaker">LA RESSOURCE IT</span></div><h2 class="coach-title"></h2><p class="coach-text" aria-live="polite" aria-atomic="true"></p></div></div></div><div class="presence-actions"><button type="button" class="presence-primary" data-presence="start" hidden>Commencer ${icon('arrow-right-line')}</button><button type="button" class="presence-primary" data-presence="help" hidden>${icon('question-line')} Besoin d’aide</button><button type="button" class="presence-listen" data-presence="listen">${icon('volume-up-line')} <span class="presence-listen-label">Activer le son</span></button><span class="presence-voice-status" role="status"></span><div class="coach-voice-choice-host"></div></div>`;
      const character=this.host.querySelector('.coach-character');this.mascot=window.PC_MASCOT?.create(character);if(this.mode==='assessment'||this.mode==='free')this.mascot?.clearReaction?.();if(!this.mascot)character.innerHTML=`<img src="${picture}" alt="" width="110" height="110">`;
      this.voice=window.PC_VOICE?.create({allowed:()=>!this.disposed&&!document.hidden,onState:state=>this.onVoiceState(state)});
      this.chooser=window.PC_VOICE?.mountChooser(this.host.querySelector('.coach-voice-choice-host'),{onChange:()=>this.voice?.stop()});
      this.host.querySelector('[data-presence=start]').onclick=()=>this.options.onStart?.();
      this.host.querySelector('[data-presence=help]').onclick=()=>this.requestHelp();
      this.host.querySelector('[data-presence=listen]').onclick=()=>{this.voiceEnabled=true;this.read(true);};
      this.onActivation=()=>{if(!this.autoSpeak||this.disposed||!this.voiceEnabled)return;clearTimeout(this.autoTimer);this.autoTimer=setTimeout(()=>this.maybeRead(),180);};
      this.onVisibility=()=>{if(document.hidden){clearTimeout(this.autoTimer);this.voice?.stop();}};
      document.addEventListener('pointerup',this.onActivation);document.addEventListener('keyup',this.onActivation);document.addEventListener('visibilitychange',this.onVisibility);
      this.render();this.autoTimer=setTimeout(()=>this.maybeRead(),200);
    }
    render(){
      if(this.disposed)return;
      this.host.querySelector('.coach-title').textContent=address(this.title);
      // Plain text intentionally: no glossary, answer or solution can appear in an assessment.
      this.host.querySelector('.coach-text').textContent=address(this.text);
      this.host.querySelector('[data-presence=start]').hidden=this.mode!=='page'||typeof this.options.onStart!=='function';
      this.host.querySelector('[data-presence=help]').hidden=this.mode!=='free';
      const listen=this.host.querySelector('[data-presence=listen]');listen.hidden=this.mode==='free'&&!this.helpRequested;
      listen.querySelector('.presence-listen-label').textContent=this.mode==='assessment'?'Écouter l’objectif':this.voiceEnabled&&this.readKey?'Réécouter':'Activer le son';
    }
    onVoiceState(state){
      if(this.disposed)return;this.voiceState=state;this.host.classList.toggle('coach-panel-speaking',state==='speaking');
      // Assessment presence is neutral, including while the objective is read.
      this.mascot?.setState(this.mode==='assessment'?'idle':state==='speaking'?'speaking':'idle');
      const status=this.host.querySelector('.presence-voice-status');status.dataset.state=state;
      status.textContent=state==='blocked'?'Cliquez sur Activer le son.':state==='unavailable'?'La voix est indisponible. Le texte reste visible.':state==='speaking'?'Lecture en cours…':'';
    }
    maybeRead(){
      if(this.disposed||!this.autoSpeak||!this.voiceEnabled||document.hidden||[...document.querySelectorAll('[aria-modal="true"]')].some(visible))return;
      if(navigator.userActivation&&navigator.userActivation.hasBeenActive===false)return;
      const key=this.title+'|'+this.text;if(this.readKey===key)return;this.read(false);
    }
    read(manual=false){
      if(this.disposed||!this.text||document.hidden)return false;
      if(this.mode==='free'&&!this.helpRequested)return false;
      this.readKey=this.title+'|'+this.text;this.render();
      return this.voice?.play(address(this.text),{manual})||false;
    }
    requestHelp(){
      if(this.mode!=='free'||this.disposed)return;
      this.helpRequested=true;const desk=this.options.desk,app=desk?.activeApp;
      const help={
        browser:['Dans le navigateur','Écrivez une adresse ou les mots de votre recherche dans la barre du haut, puis appuyez sur Entrée.'],
        files:['Dans l’explorateur','Choisissez un dossier dans la colonne de gauche. Double-cliquez sur un fichier pour l’ouvrir.'],
        notes:['Dans le bloc-notes','Écrivez dans la page, puis cliquez sur Enregistrer pour garder votre document.'],
        mail:['Dans la messagerie','Cliquez sur Nouveau message pour écrire un e-mail. Les messages du bureau libre restent dans cet espace d’entraînement.'],
        sheet:['Dans le tableur','Cliquez sur une cellule pour saisir du texte, un nombre ou une formule qui commence par le signe égal.'],
        settings:['Dans les paramètres','Choisissez une rubrique à gauche pour afficher ses réglages.'],
        flow:['Dans le flux de données','Reliez les étapes du flux en suivant les points de connexion.'],
        sms:['Dans les messages','Ouvrez un SMS pour le consulter. Les informations de l’expéditeur et du lien peuvent être examinées.']
      }[app]||['Sur le bureau','Double-cliquez sur une application pour l’ouvrir. Retrouvez les fenêtres ouvertes dans la barre des tâches, en bas.'];
      [this.title,this.text]=help;this.render();if(this.voiceEnabled)this.read(true);
    }
    setContext(context={}){
      if(this.disposed)return;
      this.voice?.stop();Object.assign(this.options,context);
      if(context.title!==undefined)this.title=context.title;if(context.text!==undefined)this.text=context.text;
      if(context.autoSpeak!==undefined)this.autoSpeak=this.mode==='page'&&context.autoSpeak===true;
      if(context.voiceEnabled!==undefined)this.voiceEnabled=!!context.voiceEnabled;
      this.render();clearTimeout(this.autoTimer);this.autoTimer=setTimeout(()=>this.maybeRead(),180);
    }
    onEvent(event){this.lastEvent=event;} // Read-only context: never speaks proactively in free mode.
    destroy(){
      if(this.disposed)return;this.disposed=true;clearTimeout(this.autoTimer);this.voice?.destroy();this.mascot?.destroy();this.chooser?.destroy();
      document.removeEventListener('pointerup',this.onActivation);document.removeEventListener('keyup',this.onActivation);document.removeEventListener('visibilitychange',this.onVisibility);
      this.host.innerHTML='';this.host.classList.remove('pc-presence-panel');delete this.host.dataset.companionMode;
    }
  }

  // A final mission exposes its objective only. It never creates the coaching
  // DOM, target marker or content observer, even when guidance is preferred.
  class AssessmentBrief {
    constructor(options) {
      this.options=options;this.host=options.host;this.mission=options.mission;
      this.activity=options.activity;this.enabled=false;this.intro=null;this.disposed=false;
      this.host.hidden=false;this.mission.classList.add('coach-visible');this.mission.classList.remove('coach-is-compact');
      this.presence=new Presence({host:this.host,mode:'assessment',title:options.placement?'Votre objectif':'Mission finale',text:this.activity.goal||this.activity.info||this.activity.title,autoSpeak:false});
      this.mission.querySelector('#feedback')?.setAttribute('aria-live','polite');
      if(options.showIntro)this.openIntro();else options.onBegin?.();
    }
    setEnabled(){return false;}
    setProgress(){}
    onEvent(){}
    showError(){}
    success(){this.done=true;}
    openIntro(){
      if(this.disposed||this.intro)return;
      this.introOpener=document.activeElement;
      const overlay=document.createElement('div');overlay.className='assessment-brief-backdrop';
      overlay.innerHTML=`<section class="assessment-brief-card" role="dialog" aria-modal="true" aria-labelledby="assessment-title" aria-describedby="assessment-objective assessment-mode"><div class="assessment-symbol" aria-hidden="true">${icon('shield-check-line')}</div><span class="assessment-eyebrow">${this.options.placement?'TEST DE DÉPART · EN AUTONOMIE':'MISSION FINALE · EN AUTONOMIE'}</span><h2 id="assessment-title">${esc(this.activity.title)}</h2><p id="assessment-objective" class="assessment-objective">${esc(address(this.activity.info))}</p><p id="assessment-mode" class="assessment-mode">${this.options.review?'Cette nouvelle tentative se fait aussi en autonomie.':'À vous de mettre en pratique ce que vous avez appris.'} Le personnage reste à vos côtés sans donner d’indice. Vous pouvez lui demander de lire cet objectif.</p><button type="button" class="action" data-assessment="start">${this.options.placement?'Commencer l’essai':this.options.review?'Reprendre la validation':'Commencer la mission finale'} ${icon('arrow-right-line')}</button><button type="button" class="assessment-listen" data-assessment="listen">${icon('volume-up-line')} Écouter l’objectif</button></section>`;
      this.intro=overlay;
      this.inertBefore=[...this.mission.children].map(el=>[el,el.inert]);
      this.inertBefore.forEach(([el])=>el.inert=true);this.mission.append(overlay);
      overlay.addEventListener('keydown',event=>trap(event,overlay,()=>this.closeIntro()));
      overlay.querySelector('[data-assessment="start"]').onclick=()=>this.closeIntro();
      overlay.querySelector('[data-assessment="listen"]').onclick=()=>speak(this.activity.title+'. '+this.activity.info);
      overlay.querySelector('[data-assessment="start"]').focus();
    }
    closeIntro(){
      if(!this.intro)return;
      this.intro.remove();this.intro=null;this.inertBefore?.forEach(([el,value])=>el.inert=value);this.inertBefore=[];
      window.PC_VOICE?.stop();
      this.options.onBegin?.();
      const previous=this.introOpener;
      const target=previous?.isConnected&&this.mission.contains(previous)&&visible(previous)?previous:this.mission.querySelector('#missionBrief')||this.mission.querySelector('#quitMission');
      target?.focus();
    }
    destroy(){
      this.disposed=true;
      if(this.intro){this.intro.remove();this.intro=null;this.inertBefore?.forEach(([el,value])=>el.inert=value);this.inertBefore=[];}
      window.PC_VOICE?.stop();
      this.presence?.destroy();
      if(this.host){this.host.hidden=true;this.host.innerHTML='';}
    }
  }
  class Coach {
    constructor(options) {
      this.options=options;this.host=options.host;this.mission=options.mission;this.desk=options.desk||null;
      this.exercise=this.desk?.root||this.mission.querySelector('#exercise');this.activity=options.activity;
      this.scenario=this.desk?.scenario;this.progress=[];this.enabled=true;this.voiceEnabled=options.voiceEnabled!==false&&options.enabled!==false;
      this.done=false;this.disposed=false;this.hasBegun=false;this.error='';this.lastContent='';this.lastSpeechKey='';this.intro=null;this.target=null;this.voiceState='idle';
      this.errorCounts=new Map();this.pendingPraise=false;this.gestureCandidate=null;this.demoOpen=false;this.lastMistakeAt=-Infinity;this.lastMistakeMessage='';
      this.markerRequested=false;this.compact=false;this.pointerHeld=false;this.keyHeld=false;this.idlePrompt=false;this.definition=null;this.lastInstructionAt=performance.now();this.lastInteraction=performance.now();
      this.host.innerHTML=`<header class="coach-panel-heading"><span>${address('Votre guide')}</span><button type="button" class="coach-size-toggle" data-coach="size" aria-label="Réduire le guide" aria-expanded="true">${icon('arrow-right-s-line')}</button></header><div class="coach-conversation"><div class="coach-character" aria-hidden="true"></div><div class="coach-dialogue"><div class="coach-bubble" aria-live="polite" aria-atomic="true"><div class="coach-bubble-meta"><span class="coach-speaker">ON AVANCE ENSEMBLE</span><span class="coach-stage"></span></div><h2 class="coach-title"></h2><p class="coach-text"></p><div class="coach-error" hidden></div></div></div></div><div class="coach-idle-prompt" hidden><p></p><button type="button" data-coach="idle-help">Besoin d’aide</button><button type="button" data-coach="idle-dismiss">Je continue</button></div><section class="coach-definition" hidden aria-label="Définition" aria-live="polite"><header><strong></strong><button type="button" data-coach="definition-close" aria-label="Fermer la définition">${icon('close-line')}</button></header><div class="coach-definition-picture"></div><p></p></section><div class="coach-demo-offer" hidden><span>Un exemple du geste ?</span><button type="button" data-coach="demo">Voir la démonstration</button></div><section class="coach-demonstration" hidden aria-label="Démonstration du geste"><header><strong>Regardez le geste</strong><button type="button" data-coach="demo-close" aria-label="Fermer la démonstration">${icon('close-line')}</button></header><p class="coach-demo-scope">Exemple séparé · à reproduire sur le bureau</p><div class="coach-demo-preview"></div><p class="coach-demo-caption"></p><p class="coach-demo-instruction"></p><button type="button" data-coach="demo-replay">${icon('refresh-line')} Rejouer</button></section><div class="coach-controls"><div class="coach-actions"><button type="button" data-coach="locate" class="coach-locate">${icon('cursor-line')}<span class="coach-locate-label">Montrer où cliquer</span></button><button type="button" data-coach="listen" class="coach-control">${icon('refresh-line')} <span>Réécouter</span></button><button type="button" data-coach="voice" class="coach-control" aria-pressed="true">${icon('volume-up-line')} <span>Voix activée</span></button></div><span class="coach-voice-status" data-state="idle"><i class="coach-voice-dot" aria-hidden="true"></i><span></span></span><p class="coach-lexicon-hint">${address('Un mot souligné ? Cliquez dessus pour le comprendre.')}</p><div class="coach-voice-choice-host"></div></div>`;
      const character=this.host.querySelector('.coach-character');
      if(window.PC_MASCOT)this.mascot=PC_MASCOT.create(character);else character.innerHTML=`<img src="${picture}" alt="" width="110" height="110">`;
      this.voice=window.PC_VOICE?.create({allowed:()=>this.enabled&&!this.intro&&!this.disposed&&!this.done&&!document.hidden,onState:(state,detail)=>this.onVoiceState(state,detail)});
      this.chooser=window.PC_VOICE?.mountChooser(this.host.querySelector('.coach-voice-choice-host'),{onChange:()=>this.stopVoice()});
      this.marker=document.createElement('div');this.marker.className='coach-target-marker';this.marker.setAttribute('aria-hidden','true');this.marker.hidden=true;this.marker.innerHTML='<span>Cliquez ici</span>';this.mission.append(this.marker);
      this.host.querySelectorAll('[data-coach]').forEach(button=>button.onclick=()=>this.action(button.dataset.coach));
      this.onTerm=event=>{const button=event.target.closest('[data-glossary]');if(button)this.openDefinition(button.dataset.glossary,button);};this.host.addEventListener('click',this.onTerm);this.onHostKey=event=>{if(event.key==='Escape'&&(this.definition||this.demoOpen)){event.preventDefault();event.stopPropagation();this.demoOpen?this.closeDemonstration():this.closeDefinition();}};this.host.addEventListener('keydown',this.onHostKey);
      this.onInput=event=>{this.recordGesture(event);this.noteInteraction();this.clearError();this.schedule();};this.onChange=()=>this.schedule();
      this.onSelection=()=>{if(this.exercise.contains(document.activeElement))this.schedule();};
      this.onAction=event=>{this.recordGesture(event);this.noteInteraction();this.schedule();};
      this.onPointerDown=()=>{this.pointerHeld=true;clearTimeout(this.compactTimer);this.noteInteraction(false);};
      this.onPointerUp=()=>{if(this.pointerHeld){this.pointerHeld=false;this.noteInteraction();}};
      this.onKeyDown=event=>{if(event.key==='Tab')this.noteInteraction(false);if(!['Tab','Shift','Control','Alt','Meta'].includes(event.key)){this.keyHeld=true;this.noteInteraction(false);clearTimeout(this.compactTimer);}};
      this.onKeyUp=()=>{if(this.keyHeld){this.keyHeld=false;this.noteInteraction();}this.schedule();};
      this.onScroll=()=>{cancelAnimationFrame(this.positionFrame);this.positionFrame=requestAnimationFrame(()=>this.positionMarker());};
      this.onResize=()=>{this.onScroll();this.schedule();};
      this.onVisibility=()=>{if(document.hidden){this.stopVoice();this.lastSpeechKey='';clearTimeout(this.idleTimer);clearTimeout(this.compactTimer);this.pointerHeld=false;this.keyHeld=false;}else{this.lastInteraction=performance.now();this.armIdle();this.queueSpeech();}};
      this.exercise.addEventListener('input',this.onInput);this.exercise.addEventListener('change',this.onAction);this.exercise.addEventListener('focusin',this.onChange);this.exercise.addEventListener('keydown',this.onKeyDown);this.exercise.addEventListener('keyup',this.onKeyUp);this.exercise.addEventListener('select',this.onChange,true);
      this.exercise.addEventListener('click',this.onAction);this.exercise.addEventListener('pointerdown',this.onPointerDown);document.addEventListener('pointerup',this.onPointerUp);document.addEventListener('pointercancel',this.onPointerUp);this.exercise.addEventListener('scroll',this.onScroll,true);window.addEventListener('resize',this.onResize);document.addEventListener('selectionchange',this.onSelection);document.addEventListener('visibilitychange',this.onVisibility);
      this.observer=new MutationObserver(()=>this.schedule());this.observer.observe(this.exercise,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','style','aria-expanded','disabled']});
      this.setEnabled(this.enabled,false);this.syncVoiceControls();this.update();
      if(options.showIntro)this.openIntro();else{this.hasBegun=true;options.onBegin?.();this.armIdle();this.queueSpeech();}
    }
    action(name) {
      if(name==='hide')this.setVoiceEnabled(false);
      if(name==='demo')this.showDemonstration();
      if(name==='demo-replay')this.replayDemonstration();
      if(name==='demo-close')this.closeDemonstration();
      if(name==='size')this.setCompact(!this.compact,true);
      if(name==='locate'||name==='idle-help'){this.dismissIdle();this.setCompact(false);this.revealTarget();}
      if(name==='idle-dismiss'){this.dismissIdle();this.noteInteraction(false);}
      if(name==='listen'){this.setCompact(false);this.readCurrent(true);}
      if(name==='voice')this.setVoiceEnabled(!this.voiceEnabled);
      if(name==='definition-close')this.closeDefinition();
    }
    recordGesture(event){
      if(this.target&&event?.target&&(this.target===event.target||this.target.contains(event.target)))this.gestureCandidate={target:this.target,key:this.lastContent,at:performance.now()};
    }
    noteInteraction(allowCompact=true){
      if(this.disposed||this.done||this.intro)return;
      this.lastInteraction=performance.now();this.dismissIdle();this.armIdle();
      if(allowCompact)this.scheduleCompact();
    }
    scheduleCompact(){
      clearTimeout(this.compactTimer);
      if(!this.enabled||this.intro||this.done||this.error||this.definition||this.demoOpen||this.idlePrompt)return;
      this.compactTimer=setTimeout(()=>{
        if(this.disposed||this.pointerHeld||this.keyHeld||document.hidden||this.host.contains(document.activeElement)||this.error||this.definition||this.demoOpen||this.idlePrompt)return;
        // Wait beyond a double-click and a pause in typing. No layout change occurs mid-drag or mid-keypress.
        const remaining=1800-(performance.now()-this.lastInstructionAt);
        if(remaining>0){this.compactTimer=setTimeout(()=>this.scheduleCompact(),remaining);return;}
        this.setCompact(true);
      },950);
    }
    setCompact(compact,manual=false){
      if(this.disposed||this.done)return;
      clearTimeout(this.pendingLayoutTimer);
      if(this.compact===!!compact){if(!compact)clearTimeout(this.compactTimer);return;}
      const sinceGesture=performance.now()-this.lastInteraction;
      if(!manual&&(this.pointerHeld||this.keyHeld||sinceGesture<550)){
        this.pendingLayoutTimer=setTimeout(()=>this.setCompact(compact),Math.max(120,560-sinceGesture));return;
      }
      clearTimeout(this.compactTimer);this.compact=!!compact;
      this.host.classList.toggle('coach-compact',this.compact);this.mission.classList.toggle('coach-is-compact',this.compact&&this.enabled);
      const button=this.host.querySelector('[data-coach="size"]');button.setAttribute('aria-expanded',String(!this.compact));button.setAttribute('aria-label',this.compact?'Développer le guide':'Réduire le guide');
      button.innerHTML=icon(this.compact?'arrow-left-s-line':'arrow-right-s-line');
      clearTimeout(this.layoutTimer);this.layoutTimer=setTimeout(()=>{if(!this.disposed){this.desk?.clampWindows();window.fitExercise?.();this.positionMarker();}},50);
      if(manual){this.lastInteraction=performance.now();this.armIdle();}
    }
    armIdle(){
      clearTimeout(this.idleTimer);
      if(this.disposed||!this.enabled||!this.hasBegun||this.intro||this.done||this.definition||this.demoOpen||document.hidden||this.idlePrompt)return;
      this.idleTimer=setTimeout(()=>this.offerIdleHelp(),30000);
    }
    offerIdleHelp(){
      if(this.disposed||!this.enabled||!this.hasBegun||this.intro||this.done||document.hidden||this.pointerHeld||this.keyHeld)return;
      if(performance.now()-this.lastInteraction<29500){this.armIdle();return;}
      this.idlePrompt=true;this.setCompact(false);const box=this.host.querySelector('.coach-idle-prompt');box.hidden=false;
      box.querySelector('p').textContent='';box.querySelector('p').hidden=true;
      box.querySelector('[data-coach="idle-help"]').textContent='Besoin d’aide';
      // Silent offer: no audio, no popup, and no target until the learner asks.
      this.mascot?.setState('attention');
      // The offer never turns on the marker. It requires an explicit click on its help button.
    }
    dismissIdle(){
      if(!this.idlePrompt)return;this.idlePrompt=false;this.host.querySelector('.coach-idle-prompt').hidden=true;
    }
    openDefinition(key,button){
      const definition=window.PC_TEXT?.definitions[key];if(!definition||this.disposed)return;
      this.closeDemonstration(false);this.definition=definition;this.definitionOpener=button;this.dismissIdle();this.setCompact(false);this.lastInteraction=performance.now();clearTimeout(this.idleTimer);
      const box=this.host.querySelector('.coach-definition');box.hidden=false;box.querySelector('strong').textContent=definition.label;box.querySelector('p').textContent=definition.text;box.querySelector('.coach-definition-picture').innerHTML=window.PC_TEXT?.illustration(key)||'';box.querySelector('button').focus();
      this.mascot?.setState('attention');if(this.voiceEnabled)this.voice?.play(definition.label+'. '+definition.text,{manual:true});
    }
    closeDefinition(){
      if(!this.definition)return;this.definition=null;this.host.querySelector('.coach-definition').hidden=true;this.stopVoice();
      if(this.definitionOpener?.isConnected)this.definitionOpener.focus();this.lastInteraction=performance.now();this.armIdle();
    }
    gestureKey(){return (this.progress.findIndex(v=>!v))+'|'+(this.help?.targets||[]).join('|')+'|'+(this.help?.title||'');}
    syncDemonstration(){
      const offered=(this.errorCounts.get(this.gestureKey())||0)>=3;
      this.host.querySelector('.coach-demo-offer').hidden=!offered||this.done;
    }
    showDemonstration(){
      if(this.disposed||this.done||!this.enabled||!this.help)return;
      this.stopVoice();this.dismissIdle();this.closeDefinition();this.setCompact(false);clearTimeout(this.idleTimer);
      this.demoOpen=true;this.host.classList.add('coach-showing-demo');this.demoOpener=document.activeElement;
      const box=this.host.querySelector('.coach-demonstration');box.hidden=false;
      const text=address(this.help.text||''),target=this.target;
      const label=(target?.getAttribute('aria-label')||target?.getAttribute('title')||target?.textContent?.trim()||this.help.title||'L’élément à utiliser').slice(0,65);
      const gesture=this.help.gesture==='hover'?'hover':this.help.gesture==='type'?'type':/double.cliq/i.test(text)?'double':/gliss|déplace/i.test(text)?'drag':/saisis|écris|écriv|renseigne|tapez|tape /i.test(text)?'type':/appuie|appuye|maintien|ctrl|entrée/i.test(text)?'key':'click';
      const quote=text.match(/[«“]([^»”]+)[»”]/),typed=quote?.[1]||'Exemple';
      box.querySelector('.coach-demo-preview').dataset.gesture=gesture;
      // A purpose-built copy, with no live controls, links, target IDs or event handlers.
      box.querySelector('.coach-demo-preview').innerHTML=`<div class="coach-demo-toolbar"><i></i><i></i><i></i><span>Exemple du geste</span></div><div class="coach-demo-canvas" aria-hidden="true"><div class="coach-demo-source">${icon(gesture==='drag'?'file-text-line':'cursor-line')}</div><div class="coach-demo-target ${['type','key'].includes(gesture)?'demo-input':''}"><span>${esc(label)}</span>${gesture==='type'?`<em>${esc(typed)}</em>`:gesture==='key'?'<kbd>'+esc((text.match(/(?:Ctrl|Alt|Maj)(?:\s*[+–-]\s*\w+)?|Entrée|Échap|Tabulation/i)||['Entrée'])[0])+'</kbd>':''}</div><span class="coach-demo-cursor"><svg viewBox="0 0 24 28" aria-hidden="true"><path d="M3 2v22l5-6 4 8 4-2-4-8h8Z" fill="#ffffff" stroke="#203242" stroke-width="1.7" stroke-linejoin="round"/></svg></span><span class="coach-demo-ring"></span></div>`;
      const captions={double:'Le pointeur reste au même endroit : deux clics rapides.',click:'Le pointeur se place sur l’élément, puis un clic.',hover:'Le pointeur se place sur l’élément et reste immobile, sans clic.',drag:'Maintenez le bouton de la souris pendant le déplacement, puis relâchez.',type:'Cliquez dans le champ, puis saisissez le texte.',key:'Placez le curseur dans le champ, puis utilisez la touche indiquée.'};
      box.querySelector('.coach-demo-caption').textContent=address(captions[gesture]);
      box.querySelector('.coach-demo-instruction').textContent=text;
      this.replayDemonstration();box.querySelector('[data-coach="demo-close"]').focus();
    }
    replayDemonstration(){
      if(!this.demoOpen)return;const preview=this.host.querySelector('.coach-demo-preview');
      preview.classList.remove('is-playing');void preview.offsetWidth;preview.classList.add('is-playing');
      clearTimeout(this.demoTimer);this.demoTimer=setTimeout(()=>{if(!this.disposed)preview.classList.remove('is-playing');},4300);
    }
    closeDemonstration(restoreFocus=true){
      if(!this.demoOpen)return;this.demoOpen=false;this.host.classList.remove('coach-showing-demo');clearTimeout(this.demoTimer);this.host.querySelector('.coach-demonstration').hidden=true;
      if(restoreFocus&&this.demoOpener?.isConnected)this.demoOpener.focus();this.lastInteraction=performance.now();this.armIdle();
    }

    syncVoiceControls(){
      const toggle=this.mission.querySelector('#coachToggle');toggle?.setAttribute('aria-pressed',String(this.voiceEnabled));if(toggle)toggle.querySelector('span:last-child').textContent='Voix du guide';
      const button=this.host.querySelector('[data-coach="voice"]');button.setAttribute('aria-pressed',String(this.voiceEnabled));button.setAttribute('aria-label',this.voiceEnabled?'Couper la voix du guide':'Activer la voix du guide');
      button.querySelector('span:last-child').textContent=this.voiceEnabled?'Voix activée':'Voix coupée';
      const status=this.host.querySelector('.coach-voice-status');status.dataset.state=this.voiceState;
      let text=this.voiceEnabled?'Une consigne à la fois.':'La bulle reste visible.';
      if(this.voiceState==='speaking')text='Je vous accompagne…';
      if(this.voiceState==='blocked')text='Cliquez sur Réécouter pour lancer la voix.';
      if(this.voiceState==='unavailable')text='La voix n’est pas disponible ici. Suivez la bulle.';
      status.querySelector('span').textContent=address(text);
      this.host.classList.toggle('coach-speaking',this.voiceState==='speaking');this.host.classList.toggle('coach-panel-speaking',this.voiceState==='speaking');
    }
    onVoiceState(state){
      if(this.disposed)return;this.voiceState=state;
      if(state==='unavailable')this.voiceUnavailable=true;
      if(state==='blocked')this.lastSpeechKey='';
      this.mascot?.setState(state==='speaking'?'speaking':this.done?'happy':this.error||this.idlePrompt?'attention':'idle');this.syncVoiceControls();
    }
    stopVoice(){clearTimeout(this.speechTimer);this.speechTimer=null;this.queuedSpeech='';this.voice?.stop();}
    setVoiceEnabled(enabled,persist=true){
      this.voiceEnabled=!!enabled;this.voiceUnavailable=false;this.stopVoice();this.syncVoiceControls();
      if(persist)this.options.onVoiceEnabled?.(this.voiceEnabled);
      if(this.voiceEnabled&&this.hasBegun&&!this.intro)this.readCurrent(true);
    }
    speechText(){return this.definition?this.definition.label+'. '+this.definition.text:this.error?address('Prenons le temps de corriger. '+this.error+' '+(this.help?.spoken||this.help?.text||'')):address(this.help?.spoken||this.help?.text||'');}
    queueSpeech(){
      if(this.disposed||!this.hasBegun||!this.enabled||!this.voiceEnabled||this.voiceUnavailable||this.intro||this.done||document.hidden||this.definition||this.demoOpen||this.idlePrompt)return;
      const text=this.speechText();if(!text||text===this.lastSpeechKey||text===this.queuedSpeech)return;
      clearTimeout(this.speechTimer);this.queuedSpeech=text;
      this.speechTimer=setTimeout(()=>{this.queuedSpeech='';this.readCurrent(false);},220);
    }
    readCurrent(manual=false){
      clearTimeout(this.speechTimer);this.speechTimer=null;this.queuedSpeech='';
      if(this.disposed||!this.enabled||this.intro||this.done||!this.hasBegun||document.hidden)return;
      const text=this.speechText();if(!text||(!manual&&(!this.voiceEnabled||this.voiceUnavailable||text===this.lastSpeechKey&&!this.pendingPraise)))return;
      const speech=this.pendingPraise&&!this.error&&!this.definition?'Bien joué. '+text:text;this.pendingPraise=false;
      this.lastSpeechKey=text;if(manual)this.voiceUnavailable=false;
      if(this.voice)this.voice.play(speech,{manual});else this.onVoiceState('unavailable');
    }
    setEnabled(enabled,persist=true){
      // Kept for old callers: disabling the guide now disables speech, never its presence.
      this.enabled=true;this.host.hidden=false;this.mission.classList.add('coach-visible');
      this.mission.classList.toggle('coach-is-compact',this.compact);
      const toggle=this.mission.querySelector('#coachToggle');toggle?.setAttribute('aria-pressed',String(this.voiceEnabled));if(toggle)toggle.querySelector('span:last-child').textContent='Voix du guide';
      if(enabled===false)this.setVoiceEnabled(false,persist);
      this.mission.querySelector('#feedback')?.setAttribute('aria-live','off');
      if(persist)this.options.onEnabled?.(true);
      this.schedule();clearTimeout(this.resizeTimer);this.resizeTimer=setTimeout(()=>{if(!this.disposed){this.desk?.clampWindows();window.fitExercise?.();this.positionMarker();}},40);
      if(persist){this.setCompact(false);this.lastInteraction=performance.now();this.armIdle();}
    }
    setProgress(progress){
      const old=this.progress.filter(Boolean).length;this.progress=progress.slice();
      if(progress.filter(Boolean).length>old){
        this.clearError();this.closeDemonstration(false);
        if(this.hasBegun&&!this.intro&&!this.done){this.pendingPraise=true;this.stopVoice();this.lastSpeechKey='';}
      }
      this.schedule();
    }
    onEvent(event){if(event.type==='mistake')this.showError(event.detail?.message);this.schedule();}
    showError(text){
      if(this.disposed||this.done)return;
      const message=text||'Vérifiez la consigne, puis réessayez.',now=performance.now();
      // A desktop mistake is delivered through both onEvent and onFeedback in the same turn.
      if(message===this.lastMistakeMessage&&now-this.lastMistakeAt<80)return;
      this.lastMistakeAt=now;this.lastMistakeMessage=message;
      const key=this.gestureKey();this.errorCounts.set(key,(this.errorCounts.get(key)||0)+1);
      this.error=message;this.pendingPraise=false;this.dismissIdle();this.closeDefinition();this.closeDemonstration(false);this.setCompact(false);
      const box=this.host.querySelector('.coach-error');box.textContent=address(this.error);box.hidden=false;this.host.classList.add('coach-has-error');this.lastSpeechKey='';this.mascot?.setState('attention');this.update();this.syncDemonstration();this.readCurrent(false);
    }
    clearError(){if(!this.error)return;this.error='';this.host.querySelector('.coach-error').hidden=true;this.host.classList.remove('coach-has-error');}
    success(message){this.done=true;clearTimeout(this.idleTimer);clearTimeout(this.compactTimer);this.stopVoice();this.clearError();this.message=message;this.host.classList.add('coach-success');this.mascot?.setState('happy');this.markerRequested=false;this.update();}
    schedule(){if(this.disposed)return;clearTimeout(this.refreshTimer);this.refreshTimer=setTimeout(()=>this.update(),70);}
    legacyHelp(){
      const root=this.exercise,a=this.activity;
      if(a.kind==='sequence'){const target=root.querySelector('[data-option="0"]');const label=target?.textContent.replace(/›/g,'').trim();if(target)return{title:'La prochaine action',text:'Cliquez sur « '+label+' » sur l’écran du téléphone.',targets:['[data-option="0"]']};}
      if(a.kind==='fields'){const n=a.config.fields.findIndex((f,i)=>root.querySelector('#f'+i)?.value.trim()!==f.value);if(n>=0){const f=a.config.fields[n];return{title:'Compléter « '+f.label+' »',text:'Dans le champ « '+f.label+' », saisissez « '+f.value+' ».',targets:['#f'+n]};}return{title:'Valider votre saisie',text:'Cliquez maintenant sur « '+a.config.button+' ».',targets:['#fieldOk']};}
      const phone=[['#homeNet','Se connecter à Maison','Cliquez sur le réseau « Maison ».'],['#toggleWifi','Activer le Wi-Fi','Cliquez sur « Activer le Wi-Fi ».'],['#wifi','Ouvrir le Wi-Fi','Dans Réglages, cliquez sur « Wi-Fi ».'],['#settings','Ouvrir les réglages','Cliquez sur « Réglages » sur l’écran du smartphone.']];
      for(const[selector,title,text]of phone)if(visible(root.querySelector(selector)))return{title,text,targets:[selector]};return{title:'À vous de pratiquer',text:a.info,targets:[]};
    }
    update(){
      if(this.disposed)return;
      let step=this.progress.findIndex(done=>!done);if(step<0)step=this.progress.length;
      if(this.done)this.help={title:'Bravo, mission réussie !',text:'Bravo, vous avez réussi ! La suite arrive dans un instant.',targets:[]};
      else if(this.scenario){try{this.help=window.PC_VARIANTS?.help(this.desk,this.progress)||window.PC_COACH_CONTENT?.get(this.scenario,step,this.desk);}catch(error){console.error('Coach content:',error);}if(!this.help)this.help={title:this.scenario.steps[step]?.label||'À vous de jouer',text:this.scenario.info,targets:[]};}
      else this.help=this.legacyHelp();
      const count=this.scenario?.steps.length||0,stage=this.done?'BIEN JOUÉ':count?'ÉTAPE '+Math.min(step+1,count)+' / '+count:'À VOTRE RYTHME';
      const key=stage+'|'+this.help.title+'|'+this.help.text;
      if(key!==this.lastContent){
        // Some correct gestures (for example completing the recipient field)
        // advance the next instruction without completing a whole scored step.
        const candidate=this.gestureCandidate,nextTarget=this.findTarget();
        if(this.hasBegun&&!this.intro&&!this.done&&!this.error&&this.lastContent&&candidate&&candidate.key===this.lastContent&&performance.now()-candidate.at<1500&&candidate.target===this.target&&nextTarget&&nextTarget!==this.target){
          this.pendingPraise=true;this.stopVoice();this.lastSpeechKey='';
        }
        this.gestureCandidate=null;
        this.host.querySelector('.coach-stage').textContent=stage;this.host.querySelector('.coach-title').textContent=address(this.help.title);this.host.querySelector('.coach-text').innerHTML=window.PC_TEXT?PC_TEXT.markup(this.help.text):esc(address(this.help.text));this.lastContent=key;
        this.markerRequested=false;this.marker.hidden=true;this.lastInstructionAt=performance.now();this.dismissIdle();this.closeDefinition();this.closeDemonstration(false);if(!this.done)this.setCompact(false);this.armIdle();
        const bubble=this.host.querySelector('.coach-bubble');bubble.classList.remove('is-updated');void bubble.offsetWidth;bubble.classList.add('is-updated');
        if(!this.done&&this.voiceState!=='speaking'){this.mascot?.setState('attention');clearTimeout(this.attentionTimer);this.attentionTimer=setTimeout(()=>{if(!this.disposed&&!this.done&&this.voiceState!=='speaking')this.mascot?.setState('idle');},900);}
      }
      this.target=this.findTarget();this.host.querySelector('[data-coach="locate"]').disabled=!this.target;this.host.querySelector('[data-coach="listen"]').disabled=this.done;
      this.marker.querySelector('span').textContent=address(this.help.gesture==='hover'?'Survolez ici':/double.cliq/i.test(this.help.text)?'Double-cliquez ici':/saisissez|écrivez|renseignez/i.test(this.help.text)?'Écrivez ici':/appuyez|maintenez/i.test(this.help.text)?'Au clavier':'Cliquez ici');
      this.syncDemonstration();this.positionMarker();this.queueSpeech();
    }
    findTarget(){for(const selector of this.help?.targets||[]){let elements=[];try{elements=[...this.exercise.querySelectorAll(selector)];}catch{continue;}const match=elements.find(el=>visible(el)&&!el.disabled);if(match)return match;}return null;}
    revealTarget(){
      this.update();if(!this.target)return;this.markerRequested=true;this.target.scrollIntoView({block:'nearest',inline:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});this.positionMarker();clearTimeout(this.revealTimer);this.revealTimer=setTimeout(()=>this.positionMarker(),350);
    }
    positionMarker(){
      if(this.disposed||!this.enabled||!this.markerRequested||this.intro||!this.target||!visible(this.target)){this.marker.hidden=true;return;}
      const r=this.target.getBoundingClientRect();let left=r.left,top=r.top,right=r.right,bottom=r.bottom;
      for(let el=this.target.parentElement;el&&el!==this.mission;el=el.parentElement){const style=getComputedStyle(el),box=el.getBoundingClientRect();if(/hidden|auto|scroll|clip/.test(style.overflowX)){left=Math.max(left,box.left);right=Math.min(right,box.right);}if(/hidden|auto|scroll|clip/.test(style.overflowY)){top=Math.max(top,box.top);bottom=Math.min(bottom,box.bottom);}}
      left=Math.max(4,left);right=Math.min(innerWidth-4,right);top=Math.max(4,top);bottom=Math.min(innerHeight-4,bottom);
      if(right-left<12||bottom-top<12){this.marker.hidden=true;return;}
      this.marker.hidden=false;Object.assign(this.marker.style,{left:(left-4)+'px',top:(top-4)+'px',width:(right-left+8)+'px',height:(bottom-top+8)+'px'});this.marker.classList.toggle('marker-below',top<80);
    }
    openIntro(){
      if(this.intro||this.disposed||this.done)return;
      this.stopVoice();clearTimeout(this.idleTimer);clearTimeout(this.compactTimer);this.marker.hidden=true;const enabledBeforeIntro=this.enabled;this.introOpener=document.activeElement;const overlay=document.createElement('div');overlay.className='guide-intro-backdrop';
      const goal=objectiveSentence(this.activity.goal||this.scenario?.goal||this.activity.info||this.activity.title);
      overlay.innerHTML=`<section class="guide-intro-card guide-intro-v9" role="dialog" aria-modal="true" aria-labelledby="guide-intro-title" aria-describedby="guide-intro-description"><div class="guide-intro-content"><span class="guide-eyebrow">${this.options.review?'ON RÉESSAIE ENSEMBLE':'VOTRE OBJECTIF'}</span><h2 id="guide-intro-title">${esc(this.activity.title)}</h2><p class="guide-intro-objective" id="guide-intro-description">${esc(goal)}</p><div class="guide-intro-buttons"><button type="button" class="action" data-intro="start">Commencer avec le son ${icon('arrow-right-line')}</button><button type="button" class="quiet" data-intro="alone">Commencer en silence</button></div><button type="button" class="guide-listen" data-intro="listen">${icon('volume-up-line')} Écouter l’objectif</button></div></section>`;
      this.intro=overlay;this.inertBefore=[...this.mission.children].filter(el=>el!==this.marker).map(el=>[el,el.inert]);this.inertBefore.forEach(([el])=>el.inert=true);this.mission.append(overlay);
      overlay.addEventListener('keydown',event=>trap(event,overlay,()=>this.closeIntro(enabledBeforeIntro)));
      overlay.querySelector('[data-intro="start"]').onclick=()=>{this.setVoiceEnabled(true);this.closeIntro(true);};overlay.querySelector('[data-intro="alone"]').onclick=()=>{this.setVoiceEnabled(false);this.closeIntro(true);};overlay.querySelector('[data-intro="listen"]').onclick=()=>speak(goal);
      overlay.querySelector(this.voiceEnabled?'[data-intro="start"]':'[data-intro="alone"]').focus();
    }
    closeIntro(guided){
      if(!this.intro)return;this.intro.remove();this.intro=null;this.inertBefore?.forEach(([el,value])=>el.inert=value);this.inertBefore=[];window.PC_VOICE?.stop();
      this.hasBegun=true;this.setEnabled(guided);this.options.onBegin?.();this.update();this.armIdle();if(guided&&this.voiceEnabled)this.readCurrent(true);
      if(this.introOpener?.isConnected&&this.mission.contains(this.introOpener)&&visible(this.introOpener))this.introOpener.focus();else this.mission.querySelector('#quitMission')?.focus();
    }
    destroy(){
      this.disposed=true;for(const name of ['refreshTimer','revealTimer','resizeTimer','attentionTimer','speechTimer','compactTimer','idleTimer','layoutTimer','pendingLayoutTimer','demoTimer'])clearTimeout(this[name]);cancelAnimationFrame(this.positionFrame);this.voice?.destroy();this.mascot?.destroy();this.chooser?.destroy();this.observer.disconnect();
      this.exercise.removeEventListener('input',this.onInput);this.exercise.removeEventListener('change',this.onAction);this.exercise.removeEventListener('focusin',this.onChange);this.exercise.removeEventListener('keydown',this.onKeyDown);this.exercise.removeEventListener('keyup',this.onKeyUp);this.exercise.removeEventListener('select',this.onChange,true);this.exercise.removeEventListener('click',this.onAction);this.exercise.removeEventListener('pointerdown',this.onPointerDown);document.removeEventListener('pointerup',this.onPointerUp);document.removeEventListener('pointercancel',this.onPointerUp);this.exercise.removeEventListener('scroll',this.onScroll,true);window.removeEventListener('resize',this.onResize);document.removeEventListener('selectionchange',this.onSelection);document.removeEventListener('visibilitychange',this.onVisibility);this.host.removeEventListener('click',this.onTerm);this.host.removeEventListener('keydown',this.onHostKey);
      if(this.intro){window.PC_VOICE?.stop();this.intro.remove();this.inertBefore?.forEach(([el,value])=>el.inert=value);}
      this.mission.classList.remove('coach-is-compact');this.marker.remove();this.host.innerHTML='';
    }
  }
  window.PC_COACH={create:options=>options.assessment?new AssessmentBrief(options):new Coach(options),createPresence:options=>new Presence(options),picture,speak,address};
  window.showAcademyWelcome=function(force=false){
    if(!force&&s.coachWelcomeSeen)return;
    document.getElementById('academyWelcome')?.remove();const app=document.getElementById('app');const wasInert=app.inert,previousFocus=document.activeElement;app.inert=true;
    const overlay=document.createElement('div');overlay.className='academy-welcome guide-intro-backdrop';overlay.id='academyWelcome';
    overlay.innerHTML=`<section class="guide-intro-card academy-welcome-card" role="dialog" aria-modal="true" aria-labelledby="welcome-guide-title"><div class="guide-intro-art"><span class="guide-wordmark">LA RESSOURCE IT</span><img src="${picture}" width="240" height="240" alt="Le guide de La Ressource IT"><span class="guide-art-caption">À votre rythme.</span></div><div class="guide-intro-content"><span class="guide-eyebrow">BIENVENUE DANS VOTRE PARCOURS</span><h2 id="welcome-guide-title">On apprend ensemble&nbsp;?</h2><p class="guide-intro-objective">Je suis votre guide. Je vous aide à savoir où commencer et quoi faire, un geste à la fois.</p><ol class="welcome-route"><li><span>1</span><div><strong>Choisissez votre prochaine activité</strong><p>Le bouton « Commencer » et la pastille allumée vous indiquent le départ.</p></div></li><li><span>2</span><div><strong>Découvrez votre mission</strong><p>Je vous explique ce que vous allez apprendre avant de vous lancer.</p></div></li><li><span>3</span><div><strong>Pratiquez sur le bureau</strong><p>Vous manipulez les applications. Je vous indique le prochain geste.</p></div></li></ol><div class="guide-intro-buttons"><button type="button" class="action" id="welcomeBegin">Découvrir mon parcours ${icon('arrow-right-line')}</button><button type="button" class="quiet" id="welcomeTry">Essayer le bureau maintenant</button></div></div></section>`;
    document.body.append(overlay);
    const close=()=>{s.coachWelcomeSeen=true;save();overlay.remove();app.inert=wasInert;const focusTarget=document.querySelector('[data-guided-start]')||(previousFocus?.isConnected?previousFocus:null);focusTarget?.focus();};
    overlay.querySelector('#welcomeBegin').onclick=close;overlay.querySelector('#welcomeTry').onclick=()=>{close();startActivity(lessons.find(l=>l.id==='internet'),0,false,true)};
    overlay.addEventListener('keydown',e=>trap(e,overlay,close));overlay.querySelector('#welcomeBegin').focus();
  };
})();
