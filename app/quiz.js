
function pin(term,extra=''){
  const on=state.pins.includes(term),title=on?'Remove bookmark':'Bookmark word';
  return `<button class="iconBtn ${extra}" data-do="pin" data-word="${esc(term)}" aria-pressed="${on}" aria-label="${title}" title="${title}">${icon('pin',22)}</button>`;
}
function attribution(ref,done){
  if(!ref)return '<div class="credit"><div>Example sentence</div></div>';
  const label=esc(done?ref.title:(ref.shortTitle||ref.title));
  return `<div class="credit"><div>${esc(ref.author)}<cite>${done?`<a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer" title="Read the source">${label}${icon('link',16)}</a>`:label}</cite>${done?`<small>${esc(ref.place)}</small>`:''}</div></div>`;
}
function filled(term,sense,done){
  const [left,right]=sense.line.split('|');
  const printed=sense.form||(!left?term.charAt(0).toUpperCase()+term.slice(1):term);
  return esc(left)+(done?`<mark>${esc(printed)}</mark>`:'<span class="blank" role="img" aria-label="blank"></span>')+esc(right);
}
function page(q){
  const w=byTerm(q.term),s=sentence(w.senses[q.si],q.li),done=q.pick!==null;
  const context=done||state.mode==='context',line=context?s.line:s.meaning;
  const style=line.includes('\n')?'verse':line.length>104?'long':'';
  return `<article class="page">
    <div class="pageText">
      <div class="ink">${context&&s.ref?quotation:icon(context?'practice':'bank',34)}${pin(w.term,'pin')}</div>
      <blockquote class="${style}">${context?filled(w.term,s,done):esc(s.meaning)}</blockquote>
      ${context?attribution(s.ref,done):`<div class="credit"><div>${esc(s.pos||'Definition')}</div></div>`}
    </div>
    <div class="art ${wordArt(w)}" aria-hidden="true"></div>
  </article>`;
}
function choices(q){
  const s=sentence(byTerm(q.term).senses[q.si],q.li),ctx=state.mode==='context';
  return `<section class="question" aria-labelledby="choose">
    <h2 id="choose">${ctx?'Choose the missing word':'Which word fits this definition?'}</h2>
    ${defineTip}
    <div class="answers">${q.choices.map((term,i)=>`<button class="option" data-choice="${i}" data-define="${esc(term)}" aria-keyshortcuts="${letters[i]}"><span class="key">${letters[i]}</span>${esc(term)}<span class="arrow">${icon('arrow')}</span></button>`).join('')}</div>
    <div class="row choiceActions">
      <button class="textBtn hintBtn" data-do="hint" aria-expanded="${q.hint}">${icon('light',19)}${q.hint?'Hide hint':'Show hint'}</button>
      <button class="textBtn" data-do="skip" title="Reveal the answer and add this word to review">Skip ${icon('arrow',18)}</button>
    </div>
    ${q.hint?`<div class="hintBox" role="status">${ctx?esc(s.hint):filled(q.term,s,false)}</div>`:''}
  </section>`;
}
function feedback(q){
  const w=byTerm(q.term),s=w.senses[q.si],ok=isRight(q),skip=!q.pick;
  const other=!ok&&q.pick?contrast(q.pick):'';
  return `<section class="report" tabindex="-1" aria-label="Answer">
    <div class="flag ${ok?'':'bad'}">${icon(ok?'correct':skip?'skip':'cross',21)}${ok?'Correct!':skip?'Skipped · Added to review':'Not quite · Added to review'}</div>
    <h2>${esc(w.term)}</h2>
    ${pronunciation(w)}
    <div class="pos">${esc(s.pos)}${levelTag(w)}</div>
    <p class="meaning">${esc(s.meaning)}</p>
    ${!ok&&!skip?`<p class="chosen">You chose <strong>${esc(q.pick)}</strong>. ${esc(other)}</p>`:''}
    ${s.example?`<div class="note">${esc(s.example)}</div>`:''}
    <button class="primary next" data-do="next">Next question ${icon('arrow')}</button>
  </section>`;
}
const levelTag=w=>w.level?`<span class="level" title="Estimated level, from A1 (beginner) to C2 (proficient)">${esc(w.level)}</span>`:'';
function categoryCard(key){
  const words=wordsIn(key),band=bands[key],r=state.round,current=r?.category===key;
  const practiced=words.filter(w=>stats(w.term).seen).length;
  const count=words.length+(words.length===1?' word':' words');
  const none={review:'Words you miss or skip appear here',saved:'Bookmark a word to add it here',personal:'Use Add word to create your own'}[key]||'No words yet';
  return `<button class="panel category" data-category="${key}" ${words.length?'':'disabled'}>
    ${band?`<span class="art ${band.art}" aria-hidden="true"></span>`:''}
    <span class="categoryText"><span class="categoryName">${categoryName(key)}${band?band.levels.map(l=>`<span class="level">${l}</span>`).join(''):''}</span>
    <span class="muted small">${!words.length?none:key==='review'?count:`${count} · ${practiced} practiced`}</span>
    ${words.length?`<span class="actionText">${!current?'Start':r.done?`Continue · ${r.right} of ${r.done} correct`:'Continue'} ${icon('arrow',17)}</span>`:''}</span></button>`;
}
function verbCard(key){
  const words=wordsIn(key),r=state.round,current=r?.category===key;
  const practiced=words.filter(w=>stats(w.term).seen).length;
  return `<button class="panel category verb" data-category="${key}">
    <span class="categoryName">${verbGroups[key]}</span>
    <span class="muted small">${words.length} verbs${practiced?` · ${practiced} practiced`:''}</span>
    ${current?`<span class="actionText">Continue ${icon('arrow',17)}</span>`:''}</button>`;
}
function picker(){
  const cards=keys=>keys.map(categoryCard).join('');
  const r=state.round,other=r&&!bands[r.category]&&!Object.hasOwn(verbGroups,r.category)&&!['all','review','saved','personal'].includes(r.category);
  return `<div class="row top"><h1>Practice</h1>${other?`<button class="primary" data-do="continue">Continue ${esc(categoryName(r.category))} ${icon('arrow',17)}</button>`:''}</div>
    <p class="muted pickerNote">Choose a category. Random questions keep coming until you stop.</p>
    <h2 class="sectionTitle">Difficulty</h2><div class="categories bands">${cards(Object.keys(bands))}</div>
    <h2 class="sectionTitle">Games</h2><div class="gameCards">${gameCard()}${huntCard()}</div>
    ${talkPicker()}
    <h2 class="sectionTitle">Your lists</h2><div class="categories">${cards(['all','review','saved','personal'])}</div>
    <h2 class="sectionTitle">Phrasal verbs</h2><div class="categories verbs">${Object.keys(verbGroups).map(verbCard).join('')}</div>`;
}
function practice(){
  if(talk)return talkView();
  if(game?.open)return gameView();
  if(hunt?.open)return huntView();
  const r=state.round,q=active();
  if(picking||!q)return picker();
  const done=q.pick!==null,name=esc(categoryName(r.category));
  return `<div class="row top">
    <h1>${name}</h1>
    ${done?`<button class="outline" data-detail="${esc(q.term)}">${icon('bank')} View word</button>`:`<div class="modes" role="group" aria-label="Question type"><button data-mode="context" aria-pressed="${state.mode==='context'}">${icon('context',18)}In context</button><button data-mode="definition" aria-pressed="${state.mode==='definition'}">${icon('bank',18)}Definitions</button></div>`}
  </div>
  <div class="meter"><button class="textBtn" data-do="categories"><span class="back">${icon('right',17)}</span>Categories</button>
    <span class="position"><span class="meterName">${name} · </span><strong>Question ${r.done+(done?0:1)}</strong></span>
    ${r.done?`<span class="score">${icon('correct',19)} ${r.right} of ${r.done} correct</span>`:''}
  </div>
  <div class="session">${page(q)}${done?feedback(q):choices(q)}</div>`;
}
