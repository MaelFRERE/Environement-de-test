/* One cancellable native speech stream. Voice availability belongs to the device.
 * SpeechSynthesisVoice has no gender field. The preference below only matches
 * male French voice names documented by Microsoft; an explicit choice wins.
 * https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice
 * https://support.microsoft.com/en-gb/accessibility/windows/narrator/appendix-a-supported-languages-and-voices
 */
(() => {
  'use strict';
  let active=null,reader=null;
  const available=()=>typeof window.SpeechSynthesisUtterance==='function'&&!!window.speechSynthesis;
  const storageKey='lritAcademieVoiceURI';
  const escape=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const isFrench=voice=>/^fr(?:[-_]|$)/i.test(voice.lang||'');
  const knownMale=voice=>isFrench(voice)&&/\b(Henri|Paul|Claude|Guillaume)\b/i.test(voice.name||'');
  const voices=()=>{try{return available()?speechSynthesis.getVoices().filter(isFrench):[];}catch{return[];}};
  const preferred=()=>{try{return localStorage.getItem(storageKey)||'';}catch{return'';}};
  function selectVoice(){
    const all=voices(),saved=preferred();
    return all.find(v=>(v.voiceURI||v.name)===saved)
      ||all.find(v=>v.lang==='fr-FR'&&knownMale(v)&&v.localService)
      ||all.find(v=>v.lang==='fr-FR'&&knownMale(v))||all.find(knownMale)
      ||all.find(v=>v.lang==='fr-FR'&&v.localService)||all.find(v=>v.localService)
      ||all.find(v=>v.lang==='fr-FR')||all[0];
  }
  function description(){
    const voice=selectVoice(),manual=!!voice&&(voice.voiceURI||voice.name)===preferred();
    return{voice,knownMale:!!voice&&knownMale(voice),manual,
      text:!voice?'Aucune voix française détectée sur cet appareil.':manual?'Voix choisie : '+voice.name:knownMale(voice)?'Voix masculine préférée : '+voice.name:'Voix française disponible : '+voice.name+' · choix manuel possible.'};
  }
  function choose(value){try{value?localStorage.setItem(storageKey,value):localStorage.removeItem(storageKey);}catch{}window.dispatchEvent(new CustomEvent('pc-voice-preference'));}
  class Voice {
    constructor(options={}){this.options=options;this.token=0;this.disposed=false;this.utterance=null;this.timer=null;}
    report(state,detail=''){if(!this.disposed)this.options.onState?.(state,detail);}
    stop(){this.token++;clearTimeout(this.timer);this.timer=null;this.utterance=null;if(active===this){active=null;try{speechSynthesis.cancel();}catch{}}this.report('idle');}
    play(text,{manual=false}={}){
      if(this.disposed||this.options.allowed?.()===false)return false;
      this.stop();
      if(!available()){this.report('unavailable');return false;}
      if(!manual&&navigator.userActivation&&navigator.userActivation.hasBeenActive===false){this.report('blocked');return false;}
      if(active&&active!==this)active.stop();
      const clean=String(text||'').trim();if(!clean)return false;
      const utterance=new SpeechSynthesisUtterance(clean),token=++this.token,voice=selectVoice();
      if(voice)utterance.voice=voice;
      utterance.lang=voice?.lang||'fr-FR';utterance.rate=.82;utterance.pitch=1;utterance.volume=1;
      this.options.onVoice?.(description());
      const valid=()=>!this.disposed&&this.token===token&&active===this;
      const finish=(state,detail='')=>{if(!valid())return;clearTimeout(this.timer);this.timer=null;this.utterance=null;active=null;this.report(state,detail);};
      utterance.onstart=()=>{if(!valid())return;clearTimeout(this.timer);this.timer=null;this.report('speaking');};
      utterance.onend=()=>finish('idle');
      utterance.onerror=event=>finish(['canceled','interrupted'].includes(event.error)?'idle':event.error==='not-allowed'?'blocked':'unavailable',event.error||'');
      this.utterance=utterance;active=this;this.report('pending');
      this.timer=setTimeout(()=>{if(valid()){this.stop();this.report('blocked');}},4500);
      try{speechSynthesis.speak(utterance);}catch{finish('unavailable');return false;}return true;
    }
    destroy(){this.stop();this.disposed=true;this.options={};}
  }
  function mountChooser(host,{onChange}={}){
    if(!host)return{destroy(){}};
    let disposed=false;
    host.innerHTML='<details class="coach-voice-choice"><summary>Choisir la voix</summary><label><span>Voix française</span><select aria-label="Voix française du guide"></select></label><p class="coach-voice-choice-note"></p></details>';
    const select=host.querySelector('select'),note=host.querySelector('p');
    const render=()=>{if(disposed)return;const all=voices();select.innerHTML='<option value="">Automatique · voix masculine préférée</option>'+all.map(v=>'<option value="'+escape(v.voiceURI||v.name)+'">'+escape(v.name)+'</option>').join('');select.value=preferred();select.disabled=!all.length;note.textContent=description().text;};
    const change=()=>{choose(select.value);render();onChange?.();};
    select.addEventListener('change',change);window.addEventListener('pc-voice-preference',render);
    if(available())speechSynthesis.addEventListener?.('voiceschanged',render);render();
    return{refresh:render,destroy(){disposed=true;select.removeEventListener('change',change);window.removeEventListener('pc-voice-preference',render);if(available())speechSynthesis.removeEventListener?.('voiceschanged',render);host.innerHTML='';}};
  }
  window.PC_VOICE={create:options=>new Voice(options),
    read(text){reader??=new Voice({onState:state=>{if(state==='unavailable')window.notify?.('La lecture vocale n’est pas disponible. La consigne reste affichée.');if(state==='blocked')window.notify?.('Cliquez à nouveau sur Écouter pour lancer la lecture.');}});return reader.play(text,{manual:true});},
    stop(){active?.stop();},available,voices,description,choose,mountChooser};
  try{if(available())speechSynthesis.getVoices();}catch{}
})();
