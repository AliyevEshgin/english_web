
// The meaning of any answer choice, shown under it on a right-click or a long press.
// Folio's own meanings come first, then the notes below for grammar words,
// then WordNet in data/definitions.txt. Everything works offline.
let meanings='';
const grammarWords={
  a:'Used before a singular noun when it is not a particular one.',an:'The form of “a” used before a vowel sound.',the:'Used before a noun when both people know which one is meant.',
  i:'The person speaking, as the subject.',me:'The person speaking, as the object.',my:'Belonging to the speaker.',mine:'The one or ones belonging to the speaker.',myself:'Refers back to “I”.',
  you:'The person or people spoken to.',your:'Belonging to the person spoken to.',yours:'The one or ones belonging to the person spoken to.',yourself:'Refers back to “you”, for one person.',yourselves:'Refers back to “you”, for more than one person.',
  he:'A male person already mentioned, as the subject.',him:'A male person already mentioned, as the object.',his:'Belonging to him.',himself:'Refers back to “he”.',
  she:'A female person already mentioned, as the subject.',her:'A female person already mentioned, as the object, or belonging to her.',hers:'The one or ones belonging to her.',herself:'Refers back to “she”.',
  it:'A thing, animal or idea already mentioned.',its:'Belonging to it.',"it's":'Short for “it is” or “it has”.',itself:'Refers back to “it”.',
  we:'The speaker and others, as the subject.',us:'The speaker and others, as the object.',our:'Belonging to us.',ours:'The one or ones belonging to us.',ourselves:'Refers back to “we”.',
  they:'People or things already mentioned, as the subject.',them:'People or things already mentioned, as the object.',their:'Belonging to them.',theirs:'The one or ones belonging to them.',themselves:'Refers back to “they”.',
  one:'A single person or thing, or people in general.',ones:'Used in place of a plural noun already mentioned.',oneself:'Refers back to “one”, meaning people in general.',
  this:'The one that is near, or that is being mentioned now.',that:'The one that is farther away or already mentioned. It also joins a clause to the rest of a sentence.',these:'The plural of “this”.',those:'The plural of “that”.',
  who:'Asks about a person, or adds information about one.',whom:'The object form of “who”.',whose:'Belonging to whom, or belonging to the person or thing just mentioned.',which:'Asks about a choice, or adds information about a thing.',what:'Asks about a thing, or means “the thing that”.',
  when:'At what time, or at the time that.',where:'In what place, or in the place that.',why:'For what reason.',how:'In what way, or to what degree.',
  whoever:'Any person who.',whomever:'The object form of “whoever”.',whichever:'Any one that.',whatever:'Anything that, or no matter what.',whenever:'Every time that, or at any time.',wherever:'In any place that.',however:'But, or no matter how.',whether:'Introduces two possibilities, like “if”.',whereby:'By which, or because of which.',
  someone:'A person who is not named.',somebody:'A person who is not named.',something:'A thing that is not named.',somewhere:'In a place that is not named.',anyone:'Any person. Common in questions and negatives.',anybody:'Any person. Common in questions and negatives.',anything:'Any thing. Common in questions and negatives.',anywhere:'In any place. Common in questions and negatives.',
  everyone:'All the people.',everybody:'All the people.',everything:'All things.',everywhere:'In all places.','no one':'Not any person.',nobody:'Not any person.',nothing:'Not any thing.',nowhere:'Not in any place.',none:'Not one, or not any.',
  some:'An amount or number that is not exact.',any:'One, some or all, no matter which. Common in questions and negatives.',no:'Not any.',not:'Makes a word or sentence negative.',
  each:'Every one, thought of separately.',every:'All the members of a group, one by one.',all:'The whole of something, or every one.',both:'The two together.',either:'One or the other of two.',neither:'Not one and not the other of two.',other:'Different from the one mentioned.',another:'One more, or a different one.',others:'Other people or things.','the other':'The second of two.','the others':'The rest of a group.','each other':'Each one does the same to the other.','one another':'Each one does the same to the others.',
  many:'A large number of. Used with things you can count.',much:'A large amount of. Used with things you cannot count.',more:'A larger number or amount of.',most:'The largest number or amount of, or nearly all.',few:'Not many. Used with things you can count.','a few':'Some, but a small number. Used with things you can count.',little:'Not much, or small in size. As an amount, it is used with things you cannot count.','a little':'Some, but a small amount. Used with things you cannot count.',less:'A smaller amount of.',least:'The smallest amount of.',fewer:'A smaller number of. Used with things you can count.',several:'More than two, but not many.',enough:'As much or as many as needed.','a lot of':'A large number or amount of.','lots of':'A large number or amount of.','plenty of':'More than enough of.','a great deal of':'A large amount of. Used with things you cannot count.','a number of':'Several.','any of':'One or more from a group, no matter which.','most of':'The larger part of a group or thing.',
  such:'Of this kind, or used to make a description stronger.','such a':'Used before a noun to make a description stronger.',so:'To a high degree, or for this reason.',too:'More than is wanted, or also.',very:'To a high degree.',as:'While, because, or in the same way that.',than:'Introduces the second part of a comparison.',like:'Similar to. As a verb, to enjoy something.','such as':'For example.',
  and:'Adds one thing to another.',or:'Gives another possibility.',nor:'And not. Used after “neither” or another negative.',but:'Introduces something different or surprising. It can also mean “except”.',yet:'Up to now, or but.',still:'Continuing until now, or even so.',also:'In addition.',
  if:'On the condition that, or whether.',unless:'Except if.',because:'For the reason that.','because of':'By reason of. A noun follows it.',since:'From a time in the past until now, or because.',although:'In spite of the fact that. A clause follows it.',though:'In spite of the fact that, or however.','even though':'In spite of the fact that. It is stronger than “although”.','even if':'Whether or not something happens.',despite:'Without being stopped by. A noun or an -ing form follows it.','in spite of':'Without being stopped by. A noun or an -ing form follows it.',while:'During the time that, or although.','the minute':'As soon as.','the moment':'As soon as.','ever since':'From that time until now.','hardly when':'Shows that one thing happened immediately after another.','scarcely when':'Shows that one thing happened immediately after another.',whilst:'A more formal word for “while”.',lest:'To avoid the risk that something happens.',notwithstanding:'In spite of.','as much as':'The same amount as.','as many as':'The same number as.','as far as':'To the same place or degree as.','such that':'To the degree that.','so as to':'For the purpose of.','whether or not':'If something is true or not true.','other than':'Except.',whereas:'But, when comparing two facts.',until:'Up to the time that.',till:'Up to the time that.',before:'Earlier than.',after:'Later than.',once:'One time, or as soon as.','as soon as':'Immediately after.','as long as':'On the condition that, or for the whole time that.','so long as':'On the condition that.','provided that':'Only if.',provided:'Only if, or gave something that was needed.','so that':'With the purpose or result that.','in order to':'For the purpose of doing something.','in order that':'With the purpose that.','as if':'In a way that suggests something is true.','as though':'In a way that suggests something is true.','by the time':'Not later than the moment when.','in case':'Because something might happen.','now that':'Because something is true now.','rather than':'Instead of.','as well as':'And also.','due to':'Caused by.','owing to':'Because of.','thanks to':'Because of, usually for something good.','instead of':'In place of.','according to':'As stated by, or following a rule.','apart from':'Except for, or in addition to.','as for':'Used to begin talking about a person or subject.','but for':'If something had not existed or happened.','as to':'About.','not only':'Introduces the first of two facts. “But also” often introduces the second.','but also':'Introduces the second fact after “not only”.','no sooner':'Shows that one thing happened immediately after another. “Than” follows later.','no longer':'Not any more.','no matter':'It makes no difference.',otherwise:'If not, or in a different way.',therefore:'For that reason.',moreover:'In addition.',furthermore:'In addition.',nevertheless:'In spite of that.',nonetheless:'In spite of that.',besides:'In addition to.',
  at:'Shows an exact place or time.',by:'Near, not later than, or showing who or what does something.',for:'Shows a purpose, a length of time or who receives something.',from:'Shows where something starts.',in:'Inside, or during a period of time.',into:'Moving to the inside of.',of:'Shows that something belongs to or is part of something.',off:'Away from, or no longer on.',on:'Touching the surface of, or shows a day or date.',onto:'Moving to a position on.','on to':'Forward to the next place or subject.',out:'Away from the inside.','out of':'From the inside of, or because of.',over:'Above, across or more than.',under:'Below, or less than.',to:'Shows a direction or who receives something. Before a verb, it makes the infinitive.',with:'Together with, or using.',without:'Not having or not using.',within:'Inside, or before the end of a period.',about:'On the subject of, or approximately.',above:'Higher than.',below:'Lower than.',across:'From one side to the other.',against:'Opposed to, or touching.',along:'From one end toward the other.',among:'In the middle of three or more.',between:'In the space or time separating two things.',around:'On every side of, or approximately.',behind:'At the back of.',beside:'Next to.',beyond:'On the far side of, or more than.',down:'Toward a lower place.',during:'At some point in, or all through, a period of time.',except:'Not including.',near:'Close to.',through:'From one side to the other, or from beginning to end.',throughout:'In every part of, or during the whole of.',toward:'In the direction of.',towards:'In the direction of.',up:'Toward a higher place.',upon:'A more formal word for “on”.',via:'By way of.',
  there:'In that place. “There is” shows that something exists.',here:'In this place.',then:'At that time, or next.',never:'At no time.',ever:'At any time.',already:'Before now, or sooner than expected.',just:'A short time ago, or only.',
  be:'To exist, or to have a quality. It also helps to form continuous and passive verbs.',am:'The form of “be” used with “I”.',is:'The form of “be” used with he, she, it and singular nouns.',are:'The form of “be” used with you, we, they and plural nouns.',was:'The past form of “be” used with I, he, she and it.',were:'The past form of “be” used with you, we and they, and in unreal conditions.',been:'The past participle of “be”, used after “have”.',being:'The -ing form of “be”.',
  do:'To perform an action. It also helps to form questions and negatives.',does:'The form of “do” used with he, she and it.',did:'The past form of “do”.',
  have:'To own or hold something. It also helps to form perfect tenses.',has:'The form of “have” used with he, she and it.',had:'The past form of “have”.',having:'The -ing form of “have”.',
  will:'Shows the future or a decision made now.',would:'Shows an imagined result, a polite request or a past habit.',shall:'Shows the future or an offer, mostly with “I” and “we”.',should:'Shows advice or what is expected.',can:'Is able to, or is allowed to.',cannot:'Is not able to, or is not allowed to.',could:'Was able to, or shows a possibility or a polite request.',may:'Shows possibility or permission.',might:'Shows a weaker possibility.',must:'Shows a strong need or a conclusion you are sure of.',ought:'Shows advice or duty. “To” follows it.',need:'To require something.',
  'have to':'Must, because a rule or situation requires it.','has to':'Must, because a rule or situation requires it.','had to':'It was necessary to.','used to':'Shows a past habit that has stopped. After “be” or “get”, it means “accustomed to”.','had better':'Shows strong advice.','would rather':'Would prefer to.','be able to':'Can.','ought to':'Shows advice or duty.','would like':'A polite way to say “want”.'
};
// Plain meanings of very common words, whose dictionary entries are hard to read.
// A slash separates two meanings.
const plainWords={
  v:'accept=To say yes to something that is offered|achieve=To succeed in doing something after effort|add=To put one thing together with another|agree=To have the same opinion / To say yes to a request|allow=To let someone do something|answer=To say or write something back|appear=To start to be seen / To seem|apply=To ask for something formally, such as a job / To put something to use|arrive=To reach a place|ask=To say something as a question / To request something|attend=To go to an event or a place regularly|avoid=To stay away from something, or not do it|become=To start to be|begin=To start|believe=To think that something is true|belong=To be owned by someone / To be a member or part of something|break=To separate into pieces / To stop working, or make something stop working|bring=To take something or someone with you to a place|build=To make something by putting parts together|buy=To get something by paying for it|call=To phone someone / To give a name to someone or something|carry=To hold something and take it somewhere|catch=To take hold of something that is moving / To get on a bus or train, or to get an illness|cause=To make something happen|change=To become different, or to make something different|check=To make sure that something is correct or safe|choose=To decide which one you want|clean=To remove the dirt from something|close=To shut something|come=To move toward the speaker, or to arrive|complain=To say that you are not happy about something|complete=To finish something|consider=To think about something carefully|contain=To have something inside|continue=To keep doing something, or to keep happening|cook=To prepare food by heating it|cost=To have a price of|create=To make something new|cry=To have tears coming from your eyes / To shout|cut=To divide something with a knife or a sharp tool|decide=To choose after thinking|depend=To need someone or something, or to change according to it|describe=To say what someone or something is like|destroy=To damage something so badly that it cannot be used|develop=To grow or change into something bigger or more advanced|die=To stop living|discover=To find something for the first time|discuss=To talk about something with other people|draw=To make a picture with a pen or pencil / To pull|drink=To take liquid into your mouth and swallow it|drive=To control a car or another vehicle|eat=To put food in your mouth and swallow it|enjoy=To get pleasure from something|enter=To go into a place|exist=To be real or present|expect=To think that something will happen|explain=To make something clear by giving details or reasons|fail=Not to succeed|fall=To drop down from a higher place / To become lower|feel=To have an emotion or a physical sensation|fight=To use force or argue against someone|fill=To make something full|find=To discover something, by chance or by looking|finish=To come to the end of something|fly=To move through the air|follow=To go or come after someone or something / To do what a rule or advice says|forget=Not to remember|get=To receive or obtain something / To become|give=To let someone have something|go=To move or travel to a place / To leave|grow=To become bigger or older / To make plants develop|happen=To take place|hate=To dislike something very much|hear=To notice a sound with your ears|help=To make something easier for someone|hide=To put something where it cannot be seen|hit=To touch something quickly and with force|hold=To have something in your hands / To make an event take place|hope=To want something to happen and think that it is possible|improve=To become better, or to make something better|increase=To become larger, or to make something larger|inform=To tell someone about something, often formally|invite=To ask someone to come to an event|join=To become a member of something / To connect things|jump=To push yourself off the ground with your legs|keep=To continue to have something / To continue doing something|kill=To make a person or animal die|know=To have information in your mind / To be familiar with someone|lay=To put something down carefully on a surface|lead=To show the way, or to be in charge|learn=To get knowledge or a skill|leave=To go away from a place or person / To let something stay where it is|lend=To give something to someone for a short time|let=To allow someone to do something|lie=To be in a flat position / To say something that you know is not true|like=To enjoy something, or to think it is good|listen=To pay attention to a sound|live=To have your home in a place / To be alive|look=To turn your eyes toward something / To seem|lose=To no longer have something, or not be able to find it / Not to win|love=To like someone or something very much|make=To create something / To cause something to happen|manage=To succeed in doing something difficult / To be in charge of something|marry=To become someone’s husband or wife|mean=To have a particular meaning / To intend|meet=To come together with someone, or see them for the first time|miss=To feel sad because someone is not there / Not to catch, reach or notice something|move=To go to a different place or position|offer=To say that you will give or do something if someone wants it|open=To make something not closed, or to become not closed|order=To ask for food or goods / To tell someone that they must do something|own=To have something that belongs to you|paint=To cover something with color, or to make a picture with it|pass=To go past something / To succeed in an exam|pay=To give money for something|plan=To decide what you will do in the future|play=To take part in a game, or do something for fun / To make music on an instrument|prefer=To like one thing more than another|prepare=To make something or someone ready|prevent=To stop something from happening|produce=To make or grow something|promise=To say that you will certainly do something|protect=To keep someone or something safe|provide=To give something that is needed|publish=To make a book, article or information available to people|pull=To move something toward you|push=To move something away from you with force|put=To move something to a place|reach=To arrive at a place, or get to a level|read=To look at words and understand them|realize=To start to understand or notice something|receive=To get something that is given or sent|refuse=To say that you will not do something|remain=To stay, or to continue to be|remember=To keep something in your mind, or bring it back|repair=To fix something that is broken|report=To give information about something that happened|rest=To relax after activity|return=To come or go back / To give something back|ride=To travel on a horse or a bicycle|ring=To make the sound of a bell / To phone someone|rise=To go up, or to increase|run=To move fast on your feet / To manage a business|save=To keep something for later / To rescue someone from danger|say=To speak words|see=To notice something with your eyes / To understand|seem=To give the impression of being|sell=To give something in exchange for money|send=To make something go to another place or person|set=To put something in a position / To arrange or decide something|shake=To move quickly from side to side or up and down|shine=To give out light|show=To let someone see something, or to make something clear|sing=To make music with your voice|sit=To rest on a chair or another surface|sleep=To rest with your eyes closed and your mind not active|smell=To notice something with your nose, or to have a smell|speak=To say words, or to use a language|spend=To use money or time|stand=To be on your feet / To accept something unpleasant|start=To begin|stay=To continue to be in a place or a state|steal=To take something that belongs to someone else|stick=To become fixed to something / To push something pointed into something|stop=To end, or to make something end|study=To spend time learning about something|succeed=To do what you were trying to do|suggest=To give an idea for others to think about|suppose=To think that something is probably true|swim=To move through water with your arms and legs|take=To get hold of something, or carry it with you / To need an amount of time|talk=To speak with someone|taste=To have a flavor, or to try a little food|teach=To help someone learn|tell=To give someone information / To order someone|think=To use your mind / To have an opinion|throw=To send something through the air with your hand|touch=To put your hand on something|train=To teach or learn a skill through practice|travel=To go from one place to another|try=To make an effort to do something / To test something|turn=To change direction, or to move around a center|understand=To know the meaning of something, or how it works|use=To do something with a tool, object or method|visit=To go to see a person or a place|wait=To stay until something happens|wake=To stop sleeping, or to make someone stop sleeping|walk=To move on foot|want=To wish to have or do something|wash=To clean something with water|watch=To look at something for a time|wear=To have clothes on your body|win=To be the best in a game, a race or an election|wish=To want something that is not true or not likely|wonder=To want to know something, or to be surprised by it|work=To do a job / To operate as it should|worry=To keep thinking about problems|write=To make words on paper or on a screen',
  a:'bad=Not good, or unpleasant|big=Large in size|careful=Giving attention to avoid a mistake or danger|cheap=Costing little money|clear=Easy to see, hear or understand|close=Near / Knowing and liking each other well|easy=Not difficult|far=A long way away|fast=Moving or happening quickly|good=Of high quality, or pleasant / Kind or well-behaved|great=Very good / Very large|happy=Feeling pleased|hard=Not soft / Difficult|high=A long way above the ground / Greater than usual|important=Having a lot of value or effect|kind=Friendly and helpful to others|large=Big|late=After the expected time / Near the end of a period|lazy=Not wanting to work or make an effort|long=Of great length / Lasting for a lot of time|new=Recently made, or not known before|nice=Pleasant or kind|old=Having lived or existed for a long time|quick=Taking little time|sad=Not happy|short=Not long / Not tall|shy=Nervous with other people|small=Little in size|strong=Having a lot of power|useful=Helping you to do something|young=Not old'
};
const plainSenses={};
for(const [pos,words] of Object.entries(plainWords))for(const item of words.split('|')){
  const [word,text]=item.split('=');
  (plainSenses[word]??={})[pos]=text.split(' / ');
}
// Base form, past form and past participle. Verbs that never change need no rule.
const irregular={};
const irregularNouns={men:'man',women:'woman',children:'child',feet:'foot',teeth:'tooth',mice:'mouse',geese:'goose',lives:'life',wives:'wife',knives:'knife',leaves:'leaf',wolves:'wolf',shelves:'shelf',halves:'half',loaves:'loaf',thieves:'thief',criteria:'criterion',phenomena:'phenomenon',analyses:'analysis',crises:'crisis',hypotheses:'hypothesis'};
const irregularAdjectives={better:'good',best:'good',worse:'bad',worst:'bad',further:'far',farther:'far',furthest:'far',farthest:'far'};
for(const line of ('be was/were been,arise arose arisen,awake awoke awoken,bear bore borne/born,beat beat beaten,become became become,begin began begun,bend bent bent,bet bet bet,bind bound bound,bite bit bitten,bleed bled bled,blow blew blown,break broke broken,breed bred bred,bring brought brought,broadcast broadcast broadcast,build built built,burn burnt/burned burnt/burned,burst burst burst,buy bought bought,cast cast cast,catch caught caught,choose chose chosen,cling clung clung,come came come,cost cost cost,creep crept crept,cut cut cut,deal dealt dealt,dig dug dug,do did done,draw drew drawn,dream dreamt/dreamed dreamt/dreamed,drink drank drunk,drive drove driven,eat ate eaten,fall fell fallen,feed fed fed,feel felt felt,fight fought fought,find found found,flee fled fled,fly flew flown,forbid forbade forbidden,foresee foresaw foreseen,forget forgot forgotten,forgive forgave forgiven,freeze froze frozen,get got got/gotten,give gave given,go went gone,grind ground ground,grow grew grown,hang hung/hanged hung/hanged,have had had,hear heard heard,hide hid hidden,hit hit hit,hold held held,hurt hurt hurt,keep kept kept,kneel knelt knelt,know knew known,lay laid laid,lead led led,lean leant/leaned leant/leaned,leap leapt/leaped leapt/leaped,learn learnt/learned learnt/learned,leave left left,lend lent lent,let let let,lie lay lain,light lit lit,lose lost lost,make made made,mean meant meant,meet met met,mislead misled misled,mistake mistook mistaken,misunderstand misunderstood misunderstood,overcome overcame overcome,overtake overtook overtaken,overthrow overthrew overthrown,pay paid paid,prove proved proven/proved,put put put,quit quit quit,read read read,ride rode ridden,ring rang rung,rise rose risen,run ran run,say said said,see saw seen,seek sought sought,sell sold sold,send sent sent,set set set,sew sewed sewn,shake shook shaken,shed shed shed,shine shone shone,shoot shot shot,show showed shown,shrink shrank shrunk,shut shut shut,sing sang sung,sink sank sunk,sit sat sat,sleep slept slept,slide slid slid,smell smelt/smelled smelt/smelled,speak spoke spoken,speed sped sped,spell spelt/spelled spelt/spelled,spend spent spent,spill spilt/spilled spilt/spilled,spin spun spun,split split split,spoil spoilt/spoiled spoilt/spoiled,spread spread spread,spring sprang sprung,stand stood stood,steal stole stolen,stick stuck stuck,sting stung stung,strike struck struck,strive strove striven,swear swore sworn,sweep swept swept,swell swelled swollen,swim swam swum,swing swung swung,take took taken,teach taught taught,tear tore torn,tell told told,think thought thought,throw threw thrown,undergo underwent undergone,understand understood understood,undertake undertook undertaken,upset upset upset,wake woke woken,wear wore worn,weave wove woven,weep wept wept,win won won,wind wound wound,withdraw withdrew withdrawn,withhold withheld withheld,withstand withstood withstood,write wrote written').split(',')){
  const [verb,past,participle]=line.split(' ');
  for(const [forms,key] of [[past,'past'],[participle,'pp']])for(const f of forms.split('/')){
    const at=(irregular[f]??=[]),same=at.find(x=>x.base===verb);
    if(same)same[key]=true;else at.push({base:verb,[key]:true});
  }
}
async function loadMeanings(){
  try{
    const bytes=Uint8Array.from(atob(dictionary),c=>c.charCodeAt(0));
    meanings='\n'+await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }catch{/* Older browsers show Folio's own meanings only. */}
}
const partNames={n:'noun',v:'verb',a:'adjective',r:'adverb'};
function inDictionary(word){
  // The dictionary often has only rare meanings under a British spelling.
  let best=[];
  for(const w of new Set([word,word.replace('our','or'),word.replace(/([iy])s(e|ing|ation)$/,'$1z$2')])){
    const at=meanings.indexOf('\n'+w+'\t');
    if(at<0)continue;
    const senses=meanings.slice(at+w.length+2,meanings.indexOf('\n',at+1)).split('|').map(x=>{
      const [,pos,count,text]=x.match(/^(.)(\d+):(.*)$/);
      return {pos,count:Number(count),text};
    });
    const plain=Object.hasOwn(plainSenses,w)?plainSenses[w]:{};
    // A plain meaning replaces the dictionary's for the same part of speech.
    const found=senses.flatMap((s,i)=>!plain[s.pos]?[s]:senses.findIndex(x=>x.pos===s.pos)===i?plain[s.pos].map(text=>({...s,text})):[]);
    if(!best.length||found[0].count>best[0].count)best=found;
  }
  return best;
}
const isVerb=w=>w==='be'||w==='have'||w==='do'||inDictionary(w).some(s=>s.pos==='v');
// The verbs a form can come from, such as stopped → stop.
function verbBases(word){
  const found=(Object.hasOwn(irregular,word)?irregular[word]:[]).map(x=>({...x}));
  const [,prefix,known]=word.match(/^(over|under|out|re|mis|un|fore)(.+)$/)||[];
  if(!found.length&&known&&Object.hasOwn(irregular,known))found.push(...irregular[known].map(x=>({...x,base:prefix+x.base})).filter(x=>isVerb(x.base)));
  const add=(stems,form)=>{const base=stems.find(isVerb);if(base&&!found.some(x=>x.base===base))found.push({base,...form})};
  const stems=end=>{
    const cut=word.slice(0,-end);
    if(cut.length<2)return [];
    // A short verb doubles its last letter, so hoping comes from hope and hopping from hop.
    if(/[^aeiou][aeiou][^aeiouwxy]$/.test(cut))return [cut+'e',cut];
    return [...(/([^aeiouslz])\1$/.test(cut)?[cut.slice(0,-1)]:[]),...(/[^aeiou](at|iv|uc|us|as|os|is|ag|ng|rs|ns|bl|pl|tl|dl|gl|fl|iz|yz|ur|ir)$|[cvu]$/.test(cut)?[cut+'e',cut]:[cut,cut+'e']),...(/([slz])\1$/.test(cut)?[cut.slice(0,-1)]:[])];
  };
  if(word.length>3){
    if(word.endsWith('ied'))add([word.slice(0,-3)+'y',word.slice(0,-1)],{past:true,pp:true});
    else if(word.endsWith('ed')&&!found.length)add(stems(2),{past:true,pp:true});
    if(word.endsWith('ying'))add([word.slice(0,-3),word.slice(0,-4)+'ie'],{ing:true});
    else if(word.endsWith('ing'))add(stems(3),{ing:true});
    if(word.endsWith('ies'))add([word.slice(0,-3)+'y',word.slice(0,-1)],{s:true});
    else if(word.endsWith('s')&&!word.endsWith('ss'))add([word.slice(0,-1),...(word.endsWith('es')?[word.slice(0,-2)]:[])],{s:true});
  }
  return found;
}
function otherBases(word){
  const out=[],add=(stems,pos,label)=>{
    const base=stems.find(b=>b.length>1&&inDictionary(b).some(s=>s.pos===pos));
    if(base)out.push({base,pos,label});
  };
  if(Object.hasOwn(irregularNouns,word))add([irregularNouns[word]],'n','Plural of');
  else if(word.length>3&&/[^s]s$/.test(word))add([word.slice(0,-1),...(word.endsWith('ies')?[word.slice(0,-3)+'y']:[]),...(word.endsWith('es')?[word.slice(0,-2)]:[])],'n','Plural of');
  if(Object.hasOwn(irregularAdjectives,word))add([irregularAdjectives[word]],'a',/st$/.test(word)?'Superlative of':'Comparative of');
  for(const [end,label] of [['er','Comparative of'],['est','Superlative of']])if(word.length>4&&word.endsWith(end)){
    const cut=word.slice(0,-end.length);
    add([...(cut.endsWith('i')?[cut.slice(0,-1)+'y']:[]),...(/([^aeiou])\1$/.test(cut)?[cut.slice(0,-1)]:[]),cut,cut+'e'],'a',label);
  }
  if(word.length>5&&word.endsWith('ly')&&!inDictionary(word).length){
    const cut=word.slice(0,-2);
    add([cut,...(cut.endsWith('i')?[cut.slice(0,-1)+'y']:[]),cut+'e',cut+'le',...(cut.endsWith('al')?[cut.slice(0,-2)]:[])],'a','Adverb from');
  }
  return out;
}
const formLabel=f=>f.ing?'-ing form of':f.s?'He, she or it form of':f.past&&f.pp?'Past form of':f.past?'Past simple of':'Past participle of';
const own=term=>list().find(w=>w.term.toLowerCase()===term)||null;
// Folio's meaning of a word or phrase, or null.
function folioMeaning(term){
  const w=own(term);
  if(w)return w.senses.slice(0,3).map(s=>({pos:s.pos,text:s.meaning}));
  const key=Object.keys(gloss).find(k=>k.toLowerCase()===term);
  return key?[{pos:'',text:gloss[key]}]:null;
}
// Leave out rare meanings of a word that has frequent ones.
const named=senses=>senses.filter(s=>(s.count+1)*25>=senses[0].count+1).slice(0,3).map(s=>({pos:partNames[s.pos],text:s.text.charAt(0).toUpperCase()+s.text.slice(1)}));
function verbMeaning(base){
  if(['be','do','have','need'].includes(base))return [{pos:'verb',text:grammarWords[base]}];
  const ours=own(base)?.senses.filter(s=>/verb/.test(s.pos)&&!/adverb/.test(s.pos));
  return ours?.length?ours.slice(0,2).map(s=>({pos:s.pos,text:s.meaning})):named(inDictionary(base).filter(s=>s.pos==='v').slice(0,2));
}
// One word or fixed phrase: {head, note, senses}, or null when nothing fits.
function entryFor(term,verbOnly=false){
  if(!verbOnly){
    const ours=folioMeaning(term);
    if(ours)return {head:term,senses:ours};
    if(Object.hasOwn(grammarWords,term))return {head:term,senses:[{pos:'',text:grammarWords[term]}]};
  }
  const [first,...rest]=term.split(' '),tail=rest.length?' '+rest.join(' '):'';
  // Compare the word itself with what it may be a form of, and show the more common one.
  const direct=inDictionary(term).filter(s=>!verbOnly||s.pos==='v'),options=[];
  const weigh=senses=>Math.max(-1,...senses.map(s=>s.count));
  if(direct.length)options.push({weight:weigh(direct),head:term,senses:named(direct)});
  for(const f of verbBases(first)){
    const base=f.base+tail,ours=folioMeaning(base);
    if(base===term)continue;
    const dictionarySenses=inDictionary(base).filter(s=>s.pos==='v');
    if(!ours&&!dictionarySenses.length&&!(f.base===base&&Object.hasOwn(grammarWords,base)))continue;
    options.push({weight:weigh(dictionarySenses)+(Object.hasOwn(irregular,first)?1:.5),head:term,note:formLabel(f)+' “'+base+'”',senses:tail&&ours?ours:verbMeaning(base)});
  }
  if(!verbOnly&&!tail)for(const {base,pos,label} of otherBases(first)){
    const senses=inDictionary(base).filter(s=>s.pos===pos);
    options.push({weight:weigh(senses)+.6,head:term,note:label+' “'+base+'”',senses:folioMeaning(base)||named(senses)});
  }
  if(!options.length)return null;
  options.sort((a,b)=>b.weight-a.weight);
  // A second reading helps when both are in real use, as with left or found.
  const [best,next]=options;
  if(next&&next.weight>=1&&next.weight*8>=best.weight)best.also=next;
  return best;
}
const subjects=new Set('i you he she it we they who'.split(' '));
const between=new Set('not never just already always ever still also probably hardly only yet'.split(' '));
const beForms=new Set('am is are was were'.split(' '));
const modals=new Set('will would shall should can could may might must'.split(' '));
const tenseNotes={
  'present simple':'For facts, habits and timetables.','past simple':'For a finished action or situation in the past.',
  'present continuous':'For something happening now, or arranged for the future.','past continuous':'For something in progress at a past time.',
  'present perfect':'For something in the past that matters now, or that continues until now.','past perfect':'For something that happened before another past event.',
  'present perfect continuous':'For an activity that began in the past and continues, or has just stopped.','past perfect continuous':'For an activity that was in progress until a point in the past.',
  'future simple':'For a prediction, a promise or a decision made now.','future continuous':'For something that will be in progress at a future time.','future perfect':'For something that will be finished before a future time.','future perfect continuous':'For an activity that will have lasted until a future time.',
  'future with “going to”':'For a plan, or a prediction based on what you see now.','past with “going to”':'For something that was planned or expected.'
};
const modalNotes={
  would:['For an imagined result, a polite request or a past habit.','For an imagined result in the past.'],should:['For advice or what is expected.','For something that was right to do but may not have happened.'],
  could:['For past ability, possibility or a polite request.','For something that was possible in the past.'],can:['For ability, permission or possibility.','For a past possibility, mostly in questions and negatives.'],
  may:['For possibility or permission.','For something that possibly happened.'],might:['For a weaker possibility.','For something that possibly happened.'],
  must:['For a strong need, or a conclusion you are sure of.','For a conclusion you are sure of about the past.'],'ought to':['For advice or duty.','For something that was right to do but may not have happened.'],
  need:['For something necessary, mostly in negatives.','In the negative, for something that was done but was not necessary.'],'used to':['For a past habit or situation that has stopped.',''],'had better':['For strong advice.',''],'would rather':['For what someone would prefer.','For what someone wishes had happened.'],
  'have to':['For something required.','For something that has to be true.']
};
function expand(text){
  return text.toLowerCase().replace(/[’‘]/g,"'").replace(/\s+(?=n't|'(?:s|d|ll|ve|re|m)\b)/g,'').replace(/\bcan't\b/g,'can not').replace(/\bcannot\b/g,'can not').replace(/\bwon't\b/g,'will not').replace(/\bshan't\b/g,'shall not').replace(/n't\b/g,' not').replace(/'ll\b/g,' will').replace(/'ve\b/g,' have').replace(/'re\b/g,' are').replace(/\bi'm\b/g,'i am');
}
// Name the tense of a complete verb form such as “had been going”, or return null.
function verbForm(text){
  let words=expand(text).replace(/[.?!,]+$/,'').split(/\s+/).filter(Boolean);
  const negative=words.includes('not');
  words=words.filter(w=>!between.has(w));
  if(subjects.has(words[0]))words.shift();
  if(subjects.has(words[1])&&(beForms.has(words[0])||modals.has(words[0])||['do','does','did','have','has','had'].includes(words[0])))words.splice(1,1);
  if(words.length<2)return null;
  if(words[0]==="'d")words[0]=words[1]==='better'?'had':(verbBases(words[1])[0]?.pp&&!isVerb(words[1])?'had':'would');
  const starts=(...x)=>x.every((w,i)=>words[i]===w);
  const is=(word,kind)=>word!==undefined&&(kind==='base'?isVerb(word):verbBases(word).some(f=>f[kind]));
  let i=0,modal='',time='',perfect=false,continuous=false,passive=false,main='',need='';
  if(starts('ought','to')||starts('used','to')||starts('had','better')||starts('would','rather')||((starts('have','to')||starts('has','to')||starts('had','to'))&&words.length>2)){
    modal=/^(have|has|had) to$/.test(words[0]+' '+words[1])?'have to':words[0]+' '+words[1];i=2;need='base';
  }else if(modals.has(words[0])||(words[0]==='need'&&(negative||words[1]==='have'))){modal=words[0];i=1;need='base'}
  else if(words[0]==='to'){modal='to';i=1;need='base'}
  else if(['do','does','did'].includes(words[0])){time=words[0]==='did'?'past':'present';i=1;need='base'}
  else if(['have','has','had'].includes(words[0])){time=words[0]==='had'?'past':'present';perfect=true;i=1;need='pp'}
  else if(words[0]==='having'){time='having';perfect=true;i=1;need='pp'}
  else if(beForms.has(words[0])){
    time=['was','were'].includes(words[0])?'past':'present';i=1;need='be';
    if(words[1]==='going'&&words[2]==='to'&&words[3]){time+=' going';i=3;need='base'}
  }else if(words[0]==='being'){time='being';i=1;need='be'}
  else return null;
  const auxiliary=i;
  if(need==='base'&&words[i]==='have'&&i+1<words.length&&is(words[i+1],'pp')){perfect=true;i++;need='pp'}
  if((need==='base'&&words[i]==='be'||need==='pp'&&words[i]==='been')&&words[i+1]&&(is(words[i+1],'ing')||is(words[i+1],'pp'))){i++;need='be'}
  if(need==='be'){
    if(words[i]==='being'&&is(words[i+1],'pp')){continuous=true;passive=true;i++}
    else if(is(words[i],'ing')&&time!=='being')continuous=true;
    else if(is(words[i],'pp'))passive=true;
    else return null;
  }else if(!is(words[i],need))return null;
  main=words[i];
  const base=need==='base'?main:need==='be'&&continuous&&!passive?verbBases(main).find(f=>f.ing).base:verbBases(main).find(f=>f.pp).base;
  const rest=words.slice(i+1);
  const shape=(perfect?' perfect':'')+(continuous?' continuous':'');
  let label,note='';
  if(time==='having'){label='“Having” + past participle';note='For something finished before the main action.'}
  else if(time==='being'){label='Passive -ing form';note='For something done to the subject.'}
  else if(modal==='to'){label=(shape?shape.trim().replace(/^./,c=>c.toUpperCase())+' infinitive':'Infinitive')}
  else if(modal&&!['will','shall'].includes(modal)){label=`“${modal}” +${shape||' base'} form`.replace('+ perfect form','+ “have” + past participle').replace('+ continuous form','+ “be” + -ing form').replace('+ perfect continuous form','+ “have been” + -ing form');note=modalNotes[modal]?.[perfect?1:0]||''}
  else{
    const tense=modal?'future'+(shape||' simple'):time.endsWith('going')?time.split(' ')[0].replace('present','future')+' with “going to”':time+(shape||' simple');
    label=tense.charAt(0).toUpperCase()+tense.slice(1);note=tenseNotes[tense]||'';
  }
  if(passive&&time!=='being')label+=', passive';
  if(negative)label+=', negative';
  return {label,note,base,main,rest,auxiliary};
}
// Split a phrase into the longest pieces that have a meaning.
function pieces(words){
  const found=[];
  for(let i=0;i<words.length;){
    let size=Math.min(4,words.length-i),hit=null;
    for(;size>0&&!hit;size--)hit=entryFor(words.slice(i,i+size).join(' '));
    if(hit){found.push(hit);i+=size+1}else i++;
  }
  // The grammar words in a longer answer matter only when nothing else is there.
  const content=found.filter(x=>!Object.hasOwn(grammarWords,x.head)||x.head.includes(' '));
  return [...new Map((content.length?content:found).map(x=>[x.head,x])).values()];
}
const clean=text=>text.toLowerCase().replace(/[’‘]/g,"'").replace(/[“”"().,;:!?…]/g,' ').replace(/\s+-\s+/g,'-').replace(/\s+/g,' ').trim();
// Words with an apostrophe: can’t, that’s, a friend’s.
function shortForm(term){
  if(/^[a-z]+n't$/.test(term)){
    const full=expand(term),word=full==='can not'?'can':full.split(' ')[0];
    return Object.hasOwn(grammarWords,word)?{head:term,note:`Short for “${full.replace('can not','cannot')}”. The meaning of “${word}”:`,senses:[{pos:'',text:grammarWords[word]}]}:null;
  }
  const [,word,end]=term.match(/^([a-z-]+)'(s|re|ve|ll|d|m)?$/)||[];
  if(!word)return null;
  const known=entryFor(word);
  if(!known)return null;
  const full={s:['is','has'],re:['are'],ve:['have'],ll:['will'],d:['had','would'],m:['am']}[end];
  const note=full&&(end!=='s'||Object.hasOwn(grammarWords,word))?`Short for ${full.map(x=>`“${word} ${x}”`).join(' or ')}`:'Belonging to';
  return {...known,head:term,note:note==='Belonging to'?`${note} “${word}”`:note,also:undefined};
}
function defineOne(text){
  const term=clean(text);
  if(!term||/^[-–—ø]+$/i.test(term))return [{head:'No word',senses:[{pos:'',text:'Nothing is added in this place.'}]}];
  const whole=entryFor(term);
  if(whole)return [whole];
  const short=shortForm(term);
  if(short)return [short];
  const form=verbForm(text);
  if(form){
    // Prefer the phrasal verb when the next words complete one.
    let base=form.base,rest=form.rest;
    for(let n=Math.min(2,rest.length);n>0;n--){
      const phrase=base+' '+rest.slice(0,n).join(' ');
      if(folioMeaning(phrase)||inDictionary(phrase).some(s=>s.pos==='v')){base=phrase;rest=rest.slice(n);break}
    }
    const senses=base.includes(' ')&&folioMeaning(base)||(base.includes(' ')?named(inDictionary(base).filter(s=>s.pos==='v')):verbMeaning(base));
    return [{head:form.label,tense:true,senses:form.note?[{pos:'',text:form.note}]:[]},{head:base,senses},...pieces(rest.map(clean).filter(Boolean)).filter(x=>!Object.hasOwn(grammarWords,x.head))];
  }
  // A hyphen may be written as a space or left out.
  const joined=term.includes('-')&&!term.includes(' ')?entryFor(term.replaceAll('-',''))||entryFor(term.replaceAll('-',' ')):null;
  return joined?[joined]:pieces(term.replaceAll('-',term.includes(' ')?'-':' ').split(' '));
}
function define(text){
  const parts=text.split(/\s*\/\s*/).filter(x=>x.trim());
  const entries=new Map();
  for(const part of parts)for(const e of defineOne(part))if(!entries.has(e.head))entries.set(e.head,e);
  return [...entries.values()].slice(0,6);
}

const defineTip='<p class="defineTip"><span class="forMouse">Right-click</span><span class="forTouch">Press and hold</span> an answer to see its meaning</p>';
function meaningBox(text,showWord){
  const senses=e=>e.senses.map(s=>`<p>${s.pos?`<i>${esc(s.pos)}</i> `:''}${esc(s.text)}</p>`).join('');
  const entries=define(text);
  const single=!showWord&&entries.length===1&&entries[0].head===clean(text);
  return entries.map(e=>`<div class="meaningEntry">${single?'':`<b>${esc(e.head)}</b>`}${e.note?`<small>${esc(e.note)}</small>`:''}${senses(e)}${e.also?`${e.also.note?`<small>Also: ${esc(e.also.note.charAt(0).toLowerCase()+e.also.note.slice(1))}</small>`:'<small>Also</small>'}${senses({senses:e.also.senses.slice(0,1)})}`:''}</div>`).join('')||
    '<p>Folio has no definition for this answer.</p>';
}
function closeMeaning(){
  const box=$('#meaning-box');
  if(!box)return false;
  box.remove();
  const b=$('.option.defined');
  b?.classList.remove('defined');b?.removeAttribute('aria-describedby');
  return true;
}
function toggleMeaning(b){
  const wasOpen=b.classList.contains('defined');
  closeMeaning();
  if(wasOpen)return;
  const box=document.createElement('div');
  box.id='meaning-box';box.className='meaningBox';box.setAttribute('role','status');
  // With two answers side by side, open the area under the whole row.
  const row=[...b.parentElement.querySelectorAll('.option')].filter(x=>x.offsetTop===b.offsetTop).at(-1);
  row.after(box);
  box.innerHTML=meaningBox(b.dataset.define,!!b.closest('.many'));
  b.classList.add('defined');b.setAttribute('aria-describedby',box.id);
  box.scrollIntoView({block:'nearest'});
}
// Right-click, or the menu key on a selected answer. Phones and tablets use press and hold.
// In Letter hunt, the same gestures dim a letter on the keyboard.
const holdable='.option[data-define],.huntKey:not(.wide)';
const holdAction=b=>b.dataset.key?flagLetter(b):toggleMeaning(b);
let hold=null,held=false;
document.addEventListener('contextmenu',e=>{
  const b=e.target.closest(holdable);
  if(!b)return;
  e.preventDefault();
  if(held)return;
  if(hold){clearTimeout(hold.timer);hold=null;held=true}
  holdAction(b);
});
document.addEventListener('pointerdown',e=>{
  held=false;
  if(hold)clearTimeout(hold.timer);
  hold=null;
  const b=e.target.closest(holdable);
  if(!b||e.pointerType==='mouse'||!e.isPrimary)return;
  hold={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{hold=null;held=true;holdAction(b)},480)};
});
document.addEventListener('pointermove',e=>{
  if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10){clearTimeout(hold.timer);hold=null}
});
for(const end of ['pointerup','pointercancel'])document.addEventListener(end,()=>{if(hold)clearTimeout(hold.timer);hold=null});
// Lifting the finger after a hold must not choose the answer or type the letter.
document.addEventListener('click',e=>{
  if(held&&e.target.closest('.option,.huntKey')){e.preventDefault();e.stopImmediatePropagation()}
  held=false;
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open)closeMeaning()});
loadMeanings();
