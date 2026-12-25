'use strict';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const P={home:'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',find:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',book:'<path d="M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2z"/><path d="M5 18a2 2 0 012-2h12"/>',diary:'<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.500-2.500h5L16 6"/>',help:'<path d="M5 13h14l-1.500 7h-11z"/><path d="M12 13V4M9 4h6"/>',back:'<path d="M15 5l-7 7 7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',heart:'<path d="M12 20S4 15 4 9a4.300 4.300 0 018-2 4.300 4.300 0 018 2c0 6-8 11-8 11z"/>',star:'<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',down:'<path d="M6 9l6 6 6-6"/>',say:'<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.500 9a4 4 0 010 6"/>',dots:'<circle cx="5" cy="12" r=".6"/><circle cx="12" cy="12" r=".6"/><circle cx="19" cy="12" r=".6"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

// Little drawings for recipes without a photo
function art(k){
  const g='#E3A74F',d='#B9742B',c='#A1113C',w='#fff',n='#5B2B1C',b='#FFD968';
  const m={loaf:`<rect x="14" y="36" width="92" height="50" rx="20" fill="${d}"/><rect x="19" y="36" width="82" height="42" rx="18" fill="${g}"/><path d="M34 52q26-14 52 0" stroke="#F6D28D" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  pie:`<circle cx="60" cy="60" r="45" fill="${d}"/><circle cx="60" cy="60" r="37" fill="${c}"/><g stroke="${g}" stroke-width="8">${[-24,-8,8,24].map(x=>{const y=Math.sqrt(1369-x*x)-1;return`<path d="M${60+x} ${60-y}V${60+y}M${60-y} ${60+x}H${60+y}"/>`}).join('')}</g><circle cx="60" cy="60" r="41" fill="none" stroke="${g}" stroke-width="8" stroke-dasharray="9 3"/>`,
  cookies:[[42,42,25],[82,70,27],[36,88,17]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${g}"/>`+[[-.4,-.3],[.35,-.4],[.05,.1],[-.35,.45],[.5,.3]].map(([p,q])=>`<circle cx="${x+p*r}" cy="${y+q*r}" r="${r*.14}" fill="${n}"/>`).join('')).join(''),
  square:`<rect x="22" y="22" width="76" height="76" rx="6" fill="${n}"/><path d="M47 22v76M73 22v76M22 47h76M22 73h76" stroke="#CFE0B4" stroke-width="4"/><path d="M29 30l10 4M54 56l12 5M80 82l9 3M80 33l9-3M29 84l9-4" stroke="#8A4A34" stroke-width="3" stroke-linecap="round"/>`,
  butter:`<circle cx="60" cy="60" r="44" fill="${d}"/><circle cx="60" cy="60" r="40" fill="#F2BE5C"/><path d="M34 38l52 52M52 25l42 42M25 53l42 42M86 38L34 90M68 25L26 67M95 53L53 95" stroke="${d}" stroke-width="3" stroke-linecap="round"/>`,
  rolls:[[38,38],[82,38],[38,82],[82,82]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="21" fill="${g}"/><path d="M${x} ${y}q5-6 7 1t-9 7-9-12 17-6 7 21" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`).join(''),
  cupcakes:[[36,64],[84,64]].map(([x,y])=>`<path d="M${x-17} ${y}h34l-5 28h-24z" fill="${c}"/><circle cx="${x}" cy="${y-9}" r="20" fill="${w}"/><circle cx="${x}" cy="${y-27}" r="5" fill="${c}"/>`).join(''),
  bread:`<ellipse cx="60" cy="62" rx="46" ry="36" fill="${d}"/><ellipse cx="60" cy="58" rx="42" ry="31" fill="${g}"/><path d="M38 44l12 24M56 38l12 27M75 40l10 22" stroke="#FBE6B9" stroke-width="6" stroke-linecap="round"/>`,
  scones:`<g><rect x="30" y="58" width="60" height="30" rx="9" fill="${g}"/><path d="M28 58h64" stroke="${c}" stroke-width="8" stroke-linecap="round"/><path d="M32 51h56" stroke="${w}" stroke-width="8" stroke-linecap="round"/><rect x="30" y="24" width="60" height="24" rx="12" fill="${d}"/></g>`,
  bowl:`<path d="M18 52h84c0 28-18 44-42 44S18 80 18 52z" fill="${c}"/><ellipse cx="60" cy="52" rx="42" ry="11" fill="${b}"/><path d="M66 50L88 16" stroke="${d}" stroke-width="7" stroke-linecap="round"/>`};
  return`<svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${m[k]||m.bowl}</svg>`;
}
const guessArt=t=>[['cookies',/cookie|biscuit|koek(je|jes)\b/i],['cupcakes',/cupcake|muffin/i],['rolls',/roll|bun\b/i],['square',/brownie|blondie|bar\b|bars\b/i],['loaf',/loaf|banana bread|bananenbrood|\bcake$/i],['bread',/bread|brood|focaccia/i],['pie',/pie|tart|taart|crumble/i],['scones',/scone/i]].find(x=>x[1].test(t))?.[0]||'bowl';
const pic=r=>r.img?(r.img.startsWith('db:')?`<img data-db="${esc(r.img.slice(3))}" alt="">`:`<img src="${esc(r.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-art="${esc(r.art||guessArt(r.title))}">`):art(r.art||guessArt(r.title));

// ---------- storage: everything lives on this device ----------
let db,S;const photos=new Map();
const fresh=()=>({v:1,recipes:structuredClone(STARTERS),bakes:[],have:['flour','sugar','butter','egg'],time:120,units:'metric',boards:[],timers:[],bake:null,hint:0});
const req=r=>new Promise((y,n)=>{r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const kv=(mode)=>db.transaction('kv',mode).objectStore('kv');
async function open(){
  try{const o=indexedDB.open('crumb',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');db=await req(o);S=await req(kv('readonly').get('state'))}catch(e){console.warn(e)}
  S={...fresh(),...S};
}
let warned;
async function save(){try{if(!db)throw 0;await req(kv('readwrite').put(JSON.parse(JSON.stringify(S)),'state'))}catch{if(!warned){warned=1;toast('This browser isn\'t saving changes. Turn off private browsing.')}}}
async function putPhoto(data){const id=uid();photos.set(id,data);if(db)await req(kv('readwrite').put(data,'photo:'+id));return'db:'+id}
async function getPhoto(id){if(!photos.has(id)&&db)photos.set(id,await req(kv('readonly').get('photo:'+id)));return photos.get(id)}
const dropPhoto=ref=>{if(ref&&ref.startsWith('db:')&&db)kv('readwrite').delete('photo:'+ref.slice(3))};
function hydrate(root=document){
  $$('img[data-db]',root).forEach(async i=>{const k=i.dataset.db;i.removeAttribute('data-db');const d=await getPhoto(k);if(d)i.src=d});
  $$('img[data-art]',root).forEach(i=>{const f=()=>{const t=document.createElement('template');t.innerHTML=art(i.dataset.art);i.replaceWith(t.content)};i.onerror=f;if(i.complete&&i.src&&!i.naturalWidth&&i.loading!=='lazy')f()});
}
function shrink(file){return new Promise((y,n)=>{const u=URL.createObjectURL(file),i=new Image;i.onload=()=>{const k=Math.min(1,1200/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);y(c.toDataURL('image/jpeg',.8))};i.onerror=n;i.src=u})}

// ---------- helpers ----------
const rec=id=>S.recipes.find(r=>r.id===id)||(draft&&draft.id===id?draft:null);
const bakesOf=id=>S.bakes.filter(b=>b.rid===id).sort((a,b)=>b.at-a.at);
let draft=null,tt;
function toast(t,act,label){const e=$('#toast');e.innerHTML=esc(t)+(act?`<button data-act="${act}">${esc(label)}</button>`:'');e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),act?9000:3200)}
function sheet(title,body){const d=$('#sheet');d.innerHTML=`<div class="sh"><header><h2>${esc(title)}</h2><button data-act="close" aria-label="Close">${ic('x')}</button></header>${body}</div>`;if(!d.open)d.showModal();d.scrollTop=0;hydrate(d)}
const closeSheet=()=>$('#sheet').open&&$('#sheet').close();
const go=h=>{location.hash=h};
const starRow=n=>`<span class="st" role="img" aria-label="${n} out of 5 stars">${[1,2,3,4,5].map(i=>ic('star').replace('class="i"',`class="i ${i<=n?'on':''}"`)).join('')}</span>`;
const day=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:new Date(t).getFullYear()===new Date().getFullYear()?undefined:'numeric'});
const hm=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const row=(r,sub)=>`<a class="row" href="#r/${r.id}"><span class="pic">${pic(r)}</span><div><h3>${esc(r.title)}</h3><p class="small soft">${sub||dur(totalMins(r))+(r.makes?', '+esc(r.makes):'')}</p></div></a>`;
const isIOS=/iPhone|iPad/.test(navigator.userAgent),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;

// ---------- pages ----------
const TIMES=[[45,'under an hour'],[120,'an hour or two'],[300,'an afternoon'],[9999,'all the time in the world']];
function matches(){
  const have=new Set(S.have);
  return S.recipes.filter(r=>r.ing.length&&totalMins(r)<=S.time).map(r=>{
    const need=new Map();r.ing.forEach(x=>{const i=parseIng(x);if(i.head)return;const k=i.k?i.k.key:i.name;if(k&&!ALWAYS.has(k))need.set(k,i.k?i.k.label:i.name.split(/[,(]/)[0].trim())});
    const miss=[...need].filter(([k])=>!have.has(k)).map(x=>x[1]);return{r,miss};
  }).sort((a,b)=>a.miss.length-b.miss.length||(b.r.fav|0)-(a.r.fav|0));
}
const V={};
V.home=()=>{
  const h=S.have.map(k=>ING.find(i=>i.key===k)?.label).filter(Boolean),m=matches(),b=S.bake&&rec(S.bake.id);
  const list=h.length?(h.length>3?h.slice(0,3).join(', ')+` and ${h.length-3} more thing${h.length>4?'s':''}`:h.length>1?h.slice(0,-1).join(', ')+' and '+h[h.length-1]:h[0]):'an empty cupboard';
  return`<div class="top"><h1 class="say">I’ve got <span role="button" tabindex="0" data-act="time">${TIMES.find(t=>t[0]===S.time)[1]}</span> and <span role="button" tabindex="0" data-act="have">${esc(list)}</span>.</h1><p class="hint">Tap the red words to change them.</p></div>
  ${b?`<div class="sec"><a class="btn wide" href="#bake/${b.id}">Continue baking ${esc(b.title)}</a></div>`:''}
  <div class="sec"><h2>You could bake</h2>${m.slice(0,5).map(({r,miss})=>row(r,miss.length?`Still need ${esc(miss.slice(0,3).join(', '))}${miss.length>3?` and ${miss.length-3} more`:''}`:`<span class="good">You have everything</span>`)).join('')||'<p class="soft">Nothing in your recipes fits that time. Give yourself a little longer, or find something new.</p>'}
  <a class="link" href="#find">Find something new</a></div>
  ${isIOS&&!standalone&&!S.hint?`<div class="sec"><div class="note" style="margin:0"><h3>Put Crumb on your home screen first</h3><p>Tap Safari’s Share button, then “Add to Home Screen”. The home screen app keeps its own recipes, so start saving there and not here.</p><button class="link" data-act="hint">Got it</button></div></div>`:''}`;
};
let ideas=null;
V.find=()=>`<div class="top"><h1>Find a recipe</h1>
  <form data-form="pinsearch" class="join" style="margin-top:18px"><input type="search" name="q" placeholder="Lemon cheesecake" aria-label="What do you want to bake?" enterkeyhint="search"><button class="btn">Search</button></form>
  <p class="hint small">Opens Pinterest. When you like a pin, tap Share, copy the link and come back here.</p>
  <form data-form="link" class="join" style="margin-top:20px"><input type="text" inputmode="url" name="u" placeholder="Paste a pin or recipe link" aria-label="Pin or recipe link" autocomplete="off"><button class="btn">Get recipe</button></form>
  </div>
  <div class="sec"><h2>From your Pinterest</h2>${S.boards.length?`<div class="scroll">${S.boards.map((b,i)=>`<button class="chip" data-act="board" data-i="${i}" aria-pressed="${i===(S.bi||0)}">${esc(b.name)}</button>`).join('')}<button class="chip" data-act="addboard">Add a board</button></div><div id="pins" style="margin-top:14px"><p class="soft">Loading your pins…</p></div>`:`<p class="soft">Connect a public board and your saved pins show up here. Tap one to get the actual recipe.</p><button class="btn alt" style="margin-top:14px" data-act="addboard">Connect a board</button>`}</div>
  <div class="sec"><h2>Ideas for today</h2><div id="ideas"><p class="soft">Loading ideas…</p></div></div>
  <div class="sec"><button class="link" data-act="new">Write or paste a recipe yourself</button></div>`;
const grid=(a,act)=>`<div class="pins">${a.map((p,i)=>`<button data-act="${act}" data-i="${i}"><img src="${esc(p.img)}" alt="" loading="lazy" referrerpolicy="no-referrer"><b>${esc(p.title||'Untitled pin')}</b></button>`).join('')}</div>`;
let curPins=[];
async function loadFind(){
  if(S.boards.length){const b=S.boards[S.bi||0]||S.boards[0];try{const d=await boardPins(b.url);curPins=d.pins;if($('#pins'))$('#pins').innerHTML=(d.pins.length?grid(d.pins,'pin'):'<p class="soft">This board has no pins yet.</p>')+`<button class="link" data-act="rmboard">Disconnect this board</button>`}catch{if($('#pins'))$('#pins').innerHTML=`<p class="soft">Couldn’t load this board. Check your connection and that the board is still public.</p><button class="link" data-act="rmboard">Disconnect this board</button>`}}
  try{if(!ideas){const j=await(await fetch('https://www.themealdb.com/api/json/v1/1/filter.php?c=Dessert')).json();const a=j.meals.filter(m=>!/pancake|pudding$/i.test(m.strMeal)),s=Math.floor(Date.now()/864e5)*5%a.length;ideas=[...a.slice(s),...a.slice(0,s)].slice(0,8).map(m=>({id:m.idMeal,title:m.strMeal,img:safeUrl(m.strMealThumb)+'/medium'}))}
    if($('#ideas'))$('#ideas').innerHTML=grid(ideas,'idea')+'<p class="small soft">Recipes and photos from <a href="https://www.themealdb.com" target="_blank" rel="noopener">TheMealDB</a></p>'}catch{if($('#ideas'))$('#ideas').innerHTML='<p class="soft">Ideas need an internet connection.</p>'}
}
let filt={q:'',fav:false};
const bookList=()=>{const q=filt.q.toLowerCase(),a=S.recipes.filter(r=>(!filt.fav||r.fav)&&(!q||(r.title+' '+r.ing.join(' ')).toLowerCase().includes(q)));return a.map(r=>{const b=bakesOf(r.id);return row(r,b.length?`Baked ${b.length===1?'once':b.length+' times'} ${starRow(b[0].stars)}`:'')}).join('')||`<p class="soft">${filt.fav&&!q?'No favourites yet. Tap the heart on a recipe you love.':'No recipe matches that.'}</p>`};
V.book=()=>`<div class="top"><h1>Your recipes</h1><input type="search" id="q" style="margin-top:18px" value="${esc(filt.q)}" placeholder="Search by name or ingredient" aria-label="Search your recipes"></div>
  <div class="sec" style="padding-top:18px"><div class="chips"><button class="chip" data-act="fav" aria-pressed="${filt.fav}">Favourites</button><button class="chip" data-act="new">Add a recipe</button></div><div id="list" style="margin-top:8px">${bookList()}</div></div>`;
V.diary=()=>`<div class="top"><h1>Baking diary</h1><p class="hint">${S.bakes.length?`${S.bakes.length} ${S.bakes.length===1?'bake':'bakes'} so far.`:'Every bake you finish lands here, with your photo and what to change next time.'}</p></div><div class="sec">${[...S.bakes].sort((a,b)=>b.at-a.at).map(b=>`<article class="entry">${b.img?`<div class="im">${pic(b)}</div>`:''}<h2>${esc(b.title)}</h2><p class="soft small">${day(b.at)}${b.tin?', '+esc(b.tin):''}</p><p>${starRow(b.stars)}</p>${b.note?`<p class="note" style="margin-top:8px">${esc(b.note)}</p>`:''}${rec(b.rid)?`<a class="link" href="#r/${b.rid}">Bake it again</a>`:''} <button class="link" style="margin-left:18px" data-act="delbake" data-id="${b.id}">Delete</button></article>`).join('')||`<a class="btn wide" href="#home">Pick something to bake</a>`}</div>`;
V.help=()=>`<div class="top"><h1>Help in the kitchen</h1></div>
  <div class="sec"><h2>What went wrong?</h2>${FIXES.map(([t,c,r])=>`<details><summary>${t}${ic('down')}</summary><div class="in"><p><b>Why it happens</b></p><ul>${c.map(x=>`<li>${x}</li>`).join('')}</ul><div class="rescue"><b>Save it now</b><br>${r}</div></div></details>`).join('')}</div>
  <div class="sec"><h2>Cups to grams</h2><div class="join"><input type="text" id="cq" value="1" inputmode="text" aria-label="Amount" style="flex:0 0 74px"><select id="cu" aria-label="Unit"><option value="cup">cups</option><option value="tbsp">tbsp</option><option value="tsp">tsp</option><option value="oz">oz</option></select><select id="ci" aria-label="Ingredient">${ING.filter(i=>i.d&&!['lemon','orange','banana','apple'].includes(i.key)).sort((a,b)=>a.label.localeCompare(b.label)).map(i=>`<option value="${i.key}" ${i.key==='flour'?'selected':''}>${i.label}</option>`).join('')}</select></div><p class="big" id="co"></p><p class="small soft">Cup weights are averages. Oz here means weight, not fluid ounces.</p></div>
  <div class="sec"><h2>Run out of something?</h2><div class="chips">${Object.keys(SWAPS).map(k=>`<button class="chip" data-act="swapinfo" data-k="${k}">${ING.find(i=>i.key===k).label}</button>`).join('')}</div></div>
  <div class="sec"><h2>Keep your recipes safe</h2><p class="soft">Recipes, photos and diary are stored only on this device. Save a copy now and then, or use it to move to another phone.</p><div class="chips" style="margin-top:14px"><button class="btn alt" data-act="backup">Save a copy</button><label class="btn alt">Restore a copy<input type="file" id="restore" accept=".json,application/json" hidden></label></div><p class="small soft" style="margin-top:16px">Pinned links are read through a service called Jina Reader, which sees the link but nothing else from this app.</p></div>`;
function conv(){const q=num($('#cq').value||'0')||0,u=$('#cu').value,i=ING.find(x=>x.key===$('#ci').value),v=u==='oz'?q*28.35:q*ML[u]*(i.d==='ml'?1:i.d/240);$('#co').textContent=metric(v)+(i.d==='ml'&&u!=='oz'?' ml':' g')}

// The tin, drawn to scale. Drag the knob and the recipe follows.
function drawTin(r){
  const t=r.mine||r.tin,o=r.tin,k=6.1,cx=170,cy=132,sh=(t,at)=>t.s==='round'?`<circle cx="${cx}" cy="${cy}" r="${t.a*k/2}" ${at}/>`:`<rect x="${cx-t.a*k/2}" y="${cy-t.b*k/2}" width="${t.a*k}" height="${t.b*k}" rx="9" ${at}/>`;
  const kx=t.s==='round'?cx+t.a*k/2*.7071:cx+t.a*k/2,ky=t.s==='round'?cy+t.a*k/2*.7071:cy+t.b*k/2;
  return{at:`translate(${kx} ${ky})`,body:`${sh(t,'fill="#E3A74F" stroke="#59644D" stroke-width="7"')}${sh(o,'fill="none" stroke="#A1113C" stroke-width="2.500" stroke-dasharray="2 7" stroke-linecap="round"')}<text x="${cx}" y="${cy+8}" text-anchor="middle" style="font:700 ${Math.min(t.a,t.b||99)<13?17:25}px Gabarito" fill="#26301D">${tinName(t).replace(' round','').replace(' square','')}</text>`};
}
// The knob element stays put while dragging; phones drop the touch if it is replaced.
const tinSvg=r=>{const d=drawTin(r);return`<svg class="draw" viewBox="0 0 340 264" role="img" aria-label="Your tin, drawn to scale"><g id="tinb">${d.body}</g><g class="knob" transform="${d.at}"><circle r="28" fill="transparent"/><circle r="15" fill="#A1113C" stroke="#fff" stroke-width="3"/><path d="M-5-5L5 5M5 1v4H1M-5-1v-4h4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g></svg>`};
function tinMsg(r){const f=factor(r);if(Math.abs(f-1)<.02)return'The same size as the recipe uses. Drag the red knob to match your own tin.';return`${f>1?`${Math.round((f-1)*100)}% more`:`${Math.round((1-f)*100)}% less`} of everything than the recipe (dotted line), so it bakes to the same height. ${f>1?'It may need a few extra minutes.':'Start checking a few minutes early.'}`}
const slider=(n,l,v)=>`<label class="small">${l}<input type="range" min="10" max="40" value="${v}" data-tin="${n}"></label>`;
function tinBox(r){
  if(!r.tin)return`<section class="tin"><h2>How much?</h2><div class="seg" style="margin-top:14px">${[.5,1,1.5,2,3].map(m=>`<button data-act="mult" data-m="${m}" aria-pressed="${(r.mult||1)===m}">${m===.5?'½':m===1.5?'1½':m}×</button>`).join('')}</div><button class="link small" data-act="settin">This recipe uses a cake tin</button></section>`;
  const t=r.mine||r.tin;return`<section class="tin"><h2>Fit it to your tin</h2><div id="draw">${tinSvg(r)}</div><div class="seg"><button data-act="shape" data-s="round" aria-pressed="${t.s==='round'}">Round</button><button data-act="shape" data-s="rect" aria-pressed="${t.s==='rect'}">Rectangle</button></div><div style="margin-top:10px">${t.s==='round'?slider('a','Across',t.a):slider('a','Long side',t.a)+slider('b','Short side',t.b)}</div><p id="tinmsg" class="small">${tinMsg(r)}</p><button class="link small" data-act="settin">Recipe’s tin is wrong? Change it</button></section>`;
}
const ticks=new Set();
function ingList(r){const f=factor(r);return r.ing.map((x,n)=>{const s=show(x,f,S.units);if(s.i.head)return`<li class="h">${esc(s.i.head)}</li>`;const sw=r.swaps&&r.swaps[n],k=s.i.k&&SWAPS[s.i.k.key];return`<li><button class="tick ${ticks.has(r.id+n)?'done':''}" data-act="tick" data-n="${n}" aria-pressed="${ticks.has(r.id+n)}"><span class="amt">${s.amt}</span><span>${sw?`<s>${esc(s.name)}</s><span class="swapped">${esc(swapText(r,n,sw))}</span>`:esc(s.name)}</span></button>${k?`<button class="sw" data-act="swap" data-n="${n}" aria-label="Swap ${esc(s.name)}">Swap</button>`:''}</li>`}).join('')}
V.r=id=>{
  const r=rec(id);if(!r)return V.book();const last=bakesOf(id).find(b=>b.note),isDraft=draft===r;
  return`<div class="hero">${pic(r)}<nav><button class="round" data-act="back" aria-label="Back">${ic('back')}</button>${isDraft?'':`<span style="display:flex;gap:8px"><button class="round ${r.fav?'on':''}" data-act="heart" aria-label="Favourite" aria-pressed="${!!r.fav}">${ic('heart')}</button><button class="round" data-act="more" aria-label="More options">${ic('dots')}</button></span>`}</nav></div>
  <div class="sec" style="padding-top:20px"><h1>${esc(r.title)}</h1><p class="meta">${r.steps.length?`<span>${dur(totalMins(r))}</span>`:''}${r.makes?`<span>${esc(r.makes)}</span>`:''}${r.src?`<a href="${esc(safeUrl(r.src))}" target="_blank" rel="noopener">${esc(new URL(r.src).hostname.replace('www.',''))}</a>`:''}</p>${last?`<div class="note"><b>From last time (${day(last.at)})</b><br>${esc(last.note)}</div>`:''}</div>
  ${r.ing.length?tinBox(r):''}
  <div class="sec"><h2>Ingredients</h2>${r.ing.length?`<div class="seg"><button data-act="units" data-u="metric" aria-pressed="${S.units==='metric'}">Grams</button><button data-act="units" data-u="as" aria-pressed="${S.units==='as'}">As written</button></div><ul class="ing" id="ing">${ingList(r)}</ul>`:`<p class="soft">This page didn’t give up its recipe. Open it, copy the ingredients and steps, then add them here.</p><div class="chips" style="margin-top:14px"><button class="btn" data-act="edit">Add the recipe</button></div>`}</div>
  ${r.steps.length?`<div class="sec"><h2>Steps</h2><ol class="steps">${r.steps.map(s=>`<li><span>${esc(S.units==='metric'?metricStep(s):s)}</span></li>`).join('')}</ol></div>`:''}
  ${isDraft?`<div class="start"><button class="btn" data-act="keep">Save to my recipes</button></div>`:r.steps.length?`<div class="start"><button class="btn alt" data-act="plan" aria-label="Plan when to start">${ic('clock')}Plan</button><a class="btn" href="#bake/${r.id}">Start baking</a></div>`:''}`;
};
V.edit=id=>{const r=id==='new'?(draft&&draft.id==='new'?draft:{title:'',ing:[],steps:[]}):rec(id);if(!r)return V.book();
  return`<div class="top"><button class="link" data-act="back" style="color:var(--ink)">${ic('back')}Back</button><h1>${id==='new'?'New recipe':'Edit recipe'}</h1>${id==='new'||!r.ing.length?`<button class="btn alt" style="margin-top:16px" data-act="pastetext">Paste a whole recipe</button>`:''}</div>
  <form class="sec" data-form="edit" data-id="${esc(id)}"><label class="photo"><input type="file" accept="image/*" id="photo">${r.img?pic(r):'Add a photo'}</label>
  <label class="field"><span>Name</span><input type="text" name="title" required value="${esc(r.title)}"></label>
  <div class="join"><label class="field" style="flex:1"><span>Minutes in total</span><input type="number" name="mins" min="0" value="${r.mins||''}"></label><label class="field" style="flex:1"><span>Makes</span><input type="text" name="makes" value="${esc(r.makes||'')}" placeholder="12 slices"></label></div>
  <label class="field"><span>Ingredients, one per line</span><textarea name="ing" rows="9" placeholder="200 g flour&#10;2 eggs">${esc(r.ing.join('\n'))}</textarea></label>
  <label class="field"><span>Steps, one per line</span><textarea name="steps" rows="11">${esc(r.steps.join('\n'))}</textarea></label>
  <button class="btn wide">Save recipe</button></form>`};

// ---------- baking mode ----------
let lock;
async function wake(){try{lock=await navigator.wakeLock?.request('screen')}catch{}}
V.bake=id=>{
  const r=rec(id);if(!r||!r.steps.length)return V.home();if(!S.bake||S.bake.id!==id){S.bake={id,step:0};save()}
  const n=Math.min(S.bake.step,r.steps.length-1),t=metricStepIf(r.steps[n]),use=usedIn(r.steps[n],r),f=factor(r),last=n===r.steps.length-1;
  return`<div class="bake"><header><button data-act="stopbake" aria-label="Leave baking mode">${ic('x')}</button><div class="bar" role="img" aria-label="Step ${n+1} of ${r.steps.length}">${r.steps.map((_,i)=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div><button data-act="say" aria-label="Read this step aloud">${ic('say')}</button></header>
  <div class="txt"><p class="${t.length>170?'long':''}">${esc(t)}</p>${times(t).map(x=>`<button class="tbtn" data-act="timer" data-m="${x.lo}">${ic('clock')}Start ${dur(x.lo)} timer</button>`).join('')}
  ${use.length?`<ul class="need">${use.map(x=>{const s=show(x.raw,f,S.units),sw=r.swaps&&r.swaps[x.n];return`<li><span class="amt">${sw?'':s.amt}</span><span>${esc(sw?swapText(r,x.n,sw):s.name)}</span></li>`}).join('')}</ul>`:''}</div>
  <div class="go"><button class="btn back" data-act="prev" ${n?'':'disabled'} aria-label="Previous step">${ic('back')}</button><button class="btn" data-act="${last?'finish':'next'}">${last?'It’s baked!':'Next step'}</button></div></div>`;
};
const metricStepIf=s=>S.units==='metric'?metricStep(s):s;

// Timers keep their end time, so they survive leaving the app
let ac;
function audio(){ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}
function beep(){if(!ac)return;[0,.22,.44].forEach(d=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;o.connect(g).connect(ac.destination);g.gain.setValueAtTime(.0001,ac.currentTime+d);g.gain.exponentialRampToValueAtTime(.4,ac.currentTime+d+.02);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d+.18);o.start(ac.currentTime+d);o.stop(ac.currentTime+d+.2)})}
let tick=0;
function paintTimers(){
  const now=Date.now(),e=$('#timers'),key=S.timers.map(t=>t.id+(t.end<=now)).join();
  if(e.dataset.k!==key){e.dataset.k=key;e.innerHTML=S.timers.map(t=>`<div class="timer ${t.end<=now?'ring':''}" data-t="${t.id}"><b></b><span>${esc(t.label)}</span>${t.end<=now?`<button data-act="tplus" data-id="${t.id}">+5 min</button>`:''}<button data-act="tstop" data-id="${t.id}">${t.end<=now?'Done':'Stop'}</button></div>`).join('')}
  let ring=false;S.timers.forEach(t=>{const l=Math.max(0,Math.ceil((t.end-now)/1000)),h=Math.floor(l/3600),m=Math.floor(l%3600/60);if(!l)ring=true;$(`[data-t="${t.id}"] b`).textContent=l?(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(l%60).padStart(2,'0'):'Time!'});
  if(ring&&tick++%2===0){beep();navigator.vibrate?.(300)}
}

// ---------- sheets ----------
function swapText(r,n,j){
  const i=parseIng(r.ing[n]),k=SWAPS[i.k.key],o=k.o[j-1],f=factor(r);if(!o)return'';
  let base=['egg'].includes(i.k.key)?(i.q||1)*f:['bakingpowder','bakingsoda'].includes(i.k.key)?(i.u==='tbsp'?i.q*3:i.u==='g'?i.q/4:i.q||1)*f:i.k.key==='yeast'?(gramsOf(r.ing[n],f)||(i.q||0)*(i.u==='tsp'?3:7)*f):gramsOf(r.ing[n],f);
  return fillSwap(o,base/k.per,k.per);
}
const amtU=(v,u)=>u==='tsp'&&v>=3?frac(v/3)+' tbsp':u==='tsp'||u==='tbsp'?frac(v)+' '+u:metric(v)+' '+u;
function fillSwap(o,x){const nm=o[0].replace(/\{([\d.]+) (\w+)\}/g,(_,v,u)=>x?amtU(v*x,u):'some');return x?amtU(o[1]*x,o[2]==='x'?'g':o[2])+' '+nm:nm}
function planSheet(r){
  const tot=r.steps.reduce((s,x)=>s+stepMins(x),0),d=planEnd||(()=>{const e=new Date(Date.now()+(tot+10)*6e4);e.setMinutes(Math.ceil(e.getMinutes()/30)*30,0,0);return+e})();planEnd=d;
  let t=d-tot*6e4;const start=t,late=start<Date.now()-6e4,today=new Date().toDateString();
  const li=r.steps.map(s=>{const m=stepMins(s),x=`<li><b>${hm(t)}${new Date(t).toDateString()!==today?`<small>${new Date(t).toLocaleDateString('en-GB',{weekday:'long'})}</small>`:''}</b><span>${esc(metricStepIf(s).split(/(?<=[.!])\s/)[0])}</span></li>`;t+=m*6e4;return x}).join('');
  const L=new Date(d-new Date(d).getTimezoneOffset()*6e4).toISOString().slice(0,16);
  sheet('When should it be ready?',`<input type="datetime-local" id="ready" value="${L}" aria-label="Ready at" style="width:100%;min-height:50px;border:1.5px solid #A9B897;border-radius:12px;padding:8px 14px;background:#fff"><p style="margin-top:14px;font-size:19px">${late?`<b>That’s too soon.</b> Start now and it’s ready around ${hm(Date.now()+tot*6e4)}.`:`Start at <b>${hm(start)}</b>${new Date(start).toDateString()!==today?' on '+new Date(start).toLocaleDateString('en-GB',{weekday:'long'}):''}.`}</p><ul class="plan">${li}<li><b>${hm(d)}</b><span>Ready</span></li></ul><p class="small soft">An estimate from the times in the steps, plus a few minutes of hands-on work for each.</p>`);
}
let planEnd=0,stars=4,diaryPhoto=null,editPhoto=null;
const starsHtml=()=>[1,2,3,4,5].map(i=>`<button type="button" class="${i<=stars?'on':''}" data-act="star" data-n="${i}" aria-label="${i} star${i>1?'s':''}" aria-pressed="${i===stars}">${ic('star')}</button>`).join('');
function waiting(){sheet('Getting the recipe',`<div class="wait"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="46" fill="#E6EFD8"/><circle cx="60" cy="60" r="36" fill="#FFD968"/><g class="spin"><path d="M60 60L92 30" stroke="#A1113C" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="60" r="9" fill="#A1113C"/></g></svg><p style="margin-top:14px">Reading the page and sorting out the ingredients. This can take up to half a minute.</p></div>`)}
let job=0;
async function runImport(link,pin){
  const me=++job;waiting();
  try{const r=await importLink(link);if(me!==job)return;if(pin&&!r.img)r.img=pin.img;draft={...r,title:r.title||pin?.title||'Untitled recipe',id:'d'+uid()};closeSheet();go('r/'+draft.id)}
  catch(e){if(me!==job)return;const board=/pinterest\./.test(link)&&!pinId(link);sheet('That didn’t work',`<p>${e.message==='nolink'?'That isn’t a link. It should start with https://':board?'That link isn’t a single pin. To see a whole board, use “Connect a board” instead.':'The page couldn’t be read. Check your connection, or copy the recipe’s text and paste it in.'}</p><button class="btn wide" style="margin-top:18px" data-act="new">Paste the text instead</button>`)}
}

// ---------- actions ----------
const cur=()=>{const [v,id]=location.hash.slice(1).split('/');return{v:v||'home',id}};
const A={
  close:()=>{job++;closeSheet()},
  back:()=>history.length>1?history.back():go('home'),
  hint:()=>{S.hint=1;save();render()},
  time:()=>sheet('How much time do you have?',TIMES.map(([m,l])=>`<button class="row" data-act="settime" data-m="${m}"><h3>${l[0].toUpperCase()+l.slice(1)}</h3></button>`).join('')),
  settime:d=>{S.time=+d.m;save();closeSheet();render()},
  have:()=>sheet('What’s in the kitchen?',`<div class="chips">${ING.filter(i=>i.p).sort((a,b)=>a.label.localeCompare(b.label)).map(i=>`<button class="chip" data-act="toggle" data-k="${i.key}" aria-pressed="${S.have.includes(i.key)}">${i.label}</button>`).join('')}</div><button class="btn wide" style="margin-top:20px" data-act="havedone">Show what I can bake</button>`),
  toggle:(d,b)=>{const on=S.have.includes(d.k);S.have=on?S.have.filter(x=>x!==d.k):[...S.have,d.k];b.setAttribute('aria-pressed',!on);save()},
  havedone:()=>{closeSheet();render()},
  fav:()=>{filt.fav=!filt.fav;render()},
  new:()=>{closeSheet();draft=null;if(cur().v==='edit')render();else go('edit/new')},
  addboard:()=>sheet('Connect a Pinterest board',`<p class="soft">In Pinterest, open your board, tap Share and copy the link. The board has to be public. A link to your profile works too.</p><form data-form="board" style="margin-top:16px"><label class="field"><span>Board link</span><input type="text" inputmode="url" name="u" placeholder="https://www.pinterest.com/name/baking" autocomplete="off"></label><button class="btn wide">Connect board</button><p id="berr" role="alert" style="margin-top:12px;color:var(--cherry)"></p></form>`),
  board:d=>{S.bi=+d.i;save();render()},
  rmboard:()=>{S.boards.splice(S.bi||0,1);S.bi=0;save();render()},
  pin:d=>{const p=curPins[d.i];runImport('https://www.pinterest.com/pin/'+p.id+'/',p)},
  idea:async d=>{const me=++job;waiting();try{const j=await(await fetch('https://www.themealdb.com/api/json/v1/1/lookup.php?i='+encodeURIComponent(ideas[d.i].id))).json();if(me!==job)return;draft={...fromMeal(j.meals[0]),id:'d'+uid()};closeSheet();go('r/'+draft.id)}catch{if(me===job)sheet('That didn’t work','<p>The recipe couldn’t be loaded. Check your connection and try again.</p>')}},
  pasteclip:async()=>{try{const t=await navigator.clipboard.readText();if(/https?:\/\//.test(t))runImport(t);else toast('Copy the pin’s link first')}catch{go('find');toast('Paste the link in the box')}},
  keep:()=>{const r=draft;S.recipes.unshift(r);draft=null;save();navigator.storage?.persist?.();render();toast('Saved to your recipes')},
  heart:()=>{const r=rec(cur().id);r.fav=!r.fav;save();render(1)},
  more:()=>sheet(rec(cur().id).title,`<button class="row" data-act="edit"><h3>Edit recipe</h3></button><button class="row" data-act="share"><h3>Share recipe</h3></button><button class="row" data-act="del"><h3 style="color:var(--cherry)">Delete recipe</h3></button>`),
  edit:()=>{closeSheet();const r=rec(cur().id);go('edit/'+r.id)},
  share:async()=>{const r=rec(cur().id),f=factor(r),t=[r.title,'',...r.ing.map(x=>{const s=show(x,f,S.units);return s.i.head?'\n'+s.i.head:'• '+(s.amt+' '+s.name).trim()}),'',...r.steps.map((s,i)=>i+1+'. '+metricStepIf(s)),r.src?'\n'+r.src:''].join('\n');closeSheet();try{if(navigator.share)await navigator.share({title:r.title,text:t});else{await navigator.clipboard.writeText(t);toast('Recipe copied')}}catch(e){if(e.name!=='AbortError')toast('Sharing isn’t available here')}},
  del:()=>sheet('Delete this recipe?','<p>It will be gone from this device. Your diary entries stay.</p><button class="btn wide" style="margin-top:18px" data-act="delyes">Delete recipe</button>'),
  delyes:()=>{const id=cur().id;dropPhoto(rec(id).img);S.recipes=S.recipes.filter(r=>r.id!==id);if(S.bake?.id===id)S.bake=null;save();closeSheet();go('book');toast('Recipe deleted')},
  delbake:d=>sheet('Delete this diary entry?',`<p>The photo and note will be gone.</p><button class="btn wide" style="margin-top:18px" data-act="delbakeyes" data-id="${d.id}">Delete entry</button>`),
  delbakeyes:d=>{const b=S.bakes.find(x=>x.id===d.id);if(b)dropPhoto(b.img);S.bakes=S.bakes.filter(x=>x!==b);save();closeSheet();render(1)},
  units:d=>{S.units=d.u;save();render(1)},
  mult:d=>{const r=rec(cur().id);r.mult=+d.m;save();render(1)},
  shape:d=>{const r=rec(cur().id),t=r.mine||r.tin;if(t.s===d.s)return;r.mine=r.tin.s===d.s?{...r.tin}:d.s==='round'?{s:'round',a:24}:{s:'rect',a:30,b:20};save();render(1)},
  settin:()=>{const r=rec(cur().id),t=r.tin||{s:'round',a:24};sheet('Which tin does the recipe use?',`<form data-form="tin"><label class="field"><span>Shape</span><select name="s"><option value="round" ${t.s==='round'?'selected':''}>Round</option><option value="rect" ${t.s==='rect'?'selected':''}>Rectangle or square</option></select></label><div class="join"><label class="field" style="flex:1"><span>Size in cm</span><input type="number" name="a" min="8" max="45" required value="${t.a}"></label><label class="field" style="flex:1"><span>Other side, if it has one</span><input type="number" name="b" min="8" max="45" value="${t.b||''}"></label></div><button class="btn wide">Use this tin</button></form>${r.tin?'<button class="link" data-act="notin">It doesn’t use a tin</button>':''}`)},
  notin:()=>{const r=rec(cur().id);delete r.tin;delete r.mine;save();closeSheet();render(1)},
  tick:(d,b)=>{const k=cur().id+d.n,on=ticks.has(k);on?ticks.delete(k):ticks.add(k);b.classList.toggle('done',!on);b.setAttribute('aria-pressed',!on)},
  swap:d=>{const r=rec(cur().id),i=parseIng(r.ing[d.n]),s=show(r.ing[d.n],factor(r),S.units);sheet(`Instead of ${(s.amt+' '+i.k.label).trim()}`,SWAPS[i.k.key].o.map((o,j)=>`<button class="row" data-act="useswap" data-n="${d.n}" data-j="${j+1}"><div><h3>${esc(swapText(r,d.n,j+1))}</h3><p class="small soft">${o[3]}</p></div></button>`).join('')+(r.swaps?.[d.n]?`<button class="btn alt wide" style="margin-top:14px" data-act="useswap" data-n="${d.n}" data-j="0">Go back to ${esc(i.k.label)}</button>`:''))},
  useswap:d=>{const r=rec(cur().id);r.swaps=r.swaps||{};if(+d.j)r.swaps[d.n]=+d.j;else delete r.swaps[d.n];save();closeSheet();render(1)},
  swapinfo:d=>{const k=SWAPS[d.k],l=ING.find(i=>i.key===d.k).label;sheet(`Instead of ${d.k==='egg'?'1 egg':d.k==='yeast'?'1 g dried yeast':k.per===1?'1 tsp '+l:'100 g '+l}`,k.o.map(o=>`<div class="row"><div><h3>${esc(fillSwap(o,1))}</h3><p class="small soft">${o[3]}</p></div></div>`).join(''))},
  plan:()=>{planEnd=0;planSheet(rec(cur().id))},
  next:()=>{S.bake.step++;save();speechSynthesis?.cancel();render()},
  prev:()=>{S.bake.step=Math.max(0,S.bake.step-1);save();speechSynthesis?.cancel();render()},
  stopbake:()=>sheet('Leave baking mode?','<p>Your step and timers are kept, so you can pick it up again from the home page.</p><button class="btn wide" style="margin-top:18px" data-act="leave">Come back later</button><button class="link" style="width:100%;justify-content:center;margin-top:8px" data-act="quit">Stop this bake</button>'),
  leave:()=>{closeSheet();go('home')},
  quit:()=>{S.bake=null;S.timers=[];save();closeSheet();go('home')},
  say:()=>{const r=rec(cur().id),t=metricStepIf(r.steps[S.bake.step]);if(!window.speechSynthesis)return toast('This phone can’t read aloud');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/°C/g,'degrees').replace(/(\d)–(\d)/g,'$1 to $2'));u.lang=/\b(het|een|voeg|oven op)\b/i.test(t)?'nl-NL':'en-GB';u.rate=.95;speechSynthesis.speak(u)},
  timer:d=>{audio();const r=rec(cur().id);S.timers.push({id:uid(),end:Date.now()+d.m*6e4,label:`${r.title}, step ${S.bake.step+1}`});save();paintTimers();toast('Keep Crumb open to hear the timer')},
  tstop:d=>{S.timers=S.timers.filter(t=>t.id!==d.id);save();paintTimers()},
  tplus:d=>{audio();const t=S.timers.find(t=>t.id===d.id);t.end=Date.now()+3e5;save();paintTimers()},
  finish:()=>{stars=4;diaryPhoto=null;sheet('How did it turn out?',`<form data-form="diary"><label class="photo"><input type="file" accept="image/*" id="dphoto">Add a photo</label><div class="stars" id="stars">${starsHtml()}</div><label class="field" style="margin-top:14px"><span>What would you change next time?</span><textarea name="note" rows="3" placeholder="Less sugar, 5 minutes longer"></textarea></label><button class="btn wide">Save to diary</button></form>`)},
  star:d=>{stars=+d.n;$('#stars').innerHTML=starsHtml()},
  pastetext:()=>sheet('Paste a whole recipe',`<form data-form="paste"><p class="soft" style="margin-bottom:12px">Copy the text from a website, message or document. Crumb sorts out the ingredients and steps.</p><textarea name="t" rows="10" aria-label="Recipe text" required></textarea><button class="btn wide" style="margin-top:14px">Sort it out</button></form>`),
  backup:async()=>{const ph={};for(const b of [...S.recipes,...S.bakes])if(b.img?.startsWith('db:'))ph[b.img.slice(3)]=await getPhoto(b.img.slice(3));const name=`crumb-${new Date().toISOString().slice(0,10)}.json`,f=new File([JSON.stringify({crumb:1,state:S,photos:ph})],name,{type:'application/json'});try{if(isIOS&&navigator.canShare?.({files:[f]}))return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
};
document.addEventListener('click',e=>{
  if(e.target===$('#sheet')){job++;return closeSheet()}
  const b=e.target.closest('[data-act]');if(b&&A[b.dataset.act]){$('#toast').classList.remove('on');A[b.dataset.act](b.dataset,b)}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('span[role=button]')){e.preventDefault();e.target.click()}});
$('#sheet').addEventListener('cancel',()=>job++);
let away=0;
document.addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),k=f.dataset.form;
  if(k==='pinsearch'){if(!d.q.trim())return;away=1;window.open('https://www.pinterest.com/search/pins/?q='+encodeURIComponent(d.q.trim()+(/recipe|recept/i.test(d.q)?'':' recipe')),'_blank','noopener')}
  if(k==='link')runImport(d.u);
  if(k==='board'){const er=$('#berr'),b=$('.btn',f);let u=safeUrl((d.u.match(/https?:\/\/\S+/)||[/pinterest\./.test(d.u)?'https://'+d.u.trim():''])[0]);b.disabled=true;er.textContent='';b.textContent='Connecting…';
    try{if(!u||!/^(.+\.)?(pinterest\.[a-z.]+|pin\.it)$/.test(new URL(u).hostname))throw 0;u=await resolvePin(u);const r=await boardPins(u);S.boards.push({url:u,name:r.name});S.bi=S.boards.length-1;save();closeSheet();render()}catch{er.textContent='That board couldn’t be opened. Check that the link is a Pinterest board and that it isn’t secret.';b.disabled=false;b.textContent='Connect board'}}
  if(k==='tin'){const r=rec(cur().id),a=+d.a,b=+d.b||a;r.tin=d.s==='round'?{s:'round',a}:{s:'rect',a:Math.max(a,b),b:Math.min(a,b)};delete r.mine;delete r.mult;save();closeSheet();render(1)}
  if(k==='paste'){const r=fromText(d.t);if(!r.ing.length&&!r.steps.length)return toast('No ingredients found in that text');closeSheet();const F=$('[data-form=edit]');if(r.title&&!F.elements.title.value)F.elements.title.value=r.title;F.elements.ing.value=r.ing.join('\n');F.elements.steps.value=r.steps.join('\n');toast('Check it over, then save')}
  if(k==='edit'){const isNew=f.dataset.id==='new',r=isNew?{id:uid()}:rec(f.dataset.id),L=s=>s.split('\n').map(x=>x.trim()).filter(Boolean);
    const ing=L(d.ing);if(r.ing&&r.ing.join('\n')!==ing.join('\n'))delete r.swaps;
    Object.assign(r,{title:d.title.trim(),mins:+d.mins||0,makes:d.makes.trim(),ing,steps:L(d.steps)});tidy(r);
    if(editPhoto){dropPhoto(r.img);r.img=await putPhoto(editPhoto);editPhoto=null}
    if(isNew||draft===r){S.recipes.unshift(r);draft=null}await save();navigator.storage?.persist?.();location.replace('#r/'+r.id);toast('Recipe saved')}
  if(k==='diary'){const r=rec(S.bake.id);S.bakes.push({id:uid(),rid:r.id,title:r.title,at:Date.now(),stars,note:d.note.trim(),img:diaryPhoto?await putPhoto(diaryPhoto):'',tin:r.tin?tinName(r.mine||r.tin):''});S.bake=null;[...ticks].filter(x=>x.startsWith(r.id)).forEach(x=>ticks.delete(x));save();closeSheet();go('diary')}
});
document.addEventListener('change',async e=>{
  const t=e.target;
  if((t.id==='photo'||t.id==='dphoto')&&t.files[0]){try{const d=await shrink(t.files[0]);if(t.id==='photo')editPhoto=d;else diaryPhoto=d;const l=t.closest('.photo');[...l.childNodes].filter(n=>n!==t).forEach(n=>n.remove());const i=new Image;i.src=d;i.alt='';l.append(i)}catch{toast('That photo couldn’t be opened')}}
  if(t.id==='ready'&&t.value){planEnd=+new Date(t.value);planSheet(rec(cur().id))}
  if(t.id==='restore'&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(!j.crumb||!Array.isArray(j.state?.recipes)||!Array.isArray(j.state.bakes))throw 0;pending=j;sheet('Restore this copy?',`<p>It has ${j.state.recipes.length} recipes and ${j.state.bakes.length} diary entries. It replaces everything in Crumb on this device.</p><button class="btn wide" style="margin-top:18px" data-act="restoreyes">Replace with this copy</button>`)}catch{toast('That file isn’t a Crumb copy')}t.value=''}
});
let pending;
A.restoreyes=async()=>{for(const[k,v]of Object.entries(pending.photos||{}))if(/^data:image\/[a-z]+;base64,/.test(v)){photos.set(k,v);if(db)await req(kv('readwrite').put(v,'photo:'+k))}S={...fresh(),...pending.state,timers:[],bake:null};
  S.recipes.forEach(r=>{r.id=String(r.id).replace(/[^\w-]/g,'');r.ing=(r.ing||[]).map(String);r.steps=(r.steps||[]).map(String);r.src=safeUrl(r.src);if(r.img&&!r.img.startsWith('db:'))r.img=safeUrl(r.img)});
  S.bakes.forEach(b=>{b.id=String(b.id).replace(/[^\w-]/g,'');b.rid=String(b.rid).replace(/[^\w-]/g,'');b.stars=+b.stars||0;if(b.img&&!b.img.startsWith('db:'))b.img=''});
  await save();closeSheet();go('book');toast('Your recipes are back')};
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='q'){filt.q=t.value;$('#list').innerHTML=bookList();hydrate()}
  if(['cq','cu','ci'].includes(t.id))conv();
  if(t.dataset.tin){const r=rec(cur().id);r.mine={...(r.mine||r.tin),[t.dataset.tin]:+t.value};tinChanged(r)}
});
let st;function tinChanged(r){const w=drawTin(r);$('#tinb').innerHTML=w.body;$('.knob').setAttribute('transform',w.at);$('#tinmsg').textContent=tinMsg(r);$('#ing').innerHTML=ingList(r);const t=r.mine||r.tin;$$('[data-tin]').forEach(i=>i.value=t[i.dataset.tin]);clearTimeout(st);st=setTimeout(save,300)}
let drag;
document.addEventListener('pointerdown',e=>{if(e.target.closest('.knob')){drag=$('#draw svg').getBoundingClientRect();try{e.target.setPointerCapture(e.pointerId)}catch{};e.preventDefault()}});
document.addEventListener('pointermove',e=>{if(!drag||!$('#draw'))return;const r=rec(cur().id),t={...(r.mine||r.tin)},s=340/drag.width,x=(e.clientX-drag.left)*s-170,y=(e.clientY-drag.top)*s-132,c=v=>Math.max(10,Math.min(40,Math.round(v)));if(t.s==='round')t.a=c(Math.hypot(x,y)*2/6.1);else{t.a=c(Math.abs(x)*2/6.1);t.b=c(Math.abs(y)*2/6.1)}const o=r.mine||r.tin;if(t.a!==o.a||t.b!==o.b){r.mine=t;tinChanged(r)}});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>drag=null));
// the knob is redrawn while dragging, so stop the page from scrolling ourselves
document.addEventListener('touchstart',e=>{if(e.target.closest?.('.knob'))e.preventDefault()},{passive:false});
document.addEventListener('touchmove',e=>{if(drag)e.preventDefault()},{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;paintTimers();if(cur().v==='bake')wake();if(away){away=0;toast('Found a nice one?','pasteclip','Use copied link')}});

// ---------- drawing the page ----------
function render(keep){
  let{v,id}=cur();if(!V[v]||v==='r'&&!rec(id)||v==='bake'&&!rec(id)?.steps.length)v=v==='r'?'book':'home';
  const y=scrollY;document.body.className=v==='bake'?'baking':'';
  if(v!=='edit')editPhoto=null;
  $('#app').innerHTML=V[v](id);document.body.classList.toggle('has-start',!!$('.start'));
  $('#nav').innerHTML=[['home','Bake'],['find','Find'],['book','Recipes'],['diary','Diary'],['help','Help']].map(([k,l])=>`<a href="#${k}" ${k===v||k==='book'&&(v==='r'||v==='edit')?'aria-current="page"':''}>${ic(k)}${l}</a>`).join('');
  hydrate();scrollTo(0,keep?y:0);
  if(v==='find')loadFind();if(v==='help')conv();
  if(v==='bake')wake();else{lock?.release?.();lock=null;window.speechSynthesis?.cancel()}
}
addEventListener('hashchange',()=>{closeSheet();render()});
(async()=>{
  await open();const q=new URLSearchParams(location.search),shared=[q.get('url'),q.get('text'),q.get('title')].find(x=>x&&/https?:\/\//.test(x));
  if(shared)history.replaceState(null,'',location.pathname+'#find');
  render();paintTimers();setInterval(()=>S.timers.length&&paintTimers(),1000);
  if(shared)runImport(shared);
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
