// Combine two copies of the study record. `base` is the version both copies
// last shared, so a change made in only one place always wins, including a
// removal. When both changed the same entry, keep the one with more work in it.
const stable=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1)):v);
const same=(a,b)=>stable(a)===stable(b);
function choose(base,local,cloud,conflict){
  if(same(local,cloud)||same(cloud,base))return local;
  if(same(local,base)||local===undefined)return cloud;
  return cloud===undefined?local:conflict(local,cloud);
}
function mergeKeys(base={},local={},cloud={},conflict){
  const out={},own=(o,k)=>Object.hasOwn(o,k)?o[k]:undefined;
  for(const k of new Set([...Object.keys(local),...Object.keys(cloud)])){
    const value=choose(own(base,k),own(local,k),own(cloud,k),conflict);
    if(value!==undefined)out[k]=value;
  }
  return out;
}
function mergeStudy(base,local,cloud){
  const words=s=>Object.fromEntries((s.custom||[]).map(w=>[w.term.toLowerCase(),w]));
  const marks=s=>Object.fromEntries((s.pins||[]).map(t=>[t,true]));
  const sessions=s=>({round:s.round??null,parked:s.parked??null});
  const started=s=>!!s.parked||!!s.round?.questions.some(q=>q.pick!==null);
  const answers=r=>r.a.filter(x=>x!==null).length;
  const session=choose(sessions(base),sessions(local),sessions(cloud),(a,b)=>started(a)?a:b);
  return {
    v:1,
    mode:choose(base.mode,local.mode,cloud.mode,a=>a),
    rounds:choose(base.rounds,local.rounds,cloud.rounds,Math.max),
    custom:Object.values(mergeKeys(words(base),words(local),words(cloud),a=>a)),
    pins:Object.keys(mergeKeys(marks(base),marks(local),marks(cloud),a=>a)),
    stats:mergeKeys(base.stats,local.stats,cloud.stats,(a,b)=>b.seen>a.seen?b:a),
    // An opened but unanswered test never replaces one with answers.
    tests:mergeKeys(base.tests,local.tests,cloud.tests,(a,b)=>!answers(a)!==!answers(b)?(answers(a)?a:b):b.updated>a.updated?b:a),
    history:mergeHistory(base.history,local.history,cloud.history),
    replies:mergeReplies(base.replies,local.replies,cloud.replies),
    games:mergeGames(base.games,local.games,cloud.games),
    hunts:mergeHunts(base.hunts,local.hunts,cloud.hunts),
    ...session
  };
}
