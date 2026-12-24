
function testStatement(q,showAnswer=false){
  let line=esc(q.text);
  if(q.underline)line=line.replace(esc(q.underline),s=>'<u>'+s+'</u>');
  const pattern=/_+(\d+)_+|_{2,}|\.{4,}|-{3,}/g;
  const solutions=q.choices[q.answer].split(/\s*\/\s*/);
  const fill=showAnswer&&!q.gap&&solutions.length===(line.match(pattern)||[]).length;
  // Keep numbered gaps visible for questions that share a reading passage.
  return line.replace(pattern,(m,num)=>{
    if(showAnswer&&num&&Number(num)===q.gap)return '<mark class="targetGap">'+esc(q.choices[q.answer])+'</mark>';
    if(fill)return '<mark>'+esc(solutions.shift())+'</mark>';
    if(num)return `<span class="numberGap ${Number(num)===q.gap?'targetGap':''}">${esc(num)}</span>`;
    return '<span class="blank" aria-label="blank" role="img"></span>';
  });
}
function testFeedback(q,r,t){
  const idx=r.order[r.i],chosen=r.a[idx],ok=chosen===q.answer,skip=chosen===-1;
  const label=skip?'Skipped':ok?'Correct!':'Not quite';
  const item=`${abcs[q.answer]} · ${esc(q.choices[q.answer])}`;
  return `<section tabindex="-1" class="report examFeedback" aria-label="Test feedback">
    <div class="flag ${ok?'':'bad'}">${icon(ok?'correct':skip?'skip':'cross',22)}${label}</div>
    <h2>${item}</h2>
    ${skip||ok?'':`<p class="chosen">Your answer was <b>${abcs[chosen]} · ${esc(q.choices[chosen])}</b></p>`}
    ${q.why?`<div class="note">${esc(q.why)}</div>`:''}
    ${q.note?`<p class="note caution">${esc(q.note)}</p>`:''}
    ${t.file?`<p class="small muted keyinfo">${q.printedAnswer!==undefined?'Updated per publisher · Original':'Source'} <a href="${esc(t.uri)}#page=${t.keyPage}" target="_blank" rel="noopener">PDF answer key</a> · Page ${t.keyPage}</p>`:
      q.printedAnswer!==undefined?'<p class="small muted keyinfo">Updated per publisher</p>':''}
    <button data-testdo="next" class="primary next">${r.i===r.order.length-1?'See results':'Next question'}</button>
  </section>`;
}
function testPage(t){
  const r=getRun(t),idx=r.order[r.i],q=t.questions[idx],answered=r.a[idx]!==null;
  const position=r.i+1,total=r.order.length;
  const head=`<div class="row examBar"><button class="textBtn" data-testdo="back">${icon('tests')} All tests</button>
    <span class="muted small">${imported(t)?'English Tests Online':'Folio'} · ${esc(t.id.toUpperCase())}</span></div>`;
  if(r.done)return head+testResults(t,r);
  const right=r.order.filter(i=>r.a[i]===t.questions[i].answer).length;
  const options=q.choices.map((c,i)=>`<button class="option" data-pick="${i}" data-define="${esc(c)}" aria-keyshortcuts="${abcs[i]}"><span class="key">${abcs[i]}</span><span>${esc(c)}</span></button>`).join('');
  const caption=q.gap?'Fill gap '+q.gap:q.underline?'Choose an answer':q.text.includes('___')?'Complete the sentence':'Choose an answer';
  const long=q.text.length>260;
  return head+`<h1 class="examTitle">${esc(t.title)}</h1>
    <div class="meter"><span><strong>${r.review?'Review':'Question'} ${position}</strong> of ${total}</span>
    <div class="track testTrack" aria-hidden="true" style="--completion:${100*position/total}%">${r.order.map((k,j)=>`<i class="${r.a[k]===null?j===r.i?'now':'':r.a[k]===t.questions[k].answer?'pass':'miss'}"></i>`).join('')}</div>
    <span class="score">${icon('correct',19)} ${right} correct</span></div>
    <div class="session exam ${long?'longTest':''}">
      <article class="page prompt"><div class="pageText"><div class="label">${mineMark(t)}${esc(t.topic)}${r.review?' · Q'+q.n:''}</div>
      <blockquote class="${long?'passage':q.text.length>125?'long':''}">${testStatement(q,answered)}</blockquote>
      ${imported(t)?`<div class="sourceLinks">${t.file?`<a href="${esc(t.uri)}#page=${q.page}" target="_blank" rel="noopener">PDF · Page ${q.page}</a>`:''}
      ${t.url?`<a href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">Publisher’s test</a>`:''}</div>`:''}
      </div><div class="art ${['meadow','petersburg','observatory'][idx%3]}" aria-hidden="true"></div></article>
      ${answered?testFeedback(q,r,t):`<section class="question"><h2>${caption}</h2>${defineTip}<div class="answers ${q.choices.length>6?'many':''}">${options}</div>
        <div class="row choiceActions"><span class="muted small">${q.choices.length} choices</span><button class="textBtn" data-testdo="skip">Skip question</button></div>
      </section>`}
    </div>
    <p class="small muted testHint">${answered?'Press Enter to continue':'Press A–'+abcs[q.choices.length-1]+' to answer'} · ${whereSaved()}</p>`;
}
function testResults(t,r){
  const good=score(t,r),wrong=t.questions.length-good;
  return `<div class="panel finish resultPanel">
    <div class="summary"><div class="label">${r.review?'After review':'Test complete'}</div>
    <h1>${good} of ${r.a.length} correct</h1><p>${esc(t.title)}</p>
    <div class="actions">${wrong?`<button class="primary" data-testdo="retry">Review ${wrong} missed</button>`:''}
    <button class="outline" data-testdo="redo">Retake test</button></div></div>
    <div class="art meadow" aria-hidden="true"></div></div>
    <h2 class="sectionTitle">Your answers</h2>
    <div class="panel resultList">${t.questions.map((q,i)=>{
      const a=r.a[i],ok=a===q.answer;
      return `<details><summary><span class="flag ${ok?'':'bad'}">${icon(ok?'correct':'cross')} Q${q.n}</span>
      <span>${esc(q.choices[q.answer])}</span></summary>
      <div class="reviewBlock"><p>${testStatement(q)}</p>
      <p class="small ${ok?'':'bad'}">${a===-1?'Skipped':'You chose '+abcs[a]+' · '+esc(q.choices[a])}</p>
      <p class="green">${imported(t)?'Answer key':'Answer'} · ${abcs[q.answer]} · ${esc(q.choices[q.answer])}</p>
      ${q.why||q.note?`<p>${esc(q.why||q.note)}</p>`:''}
      ${t.file?`<a class="small" href="${esc(t.uri)}#page=${q.page}" target="_blank" rel="noopener">Read PDF page ${q.page}</a>`:''}</div></details>`;
    }).join('')}</div><button class="textBtn resume" data-testdo="back">All tests</button>`;
}
function gradeTest(i){
  const t=testIndex.get(testView.id),r=getRun(t),idx=r.order[r.i];
  if(r.done||r.a[idx]!==null||i>=t.questions[idx].choices.length)return;
  r.a[idx]=i;r.updated=Date.now();recordAnswer(i===t.questions[idx].answer);save();render(false);
  const feedback=$('.examFeedback');
  feedback.focus({preventScroll:true});
  if(feedback.getBoundingClientRect().bottom>innerHeight||feedback.getBoundingClientRect().top<0)feedback.scrollIntoView({block:'center'});
}
function nextTestQuestion(){
  const t=testIndex.get(testView.id),r=getRun(t);
  if(r.done||r.a[r.order[r.i]]===null)return;
  if(r.i+1===r.order.length){r.done=true;r.previous=null}
  else r.i++;
  r.updated=Date.now();save();render();
}
function testAction(action){
  if(action==='clear')return showLibrary();
  if(action==='back'){testView.id=null;render();return}
  const t=testIndex.get(testView.id),r=getRun(t);
  if(action==='skip')return gradeTest(-1);
  if(action==='next')return nextTestQuestion();
  if(action==='retry'){
    const order=t.questions.map((q,i)=>r.a[i]===q.answer?-1:i).filter(i=>i>=0);
    if(!order.length)return;
    r.previous=[...r.a];order.forEach(i=>r.a[i]=null);
    Object.assign(r,{order,i:0,review:true,done:false,updated:Date.now()});
  }else if(action==='redo'){
    pop('Retake this test?','<p>A new attempt will replace the previous score for this test.</p><div class="actions"><button class="primary" data-testdo="confirm">Retake test</button><button class="outline" data-do="close">Cancel</button></div>');
    return;
  }else if(action==='confirm'){
    modal.close();state.tests[t.id]=newRun(t);
  }
  save();render();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.test)openTest(d.test);
  else if(d.section)showLibrary(d.section);
  else if(d.page!==undefined){testView.page=Number(d.page);updateTests();$('.testTools').scrollIntoView()}
  else if(d.testdo)testAction(d.testdo);
  else if(d.pick!==undefined)gradeTest(Number(d.pick));
});
document.addEventListener('keydown',e=>{
  if(tab!=='tests'||!testView.id||e.altKey||e.ctrlKey||e.metaKey||modal.open||e.repeat)return;
  if(e.key==='Enter'&&!e.target.closest('a,button,summary')){e.preventDefault();nextTestQuestion();return}
  const k=e.key.toUpperCase();
  if(/^[A-J0-9]$/.test(k)){e.preventDefault();gradeTest(abcs.includes(k)?abcs.indexOf(k):Number(k||0)===0?9:Number(k)-1)}
});

