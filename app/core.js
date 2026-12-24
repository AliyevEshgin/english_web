
const $ = selector=>document.querySelector(selector);
const main=$('#main'), modal=$('#modal'),letters='ABCDE',storeKey='folio.study.v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
  tests:'M6 4h-1a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-1M9 2h6a1 1 0 0 1 1 1v3H8V3a1 1 0 0 1 1-1zM8 14l3 3 5-6',
  practice:'M3 8 12 3 21 8 12 13ZM3 12l9 5 9-5M3 16l9 5 9-5',
  bank:'M12 6C9.4 4.3 6 3.8 2 4.6v14c4-.8 7.4-.3 10 1.4 2.6-1.7 6-2.2 10-1.4v-14c-4-.8-7.4-.3-10 1.4ZM12 6v14',
  progress:'M4 20V12m8 8V4m8 16V8',
  check:'m5 12 4.5 4.5L19 7',
  correct:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M8 12l2.7 2.8L16.5 9',
  cross:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M9 9l6 6m0-6-6 6',
  speaker:'M4 9.5v5h3.5L12.5 19V5L7.5 9.5ZM16 9a4.2 4.2 0 0 1 0 6M18.6 6.2a8.2 8.2 0 0 1 0 11.6',
  close:'m6 6 12 12m0-12L6 18',
  context:'M3.1 5.5h7v6.2c0 3.9-2.3 6.4-6 7.2v-3.2c2.2-.7 2.6-2.1 2.6-3.4H3.1zM14 5.5h7v6.2c0 3.9-2.3 6.4-6 7.2v-3.2c2.2-.7 2.6-2.1 2.6-3.4H14z',
  pin:'M5 20.9V4.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16.4l-7-4.5z',
  light:'M9 18h6m-5 3h4M9 15c0-2.6-3.4-3.4-3.4-7A6.4 6.4 0 0 1 18.4 8c0 3.6-3.4 4.4-3.4 7Z',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  skip:'m5 5 10 7-10 7zM19 5v14',
  link:'M6 18 18 6M7 6h11v11',
  keyboard:'M4 5H20Q22.5 5 22.5 7.5V16.5Q22.5 19 20 19H4Q1.5 19 1.5 16.5V7.5Q1.5 5 4 5ZM5.5 9h.1m3 0h.1m3.3 0h.1m3.2 0h.1m3 0h.1m-13 3.2h.1m3 0h.1m3.3 0h.1m3.2 0h.1m3 0h.1M8 15.5h8',
  search:'M17.8 10.6a7.2 7.2 0 1 1-14.4 0 7.2 7.2 0 1 1 14.4 0M16 16l5 5',
  right:'m9 6 6 6-6 6',
  restart:'M3.5 11A8.6 8.6 0 1 1 6 18M3 5v6h6',
  down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  up:'M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4',
  person:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4.5 20.5c.6-4 3.5-6 7.5-6s6.9 2 7.5 6',
  info:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M12 11v5M12 7.6v.2'
};
const icon=(name,size=19)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='progress'?2.6:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const quotation='<svg class="quote" aria-hidden="true" viewBox="0 0 54 42" fill="currentColor"><path d="M22 1Q5 7 3 21C.8 36 9 41 15 40a10 10 0 1 0-3.6-19.7Q12 11 23.8 5ZM49 1Q32 7 30 21c-2.2 15 6 20 12 19a10 10 0 1 0-3.6-19.7Q39 11 50.8 5Z"/></svg>';
const emptyState=()=>({v:1,mode:'context',stats:{},custom:[],pins:[],round:null,parked:null,rounds:0,tests:{}});
let state=emptyState(),tab='practice',filter='all',query='',toastTimer;
const fresh=()=>({seen:0,correct:0,si:0,success:false,order:0});
const latestBatch=Math.max(...base.map(w=>w.batch||1));
// A newly published entry may already exist in someone's personal bank.
// Keep their sense first, so saved sessions still point to the right question.
function collection(custom){
  if(!custom.length)return base;
  const map=new Map(base.map(w=>[w.term.toLowerCase(),w]));
  for(const w of custom){
    const key=w.term.toLowerCase(),builtIn=map.get(key);
    map.set(key,builtIn?{...builtIn,...w,senses:[...w.senses,...builtIn.senses]}:w);
  }
  return [...map.values()];
}
const list=()=>collection(state.custom);
const byTerm=term=>list().find(w=>w.term===term);
const stats=term=>Object.hasOwn(state.stats,term)?state.stats[term]:fresh();
const need=term=>stats(term).seen>0&&!stats(term).success;
const active=()=>state.round.questions[state.round.i];
const sum=(arr,key)=>arr.reduce((acc,x)=>acc+x[key],0);
const isRight=q=>q.pick===q.term;
const missed=round=>round.questions.filter(q=>q.pick!==null&&!isRight(q));
function shuffle(arr){
  const copy=[...arr];
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
function store(){
  try{
    localStorage.setItem(storeKey,JSON.stringify(state));
    // Keep the last synced version beside the state it belongs to.
    if(account)localStorage.setItem(baseKey,JSON.stringify(shared));
    $('#notice').hidden=true;
  }catch{$('#notice').hidden=false}
}
function save(){store();queueSync()}
function message(txt){
  const t=$('#toast'); t.textContent=txt;t.classList.add('show');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.classList.remove('show'),2400);
}
function makeQuestion(word,first=false,force){
  const {term,senses}=word, s=stats(term);
  const si=force ?? ((s.si+(s.success?1:0))%senses.length);
  const options=senses[si].choices || shuffle(list().filter(w=>w.term!==term)).map(w=>w.term).slice(0,4);
  const choices=first ? [options[0],options[1],term,...options.slice(2)] : shuffle([term,...options]);
  return {term,si,choices,pick:null,hint:false};
}
function start(kind='normal',terms){
  if(kind==='normal')state.parked=null;
  else if(!state.parked && state.round?.kind==='normal' && active())state.parked=state.round;
  const first=kind==='normal'&&!Object.keys(state.stats).length&&!state.custom.length;
  if(!terms){
    const priority=({term})=>!stats(term).seen?0:need(term)?1:2;
    const words=first?base:shuffle(list()).sort((a,b)=>priority(a)-priority(b)||stats(a.term).order-stats(b.term).order);
    terms=words.slice(0,10).map(w=>w.term);
  }
  const questions=terms.map((t,i)=>makeQuestion(byTerm(t),first&&i===0));
  state.round={questions,i:0,kind};save();
}
function answer(n){
  const q=active();if(!q||q.pick!==null)return;
  q.pick=n<0?'':q.choices[n];
  const old=stats(q.term);
  state.stats[q.term]={seen:old.seen+1,correct:old.correct+Number(isRight(q)),si:q.si,success:isRight(q),order:sum(Object.values(state.stats),'seen')+1};
  save();render(false);$('.report').focus({preventScroll:true});
  if(matchMedia('(max-width:800px)').matches)main.scrollIntoView({block:'start'});
}
function advance(){
  const r=state.round;
  if(!active()||active().pick===null)return;
  r.i++;if(!active())state.rounds++;
  save();render();
}
function render(top=true){
  $('nav').innerHTML=[['practice','Practice'],['tests','Tests'],['bank','Word bank'],['progress','Progress']].map(([key,label])=>
    `<button data-go="${key}" ${key===tab?'aria-current="page"':''}>${icon(key,18)}${label}</button>`).join('');
  const p=tab==='practice',live=p&&active();
  main.innerHTML=(p?practice():tab==='tests'?testsView():tab==='bank'?bank():progress())+
    `<div class="bottom">${live?`<button class="help" data-do="keys">${icon('keyboard',18)} ${live.pick===null?'Press A–E to answer':'Press Enter to continue'}</button>`:''}
    ${accountButton()}<button class="about" data-do="about">${icon('info',16)} About Folio</button></div>`;
  if(tab==='bank')updateList();
  if(tab==='tests'&&!testView.id)updateTests();
  if(tab==='tests'&&$('.passage .targetGap')){
    const box=$('.passage'),spot=$('.passage .targetGap');
    box.scrollTop=spot.getBoundingClientRect().top-box.getBoundingClientRect().top-box.clientHeight*.4;
  }
  if(top){main.focus({preventScroll:true});window.scrollTo(0,0)}
}

