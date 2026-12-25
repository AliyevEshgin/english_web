
const $ = selector=>document.querySelector(selector);
const main=$('#main'), modal=$('#modal'),letters='ABCDE',storeKey='folio.study.v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
  mine:'M14.5 5.5l4 4M4 20l1-4.500L16 4.500a2.100 2.100 0 0 1 3 3L8 18.800z',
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
  heart:'M12 20.3C5.500 15.800 2.800 12.300 2.800 8.700A4.800 4.800 0 0 1 12 6.900a4.800 4.800 0 0 1 9.200 1.800c0 3.600-2.700 7.100-9.200 11.600z',
  light:'M9 18h6m-5 3h4M9 15c0-2.6-3.4-3.4-3.4-7A6.4 6.4 0 0 1 18.4 8c0 3.6-3.4 4.4-3.4 7Z',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  skip:'m5 5 10 7-10 7zM19 5v14',
  link:'M6 18 18 6M7 6h11v11',
  keyboard:'M4 5H20Q22.5 5 22.5 7.5V16.5Q22.5 19 20 19H4Q1.5 19 1.5 16.5V7.5Q1.5 5 4 5ZM5.5 9h.1m3 0h.1m3.3 0h.1m3.2 0h.1m3 0h.1m-13 3.2h.1m3 0h.1m3.3 0h.1m3.2 0h.1m3 0h.1M8 15.5h8',
  erase:'M9 5h11a1.500 1.500 0 0 1 1.500 1.500v11a1.500 1.500 0 0 1-1.500 1.500H9l-6.500-7zM12 9.500l5 5m0-5-5 5',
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
const emptyState=()=>({v:1,mode:'context',stats:{},custom:[],pins:[],round:null,parked:null,rounds:0,tests:{},replies:{},games:{},hunts:{}});
let state=emptyState(),tab='practice',picking=false,filter='all',query='',toastTimer;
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
const active=()=>state.round?.questions[state.round.i];
const sum=(arr,key)=>arr.reduce((acc,x)=>acc+x[key],0);
const isRight=q=>q.pick===q.term;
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
// Sentence 0 is the meaning's own line. The rest come from its extra lines.
function sentence(sense,li=0){
  const extra=sense.extra?.[li-1];
  return extra?{...sense,form:undefined,reading:undefined,...extra}:sense;
}
function makeQuestion(word){
  const {term,senses}=word, s=stats(term);
  const si=(s.si+(s.success?1:0))%senses.length;
  // Each meaning can have several sentences. Move to the next one every time.
  const li=Math.floor(s.seen/senses.length)%((senses[si].extra?.length||0)+1);
  const options=sentence(senses[si],li).choices || shuffle(list().filter(w=>w.term!==term)).map(w=>w.term).slice(0,4);
  return {term,si,li,choices:shuffle([term,...options]),pick:null,hint:false};
}
// Practice has no fixed length. Each category keeps drawing random words.
const bands={
  easy:{name:'Easy',levels:['A1','A2','B1'],art:'village-easy'},
  medium:{name:'Medium',levels:['B2'],art:'village-medium'},
  hard:{name:'Hard',levels:['C1','C2'],art:'village-hard'}
};
// Phrasal verbs are grouped by main verb. Verbs with only a few share one group.
const phrasalVerb=w=>w.verb||(w.senses.some(s=>s.pos==='phrasal verb')?w.term.split(' ')[0]:'');
const verbCounts={};
for(const v of base.map(phrasalVerb))if(v)verbCounts[v]=(verbCounts[v]||0)+1;
const mainVerbs=Object.keys(verbCounts).filter(v=>v!=='other'&&verbCounts[v]>3).sort();
const verbGroups={phrasal:'All phrasal verbs',...Object.fromEntries(mainVerbs.map(v=>['verb-'+v,v])),'verb-other':'Other verbs'};
const inVerbGroup=(v,key)=>!!v&&(key==='phrasal'||key==='verb-'+(mainVerbs.includes(v)?v:'other'));
const levels=Object.values(bands).flatMap(b=>b.levels);
// Each word shows its level's picture. Your own words have no level and use the Easy one.
const wordArt=w=>(Object.values(bands).find(b=>b.levels.includes(w.level))||bands.easy).art;
const lists={all:'All words',review:'To review',saved:'Bookmarked',personal:'My words',latest:'Latest additions',pairs:'Word comparisons'};
const categoryName=key=>bands[key]?.name||lists[key]||(mainVerbs.includes(verbGroups[key])?`Phrasal verbs with “${verbGroups[key]}”`:key==='verb-other'?'Other phrasal verbs':verbGroups[key])||(levels.includes(key)?'Level '+key:'Selected words');
function inCategory(w,key){
  if(bands[key])return bands[key].levels.includes(w.level);
  if(levels.includes(key))return w.level===key;
  if(Object.hasOwn(verbGroups,key))return inVerbGroup(phrasalVerb(w),key);
  return key==='all'||(key==='latest'&&w.batch===latestBatch)||(key==='pairs'&&!!w.compare?.length)||
    (key==='saved'&&state.pins.includes(w.term))||(key==='review'&&need(w.term))||(key==='personal'&&!!w.mine);
}
const wordsIn=(key,terms=[])=>list().filter(w=>key==='selection'?terms.includes(w.term):inCategory(w,key));
const recentLimit=20;
// Every word can come up. Missed and new words are more likely, and a word
// does not return until at least half of a small category has been asked.
function drawWord({category,terms,questions}){
  const pool=wordsIn(category,terms);
  const gap=Math.min(recentLimit,Math.ceil(pool.length/2),pool.length-1);
  const recent=new Set(gap>0?questions.slice(-gap).map(q=>q.term):[]);
  const open=pool.filter(w=>!recent.has(w.term));
  const weight=({term})=>need(term)?3:!stats(term).seen?2:1;
  let at=Math.random()*open.reduce((n,w)=>n+weight(w),0);
  return open.find(w=>(at-=weight(w))<0)||open.at(-1);
}
function nextQuestion(){
  const r=state.round,word=drawWord(r);
  if(word){
    // Keep only the latest questions, so a long session stays small to save.
    r.questions=[...r.questions.slice(-recentLimit),makeQuestion(word)];
    r.i=r.questions.length-1;
  }else{
    state.round=null;picking=true;
    message(r.category==='review'?'No words left to review':'No words left in this category');
  }
}
function start(category,terms){
  // Choosing the category in progress continues it.
  if(category==='selection'||state.round?.category!==category){
    // Copies of Folio from before categories need a kind they recognize.
    state.round={kind:'normal',category,questions:[],i:0,done:0,right:0,...(terms&&{terms})};
    picking=false;nextQuestion();
  }else picking=false;
  talk=null;closeGame();
  save();
}
function answer(n){
  const q=active(),r=state.round;if(!q||q.pick!==null)return;
  q.pick=n<0?'':q.choices[n];
  r.done++;r.right+=Number(isRight(q));
  const old=stats(q.term);
  state.stats[q.term]={seen:old.seen+1,correct:old.correct+Number(isRight(q)),si:q.si,success:isRight(q),order:sum(Object.values(state.stats),'seen')+1};
  recordAnswer(isRight(q));
  save();render(false);$('.report').focus({preventScroll:true});
  if(matchMedia('(max-width:800px)').matches)main.scrollIntoView({block:'start'});
}
function advance(){
  const r=state.round;
  if(!active()||active().pick===null)return;
  nextQuestion();save();render();
}
function render(top=true){
  $('nav').innerHTML=[['practice','Practice'],['tests','Tests'],['bank','Word bank'],['progress','Progress']].map(([key,label])=>
    `<button data-go="${key}" ${key===tab?'aria-current="page"':''}>${icon(key,18)}${label}</button>`).join('');
  const p=tab==='practice',live=p&&!picking&&active();
  main.innerHTML=(p?practice():tab==='tests'?testsView():tab==='bank'?bank():progress())+
    `<div class="bottom">${live?`<button class="help" data-do="keys">${icon('keyboard',18)} ${live.pick===null?'Press A–E to answer':'Press Enter to continue'}</button>`:''}
    ${accountButton()}<button class="about" data-do="about">${icon('info',16)} About Folio</button></div>`;
  if(tab==='bank')updateList();
  if(tab==='progress')drawHistory();
  if(tab==='tests'&&!testView.id)updateTests();
  if(tab==='tests'&&$('.passage .targetGap')){
    const box=$('.passage'),spot=$('.passage .targetGap');
    box.scrollTop=spot.getBoundingClientRect().top-box.getBoundingClientRect().top-box.clientHeight*.4;
  }
  if(top){main.focus({preventScroll:true});window.scrollTo(0,0)}
}

