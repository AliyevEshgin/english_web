// Imported tests, questions written from the owner's notes and quotations from
// the owner's books are private. The personal edition copies them to one Firestore
// document that only the signed-in account can open, and the website loads them
// from there after login. They are never part of the public page.
const questionsKey='folio.questions.v1';
let questionsVersion=null,questionsChecked=false,questionsBusy=false;
// idle, none, ready, outdated, copying, denied, offline or failed
let questionsStatus='idle',questionsSaved=null;
const hasImported=()=>items.some(t=>t.imported);

const questionsName=()=>`projects/${cloud.projectId}/databases/(default)/documents/questions/${account.uid}`;
async function readQuestions(fields){
  const mask=fields.map(f=>'mask.fieldPaths='+f).join('&');
  const r=await request(`${firestore}${questionsName()}?${mask}`,{headers:{Authorization:'Bearer '+await freshToken()}});
  if(r.status===404)return null;
  if(!r.ok)throw new SyncError(r.reason||r.code);
  return {fields:r.body.fields||{},version:r.body.updateTime};
}
async function packQuestions(tests){
  const stream=new Blob([JSON.stringify(tests)]).stream().pipeThrough(new CompressionStream('gzip'));
  const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
  let text='';
  for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(text);
}
async function unpackQuestions(text){
  const bytes=Uint8Array.from(atob(text),c=>c.charCodeAt(0));
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
// PDF names and pages only mean something on the computer that has the files.
const forWebsite=({id,title,topic,url,mine,questions})=>({id,title,topic,url,mine,
  questions:questions.map(({n,text,choices,answer,gap,note,why,underline,printedAnswer})=>({n,text,choices,answer,gap,note,why,underline,printedAnswer}))});
const usableTest=t=>typeof t?.id==='string'&&(t.mine===true||/^https:\/\//.test(t.url))&&Array.isArray(t.questions)&&t.questions.length>0&&
  t.questions.every(q=>typeof q.text==='string'&&Array.isArray(q.choices)&&q.choices.length>1&&q.choices.length<=abcs.length&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.choices.length);

// A quotation becomes the first sentence, unless the meaning already opens with one.
function withQuote(sense,{line,hint,form,ref}){
  const quote={line,hint,form,ref},extra=sense.extra||[];
  if(sense.ref)return {...sense,extra:[quote,...extra]};
  const {line:oldLine,hint:oldHint,form:oldForm,reading}=sense;
  return {...sense,...quote,reading:undefined,extra:[{line:oldLine,hint:oldHint,form:oldForm,reading,ref:null},...extra]};
}
const publishedSenses=new Map(); // Senses as published, to restore after logging out.
let quoteCount=0;
function installQuotes(quotes){
  dropQuotes();
  const words=new Map(base.map(w=>[w.term,w]));
  for(const q of quotes){
    const word=words.get(q.term);
    // The website can be older or newer than the copy, so skip what does not fit.
    if(!word?.senses[q.sense]||typeof q.hint!=='string'||String(q.line).split('|').length!==2||!/^https:\/\//.test(q.ref?.url))continue;
    if(!publishedSenses.has(word))publishedSenses.set(word,word.senses);
    word.senses=word.senses.map((s,i)=>i===q.sense?withQuote(s,q):s);
    quoteCount++;
  }
}
function dropQuotes(){
  for(const [word,senses] of publishedSenses)word.senses=senses;
  publishedSenses.clear();quoteCount=0;
}

function installQuestions(tests){
  if(!Array.isArray(tests)||!tests.length||!tests.every(usableTest))throw new SyncError('INVALID');
  dropQuestions();
  for(const t of tests)if(!testIndex.has(t.id)){
    const item={...t,imported:true};
    items.push(item);testIndex.set(item.id,item);
  }
}
function dropQuestions(){
  const keep=items.filter(t=>!t.imported);
  if(keep.length===items.length)return;
  items.splice(0,items.length,...keep);
  testIndex.clear();
  for(const t of keep)testIndex.set(t.id,t);
}
// Scores for tests that were not loaded are kept with the last synced version.
// Bring them into view, or the next sync would read them as removed.
function adoptScores(){
  state.tests??={};
  for(const {id} of items.filter(t=>t.imported)){
    const record=state.tests[id]||shared.tests?.[id];
    if(!record)continue;
    try{Object.assign(state.tests,cleanTestProgress({[id]:record}))}
    catch{delete state.tests[id]}
  }
}
// A copy in this browser opens at once and works offline. Logging out removes it.
function loadSavedQuestions(){
  if(localEdition){installQuotes(quotes);return}
  if(!account)return;
  try{
    const saved=JSON.parse(localStorage.getItem(questionsKey));
    if(!saved||saved.uid!==account.uid)return;
    installQuestions(saved.tests);installQuotes(saved.quotes||[]);
    // A copy saved before quotations were added is loaded again.
    questionsVersion=saved.quotes?saved.version:null;questionsStatus='ready';testView.section='pdf';
  }catch{localStorage.removeItem(questionsKey)}
}
function forgetQuestions(){
  questionsVersion=null;questionsChecked=false;questionsStatus='idle';questionsSaved=null;
  try{localStorage.removeItem(questionsKey)}catch{/* Storage is blocked, so there is no copy. */}
  if(localEdition)return;
  dropQuestions();dropQuotes();
  if(!testIndex.has(testView.id))testView.id=null;
  if(['pdf','mine'].includes(testView.section))Object.assign(testView,{section:'original',page:0,topic:'',status:'',search:''});
}
const questionsProblem=e=>e.code==='PERMISSION_DENIED'?'denied':e.code==='OFFLINE'?'offline':'failed';

async function checkQuestions(){
  if(!account?.refresh||questionsChecked||questionsBusy)return;
  const uid=account.uid,current=()=>account?.uid===uid;
  questionsBusy=true;
  try{
    const info=await readQuestions(['count','quoteCount','saved']);
    if(!current())return;
    if(localEdition){
      questionsChecked=true;questionsSaved=info?.fields.saved?.timestampValue||null;
      const complete=()=>Number(info.fields.count?.integerValue)===qCount(privateTests())&&Number(info.fields.quoteCount?.integerValue||0)===quotes.length;
      questionsStatus=!info?'none':complete()?'ready':'outdated';
      return;
    }
    if(!info){
      const had=hasImported();
      forgetQuestions();questionsStatus='none';
      if(had)refreshView();
      return;
    }
    if(info.version!==questionsVersion){
      const full=await readQuestions(['data','quotes']);
      const tests=await unpackQuestions(full.fields.data.bytesValue);
      const sentences=full.fields.quotes?await unpackQuestions(full.fields.quotes.bytesValue):[];
      if(!current())return;
      const first=!hasImported();
      installQuestions(tests);installQuotes(sentences);adoptScores();
      questionsVersion=full.version;
      try{localStorage.setItem(questionsKey,JSON.stringify({uid,version:full.version,tests,quotes:sentences}))}
      catch{localStorage.removeItem(questionsKey)}
      store();
      if(first&&!testView.id&&(tab!=='tests'||testView.section==='more'))Object.assign(testView,{section:'pdf',page:0,topic:'',status:'',search:''});
      refreshView();
    }
    questionsChecked=true;questionsStatus='ready';
  }catch(e){
    if(!current())return;
    console.warn('Folio questions:',e.code||e.message);
    if(!hasImported()||localEdition)questionsStatus=questionsProblem(e);
  }finally{questionsBusy=false;showQuestions()}
}
const privateTests=()=>items.filter(t=>t.file||t.mine);
async function copyQuestions(){
  if(!account?.refresh){accountDialog();return}
  if(questionsStatus==='copying')return;
  const uid=account.uid,tests=privateTests().map(forWebsite);
  questionsStatus='copying';showQuestions();
  try{
    const data=await packQuestions(tests),sentences=await packQuestions(quotes),saved=new Date().toISOString();
    // Firestore allows 1 MiB in one document.
    if((data.length+sentences.length)*.75>1000000)throw new SyncError('TOO_LARGE');
    const authorization='Bearer '+await freshToken();
    if(account?.uid!==uid)return;
    const write={update:{name:questionsName(),fields:{data:{bytesValue:data},count:{integerValue:String(qCount(tests))},
      quotes:{bytesValue:sentences},quoteCount:{integerValue:String(quotes.length)},saved:{timestampValue:saved}}}};
    const r=await request(`${firestore}projects/${cloud.projectId}/databases/(default)/documents:commit`,{method:'POST',
      headers:{Authorization:authorization,'Content-Type':'application/json'},body:JSON.stringify({writes:[write]})});
    if(!r.ok)throw new SyncError(r.reason||r.code);
    if(account?.uid!==uid)return;
    questionsStatus='ready';questionsSaved=saved;questionsChecked=true;
    message('Copied to your account');
  }catch(e){
    if(account?.uid!==uid)return;
    console.warn('Folio questions:',e.code||e.message);
    questionsStatus=questionsProblem(e);
  }finally{showQuestions()}
}

const privateItems=()=>quotes.length?'these tests and your book sentences':'these tests';
function questionsText(){
  if(!account?.refresh)return `Log in to use ${privateItems()} on your website too. Only your account can open them there.`;
  return {
    ready:(quotes.length?'These tests and your book sentences':'These tests')+' are in your account'+(questionsSaved?', copied on '+new Date(questionsSaved).toLocaleDateString([],{day:'numeric',month:'long',year:'numeric'}):'')+'. Log in on your website to use them there.',
    outdated:`Your account has an older copy. Copy again to update ${privateItems()} on your website.`,
    copying:'Copying to your account…',
    denied:'Your Firebase rules do not allow this yet. Publish the text in firestore.rules, wait a minute and try again.',
    offline:'Could not connect. Check your internet connection and try again.',
    failed:'The copy did not work. Try again later.'
  }[questionsStatus]||`Copy ${privateItems()} to your account to use them on your website. Only your account can open them.`;
}
const copyBar=()=>localEdition&&cloud?`<div class="panel copyBar" id="copyBar">${copyBarContent()}</div>`:'';
const copyBarContent=()=>`<p role="status">${esc(questionsText())}</p>
  <button class="outline" data-do="copyQuestions" ${questionsStatus==='copying'?'disabled':''}>${icon('up',17)} ${!account?.refresh?'Log in':['ready','outdated'].includes(questionsStatus)?'Copy again':'Copy to my website'}</button>`;
function showQuestions(){
  if($('#copyBar'))$('#copyBar').innerHTML=copyBarContent();
  if($('#questionsDetail'))$('#questionsDetail').textContent=questionsDetail();
}
// Shown in the account window on the website.
function questionsDetail(){
  if(localEdition)return '';
  if(hasImported())return `Your ${fmt(qCount(items.filter(t=>t.imported)))} private questions are under Tests.`+(items.some(t=>t.mine)?' A pencil marks the ones from your notes.':'')+
    (quoteCount?` ${fmt(quoteCount)} private sentences from your books are in Practice and the Word bank.`:'');
  return questionsStatus==='denied'?'Your private questions are blocked by the Firebase rules. Publish the text in firestore.rules.':
    questionsStatus==='none'?'To take your own tests here, open Folio.html on your computer and choose Tests → My PDFs → Copy to my website.':'';
}
document.addEventListener('click',e=>{
  if(e.target.closest('button')?.dataset.do==='copyQuestions')copyQuestions();
});
