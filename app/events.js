
function row(term,desc,status='',cls=''){
  return `<div class="entry">${pin(term)}<button data-detail="${esc(term)}" class="entryLink">
    <span class="word">${esc(term)}${levelTag(byTerm(term))}</span><span class="desc">${esc(desc)}</span>
    <span class="status ${cls}">${esc(status)}</span>${icon('right',17)}</button></div>`;
}
function filtered(){
  const needle=query.trim().toLowerCase();
  return wordsIn(filter).filter(w=>!needle||[w.term,...(w.aliases||[]),...w.senses.flatMap(s=>[s.pos,s.meaning,s.ref?.author,s.ref?.title,s.line,s.example,...(s.extra||[]).flatMap(x=>[x.ref?.author,x.ref?.title,x.line])])].join(' ').toLowerCase().includes(needle)).sort((a,b)=>a.term.localeCompare(b.term,'en'));
}
function bank(){
  const options=(name,entries)=>`<optgroup label="${name}">${entries.map(([key,label])=>`<option value="${key}" ${key===filter?'selected':''}>${label}</option>`).join('')}</optgroup>`;
  return `<div class="row top"><h1>Word bank</h1><button class="primary" id="practiceList" data-do="subset"></button></div>
    <div class="tools"><label class="search">${icon('search',20)}<input type="search" id="search" placeholder="Find a word, meaning, or author" aria-label="Search word bank" value="${esc(query)}"></label>
    <select id="filter" aria-label="Filter words">${options('Lists',Object.entries(lists))}${options('Difficulty',Object.entries(bands).map(([key,b])=>[key,b.name]))}${options('Level',levels.map(l=>[l,l]))}${options('Phrasal verbs',Object.entries(verbGroups))}</select></div>
    <p class="small muted count" id="count" aria-live="polite"></p>
    <div class="panel" id="list"></div>`;
}
function updateList(){
  const words=filtered(),btn=$('#practiceList');
  btn.hidden=!words.length;
  btn.innerHTML=icon('practice')+' Practice these';
  $('#count').textContent=words.length+' of '+list().length+' entries';
  const emptyText=query?'Try another search.':filter==='saved'?'Use the bookmark icon on any word to save it here.':filter==='personal'?'Use Add word to create your own questions.':filter==='review'?'Missed and skipped words will appear here.':'No words here yet.';
  $('#list').innerHTML=words.map(w=>{
    const s=stats(w.term);
    return row(w.term,w.senses[s.si]?.meaning||w.senses[0].meaning,!s.seen?'New':s.success?'Correct':'To review',!s.seen?'':s.success?'green':'bad');
  }).join('')||`<div class="empty">${emptyText}</div>`;
}
function progress(){
  const all=list(),attempts=Object.values(state.stats),seen=sum(attempts,'seen'),wins=sum(attempts,'correct');
  const trouble=all.filter(w=>need(w.term));
  const learned=attempts.length;
  return `<div class="row top"><h1>Progress</h1><button class="outline" data-do="backup">${icon('down')} Back up data</button></div>
    ${historyPanel()}
    <h2 class="sectionTitle">Vocabulary practice</h2><section class="panel totals">
      <div><span>Words practiced</span><strong>${learned} <small>/ ${all.length}</small></strong></div>
      <div><span>Overall accuracy</span><strong>${seen?Math.round(wins/seen*100)+'%':'—'}</strong></div>
      <div><span>Correct answers</span><strong>${wins} <small>/ ${seen}</small></strong></div>
      <div><span>Words to review</span><strong>${trouble.length}</strong></div>
    </section>
    <div class="row sectionTitle"><h2>To review</h2>${trouble.length?`<button class="primary" data-do="review">${icon('restart',17)} Review these</button>`:''}</div>
    <div class="panel">${trouble.map(w=>row(w.term,w.senses[stats(w.term).si].meaning,stats(w.term).correct+' / '+stats(w.term).seen+' correct','bad')).join('')||
    `<div class="empty"><h3>${seen?'All caught up':'Ready for your first question?'}</h3>
    <p>Words you miss or skip stay here until you answer them correctly.</p>
    <button class="textBtn" data-go="practice">Go to practice ${icon('arrow')}</button></div>`}</div>
    <p class="small muted explanation">Overall accuracy counts every practice answer, including skips and reviews. ${whereSaved()}</p>${talkProgress()}${testStats()}`;
}
function pop(title,content){
  modal.innerHTML=`<div class="dialogTop"><h2 id="modalTitle">${esc(title)}</h2><button class="iconBtn" aria-label="Close" data-do="close">${icon('close',23)}</button></div>${content}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function detail(term){
  const w=byTerm(term),a=stats(term);
  pop(term,`<div class="row detailbar"><span class="muted small">${a.seen?a.correct+' of '+a.seen+' correct':'New word'}${levelTag(w)}</span><div>${w.mine?`<button data-edit="${esc(term)}" class="textBtn">Edit</button>`:''}${pin(term)}</div></div>`+pronunciation(w)+
    (w.compare?.length?`<div class="compareBar"><span>Compare with</span>${w.compare.map(term=>{const other=list().find(x=>x.term.toLowerCase()===term.toLowerCase());return other?`<button class="outline" data-detail="${esc(other.term)}">${esc(other.term)}</button>`:''}).join('')}</div>`:'')+
    w.senses.map(s=>`<section class="sense"><div class="pos">${esc(s.pos)}</div><p class="def">${esc(s.meaning)}</p>
    <blockquote>${filled(w.term,s,true)}</blockquote>${attribution(s.ref,true)}
    ${s.ref&&(s.reading||readingNotes[term])?`<p class="reading">${esc(s.reading||readingNotes[term])}</p>`:''}
    ${s.example?`<p class="note">${esc(s.example)}</p>`:''}
    ${s.extra?`<h3 class="moreLines">More sentences</h3>${s.extra.map((x,i)=>{const e=sentence(s,i+1);return `<blockquote class="extra">${filled(w.term,e,true)}</blockquote>${attribution(e.ref,true)}${e.reading?`<p class="reading">${esc(e.reading)}</p>`:''}`}).join('')}`:''}
    ${term==='imputation'&&!s.ref&&s.meaning.includes('missing data')?'<a class="small" href="https://pubmed.ncbi.nlm.nih.gov/11778675/" target="_blank" rel="noopener noreferrer">Read about multiple imputation ↗</a>':''}
    ${s.more?`<a class="small moreSource" target="_blank" rel="noopener noreferrer" href="${esc(s.more.url)}">${esc(s.more.label)}</a>`:''}</section>`).join(''));
}
function addForm(term){
  const w=term?byTerm(term):null,s=w?.senses[0];
  pop(term?'Edit word':'Add word',`<form id="newWord" data-editword="${esc(term)}">
    <label>Word or phrase<input id="term" value="${esc(term)}" placeholder="resilient" maxlength="60" required ${term?'readonly':''}></label>
    <label>Meaning<textarea id="meaning" rows="2" maxlength="220" required placeholder="Able to recover after difficulties.">${esc(s?.meaning)}</textarea></label>
    <label>Example sentence<textarea id="example" rows="3" maxlength="240" required aria-describedby="instructions" placeholder="The new material was resilient enough to bend without breaking.">${esc(s?.line.replace('|',()=>term))}</textarea></label>
    <p class="muted small" id="instructions">Include the word or phrase once, in the same form. Folio will hide it during practice.</p>
    <p id="problem" class="bad small" role="alert"></p>
    <div class="actions"><button class="primary" type="submit">${term?'Save changes':'Add to word bank'}</button><button class="outline" type="button" data-do="close">Cancel</button></div>
  </form>`);
  $(term?'#meaning':'#term').focus();
}
function customWord(term,meaning,line){
  return {term,art:'meadow',mine:true,senses:[{pos:'Personal entry',meaning,line,hint:'The answer starts with “'+Array.from(term)[0]+'”.',example:''}]};
}
function submitWord(e){
  e.preventDefault();
  const edit=e.target.dataset.editword;
  const term=$('#term').value.trim().replace(/\s+/g,' '),meaning=$('#meaning').value.trim(),sentence=$('#example').value.trim().replace(/\s+/g,' ');
  const fail=t=>$('#problem').textContent=t;
  if(!term||!meaning||!sentence)return fail('Complete each field.');
  if(term.includes('|')||sentence.includes('|')||term==='__proto__')return fail('Choose a different phrase and avoid the vertical bar.');
  if(!edit&&list().some(w=>w.term.toLowerCase()===term.toLowerCase()))return fail('That word is already in your bank.');
  const safe=term.replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&');
  const match=new RegExp('(?<![\\p{L}\\p{N}])'+safe+'(?![\\p{L}\\p{N}])','giu');
  if((sentence.match(match)||[]).length!==1)return fail('Include “'+term+'” exactly once in your example.');
  const word=customWord(term,meaning,sentence.replace(match,'|'));
  if(edit)state.custom[state.custom.findIndex(w=>w.term===edit)]=word;
  else state.custom.push(word);
  save();modal.close();query='';filter='personal';tab='bank';render();
  message(edit?'Word updated':'Added to your word bank');
}
function about(){
  pop('About Folio',`<div class="prose"><p>Choose one of five words to complete a passage or match a definition. Pick a category, and random questions continue until you stop. Select a bookmark to keep a word for later.</p>
    <p>Easy covers levels A1 to B1, Medium is B2, and Hard is C1 and C2. The levels run from A1 for beginners to C2 for proficient speakers, and each word’s level is an estimate. Words you add have no level, so find them under My words and All words.</p>
    <p>Phrasal verbs are grouped by their main verb, such as get, take and look. The answer choices show the basic form, so “take over” can appear as “took over” in the sentence.</p>
    <p>New and missed words come up more often. After a correct answer, words with more than one meaning rotate to the next one. Many words also have several sentences, and practice moves to another one each time. Missed and skipped meanings stay in review.</p>
    <h3>Quick replies</h3><p>Someone asks an everyday question and you answer in one natural sentence. Folio checks the length and a few common slips, then shows two other replies. It cannot judge meaning, so it gives no mark.</p>
    <h3>Guess the word</h3><p>Read a definition and type the word. Hints and wrong guesses lower what the word is worth, and the game ends after three lost lives. Your ten best results are on a chart. The game does not change your review list or accuracy.</p>
    <h3>Letter hunt</h3><p>Find a hidden word from your word bank in six tries. Green letters are in the right place, orange ones belong in another place, and letters that are not in the word turn gray on the keyboard. You can still use gray letters in a guess. Right-click a letter on the keyboard to dim it, or press and hold it on a phone. The hint shows the meaning. This game does not change your review list or accuracy either.</p>
    <h3>Meanings of the answers</h3><p>Right-click an answer to see its meaning under it, or press and hold it on a phone. Do the same again to close it. Looking up a meaning does not choose the answer or change your score, but it can give the answer away. Meanings come from Folio’s word lists and, for other words, from the WordNet dictionary, which may show a different sense from the one in the question. For verb forms, you see the tense and the main verb.</p>
    <h3>Pronunciation</h3><p>Select the speaker beside a word to hear it. The voice comes from your browser or device. The spelling between slashes is the American pronunciation in the phonetic alphabet, and ˈ comes before the stressed syllable. When two are shown, both are in use or the word changes with its meaning. Rare words may have sound only.</p>
    <h3>Reading the passages</h3>
    <p>Published passages link to their sources after you answer and in the word bank. Ellipses show omissions. Line breaks and quotation marks may vary by edition. Other practice sentences are labeled as examples.</p>
    <h3>Test library</h3><p>${localEdition?'The imported tests are for personal study. They use the printed answer keys from English Tests Online. Open an original PDF to check a question.':'Folio tests include explanations. '+(hasImported()?'The tests under My PDFs are your private copy. Only your account can open them.':'External test links open English Tests Online, where their own terms apply.')}</p>
    <h3>Your data</h3><p>${cloud?'Personal words and scores stay in this browser. Log in to also save them to your account and continue on another device.':'Personal words and scores stay in this browser. There is no account or automatic syncing between devices.'} Use Progress to export a backup before switching browsers or clearing site data.</p>
    <details><summary>Illustration credits</summary><p>Made with the built-in ImageGen tool. The following prompts produced the three illustrations.</p>${prompts.map(p=>`<p class="small">${esc(p)}</p>`).join('')}</details>
    <details><summary>Font, pronunciation and dictionary licenses</summary>${licenses.map(l=>`<pre>${esc(l)}</pre>`).join('')}</details>
  </div>`);
}
function backup(){
  pop('Back up your data',`<div class="prose"><p>Download a copy of your personal words, bookmarks, progress and current session. You can restore this file in another copy of Folio.</p>
    <div class="actions"><button class="primary" data-do="download">${icon('down')} Export backup</button>
    <button class="outline" data-do="import">${icon('up')} Restore backup</button></div>
    <input id="upload" type="file" accept=".json,application/json" hidden>
    <div id="importMsg" role="status"></div></div>`);
}
function download(){
  const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'})),a=document.createElement('a');
  a.href=url;a.download='Folio-'+new Date().toISOString().slice(0,10)+'.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}


// Restore only plain study data. Sources, artwork and template code stay built in.
function validated(d){
  const check=x=>{if(!x)throw new Error('Invalid data')};
  const string=(x,n)=>typeof x==='string'&&x.length<=n&&x.trim();
  const number=n=>Number.isSafeInteger(n)&&n>=0;
  check(d?.v===1&&['definition','context'].includes(d.mode)&&number(d.rounds)&&Array.isArray(d.custom));
  const personal=new Set();
  const custom=d.custom.map(w=>{
    const s=w.senses[0];
    check(string(w.term,60)&&w.term!=='__proto__'&&!personal.has(w.term.toLowerCase())&&string(s.line,240)&&s.line.split('|').length===2&&string(s.meaning,220));
    personal.add(w.term.toLowerCase());
    return customWord(w.term,s.meaning,s.line);
  });
  const words=new Map(collection(custom).map(w=>[w.term,w]));
  check(Array.isArray(d.pins)&&d.pins.every(t=>words.has(t)));
  const valid=(term,si)=>words.has(term)&&number(si)&&si<words.get(term).senses.length;
  check(d.stats&&typeof d.stats==='object');
  const cleanStats=Object.fromEntries(Object.entries(d.stats).map(([term,s])=>{
    check(valid(term,s.si)&&number(s.seen)&&number(s.correct)&&s.seen>=s.correct&&typeof s.success==='boolean'&&number(s.order));
    return [term,{seen:s.seen,correct:s.correct,order:s.order,success:s.success,si:s.si}];
  }));
  function cleanRound(r){
    if(!r)return null;
    check(number(r.i)&&r.questions.length&&r.i<=r.questions.length);
    const questions=r.questions.map((q,i)=>{
      check(valid(q.term,q.si)&&Array.isArray(q.choices)&&q.choices.length===5&&q.choices.includes(q.term)&&q.choices.every(t=>string(t,60))&&new Set(q.choices).size===5);
      check((q.pick===null&&i>=r.i)||((q.pick===''||q.choices.includes(q.pick))&&i<=r.i));
      return {term:q.term,si:q.si,li:number(q.li)?q.li:0,pick:q.pick,choices:q.choices,hint:!!q.hint};
    });
    // Sessions saved by earlier versions had a fixed length. Continue one that
    // was not finished as an endless category, and drop the rest.
    if(r.i===questions.length)return null;
    const asked=questions.slice(0,r.i+1).filter(q=>q.pick!==null);
    const counted=number(r.done)&&number(r.right)&&r.right<=r.done;
    const terms=Array.isArray(r.terms)?r.terms.filter(t=>words.has(t)):[];
    // Older sessions name their list in kind.
    const wanted=r.category??r.kind;
    const known=Object.hasOwn(bands,wanted)||Object.hasOwn(lists,wanted)||levels.includes(wanted)||Object.hasOwn(verbGroups,wanted)||(wanted==='selection'&&terms.length);
    const kept=questions.slice(Math.max(0,r.i-recentLimit),r.i+1);
    return {kind:'normal',category:known?wanted:'all',i:kept.length-1,questions:kept,
      done:counted?r.done:asked.length,right:counted?r.right:asked.filter(isRight).length,...(known&&terms.length&&{terms})};
  }
  return {v:1,mode:d.mode,custom,pins:[...new Set(d.pins)],stats:cleanStats,rounds:d.rounds,round:cleanRound(d.round)||cleanRound(d.parked),parked:null,tests:cleanTestProgress(d.tests),history:cleanHistory(d.history),replies:cleanReplies(d.replies),games:cleanGames(d.games),hunts:cleanHunts(d.hunts)};
}
let pending=null;
modal.addEventListener('close',()=>{
  if(tab==='practice' && $('.next'))$('.next').focus({preventScroll:true});
});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;updateList()}});
document.addEventListener('change',async e=>{
  if(e.target.id==='filter'){filter=e.target.value;updateList()}
  if(e.target.id==='upload'&&e.target.files[0]){
    const box=$('#importMsg');
    try{
      const file=e.target.files[0]; if(file.size>5000000)throw Error();
      pending=validated(JSON.parse(await file.text()));
      box.innerHTML=`<p>Restore ${pending.custom.length} personal entries and ${sum(Object.values(pending.stats),'seen')} attempts? This replaces your current progress, bookmarks and personal entries.</p>
      <div class="actions"><button class="primary" data-do="restore">Replace and restore</button><button class="outline" data-do="close">Cancel</button></div>`;
    }catch{pending=null;box.textContent='Choose a valid Folio JSON backup.'}
    e.target.value='';
  }
});
document.addEventListener('submit',e=>{if(e.target.id==='newWord')submitWord(e)});
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  const a=btn.dataset;
  if(a.go){tab=a.go;picking=tab==='practice';talk=null;closeGame();if(tab==='tests')testView.id=null;render();return}
  if(a.mode){state.mode=a.mode;save();render(false);$('button[data-mode="'+a.mode+'"]').focus({preventScroll:true});return}
  if(a.choice!==undefined){answer(Number(a.choice));return}
  if(a.category){start(a.category);render();return}
  if(a.detail){detail(a.detail);return}
  if(a.edit){addForm(a.edit);return}
  switch(a.do){
    case 'close':modal.close();return;
    case 'pin':{
      const term=a.word,on=!state.pins.includes(term);
      if(on)state.pins.push(term);else state.pins=state.pins.filter(t=>t!==term);
      save();
      for(const el of document.querySelectorAll('[data-do="pin"]'))if(el.dataset.word===term){
        el.setAttribute('aria-pressed',on);el.title=on?'Remove bookmark':'Bookmark word';el.setAttribute('aria-label',el.title);
      }
      if(tab==='bank'&&filter==='saved')updateList();
      message(on?'Bookmarked':'Bookmark removed');return;
    }
    case 'say':speak(a.word);
      // After a mouse click, Enter should still move to the next question.
      if(e.detail&&!modal.open)$('.report')?.focus({preventScroll:true});return;
    case 'skip':answer(-1);return;
    case 'next':advance();return;
    case 'hint':active().hint=!active().hint;save();render(false);$('.hintBtn').focus({preventScroll:true});
      if($('.hintBox'))$('.hintBox').scrollIntoView({block:'nearest'});return;
    case 'categories':picking=true;talk=null;closeGame();break;
    case 'continue':picking=false;talk=null;closeGame();break;
    case 'review':start('review');break;
    case 'subset':
      // A search narrows the category to the words it found.
      if(query.trim())start('selection',filtered().map(w=>w.term));
      else start(filter);
      break;
    case 'add':addForm();return;
    case 'about':about();return;
    case 'keys':pop('Keyboard shortcuts','<div class="prose"><p><b>A–E or 1–5</b> &nbsp; Choose an answer</p><p><b>H</b> &nbsp; Show or hide a hint</p><p><b>Right-click</b>, or <b>Shift+F10</b> on a selected answer &nbsp; Show or hide its meaning</p><p><b>Enter</b> &nbsp; Continue after answering</p><p><b>Esc</b> &nbsp; Close this window</p></div>');return;
    case 'backup':backup();return;
    case 'download':download();return;
    case 'import':$('#upload').click();return;
    case 'restore':if(!pending)return;
      // Keep recorded answer times, which older backups do not have.
      pending.history=mergeHistory(undefined,state.history,pending.history);
      // Older backups have no quick replies or game results, so keep the current ones.
      if(!Object.keys(pending.replies).length)pending.replies=state.replies;
      if(!Object.keys(pending.games).length)pending.games=state.games;
      if(!Object.keys(pending.hunts).length)pending.hunts=state.hunts;
      state=pending;pending=null;modal.close();picking=false;talk=null;game=null;hunt=null;save();query='';filter='all';message('Backup restored');break;
    default:return;
  }
  tab='practice';render();
});
document.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||modal.open||tab!=='practice'||picking||!active())return;
  const key=e.key.toUpperCase();
  if(active().pick===null){
    if(letters.includes(key)&&key.length===1){e.preventDefault();answer(letters.indexOf(key))}
    else if(/^[1-5]$/.test(key)){e.preventDefault();answer(Number(key)-1)}
    else if(key==='H'){e.preventDefault();$('.hintBtn').click()}
  }else if(key==='ENTER'&&!e.target.closest('a,button')){e.preventDefault();advance()}
});
loadAccount();
loadSavedQuestions();
try{
  const saved=localStorage.getItem(storeKey);if(saved)state=validated(JSON.parse(saved));
  // The graph starts at the first visit.
  if(!state.history){state.history=newHistory(state);localStorage.setItem(storeKey,JSON.stringify(state))}
}
catch{message('Could not load saved progress.')}
state.history??=newHistory(state);
adoptScores();
function openLatest(){
  if(location.hash==='#latest'){tab='bank';query='';filter='latest'}
}
openLatest();
window.addEventListener('hashchange',()=>{openLatest();render()});
render();
queueSync(0);

