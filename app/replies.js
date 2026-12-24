// Quick replies: someone asks a question and you answer in one natural sentence.
// Folio can check only the form of a reply. It shows two possible replies to
// compare with and never marks yours right or wrong.
const talkGroups={everyone:'Everyone','out-and-about':'Out and about',study:'Study',work:'Work',health:'Health',social:'Social'};
const talkById=new Map(talks.map(q=>[q.id,q]));
// The owner's private Claude page scores a reply. No one else can open it.
const scoringPage='https://claude.ai/artifact/NaZwcSDWs9mEmwBue3fcch';
const replyLength=400,replyLimit=500;
let talk=null;
const inTalkGroup=(q,key)=>key==='everyone'||q.group===talkGroups[key];
const savedReplies=()=>Object.entries(state.replies).map(([key,r])=>({key,...r})).sort((a,b)=>b.at-a.at||(a.key<b.key?1:-1));
const latestReply=id=>savedReplies().find(r=>r.q===id);

function cleanReplies(all={}){
  if(!all||typeof all!=='object'||Array.isArray(all))throw Error('Invalid replies');
  return Object.fromEntries(Object.entries(all).map(([key,r])=>{
    if(!/^[0-9a-z]{6,20}$/.test(key)||!/^[a-z0-9]{1,12}$/.test(r?.q)||typeof r.text!=='string'||!r.text.trim()||r.text.length>replyLength||!Number.isSafeInteger(r.at)||r.at<0)throw Error('Invalid replies');
    return [key,{q:r.q,text:r.text,at:r.at,again:!!r.again}];
  }));
}
// An older copy of Folio saves without this record. That is not a removal.
const mergeReplies=(base,local,cloud)=>!local||!cloud?local||cloud||{}:mergeKeys(base,local,cloud,a=>a);

function startTalk(key){
  talk={group:key,id:null,draft:'',shown:null,recent:[]};
  picking=true;nextTalk();
}
// Questions marked for another try and new ones come up more often.
function nextTalk(){
  const pool=talks.filter(q=>inTalkGroup(q,talk.group));
  const recent=new Set(talk.recent.slice(-Math.floor(pool.length/2)));
  const open=pool.filter(q=>!recent.has(q.id));
  const weight=q=>{const last=latestReply(q.id);return !last||last.again?3:1};
  let at=Math.random()*open.reduce((n,q)=>n+weight(q),0);
  const q=open.find(q=>(at-=weight(q))<0)||open.at(-1);
  talk={...talk,id:q.id,draft:'',shown:null,recent:[...talk.recent,q.id].slice(-recentLimit)};
}

const replyWords=text=>text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[];
function replyChecks(text,q){
  const words=replyWords(text),n=words.length,out=[];
  const add=(ok,line)=>out.push({ok,line});
  if(n<4)add(false,'Very short. Add one reason or detail.');
  else if(n>25)add(false,`${n} words is long for a quick reply. Keep only the most useful detail.`);
  else add(true,`${n} words, a comfortable length`);
  const sentences=(text.trim().match(/[.!?]+["”’)]*\s+(?=["“‘(]?\p{Lu})/gu)||[]).length+1;
  add(sentences===1,sentences===1?'One sentence':`This looks like ${sentences} sentences. Try joining them or dropping one.`);
  if(!/^["“‘(]?[\p{Lu}\p{N}]/u.test(text)||!/[.!?]["”’)]*$/.test(text))add(false,'Start with a capital letter and end with a full stop.');
  if(/(^|[^\p{L}\p{N}.])i(?=$|[^\p{L}\p{N}.])/u.test(text))add(false,'Write “I” with a capital letter.');
  if(/\bsince (a|an|one|two|three|four|five|six|seven|eight|nine|ten|\d+|many|several|a few) (minute|hour|day|week|month|year)s?\b(?! ago)/i.test(text))add(false,'Use “for” with a length of time, such as “for two days”.');
  if(/\bI(['’]m| am) agree\b/i.test(text))add(false,'Say “I agree”, without “am”.');
  const full=text.match(/\b(I am|I have been|I will|it is|do not|does not|did not|cannot|is not|we are)\b(?=\s+\p{L})/iu);
  if(full&&q.tone!=='formal'){
    const short={'i am':'I’m','i have been':'I’ve been','i will':'I’ll','it is':'it’s','do not':'don’t','does not':'doesn’t','did not':'didn’t',cannot:'can’t','is not':'isn’t','we are':'we’re'}[full[0].toLowerCase()];
    add(false,`When people talk, “${full[0]}” is usually “${short}”.`);
  }
  return out;
}

function talkCard(key){
  const all=talks.filter(q=>inTalkGroup(q,key)),done=new Set(Object.values(state.replies).map(r=>r.q));
  const answered=all.filter(q=>done.has(q.id)).length;
  return `<button class="panel category verb" data-talk="${key}"><span class="categoryName">${talkGroups[key]}</span>
    <span class="muted small">${all.length} questions${answered?` · ${answered} answered`:''}</span></button>`;
}
const talkPicker=()=>`<h2 class="sectionTitle">Quick replies</h2><p class="muted pickerNote talkNote">A driver, a professor or a doctor asks you something. Answer in one natural sentence.</p>
  <div class="categories verbs">${Object.keys(talkGroups).map(talkCard).join('')}</div>`;
const countText=text=>{const n=replyWords(text).length;return `${n} ${n===1?'word':'words'}${n>25?', getting long':''}`};
function talkView(){
  const q=talkById.get(talk.id),saved=talk.shown&&state.replies[talk.shown],before=savedReplies().find(r=>r.q===q.id&&r.key!==talk.shown);
  return `<div class="row top"><h1>${talkGroups[talk.group]}</h1></div>
  <div class="meter"><button class="textBtn" data-do="categories"><span class="back">${icon('right',17)}</span>Categories</button><span class="position"><strong>Quick replies</strong></span></div>
  <div class="session"><article class="page"><div class="pageText">
      <div class="ink">${quotation}${canSpeak?`<button class="iconBtn pin" data-do="say" data-word="${esc(q.question)}" aria-label="Hear the question" title="Hear the question">${icon('speaker',22)}</button>`:''}</div>
      <blockquote>${esc(q.question)}</blockquote>
      <div class="credit"><div>${esc(q.who)}<small>${esc(q.place[0].toUpperCase()+q.place.slice(1))} · ${esc(q.tone)}</small></div></div>
    </div><div class="art village-easy" aria-hidden="true"></div></article>
  ${saved?talkResult(q,saved):`<section class="question" aria-labelledby="replyLabel"><h2 id="replyLabel">Your reply, in one sentence</h2>
    <form id="replyForm"><textarea id="reply" rows="4" maxlength="${replyLength}" aria-labelledby="replyLabel" aria-describedby="replyCount">${esc(talk.draft)}</textarea>
    <p class="small muted replyCount" id="replyCount">${countText(talk.draft)}</p><p class="bad small" id="replyProblem" role="alert"></p>
    <div class="row choiceActions"><button class="primary" type="submit">Check my reply</button><button class="textBtn" type="button" data-do="talk-next">Skip ${icon('arrow',18)}</button></div></form>
    <p class="small muted talkTip">${before?`Last time you said: “${esc(before.text)}”`:'Answer first, then add one reason or detail. You can invent the facts.'}</p></section>`}
  </div>`;
}
function talkResult(q,r){
  return `<section class="report talkReport" tabindex="-1" aria-label="Your reply">
    <div class="pos">You said</div><p class="meaning">${esc(r.text)}</p>
    <ul class="checks">${replyChecks(r.text,q).map(c=>`<li class="${c.ok?'':'bad'}">${icon(c.ok?'check':'info',17)}<span>${esc(c.line)}</span></li>`).join('')}</ul>
    <div class="note"><b>Two other good replies</b>${q.replies.map(x=>`<p>${esc(x)}</p>`).join('')}</div>
    <p class="small muted">Folio checks only length and form. Yours can say something different and be just as good.</p>
    <div class="actions"><button class="primary" data-do="talk-next">Next question ${icon('arrow')}</button><button class="outline" data-do="talk-again" aria-pressed="${r.again}">${r.again?'Will ask again soon':'Ask me this again'}</button></div>
    ${localEdition||account?`<p class="small scoreLink"><a href="${scoringPage}#${esc(q.id)}" target="_blank" rel="noopener noreferrer" data-score>Score it with Claude${icon('link',16)}</a><br><span class="muted">Opens your private Claude page on this question and copies your reply, ready to paste.</span></p>`:''}
  </section>`;
}
function submitReply(){
  const text=$('#reply').value.trim().replace(/\s+/g,' ');
  if(replyWords(text).length<2){$('#replyProblem').textContent='Say a little more than yes or no.';return}
  const at=Date.now(),key=at.toString(36)+Math.random().toString(36).slice(2,6).padEnd(4,'0');
  state.replies[key]={q:talk.id,text,at,again:false};
  for(const old of savedReplies().slice(replyLimit))delete state.replies[old.key];
  talk.shown=key;talk.draft='';save();render(false);
  $('.report').focus({preventScroll:true});
  if(matchMedia('(max-width:800px)').matches)$('.report').scrollIntoView({block:'start'});
}
function talkProgress(){
  const all=savedReplies(),answered=new Set(all.map(r=>r.q).filter(id=>talkById.has(id))).size;
  const item=r=>{const q=talkById.get(r.q);return `<div class="replyRow"><div><p class="small muted">${q?`${esc(q.who)}: ${esc(q.question)}`:'An earlier question'}</p><p>${esc(r.text)}</p><p class="small muted">${dateText(r.at,{...dayOnly,year:'numeric'})}</p></div>
    <button class="iconBtn" data-do="reply-remove" data-reply="${r.key}" aria-label="Remove this reply" title="Remove this reply">${icon('close',18)}</button></div>`};
  return `<h2 class="sectionTitle">Quick replies</h2><div class="panel">${all.length?all.slice(0,5).map(item).join('')+
    (all.length>5?`<details class="moreReplies"><summary>${all.length-5} earlier ${all.length===6?'reply':'replies'}</summary>${all.slice(5).map(item).join('')}</details>`:''):
    `<div class="empty"><p>Your replies to everyday questions are kept here.</p><button class="textBtn" data-talk="everyone">Answer a question ${icon('arrow')}</button></div>`}</div>
    ${all.length?`<p class="small muted explanation">${answered} of ${talks.length} questions answered. Replies have no right or wrong mark, so they are not part of your accuracy.</p>`:''}`;
}
document.addEventListener('input',e=>{if(e.target.id==='reply'){talk.draft=e.target.value;$('#replyCount').textContent=countText(talk.draft);$('#replyProblem').textContent=''}});
document.addEventListener('submit',e=>{if(e.target.id==='replyForm'){e.preventDefault();submitReply()}});
document.addEventListener('keydown',e=>{if(e.target.id==='reply'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submitReply()}});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-score]')){
    const text=state.replies[talk?.shown]?.text;
    if(text)navigator.clipboard?.writeText(text).then(()=>message('Your reply is copied'),()=>{});
    return;
  }
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.talk){startTalk(btn.dataset.talk);tab='practice';render();if(matchMedia('(min-width:801px)').matches)$('#reply').focus({preventScroll:true});return}
  if(btn.dataset.do==='talk-next'){nextTalk();render();$('#reply').focus({preventScroll:true})}
  if(btn.dataset.do==='talk-again'){const r=state.replies[talk.shown];state.replies[talk.shown]={...r,again:!r.again};save();render(false);$('[data-do=talk-again]').focus({preventScroll:true})}
  if(btn.dataset.do==='reply-remove'){delete state.replies[btn.dataset.reply];if(talk?.shown===btn.dataset.reply)talk.shown=null;save();render(false);message('Reply removed')}
});
