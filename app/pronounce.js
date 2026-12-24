// Phonetic spelling and speech for any word, including personal entries.
const canSpeak='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
let soundList='',speaking=null;
async function loadSounds(){
  try{
    const bytes=Uint8Array.from(atob(sounds),c=>c.charCodeAt(0));
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    soundList='\n'+await new Response(stream).text();
    for(const el of document.querySelectorAll('[data-ipa]'))el.textContent=ipaText(el.dataset.ipa);
  }catch{/* Older browsers show the built-in spellings only. */}
}
function lookup(word){
  // The list uses American spelling, so also try colour → color, analyse → analyze.
  for(const w of new Set([word,word.replace('our','or'),word.replace(/([iy])s(e[ds]?|ing|ations?)$/,'$1z$2')])){
    const at=soundList.indexOf('\n'+w+' ');
    if(at>=0)return soundList.slice(at+w.length+2,soundList.indexOf('\n',at+1)).split('|');
  }
  return null;
}
function ipaText(term){
  const own=byTerm(term)?.ipa;
  if(own)return '/'+own+'/';
  const parts=term.toLowerCase().replace(/’/g,"'").split(/[\s-]+/).map(w=>w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu,'')).filter(Boolean);
  const found=parts.map(lookup);
  if(!found.length||found.includes(null))return '';
  return found.length===1?found[0].map(x=>'/'+x+'/').join(' or '):'/'+found.map(x=>x[0]).join(' ')+'/';
}
function pronunciation({term}){
  return `<div class="say">${canSpeak?`<button data-do="say" data-word="${esc(term)}" aria-label="Hear ${esc(term)}" title="Hear this word">${icon('speaker',20)}</button>`:''}<span class="ipa" data-ipa="${esc(term)}">${esc(ipaText(term))}</span></div>`;
}
function pickVoice(installedOnly){
  const lang=v=>v.lang.replace('_','-');
  const rank=v=>(lang(v)==='en-US'?4:0)+(/natural|google|premium|enhanced|samantha/i.test(v.name)?2:0)+(v.default?1:0);
  return speechSynthesis.getVoices().filter(v=>/^en\b/.test(lang(v))&&(v.localService||!installedOnly)).sort((a,b)=>rank(b)-rank(a))[0];
}
function speak(term,installedOnly=!navigator.onLine){
  const voice=pickVoice(installedOnly);
  if(!voice&&speechSynthesis.getVoices().length)return message('No English voice is available on this device.');
  // Keep a reference: some browsers drop an utterance that nothing points to.
  const u=speaking=new SpeechSynthesisUtterance(term);
  u.lang='en-US';u.rate=.9;
  if(voice)u.voice=voice;
  u.onerror=e=>{
    if(speaking!==u||['canceled','interrupted'].includes(e.error))return;
    if(voice&&!voice.localService)speak(term,true);
    else message('Your browser could not play this word.');
  };
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
if(canSpeak)speechSynthesis.getVoices(); // Voices load in the background after the first request.
loadSounds();
