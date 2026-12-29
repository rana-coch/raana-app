// The soft drawings: one for each page, and the pages that are built around them.
{
const ART={speak:'A tall microphone standing on the hills',plan:'An island map with a path between pins',learn:'A school with a graduation cap for a roof',library:'A village on the pages of an open book',journal:'A notebook and a red pencil by a window to the sea',work:'A house cut in section, with a compass and a dimension line',ideas:'A tree inside a light bulb',progress:'Buildings growing taller, with a flag',shadow:'A sun wearing headphones',plants:'A carob tree between two pots',city:'A quiet city by the sea'};
const SKY={home:'#f6dac3',speak:'#d0c7ec',plan:'#b8c6df',learn:'#bfe0d5',library:'#c9d4e7',reader:'#f6f4ec',journal:'#f7d3cd',work:'#cdddec',ideas:'#f8dca6',progress:'#bfe4e1',settings:'#e3e0ea'};
IC.day=I('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.500 1.500M16.900 16.900l1.500 1.500M5.600 18.400l1.500-1.500M16.900 7.100l1.500-1.500"/>');IC.night=I('<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>');
const dnB=()=>{const n=document.documentElement.dataset.theme==='dark';return`<button class="round" data-a="dn" data-v="${n?'day':'night'}" aria-label="${n?'Change to day':'Change to night'}">${n?IC.day:IC.night}</button>`};
const pic=(k,c='')=>`<img class="${c}" src="art/${k}.webp" alt="" aria-hidden="true" decoding="async">`;
const artK=()=>view==='learn'?{shadow:'shadow',building:'city',plant:'plants'}[ltab]||'learn':ART[view]?view:'';
const small=()=>view==='learn'||view==='plan'&&ptab!=='today';
head=(t,r='',s='')=>{const k=artK();return`<header class="ah a-${k} ${k?'':'no'} ${small()?'sm':''}">${k?`<div class="ap">${pic(k)}</div>`:''}<div class="at"><h1>${t}</h1>${s?`<p class="dim">${s}</p>`:''}${r?`<div class="row">${r}</div>`:''}</div></header>`};
const arch=(k,a,v,t,s,x='')=>`<button class="arch" data-a="${a}" data-v="${v}"><span class="as">${pic(k)}${x?`<i class="n-${x}">${IC[x]}</i>`:''}</span><b>${t}</b><small>${s}</small></button>`;
[ACT.talk[1],ACT.shad[1],ACT.read[1],ACT.cards[1],ACT.goals[1]]=['#ee8a66','#9d8bdb','#e3b341','#4f9d80','#6d95cb'];

const home0=V.home,learn0=V.learn,speak0=V.speak;
V.home=()=>{const t=today(),h=new Date().getHours(),l=S.settings.lang,d=due().length,sm=Math.round((S.shad[t]||0)/60*10)/10,q=esc(qNow().s[LI[l]]),rest=home0().replace(/<header[\s\S]*?<\/header>/,'').replace(/<section class="banner">[\s\S]*?<\/section>/,'').replace(/<button class="w (pink|butter) go2"[\s\S]*?<\/button>/g,'').replace(/<button class="w sky go2"[\s\S]*?<\/button>/,'');
 return`<div class="top"><section class="banner">${pic('city','hc')}<div class="ht"><p>${dn(t,{weekday:'long',day:'numeric',month:'long'})}</p><div class="row">${dnB()}<button class="round" data-a="go" data-v="settings" aria-label="Settings">${IC.settings}</button></div></div>
 <h1>${h<4||h>=18?'Good evening':h<12?'Good morning':'Good afternoon'}${ME()==='the user'?'':', '+esc(ME())}.<br><b>${h<4||h>=18?'Where to tonight?':'Where to today?'}</b></h1>
 <div class="tl"><div class="t1"><button class="tq" data-a="go" data-v="speak"><span class="lg1" dir="auto">${q}</span><span class="sh1">Answer one question</span></button><div class="row"><button class="cta mi" data-a="quick" aria-label="Answer now">${IC.speak}<span>Answer now</span></button><button class="round an" data-a="another2" aria-label="Another question">${IC.shuffle}</button></div></div>
 <button class="t2" data-a="lt" data-v="shadow"><span>Shadow a voice</span><span class="tr2"><small>${sm} of 4 min</small>${IC.right}</span></button></div></section>
 <section class="pls"><h2>All your <b>places</b></h2><div>${[['speak','Speak','Say it out loud'],['plan','Plan','Your day as a map'],['learn','Learn',d?d+` card${d===1?' is':'s are'} waiting`:'Cards and voices'],['library','Library','Read and listen'],['journal','Journal','Only for you'],['work','Work','Your drawing table'],['ideas','Ideas','Let them grow'],['progress','Progress','One floor at a time']].map(([k,n,s])=>arch(k,'go',k,n,s,k)).join('')}</div></section></div>${rest}`};

V.learn=()=>{const d=due().length;if(rv)return learn0();if(ltab!=='hub')return learn0().replace('<div class="chips">','<div class="chips"><button type="button" data-a="lt" data-v="hub" aria-pressed="false">All</button>');
 const b=bldOf(dayN()),p=plOf(dayN()),m=Math.round((S.shad[today()]||0)/60*10)/10;
 return`<div class="lh"><div class="hd"><h1>What do you want<br><b>to learn?</b></h1><button class="round" data-a="card" aria-label="New card">${IC.plus}</button></div><div class="row"><button class="dark" data-a="${d?'study':'lt'}" data-v="cards">${d?`Start ${d} card${d===1?'':'s'}`:'My cards'}</button><button data-a="ytx">${IC.plus}YouTube clip</button></div>
 <div class="hub">${arch('learn','lt','cards','Cards',d?d+(d===1?' is':' are')+' waiting':S.cards.length?'All done for today':'Make your first card')}${arch('shadow','lt','shadow','Shadowing',m+' of 4 minutes')}${arch('city','lt','building','Buildings','Today, '+esc(b[1]))}${arch('plants','lt','plant','Plants','Today, '+esc(p[1]))}</div></div>`};

V.speak=()=>{if(!cur)newTalk();const c=cur;if(c.step!=='ready')return speak0();const wrap=x=>`<div class="spk"><div class="ap">${pic('speak')}</div>${x}</div>`;if(spmode==='chat')return wrap(speak0());
 const did=Object.keys(LANG).filter(l=>S.sessions.some(s=>s.qid===c.qid&&s.lang===l));
 return wrap(`<div class="stage">${chips([['q','Answer a question'],['chat','Talk with me']],spmode,'spm')}<div class="qcard"><p>${TOP[QS.find(q=>q.id===c.qid)?.t]||'Your question'}</p><h1 dir="auto">${esc(c.prompt)}</h1>
 <div class="go1"><button class="cta" data-a="rec">${IC.speak}Start talking</button><button class="round" data-a="another" aria-label="Another question">${IC.shuffle}</button></div>
 <div class="row">${sayB(c.prompt,c.lang,'Hear it')}<button data-a="fresh" ${busy?'disabled':''}>${busy==='q'?'Thinking…':'Invent one for me'}</button><button data-a="own">${IC.pen}My own</button></div></div>
 ${c.err?`<div class="alert"><p>${esc(c.err)}</p>${dict?'<button data-a="dict">Speak with live text</button>':''}<button data-a="type">Type it instead</button></div>`:''}
 <div class="row">${chips(Object.entries(LANG).map(([k,l])=>[k,l.n+(did.includes(k)?' ✓':'')]),c.lang,'lang')}${chips([[60,'1 min'],[120,'2 min'],[180,'3 min']],S.settings.secs,'secs')}</div>
 <p class="dim">Main idea, why, an example, main idea again.</p><div class="tp"><p class="dim">What shall we talk about?</p>${chips(Object.entries(TOP),S.settings.topic,'topic')}</div></div>`.replace(/ ✓/g,`<span class="tk">${IC.check}</span>`))};

SH.more=()=>`<h2>More places</h2><div class="hub hm3">${[['library','Library'],['journal','Journal'],['work','Work'],['ideas','Ideas'],['progress','Progress']].map(([k,n])=>arch(k,'go',k,n,'',k)).join('')}<button class="arch" data-a="go" data-v="settings"><span class="as set"><i>${IC.settings}</i></span><b>Settings</b></button></div>`;
const goL=A.go;A.go=(v,b)=>{if(v==='learn'&&!rv&&!rec&&!ear)ltab='hub';return goL(v,b)};
const set0=V.settings;V.settings=()=>set0().replace('<div class="two">',`<section class="w plainw dn"><h3>Day and night</h3>${chips([['day',IC.day+'Day'],['night',IC.night+'Night'],['auto','Same as my device']],look(),'dn')}<p class="dim">Only for this device.</p></section><div class="two">`);
A.dn=v=>{look(v);render()};
self.lookBar=()=>{const n=document.documentElement.dataset.theme==='dark';document.querySelector('meta[name=theme-color]')?.setAttribute('content',n?'#14201e':matchMedia('(max-width:760px)').matches?SKY[view]||'#f6f4ec':'#f6f4ec')};
const render0=render;render=function(){render0();lookBar()};
}

if(typeof claude==='undefined')self.claude={use:async()=>null};
boot().then(()=>{if(WEB)firstTime()});
