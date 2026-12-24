
// Test data is injected at build time. Never put a local PDF in the web edition.
const testView={id:null,search:'',topic:'',status:'',page:0,section:localEdition?'pdf':'original'};
const testIndex=new Map(items.map(t=>[t.id,t]));
const size=12;
// The personal edition has these built in. The website loads them after login.
const imported=t=>!t.mine&&!!(t.file||t.imported);
// Questions written from the owner's notes. They are private and carry a pencil mark.
const mineMark=t=>t.mine?`<span class="mineMark" role="img" aria-label="From your notes" title="From your notes">${icon('mine',16)}</span>`:'';
const sectionOf=t=>t.mine?'mine':imported(t)?'pdf':'original';
const abcs='ABCDEFGHIJ';
const fmt=n=>n.toLocaleString('en');
const qCount=arr=>arr.reduce((v,t)=>v+t.questions.length,0);
const getRun=t=>state.tests?.[t.id];
const score=(t,r=getRun(t))=>r?r.a.reduce((a,x,i)=>a+Number(x===t.questions[i].answer),0):0;
const doneCount=r=>r?r.a.filter(x=>x!==null).length:0;
const runStatus=t=>!getRun(t)?'new':getRun(t).done?'done':'open';
const toText={new:'New',open:'In progress',done:'Completed'};
function newRun(t){
  const a=t.questions.map(()=>null);
  return {a,i:0,order:a.map((_,i)=>i),done:false,review:false,previous:null,updated:Date.now()};
}
function cleanTestProgress(data){
  const out={};
  if(!data||typeof data!=='object')return out;
  for(const [id,r] of Object.entries(data)){
    const t=testIndex.get(id);
    if(!t)continue;
    const validAnswers=a=>Array.isArray(a)&&a.length===t.questions.length&&a.every((v,i)=>v===null||(Number.isInteger(v)&&v>=-1&&v<t.questions[i].choices.length));
    if(!validAnswers(r.a)||!Array.isArray(r.order)||!r.order.length||new Set(r.order).size!==r.order.length||
       !r.order.every(v=>Number.isInteger(v)&&v>=0&&v<r.a.length)||!Number.isInteger(r.i)||r.i<0||r.i>=r.order.length||
       (r.done&&r.a.includes(null))||(r.review&&!r.done&&!validAnswers(r.previous)))throw Error('Invalid test record');
    out[id]={a:r.a,i:r.i,order:r.order,done:!!r.done,review:!!r.review,previous:r.review?r.previous:null,updated:Number(r.updated)||0};
  }
  return out;
}
function testsView(){
  if(testView.id)return testPage(testIndex.get(testView.id));
  const pdfItems=items.filter(imported), originals=items.filter(t=>sectionOf(t)==='original'),mineItems=items.filter(t=>t.mine);
  const selected=testView.section;
  const card=selected==='pdf'?pdfItems:selected==='mine'?mineItems:selected==='original'?originals:partners;
  const groupOptions=[...new Set(card.map(t=>t.topic))].sort((a,b)=>a.localeCompare(b));
  const description=selected==='pdf'?`${fmt(card.length)} tests · ${fmt(qCount(card))} questions from your PDFs`:selected==='mine'?`${fmt(qCount(card))} questions from your notes · Only you can see them`:selected==='original'?`${card.length} tests · ${fmt(qCount(card))} questions with explanations`:`${partners.length} links to English Tests Online · Opens in a new tab`;
  const sectionButton=(id,name)=>`<button data-section="${id}" aria-pressed="${selected===id}">${name}</button>`;
  return `<div class="panel finish libraryHead"><div class="summary">
      <h1>Test library</h1><p>${description}</p>
      <div class="modes sections">${mineItems.length?sectionButton('mine','My notes'):''}${pdfItems.length?sectionButton('pdf','My PDFs'):''}${sectionButton('original','Folio tests')}${pdfItems.length?'':sectionButton('more','More practice')}</div>
    </div><div class="art observatory" aria-hidden="true"></div></div>
    ${['pdf','mine'].includes(selected)?copyBar():''}
    <div class="tools testTools">
      <label class="search">${icon('search',20)}<input type="search" id="findTest" aria-label="Search tests" value="${esc(testView.search)}" placeholder="Search tests or enter a test number"></label>
      <select id="topic" aria-label="Choose a topic"><option value="">All topics</option>${groupOptions.map(t=>`<option ${testView.topic===t?'selected':''} value="${esc(t)}">${esc(t)}</option>`).join('')}</select>
      ${selected==='more'?'':`<select id="status" aria-label="Choose a status"><option value="">All statuses</option>${Object.entries(toText).map(([v,n])=>`<option ${testView.status===v?'selected':''} value="${v}">${n}</option>`).join('')}</select>`}
    </div>
    <div id="testResults"></div>`;
}
function libraryRow(t,external=false){
  const r=getRun(t);
  const meta=external?'English Tests Online':t.questions.length+' questions';
  const label=!r?'Start':r.done?'Results':'Resume';
  const content=`<div><span class="subline">${mineMark(t)}${esc(t.topic)} · ${esc(t.id.toUpperCase())}</span>
      <h3>${esc(t.title)}</h3></div>
    <div class="row"><div class="meta">${r?(r.done?score(t,r)+' / '+r.a.length+' correct':doneCount(r)+' of '+r.a.length+' answered'):meta}</div>
      <span class="actionText">${external?'Visit test':label}</span></div>`;
  return external?`<a class="panel testRow" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">${content}</a>`:
   `<button class="panel testRow" data-test="${esc(t.id)}">${content}</button>`;
}
function updateTests(){
  const {search,topic,status,section}=testView,external=section==='more';
  const searchText=search.toLowerCase().trim();
  const tests=(external?partners:items.filter(t=>sectionOf(t)===section)).filter(t=>
    (!topic||t.topic===topic)&&(!status||status===runStatus(t))&&[t.id,t.topic,t.title,t.file||''].join(' ').toLowerCase().includes(searchText));
  if(!external)tests.sort((a,b)=>Number(runStatus(b)==='open')-Number(runStatus(a)==='open')||(getRun(b)?.updated||0)-(getRun(a)?.updated||0));
  const pages=Math.max(1,Math.ceil(tests.length/size));
  const index=testView.page=Math.min(testView.page,pages-1),from=index*size;
  $('#testResults').innerHTML=`<div class="row resultsBar"><span class="muted small" aria-live="polite">${tests.length?`${from+1}–${Math.min(tests.length,from+size)} of ${tests.length} tests`:'No matching tests'}</span>
    ${search||topic||status?'<button class="textBtn" data-testdo="clear">Clear filters</button>':''}</div>
    <div class="testGrid">${tests.slice(from,from+size).map(t=>libraryRow(t,external)).join('')}</div>
    ${!tests.length?'<p class="empty panel">Try another topic or search.</p>':''}
    ${pages>1?`<div class="pager row"><button class="outline" data-page="${index-1}" ${!index?'disabled':''}>Previous</button>
      <label>Page <select id="jumpPage" aria-label="Page">${Array.from({length:pages},(_,i)=>`<option value="${i}" ${i===index?'selected':''}>${i+1}</option>`).join('')}</select> of ${pages}</label>
      <button class="outline" data-page="${index+1}" ${index===pages-1?'disabled':''}>Next</button></div>`:''}
    ${section==='pdf'?'<p class="small muted explanation">English Tests Online · Personal study copy. Scores follow the supplied answer keys. Check the '+(localEdition?'source PDF':'publisher’s test')+' if an answer seems unusual.</p>':''}`;
}
function testStats(){
  const attempted=items.filter(getRun).sort((a,b)=>getRun(b).updated-getRun(a).updated);
  const count=attempted.reduce((a,t)=>a+doneCount(getRun(t)),0);
  const correct=attempted.reduce((a,t)=>a+score(t),0);
  const n=attempted.filter(t=>getRun(t).done).length;
  return `<div class="row sectionTitle"><h2>Tests</h2><button class="outline" data-go="tests">Test library</button></div>
    ${count?`<p class="muted">${n} completed · ${fmt(correct)} of ${fmt(count)} correct in your latest attempts</p>`:''}
    ${attempted.length?`<h3 class="recent">Recent tests</h3><div class="testGrid">${attempted.slice(0,4).map(t=>libraryRow(t)).join('')}</div>`:'<p class="empty panel">Start a test to track your results here.</p>'}`;
}
function showLibrary(section=testView.section){
  Object.assign(testView,{id:null,topic:'',status:'',search:'',page:0,section});
  tab='tests';render();
}
function openTest(id){
  const t=testIndex.get(id);
  if(!t)return;
  state.tests??={};
  state.tests[id]??=newRun(t);
  testView.id=id;
  if(testView.section!==sectionOf(t))Object.assign(testView,{section:sectionOf(t),page:0,topic:'',status:'',search:''});
  tab='tests';save();render();
}
document.addEventListener('input',e=>{
  if(e.target.id==='findTest'){testView.search=e.target.value;testView.page=0;updateTests()}
});
document.addEventListener('change',e=>{
  const control=e.target.id;
  if(['status','topic'].includes(control)){testView[control]=e.target.value;testView.page=0;updateTests()}
  if(control==='jumpPage'){testView.page=Number(e.target.value);updateTests();$('.testTools').scrollIntoView()}
});

