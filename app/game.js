// Guess the word: read a definition and type the word. A game lasts until three
// words are lost. Its rules are separate from practice, so it never changes the
// review list or the accuracy graph.
const gameLives=3,gameLimit=100,bestShown=10,streakStep=10,streakMost=50;
// What a word is worth in each category, before hints and wrong guesses.
const gameWorth={easy:100,medium:150,hard:200};
// The letter hints of a word share what is left after the boxes.
const gameCost={boxes:.2,letters:.8,wrong:.1};
const gameKeys=[...Object.keys(bands),'all'];
let game=null;

// Only the letters count in a guess, so “cafe” matches “café”.
const plain=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const guessWords=text=>text.split(/[^\p{L}\p{M}\p{N}'’]+/u).map(plain).filter(Boolean);
const smallWords=new Set('about after against along around away back before behind between down from have into like make more over someone something take that their them there through to under what when with without your yourself'.split(' '));
// True if a definition contains the answer or a word from the same family.
function givesAway(term,text){
  const mine=guessWords(term).filter(w=>w.length>2&&!smallWords.has(w));
  const alike=(a,b)=>{
    let n=0;while(n<a.length&&a[n]===b[n])n++;
    return a===b||(n>3&&n>=Math.min(a.length,b.length)-2);
  };
  return plain(text).includes(plain(term))||guessWords(text).some(w=>mine.some(m=>alike(m,w)));
}
// Definitions often end with a note on usage that names the word. Leave the note
// out, and leave out the whole meaning if the definition itself names the word.
function clueFor(term,meaning){
  const [first,...notes]=meaning.split(/(?<=[.;]["”]?)\s+/);
  if(givesAway(term,first))return '';
  const cut=notes.findIndex(s=>/["“]/.test(s)||givesAway(term,s));
  return [first,...cut<0?notes:notes.slice(0,cut)].join(' ').replace(/;$/,'.');
}
const isLetter=c=>/[\p{L}\p{N}]/u.test(c);
function guessable({term}){
  const n=plain(term).length;
  return n>2&&n<15&&term.split(' ').length<4&&!term.includes('.');
}
const gamePool=key=>wordsIn(key).filter(guessable).flatMap(word=>{
  const clues=word.senses.map((s,si)=>({si,clue:clueFor(word.term,s.meaning)})).filter(x=>x.clue);
  return clues.length?[{word,clues}]:[];
});

function cleanGames(all={}){
  if(!all||typeof all!=='object'||Array.isArray(all))throw Error('Invalid games');
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  return Object.fromEntries(Object.entries(all).map(([key,g])=>{
    if(!/^[0-9a-z]{6,20}$/.test(key)||!gameKeys.includes(g?.level)||!['score','words','at'].every(k=>count(g[k])))throw Error('Invalid games');
    return [key,{level:g.level,score:g.score,words:g.words,at:g.at}];
  }));
}
// An older copy of Folio saves without this record. That is not a removal.
const mergeGames=(base,local,cloud)=>!local||!cloud?local||cloud||{}:mergeKeys(base,local,cloud,(a,b)=>b.score>a.score?b:a);
const bestGames=()=>Object.entries(state.games).map(([key,g])=>({key,...g})).sort((a,b)=>b.score-a.score||a.at-b.at||(a.key<b.key?-1:1));

function startGame(level){
  const at=Date.now();
  game={open:true,level,key:at.toString(36)+Math.random().toString(36).slice(2,6).padEnd(4,'0'),at,
    pool:shuffle(gamePool(level)),next:0,lives:gameLives,score:0,words:0,streak:0,longest:0,before:bestGames()[0]?.score||0,over:false,q:null};
  nextWord();
}
function nextWord(){
  if(!game.pool.length){game=null;return message('No words in this category yet')}
  if(game.next===game.pool.length){game.pool=shuffle(game.pool);game.next=0}
  const {word,clues}=game.pool[game.next++],{si,clue}=clues[Math.floor(Math.random()*clues.length)];
  const band=Object.keys(bands).find(k=>bands[k].levels.includes(word.level))||'easy';
  game.q={word,si,clue,worth:gameWorth[band],points:gameWorth[band],boxes:false,shown:[],tried:[],draft:'',note:'',bad:false,result:null};
}
const letterSpots=term=>[...term].flatMap((c,i)=>isLetter(c)?[i]:[]);
const lettersLeft=q=>letterSpots(q.word.term).length-q.shown.length;
const wrongPrice=q=>q.worth*gameCost.wrong;
// A hint never costs more than the points left, so every letter can be opened.
// The last letter takes all of them: a fully opened word is worth nothing.
function hintPrice(q){
  if(!q.boxes)return Math.min(q.points,q.worth*gameCost.boxes);
  return lettersLeft(q)===1?q.points:Math.min(q.points,Math.floor(q.worth*gameCost.letters/letterSpots(q.word.term).length));
}

function buyHint(){
  const q=game.q;
  if(q.result||!lettersLeft(q))return;
  q.points-=hintPrice(q);q.note='';
  if(q.boxes)q.shown.push(shuffle(letterSpots(q.word.term).filter(i=>!q.shown.includes(i)))[0]);
  else q.boxes=true;
}
// One letter missing, added or changed. Two neighbors swapped also count.
function nearly(a,b){
  if(b.length<5||Math.abs(a.length-b.length)>1)return false;
  let i=0;while(i<a.length&&a[i]===b[i])i++;
  return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
function makeGuess(text){
  const q=game.q,guess=plain(text),answer=plain(q.word.term);
  if(!guess||q.result)return;
  if(guess===answer){
    // A word with no points left costs no life, but it ends the run of words.
    if(!q.points){game.streak=0;q.result={won:true,earned:0,bonus:0};return}
    const bonus=Math.min(streakMost,game.streak*streakStep);
    game.words++;game.streak++;game.longest=Math.max(game.longest,game.streak);
    game.score+=q.points+bonus;q.result={won:true,earned:q.points,bonus};
    // Save after every word, so closing the page never loses a score.
    recordGame();return;
  }
  q.bad=true;q.draft=text;
  if(q.tried.includes(guess)){q.note=`You already tried “${text}”.`;return}
  if(nearly(guess,answer)){q.note='Very close. Check the spelling. This try is free.';return}
  q.tried.push(guess);q.points-=wrongPrice(q);q.draft='';
  q.note=`“${text}” is not the word. −${wrongPrice(q)} points.`;
  if(q.points<=0)loseWord(false);
}
function loseWord(gaveUp){
  game.lives--;game.streak=0;game.q.points=0;
  game.q.result={won:false,gaveUp};
}
function recordGame(){
  state.games[game.key]={level:game.level,score:game.score,words:game.words,at:game.at};
  for(const old of bestGames().slice(gameLimit))delete state.games[old.key];
  save();
}

const gameLevelName=key=>key==='all'?'All words':bands[key].name;
function gameCard(){
  const best=bestGames()[0],going=game?.q&&!game.over;
  return `<button class="panel category gameCard" data-do="game">
    <span class="gameBoxes" aria-hidden="true">${[...'gu?ss'].map(c=>`<i class="${c==='?'?'':'known'}">${c==='?'?'':c}</i>`).join('')}</span>
    <span class="categoryText"><span class="categoryName">Guess the word</span>
    <span class="muted small">Read the definition, type the word, and beat your best score.${best?` Your best is ${fmt(best.score)}.`:''}</span>
    <span class="actionText">${going?`Continue · ${fmt(game.score)} points`:'Play'} ${icon('arrow',17)}</span></span></button>`;
}
// Every bar carries its own numbers, so the chart needs no axis or tooltip.
function bestChart(current){
  const all=bestGames(),top=all.slice(0,bestShown),place=all.findIndex(g=>g.key===current);
  const rows=place>=bestShown?[...top,all[place]]:top;
  return `<section class="panel bestChart" aria-labelledby="bestTitle"><h2 id="bestTitle">Your best results</h2>
    ${rows.length?`<ol>${rows.map(g=>`<li class="${g.key===current?'now':''}">
      <span class="rank">${fmt(all.indexOf(g)+1)}</span>
      <span class="barArea"><span class="scoreBar" style="width:${(g.score/all[0].score*100).toFixed(1)}%"></span></span>
      <strong>${fmt(g.score)}</strong>
      <span class="about">${g.key===current?'<b>This game</b> · ':''}${gameLevelName(g.level)} · ${fmt(g.words)} ${g.words===1?'word':'words'} · ${dateText(g.at,{...dayOnly,year:'numeric'})}</span></li>`).join('')}</ol>`:
    '<div class="empty"><p>Your ten highest scores will appear here after your first game.</p></div>'}</section>`;
}
const gameTop=(title,extra='')=>`<div class="row top"><h1>${title}</h1>${extra}</div>`;
function gameHome(){
  const count=key=>gamePool(key).length;
  return `${gameTop('Guess the word')}
  <div class="meter"><button class="textBtn" data-do="categories"><span class="back">${icon('right',17)}</span>Categories</button></div>
  <div class="gameHome"><section><h2>Choose a level</h2>
    <div class="categories gameLevels">${gameKeys.map(key=>`<button class="panel category verb" data-game="${key}"><span class="categoryName">${gameLevelName(key)}</span>
      <span class="muted small">${key==='all'?'100 to 200':gameWorth[key]} points a word</span><span class="muted small">${fmt(count(key))} words</span></button>`).join('')}</div>
    <h2>How to play</h2><ul class="rules">
      <li>Read the definition and type the word. There is no clock, and the fewer hints you use, the more it is worth.</li>
      <li>The first hint shows one box for each letter. Select the button or tap Shift. It costs 20% of the word’s points.</li>
      <li>Each hint after that fills in one random letter, until the whole word is open. The letters share the other 80%, so a fully opened word is worth nothing but costs no life.</li>
      <li>A wrong guess costs 10%. A small spelling slip is free.</li>
      <li>Words in a row earn a bonus, up to ${streakMost} points each.</li>
      <li>You lose a life when you give up or a wrong guess takes a word’s last points. The game ends after ${gameLives} lost lives.</li></ul></section>
  ${bestChart()}</div>`;
}
const livesView=()=>`<span class="lives" role="img" aria-label="${game.lives} of ${gameLives} lives left">${Array.from({length:gameLives},(_,i)=>`<span class="${i<game.lives?'on':''}">${icon('heart',20)}</span>`).join('')}</span>`;
function boxesView(q){
  const typed=[...plain(q.draft)],chars=[...q.word.term];
  let at=0,index=0;
  const groups=q.word.term.split(' ').map(part=>{
    const cells=[...part].map(c=>{
      const i=index++;
      if(!isLetter(c))return `<b>${esc(c)}</b>`;
      const known=q.shown.includes(i),letter=known?c:typed[at]||'';at++;
      return `<i class="${known?'known':letter?'typed':''}">${esc(letter)}</i>`;
    }).join('');
    index++;return `<span>${cells}</span>`;
  }).join('');
  const spots=letterSpots(q.word.term);
  const label=`${spots.length} letters. ${chars.map((c,i)=>c===' '?'space':!isLetter(c)?c:q.shown.includes(i)?c:'blank').join(', ')}`;
  return `<div class="gameBoxes" id="gameBoxes" role="img" aria-label="${esc(label)}">${groups}</div>`;
}
function gameQuestion(q){
  const able=lettersLeft(q)>0,price=hintPrice(q);
  const label=!q.boxes?'Show the number of letters':able?'Show a random letter':'All letters are open';
  return `<section class="question" aria-labelledby="guessLabel"><h2 id="guessLabel">Which word is it?</h2>
    ${q.boxes?boxesView(q):''}
    <form id="guessForm"><div class="guessRow"><input id="guess" type="text" maxlength="60" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-labelledby="guessLabel" aria-describedby="guessNote" placeholder="Type your guess" value="${esc(q.draft)}">
      <button class="primary" type="submit">Guess</button></div>
      <p class="small ${q.bad?'bad':'muted'}" id="guessNote" role="status">${esc(q.note)}</p></form>
    <button class="outline hintBuy" data-do="game-hint" aria-keyshortcuts="Shift" ${able?'':'disabled'}>${icon('light',19)}<span>${label}</span>${able?'<kbd aria-hidden="true">Shift</kbd>':''}${able?`<small>${price?`−${price} points`:'Free'}</small>`:''}</button>
    <div class="row choiceActions"><span class="small muted">Worth <strong>${q.points}</strong> points now</span>
      <button class="textBtn" data-do="game-skip">Give up · lose a life</button></div></section>`;
}
function gameResult(q){
  const s=q.word.senses[q.si],r=q.result,last=!game.lives;
  return `<section class="report" tabindex="-1" aria-label="Answer">
    <div class="flag ${r.won?'':'bad'}">${icon(r.won?'correct':'cross',21)}${r.won?r.earned?`Correct! +${r.earned+r.bonus} points`:'Correct, but no points left':r.gaveUp?'You gave up · One life lost':'Out of points · One life lost'}</div>
    <h2>${esc(q.word.term)}</h2>${pronunciation(q.word)}
    <div class="pos">${esc(s.pos)}${levelTag(q.word)}</div>
    ${r.bonus?`<p class="small muted">${r.earned} for the word and ${r.bonus} for ${game.streak} in a row</p>`:''}
    <div class="note">${filled(q.word.term,s,true)}</div>
    <button class="primary next" data-do="game-next">${last?'See your result':'Next word'} ${icon('arrow')}</button></section>`;
}
function gameOver(){
  const record=game.score>game.before,place=bestGames().findIndex(g=>g.key===game.key)+1;
  return `${gameTop('Game over')}
  <div class="meter"><button class="textBtn" data-do="game-home"><span class="back">${icon('right',17)}</span>Levels</button></div>
  <div class="gameHome"><section class="gameFinal" tabindex="-1" aria-label="Your result">
    <p class="flag">${record?icon('correct',21)+(game.before?'New best score!':'Your first best score!'):place?`Number ${fmt(place)} of your results`:'No points this time'}</p>
    <strong class="finalScore">${fmt(game.score)}</strong><p class="muted">points · ${gameLevelName(game.level)}</p>
    <p>You guessed ${fmt(game.words)} ${game.words===1?'word':'words'}${game.longest>1?`, with ${game.longest} in a row`:''}.${!record&&game.before?` Your best is ${fmt(game.before)}.`:''}</p>
    <div class="actions"><button class="primary" data-game="${game.level}">${icon('restart',17)} Play again</button><button class="outline" data-do="game-home">Change level</button></div>
  </section>${bestChart(game.key)}</div>`;
}
function gameView(){
  if(!game?.q)return gameHome();
  if(game.over)return gameOver();
  const q=game.q,s=q.word.senses[q.si];
  return `${gameTop('Guess the word',livesView())}
  <div class="meter"><button class="textBtn" data-do="categories"><span class="back">${icon('right',17)}</span>Categories</button>
    <span class="position"><strong>${gameLevelName(game.level)}</strong></span>
    <span class="score">${game.streak>1?`${game.streak} in a row · `:''}<b>${fmt(game.score)}</b> points</span></div>
  <div class="session gamePlay"><article class="page"><div class="pageText">
      <div class="ink">${icon('bank',34)}${q.result?pin(q.word.term,'pin'):''}</div>
      <blockquote class="${q.clue.length>104?'long':''}">${esc(q.clue)}</blockquote>
      <div class="credit"><div>${esc(s.pos||'Definition')}</div></div>
    </div><div class="art ${wordArt(q.word)}" aria-hidden="true"></div></article>
  ${q.result?gameResult(q):gameQuestion(q)}</div>`;
}
// Leaving the page keeps a game that is still going. This closes both games.
function closeGame(){
  if(game)game.open=false;
  if(hunt)hunt.open=false;
}
function focusGame(){
  if(game?.over)$('.gameFinal')?.focus({preventScroll:true});
  else if(game?.q?.result){
    $('.report').focus({preventScroll:true});
    if(matchMedia('(max-width:800px)').matches)$('.report').scrollIntoView({block:'nearest'});
  }else $('#guess')?.focus({preventScroll:true});
}
function continueGame(){
  if(game.lives)nextWord();else game.over=true;
  render();focusGame();
}
document.addEventListener('input',e=>{
  if(e.target.id!=='guess')return;
  game.q.draft=e.target.value;
  if(game.q.note){game.q.note='';game.q.bad=false;$('#guessNote').textContent=''}
  if(game.q.boxes)$('#gameBoxes').outerHTML=boxesView(game.q);
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='guessForm')return;
  e.preventDefault();
  makeGuess($('#guess').value.trim().replace(/\s+/g,' '));
  render(false);focusGame();
  if(game.q.draft)$('#guess')?.select();
});
// Shift buys a hint only when it is tapped on its own. Capital letters, shortcuts
// such as Alt+Shift, a click or a long press with Shift down do not count.
let shiftAt=0;
document.addEventListener('keydown',e=>{
  if(e.key!=='Shift'||e.ctrlKey||e.altKey||e.metaKey)shiftAt=0;
  else if(!e.repeat)shiftAt=e.timeStamp;
});
document.addEventListener('keyup',e=>{
  if(e.key!=='Shift')return;
  const tapped=shiftAt&&e.timeStamp-shiftAt<500;shiftAt=0;
  if(tapped&&!modal.open&&tab==='practice'&&game?.open)$('.hintBuy[data-do="game-hint"]')?.click();
});
document.addEventListener('pointerdown',()=>{shiftAt=0});
window.addEventListener('blur',()=>{shiftAt=0});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||modal.open||tab!=='practice'||!game?.open||game.over||!game.q?.result||e.target.closest('a,button'))return;
  e.preventDefault();continueGame();
});
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  if(btn.dataset.game){startGame(btn.dataset.game);render();focusGame();return}
  switch(btn.dataset.do){
    case 'game':
      if(!game||game.over)game={open:true,over:true};
      game.open=true;render();focusGame();return;
    case 'game-home':game={open:true,over:true};render();return;
    case 'game-hint':{
      buyHint();render(false);focusGame();
      // Keep typing where the guess ended.
      const field=$('#guess'),end=field.value.length;field.setSelectionRange(end,end);return;
    }
    case 'game-skip':loseWord(true);render(false);focusGame();return;
    case 'game-next':continueGame();return;
  }
});
