// When each question was answered, for the graph on the Progress page.
// `answers` maps a 20-minute slot to one letter per answer: a to t is the
// minute within the slot, lowercase if correct and uppercase if missed. That
// is little more than a byte per answer, so years of study still fit in the
// 1 MB account record. `before` counts answers from before times were saved.
const slotMinutes=20,minuteMs=60000;
// Accuracy at any moment covers this many of the latest answers.
const accuracyWindow=20;
const newHistory=s=>({start:Date.now(),before:sum(Object.values(s.stats),'seen')+Object.values(s.tests||{}).reduce((n,r)=>n+doneCount(r),0),answers:{}});
function recordAnswer(right){
  const minute=Math.floor(Date.now()/minuteMs),slot=Math.floor(minute/slotMinutes).toString(36);
  const letter=String.fromCharCode((right?97:65)+minute%slotMinutes);
  const h=state.history??=newHistory(state);
  h.answers[slot]=(h.answers[slot]||'')+letter;
}
function cleanHistory(h){
  if(h===undefined)return;
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  if(!h||!count(h.start)||!count(h.before)||!h.answers||typeof h.answers!=='object'||
    !Object.entries(h.answers).every(([slot,s])=>/^[0-9a-z]{1,7}$/.test(slot)&&typeof s==='string'&&/^[a-t]+$/i.test(s)))throw Error('Invalid history');
  return {start:h.start,before:h.before,answers:{...h.answers}};
}
// Answers are only ever added. A copy without a slot, such as one saved by an
// older version of Folio, never removes it from the other copy.
function mergeHistory(base,local,cloud){
  if(!local||!cloud)return local||cloud;
  const answers={...cloud.answers};
  for(const [slot,mine] of Object.entries(local.answers)){
    const theirs=answers[slot]||'',old=base?.answers[slot]||'';
    if(mine.startsWith(theirs))answers[slot]=mine;
    else if(theirs.startsWith(mine))continue;
    // Both copies added answers in the same 20 minutes. Keep both sets.
    else if(old&&mine.startsWith(old)&&theirs.startsWith(old))answers[slot]=theirs+mine.slice(old.length);
    else if(mine.length>theirs.length)answers[slot]=mine;
  }
  const [first,second]=local.start<=cloud.start?[local,cloud]:[cloud,local];
  return {start:first.start,before:first.before||second.before,answers};
}
function answerTimeline(h){
  const points=[];
  for(const [slot,letters] of Object.entries(h.answers)){
    const from=parseInt(slot,36)*slotMinutes;
    for(const c of letters){
      const right=c>='a';
      points.push({t:Math.max(h.start,(from+c.charCodeAt(0)-(right?97:65))*minuteMs),right});
    }
  }
  points.sort((a,b)=>a.t-b.t);
  let recent=0;
  points.forEach((p,i)=>{
    recent+=Number(p.right)-Number(i>=accuracyWindow&&points[i-accuracyWindow].right);
    p.total=i+1;p.of=Math.min(i+1,accuracyWindow);p.good=recent;p.accuracy=recent/p.of;
  });
  return points;
}

const dateText=(t,options)=>new Date(t).toLocaleString('en-GB',options);
const dayOnly={day:'numeric',month:'short'},timeOnly={hour:'2-digit',minute:'2-digit'};
const percent=x=>Math.round(x*100)+'%';
// Each axis can be logarithmic, on both charts. The choice is kept in this browser.
const scaleKeys={y:'folio.scale',x:'folio.scale.x'},logAxis={y:false,x:false};
try{for(const axis in scaleKeys)logAxis[axis]=localStorage.getItem(scaleKeys[axis])==='log'}catch{/* Storage is blocked, so start with normal scales. */}
const scaleHelp={y:'Equal steps up multiply the value',x:'Gives recent answers more room and older ones less'};
const scaleSwitch=axis=>`<div class="scaleSwitch"><span class="muted small">${axis.toUpperCase()} axis</span><div class="modes" role="group" aria-label="Scale of the ${axis} axis">
  ${[['linear','Normal'],['log','Log']].map(([scale,name])=>`<button data-axis="${axis}" data-scale="${scale}" aria-pressed="${logAxis[axis]===(scale==='log')}"${scale==='log'?` title="${scaleHelp[axis]}"`:''}>${name}</button>`).join('')}</div></div>`;
function historyPanel(){
  const h=state.history,points=answerTimeline(h),days=[];
  let nextDay=0;
  for(const p of points){
    if(p.t>=nextDay){
      nextDay=new Date(p.t).setHours(24,0,0,0);
      days.push({name:dateText(p.t,{...dayOnly,year:'numeric'}),seen:0,correct:0});
    }
    const d=days.at(-1);d.seen++;d.correct+=Number(p.right);
  }
  const rows=days.reverse().map(d=>`<tr><th scope="row">${d.name}</th><td>${fmt(d.seen)}</td><td>${fmt(d.correct)}</td><td>${percent(d.correct/d.seen)}</td></tr>`).join('');
  return `<h2 class="sectionTitle">Over time</h2><section class="panel history">
    ${points.length?`<div class="scaleBar">${scaleSwitch('y')}${scaleSwitch('x')}</div>
    <div id="historyChart"></div>
    <details><summary>Daily totals</summary><div class="dayTable"><table><thead><tr><th scope="col">Day</th><th scope="col">Answered</th><th scope="col">Correct</th><th scope="col">Accuracy that day</th></tr></thead><tbody>${rows}</tbody></table></div></details>`:
    '<div class="empty"><h3>Your graph starts with your next answer</h3><p>It will show how many questions you have answered and your recent accuracy.</p></div>'}
    </section>
    <p class="small muted explanation">Counts answers in practice and in the test library, including skips. Accuracy covers your latest ${accuracyWindow} answers at each moment, so ${accuracyWindow} correct in a row brings it to 100%.${h.before?` ${fmt(h.before)} earlier answers are not on the graph because their times were not saved.`:''}</p>`;
}
// Two charts share one time axis, because a count and a percentage need
// different scales.
function drawHistory(){
  const box=$('#historyChart');
  if(!box)return;
  const points=answerTimeline(state.history),last=points.at(-1);
  const now=Math.max(Date.now(),last.t),start=Math.min(state.history.start,now-minuteMs),span=now-start;
  const W=Math.max(260,box.clientWidth),left=48,right=W-10,tall=150,tops=[44,254],H=436;
  // The logarithmic time axis measures back from now, so recent answers get the
  // most room. Its unit is the time since the last answer, or a minute, so a
  // long break does not fill the axis with empty space.
  const unit=Math.min(span,Math.max(minuteMs,now-last.t));
  const back=age=>Math.log1p(age/unit)/Math.log1p(span/unit);
  const x=t=>logAxis.x?right-back(now-t)*(right-left):left+(t-start)/span*(right-left);
  const round=Array.from({length:7},(_,k)=>[1,2,5].map(n=>n*10**k)).flat();
  const step=round.find(n=>last.total/n<=4);
  // A logarithmic scale has no zero, so it starts at 1, the first answer.
  const most=logAxis.y?round.find(n=>n>=Math.max(10,last.total)):Math.ceil(last.total/step)*step;
  const marks=logAxis.y?round.filter(n=>n<=most&&(most<=100||Number.isInteger(Math.log10(n)))):Array.from({length:most/step+1},(_,i)=>i*step);
  const height=v=>logAxis.y?Math.log(v)/Math.log(most):v/most;
  // Logarithmic accuracy starts just below the lowest value so far. Zero has no
  // place on that scale, so once it occurs it gets its own line at the bottom.
  const lowest=points.reduce((n,p)=>Math.min(n,p.accuracy||1),1),zero=points.some(p=>!p.accuracy);
  const floor=[.5,.2,.1].find(n=>n<=lowest)||1/accuracyWindow,lift=zero?.16:0;
  const levels=!logAxis.y?[0,.5,1]:[...(zero?[0]:[]),floor,...(floor===.5?[.6,.7,.8,.9,1]:[.1,.2,.5,1]).filter(n=>n>floor)];
  const share=v=>!logAxis.y?v:v?lift+(1-lift)*(1-Math.log(v)/Math.log(floor)):0;
  const y=[v=>tops[0]+tall*(1-height(v)),v=>tops[1]+tall*(1-share(v))];
  // Values hold until the next answer. Answers that share a pixel become one
  // stroke from the lowest to the highest, so no peak is lost.
  const line=(key,scale,from)=>{
    let d=from,at=null,lo,hi,end;
    const flush=()=>{if(at!==null)d+=`${d?'H':'M'+at+' '+scale(end).toFixed(1)+'H'}${at}V${scale(lo).toFixed(1)}V${scale(hi).toFixed(1)}V${scale(end).toFixed(1)}`};
    for(const p of points){
      const px=Math.round(x(p.t)*2)/2,v=p[key];
      if(px!==at){flush();at=px;lo=hi=v}
      lo=Math.min(lo,v);hi=Math.max(hi,v);end=v;
    }
    flush();
    return d+`H${right}`;
  };
  const totals=line('total',y[0],logAxis.y?'':`M${left} ${y[0](0)}`),dense=points.length>W*2;
  // With thousands of answers, average each few pixels and shade the range.
  let accuracy='',range='';
  if(dense){
    const groups=new Map();
    for(const p of points){
      const px=Math.min(right,left+Math.round((x(p.t)-left)/6)*6),g=groups.get(px)||{lo:1,hi:0,sum:0,n:0};
      g.lo=Math.min(g.lo,p.accuracy);g.hi=Math.max(g.hi,p.accuracy);g.sum+=p.accuracy;g.n++;groups.set(px,g);
    }
    const all=[...groups],path=value=>all.map(([px,g])=>px+' '+y[1](value(g)).toFixed(1));
    accuracy='M'+path(g=>g.sum/g.n).join('L')+'H'+right;
    range='M'+[...path(g=>g.hi),...path(g=>g.lo).reverse()].join('L')+'Z';
  }else accuracy=line('accuracy',y[1],'');
  const grid=(i,values,label)=>values.map(v=>`<line class="grid" x1="${left}" x2="${right}" y1="${y[i](v)}" y2="${y[i](v)}"/><text x="${left-9}" y="${y[i](v)+4}" text-anchor="end">${label(v)}</text>`).join('');
  const day=1440*minuteMs,long=span>=6*day;
  const tick=span<day?timeOnly:!long?{...dayOnly,...timeOnly}:span<330*day?dayOnly:{month:'short',year:'numeric'};
  const startLabel=dateText(start,long?tick:{...dayOnly,...timeOnly});
  let labels;
  if(logAxis.x){
    const ages=[[1,'1 min'],[5,'5 min'],[15,'15 min'],[60,'1 hour'],[180,'3 hours'],[720,'12 hours'],[1440,'1 day'],[4320,'3 days'],[10080,'1 week'],[43200,'1 month'],[129600,'3 months'],[525600,'1 year'],[1576800,'3 years']];
    labels=[[right,'Now']];
    for(const [minutes,name] of ages){
      const at=x(now-minutes*minuteMs);
      if(minutes*minuteMs<span&&labels.at(-1)[0]-at>=(labels.length>1?96:72)&&at-left>=145)labels.push([at,name+' ago']);
    }
    labels.push([left,startLabel]);
  }else{
    const parts=Math.max(1,Math.min(W<560?2:4,Math.floor(span/minuteMs)));
    labels=Array.from({length:parts+1},(_,i)=>[left+(right-left)*i/parts,i===parts?'Now':i?dateText(start+span*i/parts,tick):startLabel]);
  }
  const ticks=labels.map(([at,label])=>`<line class="grid" x1="${at}" x2="${at}" y1="${tops[1]+tall}" y2="${tops[1]+tall+5}"/><text x="${at}" y="${tops[1]+tall+22}" text-anchor="${at===left?'start':at===right?'end':'middle'}">${label}</text>`).join('');
  const title=(i,name,value)=>`<text class="chartName" x="0" y="${tops[i]-23}">${name}</text><text class="chartValue" x="${right}" y="${tops[i]-21}" text-anchor="end">${value}</text>`;
  const recentName=points.length<accuracyWindow?'Accuracy so far':`Accuracy, latest ${accuracyWindow} answers`;
  box.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" tabindex="0" aria-label="${fmt(last.total)} questions answered since ${dateText(start,{...dayOnly,...timeOnly})}. ${recentName} is now ${percent(last.accuracy)}. Use the arrow keys to read each answer.">
    ${title(0,'Questions answered',fmt(last.total))}${title(1,recentName,percent(last.accuracy))}
    ${grid(0,marks,fmt)}${grid(1,levels,percent)}${ticks}
    ${logAxis.y?'':`<path class="wash" d="${totals}V${y[0](0)}H${left}Z"/>`}<path class="line totalLine" d="${totals}"/><path class="range" d="${range}"/><path class="line accuracyLine" d="${accuracy}"/>
    <g class="cursor" visibility="hidden"><line y1="${tops[0]}" y2="${tops[1]+tall}"/><circle class="totalDot" r="5"/><circle class="accuracyDot" r="5"/></g>
    </svg>${dense?'<p class="small muted">The accuracy line is an average, and the shaded area is the full range.</p>':''}<div class="chartTip" role="status" hidden></div>`;
  const svg=$('#historyChart svg'),cursor=svg.querySelector('.cursor'),tip=box.querySelector('.chartTip');
  let index=points.length;
  const show=i=>{
    index=Math.max(0,Math.min(points.length-1,i));
    const p=points[index],px=x(p.t);
    cursor.setAttribute('visibility','visible');
    cursor.querySelector('line').setAttribute('x1',px);cursor.querySelector('line').setAttribute('x2',px);
    [['.totalDot',y[0](p.total)],['.accuracyDot',y[1](p.accuracy)]].forEach(([dot,cy])=>{
      cursor.querySelector(dot).setAttribute('cx',px);cursor.querySelector(dot).setAttribute('cy',cy);
    });
    tip.innerHTML=`<span>${dateText(p.t,{...dayOnly,...timeOnly})}</span><div><i class="totalKey"></i><b>${fmt(p.total)}</b> answered</div><div><i class="accuracyKey"></i><b>${percent(p.accuracy)}</b> ${p.good} of ${p.of} correct</div>`;
    tip.hidden=false;
    tip.style.left=Math.max(0,px+14+tip.offsetWidth>W?px-14-tip.offsetWidth:px+14)+'px';
  };
  const hide=()=>{cursor.setAttribute('visibility','hidden');tip.hidden=true;index=points.length};
  const point=e=>{
    const px=e.clientX-svg.getBoundingClientRect().left;
    let a=0,b=points.length-1;
    while(a<b){const m=(a+b)>>1;if(x(points[m].t)<px)a=m+1;else b=m}
    if(a&&px-x(points[a-1].t)<x(points[a].t)-px)a--;
    // Show the last of several answers given in the same minute.
    while(a<points.length-1&&points[a+1].t===points[a].t)a++;
    show(a);
  };
  svg.addEventListener('pointermove',point);svg.addEventListener('pointerdown',point);
  svg.addEventListener('pointerleave',hide);svg.addEventListener('blur',hide);
  svg.addEventListener('keydown',e=>{
    const to={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:points.length-1}[e.key];
    if(to!==undefined){e.preventDefault();show(to)}
    else if(e.key==='Escape')hide();
  });
}
window.addEventListener('resize',drawHistory);
document.addEventListener('click',e=>{
  const {axis,scale}=e.target.closest('button')?.dataset||{};
  if(!scale)return;
  logAxis[axis]=scale==='log';
  try{localStorage.setItem(scaleKeys[axis],scale)}catch{/* The choice lasts until the page closes. */}
  document.querySelectorAll(`[data-axis="${axis}"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.scale===scale));
  drawHistory();
});
