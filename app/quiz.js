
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
  const w=byTerm(q.term),s=w.senses[q.si],done=q.pick!==null;
  const context=done||state.mode==='context',line=context?s.line:s.meaning;
  const style=line.includes('\n')?'verse':line.length>104?'long':'';
  return `<article class="page">
    <div class="pageText">
      <div class="ink">${context&&s.ref?quotation:icon(context?'practice':'bank',34)}${pin(w.term,'pin')}</div>
      <blockquote class="${style}">${context?filled(w.term,s,done):esc(s.meaning)}</blockquote>
      ${context?attribution(s.ref,done):`<div class="credit"><div>${esc(s.pos||'Definition')}</div></div>`}
    </div>
    <div class="art ${w.art}" aria-hidden="true"></div>
  </article>`;
}
function choices(q){
  const s=byTerm(q.term).senses[q.si],ctx=state.mode==='context';
  return `<section class="question" aria-labelledby="choose">
    <h2 id="choose">${ctx?'Choose the missing word':'Which word fits this definition?'}</h2>
    <div class="answers">${q.choices.map((term,i)=>`<button class="option" data-choice="${i}" aria-keyshortcuts="${letters[i]}"><span class="key">${letters[i]}</span>${esc(term)}<span class="arrow">${icon('arrow')}</span></button>`).join('')}</div>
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
    <div class="pos">${esc(s.pos)}</div>
    <p class="meaning">${esc(s.meaning)}</p>
    ${!ok&&!skip?`<p class="chosen">You chose <strong>${esc(q.pick)}</strong>. ${esc(other)}</p>`:''}
    ${s.example?`<div class="note">${esc(s.example)}</div>`:''}
    <button class="primary next" data-do="next">${state.round.i===state.round.questions.length-1?'See results':'Next question'} ${icon('arrow')}</button>
  </section>`;
}
function practice(){
  const r=state.round,q=active();
  if(!q)return results();
  const done=q.pick!==null;
  const title=({normal:'Practice session',review:'Review session',saved:'Bookmarks',personal:'My words',selection:'Selected words'})[r.kind];
  return `<div class="row top">
    <h1>${title}</h1>
    ${done?`<button class="outline" data-detail="${esc(q.term)}">${icon('bank')} View word</button>`:`<div class="modes" role="group" aria-label="Question type"><button data-mode="context" aria-pressed="${state.mode==='context'}">${icon('context',18)}In context</button><button data-mode="definition" aria-pressed="${state.mode==='definition'}">${icon('bank',18)}Definitions</button></div>`}
  </div>
  <div class="meter"><span><strong>Question ${r.i+1}</strong> of ${r.questions.length}</span>
    <div class="track" aria-hidden="true">${r.questions.map((x,i)=>`<i class="${x.pick===null?i===r.i?'now':'':isRight(x)?'pass':'miss'}"></i>`).join('')}</div>
    <span class="score">${icon('correct',19)} ${r.questions.filter(isRight).length} correct</span>
  </div>
  <div class="session">${page(q)}${done?feedback(q):choices(q)}</div>${state.parked?'<button class="textBtn resume" data-do="resume">Resume practice</button>':''}`;
}

