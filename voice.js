// Raana Assistant voices: talking to it (ear), hearing it (say), the English narrator on the PC, and the reader.

/* ---------- ear: speak into any box ---------- */
let ear=null;
async function earOn(k,lang=S.settings.inl){if(rec||ear)return;hush();
 if(mode==='pc'&&eng.ok){try{rec=await startRec(t=>{if(ear){ear.t=t;paintEar()}});ear={k,lang,kind:'pc',t:0}}catch(e){return toast(micErr(e))}}
 else if(dict){ear={k,lang,kind:'dict',live:'',part:''};paintEar();try{await dict.start({language:lang})}catch(e){if(!ear)return;ear=null;paintEar();$('#'+k)?.focus();return toast('Press the microphone on your keyboard and talk.')}}
 else{$('#'+k)?.focus();return toast('Press the microphone on your keyboard and talk, or type.')}
 paintEar()}
async function earOff(){const e=ear;if(!e)return'';let t='';
 if(e.kind==='pc'){const r=rec;rec=null;e.wait=1;paintEar();const x=await r.stop();e.dur=x.length/16000;try{await desk.fs.writeFile(P('engine','answer.wav'),wav(x));t=(await transcribe('engine\\answer.wav',e.lang)).text}catch(err){toast('Could not write it down: '+err.message)}desk.fs.rm(P('engine','answer.wav'),{force:true}).catch(()=>{})}
 else{await dict.stop();t=(e.live+' '+e.part).trim()}
 ear=null;const f=document.getElementById(e.k);if(f&&t){f.value=(f.value.trim()+' '+t).trim();f.dispatchEvent(new Event('input',{bubbles:true}))}paintEar();if(!t)toast('I did not catch any words. Try again.');return t}
function paintEar(){for(const b of document.querySelectorAll('[data-a=ear]')){const on=ear?.k===b.dataset.v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.disabled=!!(ear&&!on)||!!(on&&ear.wait);const n=document.getElementById(b.dataset.v+'-st');if(n)n.textContent=on?ear.wait?'Writing your words…':ear.kind==='pc'?'Listening '+mmss(ear.t)+'. Press again when you finish.':(ear.live+' '+ear.part).trim()||'Listening. Press again when you finish.':''}}
const micB=k=>`<button type="button" class="round micb" data-a="ear" data-v="${k}" aria-pressed="false" aria-label="Speak instead of typing">${IC.speak}</button>`;
const inl=()=>`<button type="button" class="soft lg" data-a="inl" aria-label="I speak ${LANG[S.settings.inl].n} here. Press to change">${LANG[S.settings.inl].n}</button>`;

/* ---------- say: hear any text ---------- */
let tts=null,au1=null,sayN=0,saying='';
const VOICES=WEB?{Kore:'Kore',Leda:'Leda',Aoede:'Aoede',Sulafat:'Sulafat',Charon:'Charon',Puck:'Puck'}:{buttery:'Buttery',airy:'Airy',glassy:'Glassy',rounded:'Rounded'},LOC={en:'en-US',ar:'ar-SA',tr:'tr-TR'};
const sayB=(t,l,n='Listen')=>`<button type="button" class="sayb" data-a="say" data-t="${esc(t)}" data-l="${l}">${IC.sound}${n}</button>`;
function wireTts(){tts.onLine(({id})=>{if(rd&&/^s\d/.test(id||''))hl(+id.slice(1))})}
function hush(){sayN++;tts?.stop().catch(()=>{});if(au1){au1.pause();au1=null}try{speechSynthesis.cancel()}catch{}if(rd?.on){rd.on=false;paintPlay()}saying='';paintSay()}
const paintSay=()=>{for(const b of document.querySelectorAll('[data-a=say]'))b.classList.toggle('on',!!saying&&b.dataset.t===saying)};
const devVoice=(t,l,r=1)=>new Promise((ok,no)=>{if(!self.speechSynthesis)return no(Error('no voice'));const u=new SpeechSynthesisUtterance(t);u.lang=LOC[l];u.rate=r;const v=speechSynthesis.getVoices().filter(v=>v.lang.slice(0,2)===l).sort((a,b)=>/natural|premium|enhanced/i.test(b.name)-/natural|premium|enhanced/i.test(a.name))[0];if(v)u.voice=v;u.onend=ok;u.onerror=e=>e.error==='interrupted'||e.error==='canceled'?ok():no(Error(e.error));speechSynthesis.speak(u)});
let playUrl=(u,r=1,from=0,to=0)=>new Promise((ok,no)=>{const a=au1=new Audio(u);a.playbackRate=r;a.onended=ok;a.onpause=ok;a.onerror=()=>no(Error('the sound could not be played'));if(to)a.ontimeupdate=()=>{if(a.currentTime>=to)a.pause()};a.onloadedmetadata=()=>{if(from)a.currentTime=from};a.play().catch(no)});
const VERR=e=>e?.code==='rate_limited'?WEB?'The natural voice reached its free limit for now.':'The Claude voice needs a rest. Try again in a while.':e?.code==='busy'?'Finish speaking first, then press Listen.':e?.code==='no_gesture'?'Press once more.':'The voice did not start.';
// Claude's voice first, then the narrator on this PC (English), then the device's own voice.
async function say(t,l='en',{rate=1}={}){hush();const n=sayN;saying=t;paintSay();
 try{if(tts)try{await tts.speak(t.slice(0,1990),{voice:S.settings.voice,rate:Math.max(.7,rate),language:l});return}catch(e){if(n!==sayN||e.code==='stopped'||e.code==='viewer_stopped')return;if(e.code!=='not_granted'&&e.code!=='rate_limited')throw e;if(e.code==='rate_limited')toast(VERR(e))}
  if(l==='en'&&nar.ok){const u=await narrate(t,0);if(n===sayN)await playUrl(u,rate);return}
  if(l==='en'&&desk?.fs&&!nar.ok&&!say.told){say.told=1;toast('For a better voice: Settings, Voices, then turn on the English narrator.')}
  await devVoice(t,l,rate)}
 catch(e){if(n===sayN)toast(VERR(e))}finally{if(n===sayN){saying='';paintSay()}}}

/* ---------- narrator: Kokoro through sherpa-onnx, free, on this PC, English only ---------- */
const NAR={d:'sherpa-onnx-v1.13.0-win-x64-shared-MD-Release',m:'kokoro-int8-en-v0_19',n:{1:'Bella',3:'Sarah',7:'Emma, British',6:'Michael',9:'George, British'}};
const SHE='https://github.com/k2-fsa/sherpa-onnx/releases/download/';
let nar={ok:false,busy:false},narQ=Promise.resolve();
const narExe=()=>P('engine',NAR.d,'bin','sherpa-onnx-offline-tts.exe');
async function checkNar(){try{nar.ok=await desk.fs.exists(narExe())&&await desk.fs.exists(P('engine',NAR.m,'model.int8.onnx'))&&!!S.settings.narOk}catch{nar.ok=false}}
async function setupNar(){if(nar.busy||eng.busy)return;if(mode!=='pc'){await openFolder();render();if(gate)return}nar.busy=true;nar.msg='';eng.pct=0;eng.msg='Starting';render();
 try{for(const[u,f,z,h,l]of[['v1.13.0/'+NAR.d+'.tar.bz2','sherpa.tar.bz2',19059518,'2d7342d3ed1a19ccb08631f3d82d4d494d699e2730053999b7aa9eb7dd76b740','Voice program'],['tts-models/'+NAR.m+'.tar.bz2','kokoro.tar.bz2',103248205,'c9f0dd393615805b0bab050c340834d5e684e732aec91c0e860cd30e982c08bd','Voice']]){
   await grab(SHE+u,f,z,h,l);eng.msg='Unpacking';paintEngine();const r=await run('C:\\Windows\\System32\\tar.exe',['-xf',P('engine',f),'-C',P('engine')]);if(r.code!==0)throw Error('could not unpack: '+r.e.slice(-160));await desk.fs.rm(P('engine',f),{force:true})}
  S.settings.narOk=1;await checkNar();if(!nar.ok)throw Error('some files are missing.');await narrate('Hello. I am ready to read to you.',0);save();toast('The English narrator is ready.')}
 catch(e){S.settings.narOk=0;nar.ok=false;nar.msg='Setup did not finish: '+e.message}
 nar.busy=false;eng.msg='';render()}
const plain=t=>t.replace(/[‘’]/g,"'").replace(/[“”"]/g,'').replace(/[–—]/g,', ').replace(/…/g,'...').normalize('NFD').replace(/[^\x20-\x7e]/g,'').replace(/^[-\s]+/,'')||'.';
// One at a time; files rotate, so the folder never fills up.
function narrate(t,slot){const go=async()=>{const m=NAR.m+'\\',f=`voice${slot}.wav`,r=await run(narExe(),['--kokoro-model='+m+'model.int8.onnx','--kokoro-voices='+m+'voices.bin','--kokoro-tokens='+m+'tokens.txt','--kokoro-data-dir='+m+'espeak-ng-data','--num-threads=4','--sid='+S.settings.nar,'--output-filename='+f,plain(t)],P('engine'));
  if(r.code!==0||!await desk.fs.exists(P('engine',f)))throw Error('the narrator stopped. '+r.e.trim().slice(-160));return URL.createObjectURL(new Blob([await desk.fs.readFile(P('engine',f))],{type:'audio/wav'}))};const p=narQ.then(go,go);narQ=p.catch(()=>{});return p}

/* ---------- reader: the text of her books stays on this device ---------- */
let rd=null;
const LIB=WEB?'lib/':'https://cdnjs.cloudflare.com/ajax/libs/';
const lib=u=>lib[u]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB+u;s.onload=ok;s.onerror=()=>{delete lib[u];no(Error('no internet connection to open this kind of file'))};document.head.append(s)});
const idb=(m,...a)=>new Promise((ok,no)=>{const o=indexedDB.open('raana-books',1);o.onupgradeneeded=()=>o.result.createObjectStore('t');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('t',m==='get'?'readonly':'readwrite'),r=t.objectStore('t')[m](...a);t.oncomplete=()=>{ok(r.result);o.result.close()};t.onerror=()=>no(t.error)}});
async function putText(i,x){if(mode==='pc')await desk.fs.writeFile(P('books',i+'.json'),JSON.stringify(x),'utf8');else await idb('put',x,i)}
async function getText(i){if(mode==='pc'&&await desk.fs.exists(P('books',i+'.json')))return JSON.parse(await desk.fs.readFile(P('books',i+'.json'),'utf8'));try{return await idb('get',i)}catch{return null}}
const split=t=>t.replace(/([.!?؟…]["'”’»)\]]*)\s+/g,'$1\n').split('\n').map(x=>x.trim()).filter(Boolean).reduce((o,x)=>{const p=o.at(-1);if(p&&(/\b(?:Mr|Mrs|Ms|Dr|Prof|St|vs|e\.g|i\.e|etc|Fig|No|pp?|vol|ed)\.$/i.test(p)||/\b[A-Z]\.$/.test(p)||/\d\.$/.test(p)&&/^\d/.test(x)||/^[a-zçğıöşü,;]/.test(x)&&/\.$/.test(p)&&p.length<60))o[o.length-1]=p+' '+x;else o.push(x);return o},[]);
const langOf=t=>{const s=t.slice(0,4000);return(s.match(/[\u0600-\u06ff]/g)||[]).length>s.length*.25?'ar':(s.match(/[ğışİĞŞ]/g)||[]).length>s.length*.008?'tr':'en'};
const chop=(ps,t)=>{const o=[];let c=[],n=0;for(const p of ps){c.push(p);n+=p.length;if(n>14000){o.push(c);c=[];n=0}}if(c.length)o.push(c);return o.map((p,i)=>({t:o.length>1?`${t} ${i+1}`:t,p}))};
async function readFile(f,say){const n=f.name.toLowerCase();
 if(n.endsWith('.epub'))return epub(f,say);if(n.endsWith('.pdf')||f.type==='application/pdf')return pdf(f,say);
 if(/\.(txt|md)$/.test(n)||f.type.startsWith('text/'))return{ch:chop((await f.text()).split(/\r?\n\s*\r?\n/).map(p=>p.replace(/\s+/g,' ').trim()).filter(Boolean),'Part')};
 throw Error('I can open PDF, EPUB and TXT files.')}
async function pdf(f,say){await lib('pdf.js/3.11.174/pdf.min.js');await lib('pdf.js/3.11.174/pdf.worker.min.js');const d=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise,pages=[];
 for(let i=1;i<=d.numPages;i++){if(i%5===1)say(`Reading page ${i} of ${d.numPages}`);const c=await(await d.getPage(i)).getTextContent(),ls=[];let l='',y=null,h=10;
  for(const t of c.items){if(t.str==null)continue;const ty=t.transform[5];if(y!==null&&Math.abs(ty-y)>h*.6&&t.str.trim()){ls.push([l,y,h]);l=''}if(t.str.trim()){y=ty;h=t.height||h}l+=t.str+(t.hasEOL?' ':'')}if(l.trim())ls.push([l,y,h]);
  const ps=[];ls.forEach(([s,yy,hh],k)=>{s=s.replace(/\s+/g,' ').trim();if(!s||/^\d{1,4}$/.test(s))return;const p=ls[k-1],gap=p&&Math.abs(p[1]-yy)>hh*1.9;if(!ps.length||gap)ps.push(s);else ps[ps.length-1]=/[a-zçğıöşü]-$/.test(ps.at(-1))?ps.at(-1).slice(0,-1)+s:ps.at(-1)+' '+s});pages.push(ps)}
 if(pages.flat().join('').length<200)throw Error('this PDF is a scan: pictures of pages, with no text I can read. A text PDF or an EPUB will work.');
 let ch=[];try{const ol=(await d.getOutline())||[],m=[];for(const o of ol){const q=typeof o.dest==='string'?await d.getDestination(o.dest):o.dest;if(q?.[0])m.push([o.title,await d.getPageIndex(q[0])])}if(m.length>2){if(m[0][1]>0)m.unshift(['Beginning',0]);ch=m.map(([t,a],i)=>({t:t.trim(),p:pages.slice(a,m[i+1]?.[1]??pages.length).flat()}))}}catch{}
 if(!ch.length)for(let i=0;i<pages.length;i+=10)ch.push({t:`Pages ${i+1} to ${Math.min(i+10,pages.length)}`,p:pages.slice(i,i+10).flat()});
 return{ch:ch.filter(c=>c.p.join('').length>20),pages:d.numPages}}
async function epub(f,say){await lib('jszip/3.10.1/jszip.min.js');const z=await JSZip.loadAsync(await f.arrayBuffer()),X=(t,m='application/xml')=>new DOMParser().parseFromString(t,m),rd1=async p=>{const e=z.file(decodeURIComponent(p));return e?e.async('string'):''};
 const op=X(await rd1('META-INF/container.xml')).querySelector('rootfile')?.getAttribute('full-path');if(!op)throw Error('this EPUB could not be opened. It may be locked by the shop that sold it.');
 const o=X(await rd1(op)),base=op.includes('/')?op.slice(0,op.lastIndexOf('/')+1):'',it={};for(const i of o.getElementsByTagNameNS('*','item'))it[i.getAttribute('id')]=i.getAttribute('href');const g=t=>o.getElementsByTagNameNS('*',t)[0]?.textContent.trim()||'',ch=[],sp=[...o.getElementsByTagNameNS('*','itemref')];
 for(const[i,r]of sp.entries()){if(i%4===0)say(`Reading part ${i+1} of ${sp.length}`);const h=it[r.getAttribute('idref')];if(!h)continue;const d=X((await rd1(base+h)).replace(/<br\s*\/?>/gi,' '),'text/html');
  const ps=[...d.body.querySelectorAll('h1,h2,h3,h4,p,li,blockquote,div')].filter(e=>!e.querySelector('p,div,li,h1,h2,h3,h4,blockquote')).map(e=>e.textContent.replace(/\s+/g,' ').trim()).filter(Boolean);if(ps.join('').length>40)ch.push({t:(d.querySelector('h1,h2,h3')?.textContent.replace(/\s+/g,' ').trim()||`Part ${ch.length+1}`).slice(0,90),p:ps})}
 if(!ch.length)throw Error('I found no text in this file. It may be locked by the shop that sold it.');return{ch,title:g('title'),author:g('creator')}}
async function openReader(i){const b=S.books.find(x=>x.id===i),tx=await getText(i);if(!tx)return open('addtext',{b});if(rd?.b.id===i){rd.b=b;view='reader';render();return}
 hush();rd={b,tx,ch:Math.min(b.rp?.[0]||0,tx.ch.length-1),i:b.rp?.[1]||0,on:false,lang:langOf(tx.ch.flatMap(c=>c.p).slice(5,30).join(' ')||tx.ch[0].p.join(' '))};setCh(rd.ch,rd.i);if(b.st==='want'){b.st='reading';b.start||=today()}view='reader';render();scrollS()}
function setCh(c,i=0){rd.ch=c;rd.s=[];rd.ps=rd.tx.ch[c].p.map(p=>split(p).map(t=>rd.s.push(t)-1));rd.i=Math.min(i,rd.s.length-1);rd.wav={}}
const scrollS=()=>$('#s'+rd?.i)?.scrollIntoView({block:'center'});
function mark(){rd.b.rp=[rd.ch,rd.i];rd.b.pc=Math.round((rd.tx.ch.slice(0,rd.ch).reduce((n,c)=>n+c.p.join('').length,0)+rd.s.slice(0,rd.i).join('').length)/Math.max(1,rd.tx.ch.reduce((n,c)=>n+c.p.join('').length,0))*100);save()}
function hl(i){if(!rd)return;rd.i=i;if(view==='reader'){$('.sn.on')?.classList.remove('on');const e=$('#s'+i);if(e){e.classList.add('on');const r=e.getBoundingClientRect();if(r.top<90||r.bottom>innerHeight-150)e.scrollIntoView({block:'center',behavior:'smooth'})}}else paintPlay();clearTimeout(hl.t);hl.t=setTimeout(mark,800)}
async function play(){const me=rd;hush();if(!me)return;const n=sayN;let made=0;const lim={};me.wav={};me.on=me.hold=true;paintPlay();const go=()=>me===rd&&n===sayN,R=()=>S.settings.rate;
 try{while(go()){if(me.i>=me.s.length-0&&me.ch>=me.tx.ch.length-1)break;let i=me.i;
   if(tts&&!me.noTts){const L=[];let z=0;while(i<me.s.length&&L.length<40){const t=me.s[i].slice(0,1500);if(z+t.length>1800)break;z+=t.length;L.push({text:t,id:'s'+i});i++}
    try{await tts.speak(L,{voice:S.settings.voice,rate:Math.min(1.5,Math.max(.7,R())),language:me.lang})}catch(e){if(!go())return;if(e.code==='rate_limited'&&!(me.lang==='en'&&nar.ok)&&!WEB)throw e;if(e.code==='rate_limited'||e.code==='not_granted'){me.noTts=1;if(e.code==='rate_limited')toast(WEB?'The natural voice reached its free limit, so this device’s voice continues.':'Claude’s voice needs a rest, so your PC narrator continues.');continue}if(['stopped','viewer_stopped'].includes(e.code))break;throw e}}
   else if(me.lang==='en'&&nar.ok){if(!made)toast('The narrator is getting ready.');const ck=a=>{const top=lim[a]??=[110,220,360][made++]||480;let z=0,b=a;while(b<me.s.length&&(b===a||z+me.s[b].length<top)){z+=me.s[b].length;b++}return b},mk=a=>me.wav[a]??=narrate(me.s.slice(a,ck(a)).join(' ').slice(0,1500),a%40),e=ck(i),u=await mk(i);if(!go())return;if(e<me.s.length)mk(e).catch(()=>{});
    const len=me.s.slice(i,e).map(t=>t.length),sum=len.reduce((a,b)=>a+b,0);hl(i);const p=playUrl(u,R());au1.addEventListener('timeupdate',()=>{let x=au1?.currentTime/au1?.duration*sum,k=0;while(k<len.length-1&&x>len[k]){x-=len[k];k++}if(go()&&me.i!==i+k)hl(i+k)});await p;if(!go())return;i=e;URL.revokeObjectURL(u);for(const k in me.wav)if(+k<i)delete me.wav[k]}
   else{hl(i);await devVoice(me.s[i].slice(0,600),me.lang,R());i++}
   if(!go())return;if(i>=me.s.length){if(me.ch<me.tx.ch.length-1){setCh(me.ch+1);if(view==='reader')render()}else{me.i=me.s.length-1;break}}else me.i=i}}
 catch(e){if(go())toast(VERR(e)+(e.message&&!e.code?' '+e.message:''))}
 if(go()){me.on=false;paintPlay();mark()}}
function paintPlay(){const e=$('#player');if(!e)return;const on=rd&&(rd.on||rd.hold||view==='reader');e.hidden=!on;document.body.classList.toggle('playing',!!on);if(!on)return;
 e.innerHTML=`<button class="round" data-a="rback" aria-label="Sentence before">${IC.left}</button><button class="round dark" data-a="rplay" aria-label="${rd.on?'Pause':'Listen'}">${rd.on?IC.pause:IC.play}</button><button class="round" data-a="rfwd" aria-label="Next sentence">${IC.right}</button><button class="ti" data-a="rshow"><b dir="auto">${esc(rd.b.title)}</b><small dir="auto">${esc(rd.tx.ch[rd.ch].t)}</small></button><button class="sp2" data-a="rrate" aria-label="Speed">${S.settings.rate}×</button>${view==='reader'?'':`<button class="round" data-a="rclose" aria-label="Close the reader">${IC.x}</button>`}`}
setInterval(()=>{if(rd&&(rd.on||view==='reader'&&document.visibilityState==='visible'&&Date.now()-(rd.seen||0)<120000)){S.lis[today()]=(S.lis[today()]||0)+10;S.reads[today()]=1;save()}},10000);
for(const k of['scroll','pointerdown','keydown'])addEventListener(k,()=>{if(rd)rd.seen=Date.now()},{passive:true});
