// Letter hunt: find a hidden word in six tries. Every guess shows which letters
// fit, and letters that are not in the word disappear from the keyboard.
// It has its own record and never changes the review list or the accuracy graph.
const huntTries=6,huntSizes=[4,5,6,7],huntLimit=500;
const huntRows=['qwertyuiop','asdfghjkl','zxcvbnm'];
let hunt=null;

// Only single words with plain letters fit, and each needs a meaning for the hint.
const huntPool=size=>wordsIn('all').filter(w=>w.term.length===size&&/^[a-z]+$/.test(w.term)).flatMap(word=>{
  const clues=word.senses.map((s,si)=>({si,clue:clueFor(word.term,s.meaning)})).filter(x=>x.clue);
  return clues.length?[{word,...clues[0]}]:[];
});
// "tries" is 0 for a word that was not found.
function cleanHunts(all={}){
  if(!all||typeof all!=='object'||Array.isArray(all))throw Error('Invalid letter hunts');
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  return Object.fromEntries(Object.entries(all).map(([key,h])=>{
    if(!/^[0-9a-z]{6,20}$/.test(key)||typeof h?.word!=='string'||!/^[a-z]+$/.test(h.word)||!huntSizes.includes(h.word.length)||!count(h.tries)||h.tries>huntTries||!count(h.at))throw Error('Invalid letter hunts');
    return [key,{word:h.word,tries:h.tries,hint:!!h.hint,at:h.at}];
  }));
}
// An older copy of Folio saves without this record. That is not a removal.
const mergeHunts=(base,local,cloud)=>!local||!cloud?local||cloud||{}:mergeKeys(base,local,cloud,a=>a);
const pastHunts=()=>Object.entries(state.hunts).map(([key,h])=>({key,...h})).sort((a,b)=>b.at-a.at||(a.key<b.key?-1:1));

// New words come first. After that, the ones played longest ago return.
function drawHunt(size){
  const pool=huntPool(size),last=new Map();
  for(const h of pastHunts())if(!last.has(h.word))last.set(h.word,h.at);
  const open=pool.filter(x=>!last.has(x.word.term));
  if(open.length)return shuffle(open)[0];
  pool.sort((a,b)=>last.get(a.word.term)-last.get(b.word.term));
  return shuffle(pool.slice(0,Math.ceil(pool.length/2)))[0];
}
function startHunt(size){
  const found=drawHunt(size);
  if(!found)return message('No words of this length yet');
  hunt={open:true,size,...found,guesses:[],draft:'',note:'',bad:false,hint:false,result:null,leaving:[],flags:[]};
}
// A repeated letter is marked only as often as the answer contains it.
function markGuess(guess,answer){
  const marks=[...guess].map((c,i)=>c===answer[i]?'right':'none');
  const left=[...answer].filter((c,i)=>marks[i]!=='right');
  return marks.map((m,i)=>{
    const at=m==='right'?-1:left.indexOf(guess[i]);
    if(at<0)return m;
    left.splice(at,1);return 'near';
  });
}
// The best mark each letter has had so far.
function letterMarks(){
  const rank=['none','near','right'],best={};
  for(const {word,marks} of hunt.guesses)marks.forEach((m,i)=>{
    if(rank.indexOf(m)>rank.indexOf(best[word[i]]))best[word[i]]=m;
  });
  return best;
}
// If the word lists could not load, every guess is allowed.
const isWord=w=>!meanings||!soundList||!!entryFor(w)||!!lookup(w);
const markNames={right:'in the right place',near:'in another place',none:'not in the word'};

function typeLetter(c){
  if(hunt.result)return;
  hunt.note='';hunt.bad=false;
  if(letterMarks()[c]==='none'){hunt.note=`“${c.toUpperCase()}” is not in this word.`;hunt.bad=true}
  else if(hunt.draft.length<hunt.size)hunt.draft+=c;
  updateDraft();
}
function eraseLetter(){
  if(hunt.result)return;
  hunt.draft=hunt.draft.slice(0,-1);hunt.note='';hunt.bad=false;
  updateDraft();
}
// A dimmed letter is the player's own note. It can still be typed.
const keyLabel=(c,m)=>c.toUpperCase()+(m?', '+markNames[m]:'')+(hunt.flags.includes(c)?', dimmed by you':'');
function flagLetter(b){
  const c=b.dataset.key,on=!hunt.flags.includes(c);
  hunt.flags=on?[...hunt.flags,c]:hunt.flags.filter(x=>x!==c);
  b.classList.toggle('flagged',on);b.setAttribute('aria-label',keyLabel(c,letterMarks()[c]));
}
function submitHunt(){
  const guess=hunt.draft,answer=hunt.word.term;
  if(hunt.result)return;
  const refuse=text=>{hunt.note=text;hunt.bad=true;updateDraft()};
  if(guess.length<hunt.size)return refuse(`Type ${hunt.size} letters first.`);
  if(hunt.guesses.some(g=>g.word===guess))return refuse(`You already tried “${guess}”.`);
  if(guess!==answer&&!isWord(guess))return refuse(`Folio does not know “${guess}”. This try is free.`);
  const before=letterMarks(),marks=markGuess(guess,answer);
  hunt.guesses.push({word:guess,marks});hunt.draft='';hunt.bad=false;
  const after=letterMarks();
  hunt.leaving=[...new Set(guess)].filter(c=>!before[c]&&after[c]==='none');
  // A letter just found in the word loses its flag.
  hunt.flags=hunt.flags.filter(c=>before[c]||!after[c]);
  const count=m=>marks.filter(x=>x===m).length;
  hunt.note=`${count('right')} in the right place, ${count('near')} in another place.`;
  if(guess===answer)endHunt(true);
  else if(hunt.guesses.length===huntTries)endHunt(false);
  showHunt();
}
function endHunt(won,gaveUp=false){
  const at=Date.now(),key=at.toString(36)+Math.random().toString(36).slice(2,6).padEnd(4,'0');
  hunt.result={won,gaveUp};hunt.note='';hunt.draft='';
  state.hunts[key]={word:hunt.word.term,tries:won?hunt.guesses.length:0,hint:hunt.hint,at};
  for(const old of pastHunts().slice(huntLimit))delete state.hunts[old.key];
  save();
}

const huntTiles=word=>`<span class="huntSample" aria-hidden="true">${word}</span>`;
const tile=(c='',mark='')=>`<i class="${mark||(c?'typed':'')}">${c}</i>`;
function huntCard(){
  const going=hunt?.word&&!hunt.result,won=pastHunts().filter(h=>h.tries).length;
  return `<button class="panel category gameCard" data-do="hunt">
    ${huntTiles(tile('h','right')+tile('u','none')+tile('n','near')+tile('t','right'))}
    <span class="categoryText"><span class="categoryName">Letter hunt</span>
    <span class="muted small">Find the hidden word in six tries. Wrong letters disappear from the keyboard.${won?` You have found ${fmt(won)}.`:''}</span>
    <span class="actionText">${going?`Continue · Try ${hunt.guesses.length+1} of ${huntTries}`:'Play'} ${icon('arrow',17)}</span></span></button>`;
}
function huntChart(){
  const all=pastHunts(),won=all.filter(h=>h.tries),lost=all.findIndex(h=>!h.tries),streak=lost<0?all.length:lost;
  const rows=[...Array.from({length:huntTries},(_,i)=>({label:i?`${i+1} tries`:'1 try',n:won.filter(h=>h.tries===i+1).length})),{label:'Not found',n:all.length-won.length}];
  const most=Math.max(...rows.map(r=>r.n));
  return `<section class="panel bestChart huntChart" aria-labelledby="huntTitle"><h2 id="huntTitle">${all.length<huntLimit?'Your results':`Your last ${huntLimit} words`}</h2>
    ${all.length?`<p class="muted small">${fmt(won.length)} of ${fmt(all.length)} found · ${fmt(streak)} in a row now</p>
    <ol>${rows.map(r=>`<li><span class="tryName">${r.label}</span><span class="barArea">${r.n?`<span class="scoreBar" style="width:${(r.n/most*100).toFixed(1)}%"></span>`:''}</span><strong>${fmt(r.n)}</strong></li>`).join('')}</ol>`:
    '<div class="empty"><p>After your first word, you will see how many tries you usually need.</p></div>'}</section>`;
}
function huntHome(){
  return `${gameTop('Letter hunt')}
  <div class="meter"><button class="textBtn" data-do="categories"><span class="back">${icon('right',17)}</span>Categories</button></div>
  <div class="gameHome"><section><h2>Choose a word length</h2>
    <div class="categories gameLevels">${huntSizes.map(n=>`<button class="panel category verb" data-hunt="${n}"><span class="categoryName">${n} letters</span>
      <span class="muted small">${fmt(huntPool(n).length)} words</span></button>`).join('')}</div>
    <h2>How to play</h2><ul class="rules">
      <li>Type any word of the right length and press Enter. You have ${huntTries} tries.</li>
      <li class="legend">${huntTiles(tile('a','right'))}<span>The letter is in the right place.</span></li>
      <li class="legend">${huntTiles(tile('b','near'))}<span>The letter is in the word, but in another place.</span></li>
      <li class="legend">${huntTiles(tile('c','none'))}<span>The letter is not in the word. It disappears from the keyboard.</span></li>
      <li>To dim a letter you do not want to use, right-click it, or press and hold it on a phone. Do the same again to bring it back.</li>
      <li>If you are stuck, the hint shows the meaning of the word.</li>
      <li>The hidden words come from your word bank.</li></ul></section>
  ${huntChart()}</div>`;
}
const draftRow=()=>Array.from({length:hunt.size},(_,i)=>tile(hunt.draft[i])).join('');
function huntBoard(){
  const rows=Array.from({length:huntTries},(_,r)=>{
    const g=hunt.guesses[r];
    if(g)return `<div role="img" aria-label="Try ${r+1}, ${g.word}: ${g.marks.map((m,i)=>`${g.word[i].toUpperCase()} ${markNames[m]}`).join(', ')}">${g.marks.map((m,i)=>tile(g.word[i],m)).join('')}</div>`;
    return r===hunt.guesses.length&&!hunt.result?`<div id="huntDraft" role="img" aria-label="Try ${r+1}">${draftRow()}</div>`:`<div class="later" aria-hidden="true">${tile().repeat(hunt.size)}</div>`;
  });
  return `<div class="huntBoard size${hunt.size}" tabindex="-1" role="group" aria-label="Your tries">${rows.join('')}</div>`;
}
function huntKeyboard(){
  const marks=letterMarks();
  const key=c=>{
    const m=marks[c],gone=m==='none';
    return `<button class="huntKey ${gone?'gone':m||''} ${hunt.leaving.includes(c)?'leaving':''} ${hunt.flags.includes(c)?'flagged':''}" data-key="${c}" ${gone?'disabled aria-hidden="true"':`aria-label="${keyLabel(c,m)}"`}>${c}</button>`;
  };
  return `<div class="huntKeys" role="group" aria-label="Keyboard">${huntRows.map((row,i)=>`<div>${i===2?'<button class="huntKey wide" data-key="enter">Enter</button>':''}${[...row].map(key).join('')}${i===2?`<button class="huntKey wide" data-key="back" aria-label="Delete the last letter">${icon('erase',21)}</button>`:''}</div>`).join('')}</div>`;
}
function huntPlay(){
  return `<section class="huntSide" aria-label="Your guess">
    <p class="small ${hunt.bad?'bad':'muted'}" id="huntNote" role="status">${esc(hunt.note||(hunt.guesses.length?'':'Start with any word you like.'))}</p>
    ${huntKeyboard()}
    ${hunt.hint?`<div class="hintBox"><b>Meaning:</b> ${esc(hunt.clue)}</div>`:''}
    <div class="row choiceActions">${hunt.hint?'<span></span>':`<button class="textBtn hintBtn" data-do="hunt-hint">${icon('light',19)} Show the meaning</button>`}
      <button class="textBtn" data-do="hunt-skip">Give up</button></div></section>`;
}
function huntResult(){
  const {word,si,result:r}=hunt,s=word.senses[si],n=hunt.guesses.length;
  return `<section class="report" tabindex="-1" aria-label="Answer">
    <div class="flag ${r.won?'':'bad'}">${icon(r.won?'correct':'cross',21)}${r.won?`Found in ${n} ${n===1?'try':'tries'}${hunt.hint?', with the hint':''}`:r.gaveUp?'You gave up. The word was':'No tries left. The word was'}</div>
    <h2>${esc(word.term)}</h2>${pronunciation(word)}
    <div class="pos">${esc(s.pos)}${levelTag(word)}</div>
    <p class="meaning">${esc(s.meaning)}</p>
    <div class="note">${filled(word.term,s,true)}</div>
    <button class="primary next" data-hunt="${hunt.size}">Next word ${icon('arrow')}</button>
    <div class="row choiceActions"><button class="textBtn" data-do="hunt-home">Change length and see results</button></div></section>`;
}
function huntView(){
  if(!hunt.word)return huntHome();
  return `${gameTop('Letter hunt',hunt.result?pin(hunt.word.term):'')}
  <div class="meter"><button class="textBtn" data-do="categories"><span class="back">${icon('right',17)}</span>Categories</button>
    <span class="position"><strong>${hunt.size} letters</strong></span>
    ${hunt.result?'':`<span class="score">Try ${hunt.guesses.length+1} of ${huntTries}</span>`}</div>
  <div class="session huntPlay">${huntBoard()}${hunt.result?huntResult():huntPlay()}</div>`;
}
// While typing, change only the current row, so the keyboard keeps its focus.
function updateDraft(){
  $('#huntDraft').innerHTML=draftRow();
  $('#huntDraft').setAttribute('aria-label',`Try ${hunt.guesses.length+1}${hunt.draft?': '+[...hunt.draft].join(' '):''}`);
  const note=$('#huntNote');
  note.textContent=hunt.note;note.className='small '+(hunt.bad?'bad':'muted');
}
function showHunt(top=false){
  render(top);hunt.leaving=[];
  if(!hunt.word)return;
  if(hunt.result){
    $('.report').focus({preventScroll:true});
    if(matchMedia('(max-width:800px)').matches)$('.report').scrollIntoView({block:'nearest'});
  }else $('.huntBoard').focus({preventScroll:true});
}
function pressHunt(key){
  if(key==='enter')submitHunt();
  else if(key==='back')eraseLetter();
  else typeLetter(key);
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||modal.open||tab!=='practice'||!hunt?.open||!hunt.word)return;
  const key=e.key==='Backspace'?'back':e.key.toLowerCase();
  // Enter submits even after a click on a letter. Other buttons keep it.
  if(key==='enter'&&(e.repeat||e.target.closest('a,button:not(.huntKey)')))return;
  if(hunt.result){
    if(key==='enter'){e.preventDefault();startHunt(hunt.size);showHunt(true)}
    return;
  }
  if(key!=='enter'&&key!=='back'&&!/^[a-z]$/.test(key))return;
  e.preventDefault();pressHunt(key);
});
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  if(btn.dataset.key){pressHunt(btn.dataset.key);return}
  if(btn.dataset.hunt){startHunt(Number(btn.dataset.hunt));showHunt(true);return}
  switch(btn.dataset.do){
    case 'hunt':
      if(!hunt?.word||hunt.result)hunt={open:true};
      hunt.open=true;showHunt(true);return;
    case 'hunt-home':hunt={open:true};showHunt(true);return;
    case 'hunt-hint':hunt.hint=true;showHunt();return;
    case 'hunt-skip':endHunt(false,true);showHunt();return;
  }
});
