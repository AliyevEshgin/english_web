
function row(term,desc,status='',cls=''){
  return `<div class="entry">${pin(term)}<button data-detail="${esc(term)}" class="entryLink">
    <span class="word">${esc(term)}</span><span class="desc">${esc(desc)}</span>
    <span class="status ${cls}">${esc(status)}</span>${icon('right',17)}</button></div>`;
}
function results(){
  const r=state.round,bad=missed(r);
  return `<div class="finish panel"><div class="summary">
    <div class="label">Session complete</div><h1>${r.questions.length-bad.length} of ${r.questions.length} correct</h1>
    <p>${bad.length?`Practice the ${bad.length===1?'word':bad.length+' words'} you missed or skipped.`:'You got every word right.'}</p>
    <div class="actions">${bad.length?`<button data-do="retry" class="primary">${icon('restart')} Review missed</button>`:''}
    <button data-do="${state.parked?'resume':'start'}" class="${bad.length?'outline':'primary'}">${state.parked?'Resume practice':'New session'} ${icon('arrow',18)}</button></div>
  </div><div class="art meadow" aria-hidden="true"></div></div>
  <h2 class="sectionTitle">Your answers</h2><div class="panel">
  ${r.questions.map(q=>row(q.term,byTerm(q.term).senses[q.si].meaning,isRight(q)?'Correct':q.pick?'Chose “'+q.pick+'”':'Skipped',isRight(q)?'green':'bad')).join('')}</div>`;
}
const filters={all:'All words',latest:'Latest additions',pairs:'Word comparisons',saved:'Bookmarked',review:'To review',personal:'My words'};
function filtered(){
  const needle=query.trim().toLowerCase();
  return list().filter(w=>{
    const ok=filter==='all'||(filter==='latest'&&w.batch===latestBatch)||(filter==='pairs'&&w.compare?.length)||(filter==='saved'&&state.pins.includes(w.term))||(filter==='review'&&need(w.term))||(filter==='personal'&&w.mine);
    return ok&&(!needle||[w.term,...(w.aliases||[]),...w.senses.flatMap(s=>[s.pos,s.meaning,s.ref?.author,s.ref?.title,s.line,s.example])].join(' ').toLowerCase().includes(needle));
  }).sort((a,b)=>a.term.localeCompare(b.term,'en'));
}
function bank(){
  return `<div class="row top"><h1>Word bank</h1><button class="primary" id="practiceList" data-do="subset"></button></div>
    <div class="tools"><label class="search">${icon('search',20)}<input type="search" id="search" placeholder="Find a word, meaning, or author" aria-label="Search word bank" value="${esc(query)}"></label>
    <select id="filter" aria-label="Filter words">${Object.entries(filters).map(([key,name])=>`<option value="${key}" ${key===filter?'selected':''}>${name}</option>`).join('')}</select></div>
    <p class="small muted count" id="count" aria-live="polite"></p>
    <div class="panel" id="list"></div>`;
}
function updateList(){
  const words=filtered(),btn=$('#practiceList');
  btn.hidden=!words.length;
  btn.innerHTML=icon('practice')+' Practice '+Math.min(10,words.length);
  $('#count').textContent=words.length+' of '+list().length+' entries';
  const emptyText=query?'Try another search.':filter==='saved'?'Use the bookmark icon on any word to save it here.':filter==='personal'?'Use Add word to create your own questions.':'Missed and skipped words will appear here.';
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
    <h2 class="sectionTitle">Vocabulary practice</h2><section class="panel totals">
      <div><span>Words practiced</span><strong>${learned} <small>/ ${all.length}</small></strong></div>
      <div><span>Accuracy</span><strong>${seen?Math.round(wins/seen*100)+'%':'—'}</strong></div>
      <div><span>Correct answers</span><strong>${wins} <small>/ ${seen}</small></strong></div>
      <div><span>Sessions finished</span><strong>${state.rounds}</strong></div>
    </section>
    <div class="row sectionTitle"><h2>To review</h2>${trouble.length?`<button class="primary" data-do="review">${icon('restart',17)} Review ${Math.min(10,trouble.length)}</button>`:''}</div>
    <div class="panel">${trouble.map(w=>row(w.term,w.senses[stats(w.term).si].meaning,stats(w.term).correct+' / '+stats(w.term).seen+' correct','bad')).join('')||
    `<div class="empty"><h3>${seen?'All caught up':'Ready for your first question?'}</h3>
    <p>Words you miss or skip stay here until you answer them correctly.</p>
    <button class="textBtn" data-go="practice">Go to practice ${icon('arrow')}</button></div>`}</div>
    <p class="small muted explanation">Accuracy counts every answer, including skips and reviews. ${whereSaved()}</p>${testStats()}`;
}
function pop(title,content){
  modal.innerHTML=`<div class="dialogTop"><h2 id="modalTitle">${esc(title)}</h2><button class="iconBtn" aria-label="Close" data-do="close">${icon('close',23)}</button></div>${content}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function detail(term){
  const w=byTerm(term),a=stats(term);
  pop(term,`<div class="row detailbar"><span class="muted small">${a.seen?a.correct+' of '+a.seen+' correct':'New word'}</span><div>${w.mine?`<button data-edit="${esc(term)}" class="textBtn">Edit</button>`:''}${pin(term)}</div></div>`+pronunciation(w)+
    (w.compare?.length?`<div class="compareBar"><span>Compare with</span>${w.compare.map(term=>{const other=list().find(x=>x.term.toLowerCase()===term.toLowerCase());return other?`<button class="outline" data-detail="${esc(other.term)}">${esc(other.term)}</button>`:''}).join('')}</div>`:'')+
    w.senses.map(s=>`<section class="sense"><div class="pos">${esc(s.pos)}</div><p class="def">${esc(s.meaning)}</p>
    <blockquote>${filled(w.term,s,true)}</blockquote>${attribution(s.ref,true)}
    ${s.ref&&(s.reading||readingNotes[term])?`<p class="reading">${esc(s.reading||readingNotes[term])}</p>`:''}
    ${s.example?`<p class="note">${esc(s.example)}</p>`:''}
    ${term==='imputation'&&!s.ref?'<a class="small" href="https://pubmed.ncbi.nlm.nih.gov/11778675/" target="_blank" rel="noopener noreferrer">Read about multiple imputation ↗</a>':''}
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
  pop('About Folio',`<div class="prose"><p>Choose one of five words to complete a passage or match a definition. Each session covers up to ten words. Select a bookmark to keep a word for later.</p>
    <p>New words come first. After a correct answer, words with more than one meaning rotate to the next one. Missed and skipped meanings stay in review.</p>
    <h3>Pronunciation</h3><p>Select the speaker beside a word to hear it. The voice comes from your browser or device. The spelling between slashes is the American pronunciation in the phonetic alphabet, and ˈ comes before the stressed syllable. When two are shown, both are in use or the word changes with its meaning. Rare words may have sound only.</p>
    <h3>Reading the passages</h3>
    <p>Published passages link to their sources after you answer and in the word bank. Ellipses show omissions. Line breaks and quotation marks may vary by edition. Other practice sentences are labeled as examples.</p>
    <h3>Test library</h3><p>${localEdition?'The imported tests are for personal study. They use the printed answer keys from English Tests Online. Open an original PDF to check a question.':'Folio tests include explanations. External test links open English Tests Online, where their own terms apply.'}</p>
    <h3>Your data</h3><p>${cloud?'Personal words and scores stay in this browser. Log in to also save them to your account and continue on another device.':'Personal words and scores stay in this browser. There is no account or automatic syncing between devices.'} Use Progress to export a backup before switching browsers or clearing site data.</p>
    <details><summary>Illustration credits</summary><p>Made with the built-in ImageGen tool. The following prompts produced the three illustrations.</p>${prompts.map(p=>`<p class="small">${esc(p)}</p>`).join('')}</details>
    <details><summary>Font and pronunciation licenses</summary>${licenses.map(l=>`<pre>${esc(l)}</pre>`).join('')}</details>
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
    check(['normal','review','saved','personal','selection'].includes(r.kind)&&number(r.i)&&r.questions.length&&r.i<=r.questions.length);
    return {kind:r.kind,i:r.i,questions:r.questions.map((q,i)=>{
      check(valid(q.term,q.si)&&Array.isArray(q.choices)&&q.choices.length===5&&q.choices.includes(q.term)&&q.choices.every(t=>string(t,60))&&new Set(q.choices).size===5);
      check((q.pick===null&&i>=r.i)||((q.pick===''||q.choices.includes(q.pick))&&i<=r.i));
      return {term:q.term,si:q.si,pick:q.pick,choices:q.choices,hint:!!q.hint};
    })};
  }
  return {v:1,mode:d.mode,custom,pins:[...new Set(d.pins)],stats:cleanStats,rounds:d.rounds,round:cleanRound(d.round),parked:cleanRound(d.parked),tests:cleanTestProgress(d.tests)};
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
  if(a.go){tab=a.go;if(tab==='tests')testView.id=null;render();return}
  if(a.mode){state.mode=a.mode;save();render(false);$('button[data-mode="'+a.mode+'"]').focus({preventScroll:true});return}
  if(a.choice!==undefined){answer(Number(a.choice));return}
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
    case 'resume':state.round=state.parked;state.parked=null;save();break;
    case 'retry':start('review',shuffle(missed(state.round).map(q=>q.term)));break;
    case 'start':start();break;
    case 'review':start('review',list().filter(w=>need(w.term)).sort((a,b)=>stats(a.term).order-stats(b.term).order).slice(0,10).map(w=>w.term));break;
    case 'subset':{
      const subset=shuffle(filtered()).sort((a,b)=>stats(a.term).order-stats(b.term).order).slice(0,10);
      if(!subset.length)return;
      start(['all','latest','pairs'].includes(filter)?'selection':filter,subset.map(w=>w.term));break;
    }
    case 'add':addForm();return;
    case 'about':about();return;
    case 'keys':pop('Keyboard shortcuts','<div class="prose"><p><b>A–E or 1–5</b> &nbsp; Choose an answer</p><p><b>H</b> &nbsp; Show or hide a hint</p><p><b>Enter</b> &nbsp; Continue after answering</p><p><b>Esc</b> &nbsp; Close this window</p></div>');return;
    case 'backup':backup();return;
    case 'download':download();return;
    case 'import':$('#upload').click();return;
    case 'restore':if(!pending)return;state=pending;pending=null;modal.close();if(!state.round)start();save();query='';filter='all';message('Backup restored');break;
    default:return;
  }
  tab='practice';render();
});
document.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||modal.open||tab!=='practice'||!active())return;
  const key=e.key.toUpperCase();
  if(active().pick===null){
    if(letters.includes(key)&&key.length===1){e.preventDefault();answer(letters.indexOf(key))}
    else if(/^[1-5]$/.test(key)){e.preventDefault();answer(Number(key)-1)}
    else if(key==='H'){e.preventDefault();$('.hintBtn').click()}
  }else if(key==='ENTER'&&!e.target.closest('a,button')){e.preventDefault();advance()}
});
try{const saved=localStorage.getItem(storeKey);if(saved)state=validated(JSON.parse(saved))}
catch{message('Could not load saved progress.')}
loadAccount();
if(!state.round)start();
function openLatest(){
  if(location.hash==='#latest'){tab='bank';query='';filter='latest'}
}
openLatest();
window.addEventListener('hashchange',()=>{openLatest();render()});
render();
queueSync(0);

