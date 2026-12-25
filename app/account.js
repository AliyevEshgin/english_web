// Optional login. Progress is always saved in this browser first, then copied
// to one Firestore document that only the signed-in account can read.
const accountKey='folio.account.v1',baseKey='folio.synced.v1';
let account=null,shared={},syncing=false,syncAgain=false,syncTimer,token=null,syncStatus='idle',syncedAt=null,syncProblem=null;
class SyncError extends Error{constructor(code){super(code);this.code=code}}

function loadAccount(){
  if(!cloud)return;
  try{
    account=JSON.parse(localStorage.getItem(accountKey));
    shared=account?JSON.parse(localStorage.getItem(baseKey))||{}:{};
  }catch{shared={}}
  if(account&&!account.refresh)syncStatus='expired';
}
function storeAccount(){
  try{
    if(account)localStorage.setItem(accountKey,JSON.stringify(account));
    else{localStorage.removeItem(accountKey);localStorage.removeItem(baseKey)}
  }catch{$('#notice').hidden=false}
}

async function request(url,options={}){
  let response;
  try{response=await fetch(url,{...options,signal:AbortSignal.timeout(20000)})}
  catch{throw new SyncError('OFFLINE')}
  const body=await response.json().catch(()=>({}));
  return {ok:response.ok,status:response.status,body,code:String(body.error?.message||body.error?.status||response.status).split(' ')[0],reason:body.error?.status};
}
const post=(url,data)=>request(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
const authUrl=action=>`https://identitytoolkit.googleapis.com/v1/accounts:${action}?key=${cloud.apiKey}`;
async function logIn(email,password){
  const r=await post(authUrl('signInWithPassword'),{email,password,returnSecureToken:true});
  if(!r.ok)throw new SyncError(r.code);
  if(account?.uid!==r.body.localId){shared={};forgetQuestions()}
  account={email:r.body.email,uid:r.body.localId,refresh:r.body.refreshToken};
  token={value:r.body.idToken,until:Date.now()+(Number(r.body.expiresIn)-120)*1000};
  syncStatus='idle';storeAccount();
}
async function freshToken(){
  if(token&&token.until>Date.now())return token.value;
  const r=await post(`https://securetoken.googleapis.com/v1/token?key=${cloud.apiKey}`,{grant_type:'refresh_token',refresh_token:account.refresh});
  if(!r.ok)throw new SyncError(/TOKEN|USER/.test(r.code)?'EXPIRED':r.code);
  token={value:r.body.id_token,until:Date.now()+(Number(r.body.expires_in)-120)*1000};
  if(account&&account.refresh!==r.body.refresh_token){account.refresh=r.body.refresh_token;storeAccount()}
  return token.value;
}
function logOut(){
  account=null;token=null;shared={};syncStatus='idle';syncedAt=null;clearTimeout(syncTimer);storeAccount();forgetQuestions();
}

const firestore='https://firestore.googleapis.com/v1/';
const documentName=()=>`projects/${cloud.projectId}/databases/(default)/documents/progress/${account.uid}`;
async function readCloud(){
  const r=await request(firestore+documentName(),{headers:{Authorization:'Bearer '+await freshToken()}});
  if(r.status===404&&r.reason==='NOT_FOUND'&&!/does not exist/.test(r.body.error.message))return null;
  if(!r.ok)throw new SyncError(r.status===401?'EXPIRED':r.reason||r.code);
  const data=JSON.parse(r.body.fields.data.stringValue);
  if(data?.v!==1)throw new SyncError('VERSION');
  return {data,version:r.body.updateTime};
}
// Returns false if another device saved first, so the caller can merge again.
async function writeCloud(data,version){
  const text=JSON.stringify(data);
  if(new Blob([text]).size>1000000)throw new SyncError('TOO_LARGE');
  const write={update:{name:documentName(),fields:{data:{stringValue:text},saved:{timestampValue:new Date().toISOString()}}},
    currentDocument:version?{updateTime:version}:{exists:false}};
  const r=await request(`${firestore}projects/${cloud.projectId}/databases/(default)/documents:commit`,{method:'POST',
    headers:{Authorization:'Bearer '+await freshToken(),'Content-Type':'application/json'},body:JSON.stringify({writes:[write]})});
  if(['FAILED_PRECONDITION','ALREADY_EXISTS','ABORTED'].includes(r.reason))return false;
  if(!r.ok)throw new SyncError(r.reason||r.code);
  return true;
}

// The two editions hold different tests. Carry records this edition cannot
// show, so studying on the website never erases scores from the personal app.
function withHidden(local,known){
  const words=new Set(collection(local.custom).map(w=>w.term));
  const hidden=(o={},shown)=>Object.fromEntries(Object.entries(o).filter(([k])=>!shown(k)));
  return structuredClone({...local,
    stats:{...hidden(known.stats,t=>words.has(t)),...local.stats},
    tests:{...hidden(known.tests,id=>testIndex.has(id)),...local.tests},
    pins:[...local.pins,...(known.pins||[]).filter(t=>!words.has(t)&&!local.pins.includes(t))]});
}
function visible(all){
  const words=new Map(collection(all.custom).map(w=>[w.term,w]));
  const fits=(term,si)=>si<(words.get(term)?.senses.length||0);
  const usable=r=>r&&r.questions.every(q=>fits(q.term,q.si))?r:null;
  return validated({...all,stats:Object.fromEntries(Object.entries(all.stats).filter(([t,s])=>fits(t,s.si))),
    pins:all.pins.filter(t=>words.has(t)),round:usable(all.round)||state.round,parked:usable(all.parked)});
}

function queueSync(wait=2500){
  if(!account?.refresh)return;
  clearTimeout(syncTimer);syncTimer=setTimeout(syncNow,wait);
}
async function syncNow(){
  if(!account?.refresh)return;
  if(syncing){syncAgain=true;return}
  clearTimeout(syncTimer);
  const uid=account.uid,current=()=>account?.uid===uid;
  syncing=true;syncAgain=false;syncStatus='saving';showSync();
  try{
    for(let attempt=0;;attempt++){
      const remote=await readCloud();
      if(!current())return;
      const sent=withHidden(state,shared);
      const merged=remote?mergeStudy(shared,sent,remote.data):sent;
      visible(merged);
      if(!remote||!same(merged,remote.data)){
        if(!await writeCloud(merged,remote?.version)){
          if(attempt===4)throw new SyncError('BUSY');
          continue;
        }
        if(!current())return;
      }
      // Include anything answered while the request was on its way.
      const latest=mergeStudy(sent,withHidden(state,sent),merged),next=visible(latest);
      const changed=!same(next,state);
      shared=merged;
      if(changed)state=next;
      store();
      if(changed)refreshView();
      if(!same(latest,merged))syncAgain=true;
      break;
    }
    syncStatus='saved';syncedAt=new Date();
  }catch(e){
    if(!current())return;
    console.warn('Folio sync:',e.code||e.message);
    syncProblem=e.code;
    if(e.code==='EXPIRED'){account.refresh=null;token=null;storeAccount();syncStatus='expired'}
    else{syncStatus=e.code==='OFFLINE'?'offline':'failed';syncAgain=false;queueSync(60000)}
  }finally{
    syncing=false;showSync();checkQuestions();
    if(syncAgain)queueSync();
  }
}
function refreshView(){
  const field=document.activeElement?.id;
  if(field==='search')updateList();
  else if(field==='findTest')updateTests();
  else if(field==='reply'||field==='guess')return; // Do not interrupt someone who is typing.
  else{
    if(testView.id&&!(testIndex.has(testView.id)&&getRun(testIndex.get(testView.id))))testView.id=null;
    render(false);
  }
}

const syncLabels={idle:'Logged in',saving:'Saving…',saved:'Saved to your account',offline:'Offline · Saved in this browser',failed:'Not synced · Saved in this browser',expired:'Log in again to sync'};
const syncText=()=>account?syncLabels[syncStatus]:'Log in to save progress';
const accountButton=()=>cloud?`<button class="about" id="sync" data-do="account">${icon('person',16)} <span>${syncText()}</span></button>`:'';
function showSync(){
  if($('#sync span'))$('#sync span').textContent=syncText();
  if($('#syncDetail'))$('#syncDetail').textContent=syncDetail();
}
const syncDetail=()=>syncStatus==='saved'?'Last saved at '+syncedAt.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'.':
  syncStatus==='offline'?'You are offline. New answers are kept in this browser and sync when you reconnect.':
  syncStatus==='failed'&&syncProblem==='PERMISSION_DENIED'?'Your Firebase rules do not allow Folio to save yet. Publish the text in firestore.rules. New answers are kept in this browser.':
  syncStatus==='failed'?'Your account could not be reached. New answers are kept in this browser, and Folio will try again.':syncText();
const whereSaved=()=>account?.refresh?'Your progress is saved to your account and in this browser.':'Your progress is stored in this browser.';
function accountDialog(){
  if(account?.refresh){
    pop('Your account',`<div class="prose"><p>Logged in as <b>${esc(account.email)}</b>.</p><p id="syncDetail" role="status">${esc(syncDetail())}</p>
      ${questionsDetail()?`<p id="questionsDetail">${esc(questionsDetail())}</p>`:''}
      <p class="small muted">${syncStatus==='saved'?'Logging out keeps a copy of your progress in this browser.':'Some answers may not be in your account yet. Wait for “Saved to your account” before you log out.'}</p>
      <div class="actions"><button class="outline" data-do="logout">Log out</button></div></div>`);
    return;
  }
  pop('Log in',`<form id="login"><p class="muted">Your progress in this browser will be added to your account.</p>
    <label>Email<input id="email" type="email" autocomplete="username" required value="${esc(account?.email)}"></label>
    <label>Password<input id="password" type="password" autocomplete="current-password" required></label>
    <p id="problem" class="bad small" role="alert"></p><p id="loginNote" class="small muted" role="status"></p>
    <div class="actions"><button class="primary" type="submit">Log in</button><button class="textBtn" type="button" data-do="forgot">Forgot password?</button></div></form>`);
  $(account?'#password':'#email').focus();
}
const loginProblems={OFFLINE:'Could not connect. Check your internet connection.',TOO_MANY_ATTEMPTS_TRY_LATER:'Too many attempts. Wait a few minutes and try again.',USER_DISABLED:'This account is disabled.'};
async function submitLogin(e){
  e.preventDefault();
  const button=e.target.querySelector('[type=submit]');
  $('#problem').textContent='';button.disabled=true;button.textContent='Logging in…';
  try{
    await logIn($('#email').value.trim(),$('#password').value);
    modal.close();render(false);await syncNow();
    if(syncStatus==='saved')message('Logged in. Your progress is saved.');
  }catch(error){
    if($('#login'))$('#problem').textContent=loginProblems[error.code]||(/PASSWORD|EMAIL|CREDENTIALS/.test(error.code)?'That email and password do not match.':'Login failed. Try again later.');
  }finally{button.disabled=false;button.textContent='Log in'}
}
async function forgotPassword(){
  const email=$('#email');
  if(!email.reportValidity())return;
  $('#problem').textContent='';
  try{
    const r=await post(authUrl('sendOobCode'),{requestType:'PASSWORD_RESET',email:email.value.trim()});
    if(!r.ok&&r.code!=='EMAIL_NOT_FOUND')throw new SyncError(r.code);
    $('#loginNote').textContent='If that email has an account, a reset link is on its way.';
  }catch(error){$('#problem').textContent=loginProblems[error.code]||'Could not send the reset email. Try again later.'}
}
document.addEventListener('submit',e=>{if(e.target.id==='login')submitLogin(e)});
document.addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.do;
  if(action==='account')accountDialog();
  if(action==='forgot')forgotPassword();
  if(action==='logout'){logOut();modal.close();render(false);message('Logged out')}
});
document.addEventListener('visibilitychange',()=>queueSync(0));
window.addEventListener('online',()=>queueSync(0));
// Follow a login or logout made in another tab.
window.addEventListener('storage',e=>{
  if(!cloud||e.key!==accountKey)return;
  const next=JSON.parse(e.newValue);
  const switched=next?.uid!==account?.uid;
  account=next;
  if(switched){shared={};forgetQuestions();render(false)}
  token=null;syncStatus=account&&!account.refresh?'expired':'idle';showSync();queueSync(0);
});
