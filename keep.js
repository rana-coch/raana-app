// Keeping everything safe: a second copy on the device, a private place online that makes phone and PC match, and a folder of ordinary files on the PC.

/* ---------- a small store beside the main one ---------- */
const kdb=(m,...a)=>new Promise((ok,no)=>{const o=indexedDB.open('raana-keep',1);o.onupgradeneeded=()=>o.result.createObjectStore('k');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('k',/^get/.test(m)?'readonly':'readwrite'),r=t.objectStore('k')[m](...a);t.oncomplete=()=>{ok(r.result);o.result.close()};t.onabort=t.onerror=()=>{no(t.error||r.error);o.result.close()}}});
const clock=t=>t?(iso(new Date(t))===iso(new Date())?'':nice(iso(new Date(t)))+', ')+new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'';
const one=(n,f)=>navigator.locks?navigator.locks.request(n,{ifAvailable:true},l=>l?f():0):f();
const kinds0=s=>KINDS.reduce((n,k)=>n+arr(s[k]).length,0);
const whole=()=>{const{base,...s}=S;return{app:'raana-full',at:new Date().toISOString(),...s}};

const wr0=write;let fullT=0;
write=async function(){await wr0();clearTimeout(fullT);fullT=setTimeout(()=>kdb('put',{t:S._t||0,s:JSON.stringify(S)},'full').catch(()=>{}),400);soonF();soonN()};
// If the browser lost the main copy, or it was too big to save there, the second copy brings it back.
async function mend(){try{const f=await kdb('get','full');if(f&&f.t>(S._t||0)){const n=merge(JSON.parse(f.s));if(kinds0(n)){S=n;save();render()}}}catch{}}

/* ---------- books: the text, and the file she chose ---------- */
const putL=putText,getL=getText;
putText=async function(i,x){await putL(i,x);delete net.up['b'+i];delete fd.done['b'+i];soonF();soonN()};
getText=async function(i){let x=await getL(i);if(!x&&net.token&&S.books.some(b=>b.id===i&&b.tx))try{x=JSON.parse(await(await gh(`contents/books/${i}.json`,{raw:1})).text());await putL(i,x);net.up['b'+i]=1;netSave()}catch{}return x};
const safeN=(s,n=80)=>String(s||'').replace(/[\\/:*?"<>|\x00-\x1f#%]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n).replace(/[. ]+$/,'')||'Untitled';
async function keepFile(b,f){try{await kdb('put',{name:f.name,blob:new Blob([await f.arrayBuffer()],{type:f.type})},'f:'+b.id);b.file=safeN(f.name.replace(/\.\w+$/,''))+(f.name.match(/\.\w+$/)?.[0]||'');delete net.up['f'+b.id];delete fd.done['f'+b.id];save()}catch{toast('The text of the book is saved. The original file was too big to keep on this device.')}}

/* ---------- online: her own private GitHub project, one file for everything and one for each book or recording ---------- */
let net={up:{}};const netLoad=()=>{try{net={up:{},...JSON.parse(localStorage.getItem('raana-online')||'{}')}}catch{}};netLoad();
const netSave=()=>{try{localStorage.setItem('raana-online',JSON.stringify(net))}catch{}};
let nb='',nErr='',nT=0,lastR=null,nRun=0;const HOST=/\.github\.io$/.test(location.hostname)?location.hostname.split('.')[0]:'';
const NWHY={key:'The GitHub key stopped working. Make a new one and paste it here.',write:'This key can read but not save. Make it again from the link here, and choose raana-data.',net:'No internet. It will save online when you are back.',down:'GitHub is busy. It will try again by itself.'};
async function gh(path,{method='GET',body,raw,root}={}){let r;try{r=await fetch('https://api.github.com/'+(root?path:`repos/${net.repo}/${path}`),{method,cache:'no-store',headers:{Authorization:'Bearer '+net.token,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json',...(body?{'Content-Type':'application/json'}:{})},body:body&&JSON.stringify(body)})}catch{throw Object.assign(Error(NWHY.net),{s:0})}
 if(r.ok)return r;const s=r.status,lim=s===429||s===403&&r.headers.get('x-ratelimit-remaining')==='0';throw Object.assign(Error(s===401?NWHY.key:s===403&&!lim?NWHY.write:NWHY.down),{s})}
const u8=t=>new TextEncoder().encode(t);
async function put(path,bytes,sha){const send=h=>gh('contents/'+path.split('/').map(encodeURIComponent).join('/'),{method:'PUT',body:{message:'save',content:b64(bytes),...(h?{sha:h}:{})}});
 try{return await(await send(sha)).json()}catch(e){if(e.s!==422||path==='everything.json')throw e;const d=path.split('/').slice(0,-1).join('/'),f=(await(await gh('contents/'+d)).json()).find(x=>x.path===path);if(!f)throw e;return(await send(f.sha)).json()}}
const wait=n=>new Promise(r=>setTimeout(r,n));
const changed=(L,b)=>{for(const[k,v]of L)if(sig(v)!==b[k])return true;for(const k in b)if(!hid(k)&&!L.has(k))return true;return false};
function take(R){lastR=R;S.settings.sync=false;const t=dirty;pull({metadata:{fromCache:false},docs:Object.entries(R).map(([id,v])=>({id,data:()=>({v})}))});if(rd)rd.b=S.books.find(b=>b.id===rd.b.id)||rd.b;dirty=t||dirty}
async function mainFile(){let gone=0;for(let i=0;i<7;i++){let list=[];try{list=await(await gh('contents/')).json()}catch(e){if(e.s!==404)throw e;await gh('repos/'+net.repo,{root:1})}
  const e=list.find(x=>x.name==='everything.json');
  if(!e&&net.sha&&gone++<2){await wait(1500);continue}
  if(!e){net.sha=null;net.n=0;net.up={};S.base={};lastR={}}
  else if(e.sha!==net.sha||!lastR&&!S.settings.jsync&&changed(show(),S.base||{})){const d=JSON.parse(await(await gh('git/blobs/'+e.sha,{raw:1})).text());if((d.n||0)<(net.n||0)){await wait(1500);continue}
   if(e.sha!==net.sha)take(d.items||{});else lastR=d.items||{};net.sha=e.sha;net.n=d.n||0;netSave()}
  if(!key&&!net.nokey&&list.some(x=>x.name==='key.json'))try{const k=JSON.parse(await(await gh('contents/key.json',{raw:1})).text()).key;if(k){key=k;net.shared=1;smp=sampleW;localStorage.setItem('raana-key',k);calm();toast('Your Google key came from your other device. Feedback and voices are on.')}}catch{}
  S.base??={};const L=show();if(!changed(L,S.base))return;
  const items=Object.fromEntries(L);if(!S.settings.jsync)for(const k in lastR||{})if(k.startsWith('journal-'))items[k]=lastR[k];
  const txt=JSON.stringify({app:'raana-online',n:(net.n||0)+1,at:new Date().toISOString(),items}),was=new Map([...L].map(([k,v])=>[k,sig(v)]));let r;
  try{r=await put('everything.json',u8(txt),net.sha)}catch(x){if(x.s===409||x.s===422){await wait(800+Math.random()*900);continue}throw x}
  net.sha=r.content.sha;net.n=(net.n||0)+1;lastR=JSON.parse(txt).items;for(const[k,s]of was)S.base[k]=s;for(const k in S.base)if(!was.has(k)&&!hid(k))delete S.base[k];netSave();store2();return}
 throw Object.assign(Error(NWHY.down),{s:409})}
const show=()=>new Map([...mine()].filter(([k])=>!hid(k)).map(([k,v])=>[k,JSON.parse(JSON.stringify(v))]));
async function bigFiles(){for(const b of[...S.books]){if(b.tx&&!net.up['b'+b.id]){const x=await getL(b.id);if(x){await put(`books/${b.id}.json`,u8(JSON.stringify(x)));net.up['b'+b.id]=1;netSave()}else await getText(b.id)}
  if(b.file&&!net.up['f'+b.id]){const f=await kdb('get','f:'+b.id);if(f){if(f.blob.size<3e7)await put(`files/${b.id} ${b.file}`,new Uint8Array(await f.blob.arrayBuffer()));net.up['f'+b.id]=1;netSave()}}}
 const have=await box('getAllKeys','sound').catch(()=>[]);for(const s of S.sessions)if(have.includes(s.id)&&!net.up['s'+s.id]){const x=await sound(s.id);if(x){await put(`sounds/${s.id}.wav`,x);net.up['s'+s.id]=1;netSave()}}}
async function syncNow(){if(!net.token||nRun)return;nRun=1;try{await one('raana-online',async()=>{const e0=nErr;try{await mainFile();await bigFiles();nErr='';net.at=Date.now();netSave()}catch(e){nErr=e.s===undefined?NWHY.down:e.message;if(e.s===undefined)console.warn(e)}if(e0!==nErr||view==='settings'||view==='library')paintK()})}finally{nRun=0}soonF()}
function soonN(ms=5000){if(!net.token)return;clearTimeout(nT);nT=setTimeout(syncNow,ms)}
setInterval(()=>{if(!document.hidden)syncNow()},45000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(dirty)write();syncNow()}else{absorb()&&calm();syncNow();folderNow()}});addEventListener('online',()=>syncNow());

/* ---------- a folder on the PC: files she can open without this app ---------- */
let fd={done:{}},fErr='',fT=0,fRun=0;const canF=()=>!!self.showDirectoryPicker;
const fdSave=()=>kdb('put',fd,'folder').catch(()=>{});
const perm=async ask=>{const o={mode:'readwrite'};try{let p=await fd.h.queryPermission(o);if(p!=='granted'&&ask)p=await fd.h.requestPermission(o);return p==='granted'}catch{return false}};
const has=async(h,n)=>{try{return await(await h.getFileHandle(n)).getFile()}catch{return null}};
const sub=async(h,p)=>{for(const n of p)h=await h.getDirectoryHandle(n,{create:true});return h};
async function wf(root,path,data){const p=path.split('/'),n=p.pop(),w=await(await(await sub(root,p)).getFileHandle(n,{create:true})).createWritable();try{await w.write(data);await w.close()}catch(e){try{await w.abort()}catch{}throw e}}
const rootOf=async()=>fd.sub?fd.h.getDirectoryHandle('Raana Assistant',{create:true}):fd.h;
const LN=l=>LANG[l]?.n||'';
// Everything as plain text, newest first, so it can be read in Notepad or Word.
function texts(){const by=(k,f)=>[...S[k]].reverse().map(f).join('\n\n----------\n\n'),j=a=>a.filter(Boolean).join('\n'),T={
 'Talks and feedback':by('sessions',s=>j([`${s.day}  ${LN(s.lang)}`,s.prompt,s.text&&'\nWhat I said:\n'+s.text,s.fb?.polished&&'\nSay it better:\n'+s.fb.polished,arr(s.fb?.corrections).length&&'\nCorrections:\n'+s.fb.corrections.map(c=>`- ${c.original}  ->  ${c.better}  (${c.why})`).join('\n'),s.fb?.focus&&'\nNext time: '+s.fb.focus])),
 'Words and cards':by('cards',c=>j([c.topic,c.front,'= '+c.back])),
 'Ideas':by('ideas',i=>j([i.day,i.text,i.next&&'Next: '+i.next])),
 'Journal':by('journal',e=>j([e.day,e.text])),
 'Plan and goals':'GOALS\n\n'+S.goals.map(g=>j([g.title,g.target&&`${g.target} ${g.unit||''} ${g.per||''}`,g.by&&'By '+g.by])).join('\n\n')+'\n\nPLAN\n\n'+[...S.events].sort((a,b)=>a.day<b.day?1:-1).map(e=>`${e.day} ${e.time||''}  ${e.text}${e.rep?'  (every week)':''}${e.done?.[e.day]?'  done':''}`).join('\n'),
 'Books':by('books',b=>j([b.title,b.author,{want:'I want to read it',reading:'Reading',done:'Finished'}[b.st],b.pc&&b.pc+'%',b.note])),
 'Links and videos':[...S.links.map(l=>j([l.title,l.url,l.note])),...S.yt.map(y=>j([y.t,'https://youtu.be/'+y.v+'?t='+Math.floor(y.a),y.s&&y.s.map(x=>x[0]).join(' ')]))].join('\n\n'),
 'My wins':by('wins',w=>`${w.day}  ${w.text}`)};return T}
async function folderNow(){if(!fd.h||fRun)return;fRun=1;try{await one('raana-folder',async()=>{if(!await perm()){if(fd.ok!==0){fd.ok=0;paintK()}return}fd.ok=1;
  try{const root=await rootOf(),full=whole(),{at,_t,...rest}=full,sg=sig(rest),old=await has(root,'everything.json');
   if(sg!==fd.done.all||!old){const b=`everything ${today()}.json`;
    if(old&&!kinds0(S)){const d=JSON.parse(await old.text());if(kinds0(d)){await fromFolder(root);render()}}
    if(old&&!await has(await sub(root,['Backups']),b))await wf(root,'Backups/'+b,await old.arrayBuffer());
    await wf(root,'everything.json',JSON.stringify(whole(),null,1));fd.done.all=sg;
    for(const[n,t]of Object.entries(texts())){const h=sig(t);if(t&&fd.done['t'+n]!==h){await wf(root,`Notes/${n}.txt`,'\ufeff'+t.replace(/\n/g,'\r\n'));fd.done['t'+n]=h}}}
   for(const b of[...S.books]){if(b.tx&&!fd.done['b'+b.id]){const x=await getText(b.id);if(x){await wf(root,`App data/books/${b.id}.json`,JSON.stringify(x));await wf(root,`Books/${safeN(b.title)}.txt`,'\ufeff'+[b.title,b.author,...x.ch.flatMap(c=>['',c.t,'',...c.p])].join('\r\n'));fd.done['b'+b.id]=1}}
    if(b.file&&!fd.done['f'+b.id]){let f=(await kdb('get','f:'+b.id))?.blob;if(!f&&net.token)try{f=await(await gh('contents/files/'+encodeURIComponent(b.id+' '+b.file),{raw:1})).blob()}catch(e){if(e.s!==404)f=null}if(f){await wf(root,'Books/'+b.file,f);fd.done['f'+b.id]=1}}}
   let far=null;for(const s of[...S.sessions]){if(fd.done['s'+s.id])continue;let x=await sound(s.id);if(!x&&net.token){if(!far)try{far=(await(await gh('contents/sounds')).json()).map(f=>f.name)}catch{far=[]}if(far.includes(s.id+'.wav'))x=await(await gh(`contents/sounds/${s.id}.wav`,{raw:1})).blob()}if(x){await wf(root,`Recordings/${s.day} ${s.lang} ${safeN(s.prompt,50)} ${s.id.slice(-4)}.wav`,x);fd.done['s'+s.id]=1}}
   fd.at=Date.now();fErr='';fdSave()}catch(e){fErr=e.name==='NotFoundError'?'I cannot find your folder. Was it moved or deleted? Choose it again.':'The folder did not accept a file. It will try again. '+(e.s===undefined?e.message:'');fdSave()}
  if(view==='settings'||view==='library')paintK()})}finally{fRun=0}}
function soonF(){if(!fd.h)return;clearTimeout(fT);fT=setTimeout(folderNow,2500)}
async function fromFolder(root,name='everything.json',books=['App data','books']){const f=await has(root,name);if(!f)return 0;const d=JSON.parse(await f.text()),n=kinds0(S);bring(d);try{let h=root;for(const p of books)h=await h.getDirectoryHandle(p);for(const b of arr(d.books))if(b.tx&&!await getL(b.id)){const t=await has(h,b.id+'.json');if(t)await putL(b.id,JSON.parse(await t.text()))}}catch{}return kinds0(S)-n}
async function pickF(){let h;try{h=await showDirectoryPicker({id:'raana',mode:'readwrite',startIn:'documents'})}catch(e){if(e.name!=='AbortError')toast('This folder cannot be used. Make a new folder and choose it.');return}
 try{const mineA=!!await has(h,'everything.json');fd={h,sub:!mineA&&!/^raana assistant$/i.test(h.name),name:h.name,done:{},ok:1};let n=0;const root=await rootOf();
  try{n+=await fromFolder(root)}catch{toast('One saved file in this folder could not be read. I kept it in Backups.')}if(await has(h,'data.json'))try{n+=await fromFolder(h,'data.json',['books'])}catch{}
  await fdSave();save();render();toast(n?`Your folder is on. ${n} things came back from it.`:'Your folder is on. Everything is being written there now.');await folderNow()}catch(e){fErr=e.message;render()}}

/* ---------- what she sees ---------- */
const paintK=()=>calm();
const line=(ok,t,s)=>`<p class="kl"><i class="${ok?'on':''}" aria-hidden="true"></i><span><b>${t}</b><br>${s}</span></p>`;
const saved=()=>line(1,'This device','Saved')+line(net.token&&!nErr&&net.at,'Online, for phone and PC',net.token?nErr?esc(nErr):net.at?'Saved '+clock(net.at):'Saving for the first time…':'Not on yet')+(canF()?line(fd.h&&fd.ok&&!fErr&&fd.at,'Folder on this PC',fd.h?fd.ok===0?'Waiting for you to allow it':fErr?esc(fErr):fd.at?`Saved ${clock(fd.at)} in “${esc(fd.sub?fd.name+', Raana Assistant':fd.name)}”`:'Writing the files…':'Not on yet'):'');
const allowB=()=>fd.h&&fd.ok===0?'<button class="dark" data-a="fallow">Allow the folder</button>':'';
const keepBar=()=>fd.h&&fd.ok===0||nErr===NWHY.key||nErr===NWHY.write?`<section class="w butter"><p>${fd.h&&fd.ok===0?'Your PC folder is waiting. Press the button, then choose “Allow on every visit”.':esc(nErr)}</p><div class="row">${allowB()||'<button class="dark" data-a="go" data-v="settings">Open Settings</button>'}</div></section>`:'';
const libBar=()=>`<section class="w mint"><h3>Where your books are saved</h3>${saved()}${allowB()}${net.token&&(fd.h||!canF())?'':'<button data-a="go" data-v="settings">Turn on the other places</button>'}</section>`;
const q=(u,o)=>u+'?'+new URLSearchParams(o),NEW=()=>q('https://github.com/new',{name:'raana-data',visibility:'private',description:'Private data of my app',...(HOST?{owner:HOST}:{})}),TOK=()=>q('https://github.com/settings/personal-access-tokens/new',{name:'Raana Assistant '+(iosD()?'phone':/Android/.test(navigator.userAgent)?'tablet':'PC'),description:'Saves my app data in raana-data',expires_in:'365',contents:'write',...(HOST?{target_name:HOST}:{})});
const keepSet=()=>`<section class="w mint"><h2>Where your things are saved</h2>${saved()}${allowB()}</section>
 <section class="w sky"><h3>Phone and PC the same</h3>${net.token?`<p><b>On.</b> What you add here appears on your other devices, usually within a minute while the app is open.</p><div class="row"><button class="dark" data-a="nnow">Save online now</button><button data-a="joff" aria-pressed="${!!S.settings.jsync}">${S.settings.jsync?'Journal online: yes':'Journal online: no'}</button>${key&&!net.shared?'<button data-a="kshare">Use my Google key on my other devices</button>':''}</div><p class="dim">Things you delete in the app stay in older copies online.</p><button class="link" data-a="noff">Stop on this device</button>`
 :`<p>Your things go to a private place in your own GitHub account. It is free, and only you can open it.</p><ol><li><a href="${NEW()}" target="_blank" rel="noopener">Make the private place</a>. Check that it says Private, then press <b>Create repository</b>. Do this step only once, on one device.</li><li><a href="${TOK()}" target="_blank" rel="noopener">Make the key</a>. Under Repository access choose <b>Only select repositories</b>, then <b>raana-data</b>. Press <b>Generate token</b> and copy it.</li><li>Paste it here.</li></ol><form data-f="net"><input id="ghk" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Paste the GitHub key" aria-label="GitHub key"><button class="dark" ${nb?'disabled':''}>${nb||'Connect'}</button></form><p class="alert" id="nE" role="alert" ${nErr?'':'hidden'}>${esc(nErr)}</p><p class="dim">The key opens only this one private place. It lasts one year, and you can delete it in GitHub any time. Never send it to anyone.</p>`}</section>
 ${canF()?`<section class="w butter"><h3>Files on this PC</h3>${fd.h?`<p><b>On.</b> Books, recordings, notes and one full copy are written to your folder by themselves${net.token?', also the ones from your phone,':''} while the app is open on this PC.</p><div class="row"><button data-a="fpick">Choose another folder</button><button class="link" data-a="foff">Stop</button></div>`:`<p>Choose a folder once. After that, everything you add is also written there as normal files: your books, recordings, words, ideas, plan and journal.</p><button class="dark" data-a="fpick">Choose a folder</button><p class="dim">Make a new folder in Documents and choose it. If you used the white app, choose its folder “Raana Coach” and your old work comes in too.</p>`}</section>`:''}`;
Object.assign(A,{nnow(){toast('Saving…');syncNow().then(()=>toast(nErr||'Saved online.'))},joff(){S.settings.jsync=!S.settings.jsync;save();render();toast(S.settings.jsync?'Your journal is saved online too.':'New journal pages stay on this device. Pages already online stay there.');setTimeout(syncNow,500)},
 noff(){const o=net;net={up:{}};nErr='';netSave();render();toast('Stopped on this device. Nothing was deleted.',()=>{net=o;netSave();syncNow()})},
 async kshare(){try{await put('key.json',u8(JSON.stringify({key})));net.shared=1;netSave();render();toast('Your other devices will get the key by themselves.')}catch(e){toast(e.s===422?'It is already there.':e.message)}},
 fpick:()=>pickF(),foff(){const o=fd;fd={done:{}};fErr='';fdSave();render();toast('Stopped. The files stay in your folder.',()=>{fd=o;fdSave();soonF()})},async fallow(){if(await perm(1)){fd.ok=1;render();folderNow()}else toast('The folder is still closed. Press again and choose Allow.')}});
const unk=A.unkey;A.unkey=()=>{net.nokey=1;netSave();unk()};
FORMS.net=()=>false;
document.addEventListener('submit',async e=>{if(e.target.dataset.f!=='net'||nb)return;const t=$('#ghk').value.trim();if(!t)return;nb='Checking…';nErr='';const old=net;net={token:t,up:{}};render();
 try{const u=await(await gh('user',{root:1})).json();net.repo=u.login+'/raana-data';let r;try{r=await(await gh('repos/'+net.repo,{root:1})).json()}catch(x){throw x.s===404||x.s===403?Error('The key works, but it cannot open raana-data. Do step 1, then make the key again and choose raana-data.'):x}
  if(r.private!==true)throw Error('This place is public, so I did not save anything there. Make it private in GitHub first.');S.base={};lastR=null;netSave()}catch(x){net=old;nErr=x.s===401?'This key did not work. Copy it again from GitHub.':x.message}
 nb='';render();if(nErr)return;toast('Connected. Saving everything online now.');await syncNow();render();if(!nErr)toast('Done. Your things are saved online.')});
async function keepStart0(){await mend();keepStart()}
async function keepStart(){try{const f=await kdb('get','folder');if(f?.h){fd={done:{},...f};fd.ok=undefined;await folderNow();if(fd.ok===0)render()}}catch{}syncNow()}
// A redraw must not empty a key box she has just filled.
const drawn=render;render=function(){const o=['ghk','gkey'].map(i=>[i,document.getElementById(i)?.value]);drawn();for(const[i,v]of o){const e=document.getElementById(i);if(e&&v&&!nb&&!kb)e.value=v}};
