'use strict';
// Reading, scaling and converting recipes
const FR={'½':1/2,'¼':1/4,'¾':3/4,'⅓':1/3,'⅔':2/3,'⅛':1/8,'⅜':3/8,'⅝':5/8,'⅞':7/8,'⅕':1/5};
const NUM='(?:\\d+(?:\\s+(?:and\\s+|en\\s+)?|-)\\d+\\/\\d+|\\d+\\/\\d+|\\d+\\s*[½¼¾⅓⅔⅛⅜⅝⅞⅕]|[½¼¾⅓⅔⅛⅜⅝⅞⅕]|\\d+(?:[.,]\\d+)?)';
function num(s){
  s=s.trim();let m;
  if(m=s.match(/^(\d+)(?:\s+(?:and\s+|en\s+)?|-)(\d+)\/(\d+)$/))return +m[1]+m[2]/m[3];
  if(m=s.match(/^(\d+)\/(\d+)$/))return m[1]/m[2];
  if(m=s.match(/^(\d*)\s*([½¼¾⅓⅔⅛⅜⅝⅞⅕])$/))return +(m[1]||0)+FR[m[2]];
  if(/^\d+,\d{3}$/.test(s))return +s.replace(',','');
  return parseFloat(s.replace(',','.'));
}
const UNITS=[['cup',/cups?|kopjes?/],['tbsp',/tablespoons?|tbsps?|tbs|eetlepels?|el/],['tsp',/teaspoons?|tsps?|theelepels?|tl/],['kg',/kg|kilos?|kilograms?/],['g',/g|gr|grams?|gramm?en/],['ml',/ml|millilit(?:er|re)s?/],['dl',/dl/],['l',/l|lit(?:er|re)s?/],['floz',/fl\.?\s?oz|fluid ounces?/],['oz',/oz|ounces?/],['lb',/lbs?|pounds?/],['stick',/sticks?/],['pinch',/pinch(?:es)?|snuf(?:je)?s?/]];
const UN=UNITS.map(u=>u[1].source).join('|');
const LINE=new RegExp('^(?:ca\\.?|about|ongeveer)?\\s*('+NUM+')(?:\\s*(?:-|–|to|tot|or|of)\\s*('+NUM+'))?\\s*(?:(heaping|scant|level|heaped|volle?)\\s+)?(?:('+UN+')(?![a-zà-ü])\\.?)?\\s*(?:of\\s+|van\\s+)?(.*)$','i');
const cache=new Map();
function parseIng(raw){
  if(cache.has(raw))return cache.get(raw);
  const s=raw.replace(/⁄/g,'/').replace(new RegExp('^('+NUM+')\\s*(\\([^)]*\\))\\s*('+UN+')(?![a-z])','i'),'$1 $3 $2').replace(/\s+/g,' ').trim();
  let r;const m=s.match(LINE);
  if(/:$/.test(s)&&!/^\d/.test(s))r={head:s.slice(0,-1),name:s};
  else if(!m)r={name:s};
  else{
    let [,a,b,,u,name]=m,g=0;
    const un=u&&UNITS.find(x=>new RegExp('^(?:'+x[1].source+')$','i').test(u))[0];
    name=name.replace(/\(([^)]*)\)/g,(all,p)=>{const w=p.match(new RegExp('('+NUM+')(?:\\s*(?:-|–|to|tot)\\s*('+NUM+'))?\\s*(?:g|gr|gram|grams)\\b','i'));if(!w||g)return w?'':all;g=w[2]?(num(w[1])+num(w[2]))/2:num(w[1]);return ''}).replace(new RegExp('^\\s*(?:\\/|or|\\|)\\s*('+NUM+')\\s*(g|grams?|ml|oz|ounces?)\\b','i'),(_,n,u)=>{if(/^g/i.test(u)&&!g)g=num(n);return ''}).replace(new RegExp('\\s*\\(\\s*(?:about |ca\\.? )?'+NUM+'\\s*(?:'+UN+')(?![a-z])[^)]*\\)','gi'),'').replace(/^[\s,]+/,'').replace(/\s+([,.])/g,'$1').replace(/\s+/g,' ').trim();
    r={q:num(a),q2:b?num(b):0,u:un||'',g,name};
  }
  const head=r.name.split(/[,(]/)[0];
  r.k=r.head?null:(ING.find(i=>i.re.test(head))||ING.find(i=>i.re.test(r.name))||null);
  cache.set(raw,r);return r;
}
function frac(n){
  if(n>=10)return String(Math.round(n));
  const w=Math.floor(n+1e-6),f=n-w;let best=[0,''],d=9;
  for(const c of [[0,''],[1/8,'⅛'],[1/4,'¼'],[1/3,'⅓'],[1/2,'½'],[2/3,'⅔'],[3/4,'¾'],[1,'']])if(Math.abs(f-c[0])<d-1e-9){d=Math.abs(f-c[0]);best=c}
  const W=best[0]===1?w+1:w;
  return (W||'')+(best[1]||'')||'⅛';
}
const metric=(n,keep)=>keep?+n.toFixed(1):n>=100?Math.round(n/5)*5:n>=10?Math.round(n):Math.max(.5,Math.round(n*2)/2);
const ML={cup:240,tbsp:15,tsp:5,floz:30,dl:100,l:1000,ml:1};
// → {amt, name}. mode 'metric' turns cups, ounces and sticks into grams
function show(raw,f,mode,flour){
  if(mode==='pct'){const w=weigh(raw,1),o=show(raw,f,'metric');return w&&flour?{...o,amt:+(w/flour*100).toFixed(w/flour<.1?1:0)+'%'}:o}
  const i=parseIng(raw);if(i.q===undefined)return{amt:'',name:i.name,i};
  const same=Math.abs(f-1)<.001,q=i.q*f,q2=i.q2*f,R=(fn,x=1)=>fn(q*x)+(q2?'–'+fn(q2*x):'');
  const M=n=>same||n<10?+n.toFixed(1):Math.round(n);
  let amt,name=i.name;
  if(mode==='metric'&&i.g&&!['tsp','pinch',''].includes(i.u))amt=M(i.g*f)+' g';
  else if(mode==='metric'&&['cup','floz'].includes(i.u)||mode==='metric'&&i.u==='tbsp'&&i.k&&i.k.key==='butter'){
    const d=i.k&&i.k.d,x=ML[i.u];
    if(d==='ml'||i.u==='floz'||(!d))amt=(i.k||i.u==='floz')?R(n=>metric(n),x)+' ml':R(frac)+' cup'+(q>1?'s':'');
    else amt=R(n=>metric(n),x/240*d)+' g';
  }else if(mode==='metric'&&i.u==='oz')amt=R(n=>metric(n),28.35)+' g';
  else if(mode==='metric'&&i.u==='lb')amt=R(n=>metric(n),453.6)+' g';
  else if(i.u==='stick'&&mode==='metric')amt=R(n=>metric(n),113)+' g';
  else if(['g','ml'].includes(i.u))amt=R(M)+' '+i.u;
  else if(['kg','l','dl'].includes(i.u))amt=i.u==='kg'&&q<1?Math.round(q*1000/5)*5+' g':R(n=>+n.toFixed(2))+' '+i.u;
  else if(i.u==='pinch')amt=q>1.4?R(frac)+' pinches':'1 pinch';
  else{
    const lab={cup:q>1?'cups':'cup',floz:'fl oz',stick:q>1?'sticks':'stick',lb:'lb',oz:'oz',tbsp:'tbsp',tsp:'tsp'}[i.u]||'';
    amt=i.u==='tsp'&&q<.1?'a pinch':(R(frac)+(lab?' '+lab:''));
    if(i.g)name+=` (${M(i.g*f)} g)`;
    if(!i.u&&i.k&&i.k.key==='egg'&&!/yolk|white|dooier|wit/i.test(name)&&Math.abs(q-Math.round(q))>.15)name+=` (${Math.round(q*50)} g)`;
  }
  return{amt,name,i};
}
const gramsOf=(raw,f)=>{const i=parseIng(raw);if(i.q===undefined)return 0;if(i.g)return i.g*f;if(i.u==='g'||i.u==='ml')return i.q*f;if(i.u==='kg')return i.q*f*1000;if(i.u==='oz')return i.q*f*28.35;if(i.u==='stick')return i.q*f*113;const x=ML[i.u],d=i.k&&i.k.d;return x&&d?i.q*f*x*(d==='ml'?1:d/240):0};

// Weight of a line in grams; whole eggs count as 50 g
const weigh=(raw,f)=>{const i=parseIng(raw);if(i.head)return 0;const g=gramsOf(raw,f);if(g)return g;if(i.k&&i.k.key==='egg'&&i.q&&!i.u)return i.q*f*(/yolk|dooier/i.test(i.name)?18:/white|wit/i.test(i.name)?32:50);return 0};
const totalWeight=(r,f)=>r.ing.reduce((s,x)=>s+weigh(x,f),0);
// Baker's percentages: everything relative to the flour. Starter counts as half flour, half water.
const WET={water:1,milk:.87,buttermilk:.9,egg:.75,starter:.5};
function bakers(r){
  let fl=0,wa=0,rise=false;
  r.ing.forEach(x=>{const i=parseIng(x),k=i.k&&i.k.key,g=weigh(x,1);if(k==='flour'||k==='selfraising')fl+=g;if(k==='starter'){fl+=g/2;rise=true}if(k==='yeast')rise=true;if(WET[k])wa+=g*WET[k]});
  return fl>=20?{fl,hyd:rise?Math.round(wa/fl*100):0}:null;
}

// Tins. s: 'round' (a = diameter) or 'rect' (a × b), in cm
const area=t=>t.s==='round'?Math.PI*t.a*t.a/4:t.a*t.b;
const tinName=t=>t.s==='round'?`${t.a} cm round`:t.a===t.b?`${t.a} cm square`:`${t.a} × ${t.b} cm`;
const factor=r=>r.tin?(r.mine?area(r.mine)/area(r.tin):1)*(r.high||1):(r.mult||1);
function findTin(text){
  let m=text.match(/(\d{1,2}(?:[.,]\d)?)\s*[- ]?(?:inch(?:es)?|"|”|″|cm)?\s*(?:x|×|by|bij)\s*(\d{1,2}(?:[.,]\d)?)\s*[- ]?(inch|"|”|″|cm)/i);
  const cm=(n,u)=>Math.round(num(n)*(/cm/i.test(u)?1:2.54));
  const ok=t=>t.a>=8&&t.a<=45&&(!t.b||t.b>=8&&t.b<=45)?t:null;
  if(m){const p=[cm(m[1],m[3]),cm(m[2],m[3])].sort((x,y)=>y-x),near=text.slice(Math.max(0,m.index-60),m.index+90);if(/tin|pan|dish|vorm|blik|tray/i.test(near)&&!/roll|rectangle/i.test(near))return ok({s:'rect',a:p[0],b:p[1]})}
  m=text.match(/(\d{1,2})\s*[- ]?(inch|"|”|″|cm)[^.\n]{0,40}?(tin|pan|springform|vorm|dish)/i)||text.match(/(?:vorm|tin|pan|dish)[^.\n]{0,20}?(\d{1,2})\s*[- ]?(inch|"|”|″|cm)/i);
  if(m){const a=cm(m[1],m[2]),near=text.slice(Math.max(0,m.index-30),m.index+80);
    if(/loaf|cakevorm|cakeblik/i.test(near))return ok({s:'rect',a,b:11});
    if(/square|vierkant/i.test(near))return ok({s:'rect',a,b:a});
    return ok({s:'round',a})}
  return null;
}
// Durations in a step → [{lo,hi,at,len}] in minutes
function times(t){
  const out=[],N=NUM,re=new RegExp('('+N+')(?:\\s*(?:-|–|to|tot|or)\\s*('+N+'))?[\\s-]*(hours?|hrs?|uur|uren|minutes?|mins?|minuten|minuut)\\b(?:\\s*(?:and|en)?\\s*(\\d+)[\\s-]*(?:minutes?|mins?|minuten)\\b)?','gi');
  for(const m of t.matchAll(re)){
    const h=/^(h|u)/i.test(m[3])?60:1;
    if(/(every|after|last|first|elke|na de|laatste|eerste)\s*$/i.test(t.slice(0,m.index)))continue;
    const lo=num(m[1])*h+(h===60?+(m[4]||0):0);out.push({lo,hi:m[2]?num(m[2])*h:lo,at:m.index,len:m[0].length});
  }
  if(/overnight|een nacht/i.test(t))out.push({lo:480,hi:600,at:0,len:0});
  return out;
}
const stepMins=t=>{const x=times(t);return x.length?Math.round(x.reduce((s,y)=>s+y.hi,0))+4:6};
const totalMins=r=>r.mins||r.steps.reduce((s,x)=>s+stepMins(x),0);
const dur=m=>{m=Math.round(m);if(m<60)return m+' min';const h=Math.floor(m/60),r=m%60;return h+' hr'+(r?' '+r+' min':'')};
// American step text → Celsius and cm
const metricStep=t=>t.replace(/[˚º]/g,'°').replace(/(\d{3})\s*°?\s*F(?:ahrenheit)?\b\s*[(/]\s*(\d{2,3})\s*°?\s*C\)?/g,'$2 °C').replace(/(\d{3})\s*(?:°|º|degrees)\s*F(?:ahrenheit)?\b/gi,(_,f)=>Math.round((f-32)/1.8/5)*5+' °C').replace(new RegExp('('+NUM+')(?:\\s*-?\\s*inch(?:es)?\\b|″|”)','gi'),(_,n)=>Math.max(.5,Math.round(num(n)*2.54*(num(n)<2?2:1))/(num(n)<2?2:1))+' cm');
// Which ingredients does this step use?
function usedIn(step,r){
  const s=step.replace(/(butter|grease|flour)\s+(the|a|your)\s+\w*\s*(tin|pan|dish|surface)/gi,'').replace(/(lightly )?floured/gi,'').replace(/looks? like breadcrumbs/gi,'');
  // "Choux: boil the milk" only uses the choux ingredients
  const own=(step.match(/^([^:.]{3,40}):\s/)||[])[1];
  let sec='';let all=r.ing.map((raw,n)=>{const i=parseIng(raw);if(i.head)sec=i.head;return{raw,n,i,sec}}).filter(x=>!x.i.head);
  if(own)all=all.filter(x=>x.sec===own);
  // read the most specific names first, so "brown sugar" doesn't also count as "sugar"
  let left=s;const keys=new Set();for(const g of ING){const w=left.replace(new RegExp(g.re.source,'gi'),' _ ');if(w!==left){keys.add(g.key);left=w}}
  if(/sugars\b/i.test(s))keys.add('sugar').add('brownsugar');
  const hit=all.filter(({i})=>{if(i.k)return keys.has(i.k.key);const w=(i.name.split(/[,(]/)[0].match(/[a-zà-ü]{4,}/gi)||[]).pop();return w&&new RegExp('\\b'+w,'i').test(s)});
  // whole egg, yolk or white: only what the step mentions
  const eg=[[/yolk|dooier/i,/yolk|dooier/i],[/white|eiwit/i,/egg whites?|eiwit/i],[/./,/\beggs?\b(?!\s*(white|yolk))|\beieren|\bei\b/i]],eggs=hit.filter(x=>x.i.k&&x.i.k.key==='egg');
  if(eggs.length>1){const ok=eggs.filter(x=>eg.find(e=>e[0].test(x.i.name))[1].test(s));if(ok.length)eggs.filter(x=>!ok.includes(x)).forEach(x=>hit.splice(hit.indexOf(x),1))}
  // two of the same thing (dough butter, filling butter): prefer the section the step names, else the main list
  return hit.filter(x=>{const tw=hit.filter(y=>y.i.k&&y.i.k===x.i.k);if(tw.length<2)return true;const named=tw.filter(y=>y.sec&&new RegExp('\\b'+y.sec.split(' ')[0],'i').test(s)),main=tw.filter(y=>!y.sec);return named.length?named.includes(x):main.length?main.includes(x):true});
}

// ---------- importing ----------
const safeUrl=u=>{try{const x=new URL(String(u).trim());return /^https?:$/.test(x.protocol)?x.href:''}catch{return ''}};
const plain=h=>{const d=new DOMParser().parseFromString(String(h??'').replace(/<br\s*\/?>|<\/p>|<\/li>/gi,'\n'),'text/html');return d.body.textContent.replace(/[ \t\u00a0]+/g,' ').trim()};
const unmd=s=>s.replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/(\S)\[(?=[^\]]*\]\()/g,'$1 [').replace(/\(\s\[/g,'([').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/(\S)(\*\*|__)(?=\w)/g,'$1 ').replace(/\*\*|__|(?<!\w)_|_(?!\w)|`/g,'').replace(/^\s*#+\s*/,'').replace(/\\/g,'').replace(/([a-z])\(/gi,'$1 (').replace(/\s+/g,' ').trim();
// "1 large egg + 1 egg yolk" → two lines, so both scale
const splitPlus=l=>{
  // "1/2 cup + 2 tbsp (78 g) flour" is one amount
  const m=l.match(new RegExp('^('+NUM+')\\s*('+UN+')\\s*(?:\\+|plus)\\s*('+NUM+')\\s*('+UN+')(?![a-z])\\s*(.+)$','i')),ml=u=>ML[UNITS.find(x=>new RegExp('^(?:'+x[1].source+')$','i').test(u))[0]];
  if(m&&ml(m[2])&&ml(m[4]))return[+(num(m[1])+num(m[3])*ml(m[4])/ml(m[2])).toFixed(3)+' '+m[2]+' '+m[5]];
  const p=l.split(/\s*(?:\+|\bplus\b)\s*(?=\d|[½¼¾⅓⅔⅛])/i).map(x=>x.trim().replace(/(\w)\*+$/,'$1')).filter(Boolean);
  // "2 cups (340 g) plus 1/3 cup (57 g) chocolate": both parts are chocolate
  if(p.length>1){const n=parseIng(p[p.length-1]).name;return p.map(x=>parseIng(x).q!==undefined&&!parseIng(x).name?x+' '+n:x)}
  return p;
};
async function getPage(url,html){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);
  try{const r=await fetch('https://r.jina.ai/'+url,{headers:html?{'X-Return-Format':'html'}:{},signal:c.signal});if(!r.ok)throw Error('status '+r.status);return await r.text()}finally{clearTimeout(t)}
}
const iso=d=>{const m=String(d||'').match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/);return m?(+(m[1]||0))*1440+(+(m[2]||0))*60+(+(m[3]||0)):0};
function fromLD(html){
  for(const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)){
    let j;try{j=JSON.parse(m[1])}catch{try{j=JSON.parse(m[1].replace(/[\u0000-\u001f]+/g,' '))}catch{continue}}
    const find=o=>{if(!o||typeof o!=='object')return null;if(Array.isArray(o)){for(const x of o){const r=find(x);if(r)return r}return null}if([].concat(o['@type']||[]).includes('Recipe')&&o.recipeIngredient)return o;return find(o['@graph'])||find(o.mainEntity)};
    const o=find(j);if(!o)continue;
    const steps=[];const walk=x=>{if(!x)return;if(typeof x==='string')steps.push(...plain(x).split(/\n+/));else if(Array.isArray(x))x.forEach(walk);else if(x.itemListElement)walk(x.itemListElement);else walk(x.text||x.name)};walk(o.recipeInstructions);
    const im=[].concat(o.image||[])[0],y=[].concat(o.recipeYield||[]).map(String).sort((a,b)=>b.length-a.length)[0]||'';
    const ar=o.aggregateRating||{};return tidy({rate:okRate({a:+ar.ratingValue,n:+(ar.ratingCount||ar.reviewCount||0)})||undefined,title:plain(o.name),img:safeUrl(im&&im.url||im||''),mins:iso(o.totalTime)||iso(o.prepTime)+iso(o.cookTime),makes:/^\d+$/.test(y)?y+' servings':plain(y),ing:[].concat(o.recipeIngredient).map(x=>plain(x)),steps});
  }
  return null;
}
function tidy(r){
  r.ing=(r.ing||[]).flatMap(l=>/:$/.test(l)?[l]:splitPlus(l)).filter(Boolean);
  r.steps=(r.steps||[]).map(s=>s.replace(/^\s*(?:step\s*)?\d+\s*[.):]\s+/i,'').trim()).filter(s=>s.length>2&&!/^step \d+$/i.test(s));
  if(!r.tin)r.tin=findTin([r.title,...r.steps].join('\n'))||undefined;
  return r;
}
// Works on copied text and on page text
function fromText(text){
  const get=k=>(text.match(new RegExp('^'+k+': (.+)$','m'))||[])[1];
  const img=(text.match(/!\[[^\]]*\]\((https?:[^)\s]+\.(?:jpe?g|png|webp)[^)\s]*)\)/i)||[])[1]||'';
  const L=text.replace(/^[\s\S]*?Markdown Content:\n/,'').split(/\n/).map(raw=>{const bul=/^\s*([*•\-▢☐]|\[.\])\s+/.test(raw),nb=/^\s*\d{1,2}[.)]\s+/.test(raw),head=/^\s*#/.test(raw);return{t:unmd(raw.replace(/^\s*[*•\-▢☐]\s+/,'').replace(/^\s*\[.\]\s*/,'').replace(/^\s*[▢☐]\s*/,'')),bul,nb,head}}).filter(x=>x.t&&!/^(\*\s*)+$/.test(x.t));
  const isI=x=>!x.nb&&!x.head&&x.t.length<140&&(new RegExp('^(?:ca\\.? )?'+NUM+'(?![\\d:%])','i').test(x.t)||/^(a |een )?(pinch|snuf)/i.test(x.t))&&!/^\d+\s*(comments?|reviews?|min|hour|uur|hr|votes|ratings|servings|personen|x$)/i.test(x.t);
  let best=null,cur=null;
  L.forEach((x,i)=>{if(isI(x)){if(cur&&i-cur.b<=3){cur.b=i;cur.n++}else cur={a:i,b:i,n:1};if(!best||cur.n>best.n)best=cur}});
  const title=(get('Title')||'').replace(/\s*[|–].*$/,'').replace(/\s+-\s+[^-]*$/,'').trim();
  const out={title,img:safeUrl(img),ing:[],steps:[]};
  if(!best||best.n<2){if(!title&&L[0])out.title=L[0].t.slice(0,80);return out}
  let b=best.b;while(L[b+1]&&L[b+1].bul&&!L[b+1].nb&&L[b+1].t.length<90)b++;
  out.ing=L.slice(best.a,b+1).filter(x=>x.t.length<140).map(x=>x.head||(!x.bul&&!isI(x)&&x.t.length<35&&L[best.a].bul)?x.t.replace(/:$/,'')+':':x.t);
  if(!title)out.title=(L.slice(0,best.a).find(x=>!/^(ingr|for |voor )/i.test(x.t))||{t:''}).t.slice(0,90);
  let rest=L.slice(b+1);const end=rest.findIndex((x,i)=>i>1&&x.t.length<40&&/^(notes?|nutrition|voeding|comments?|reviews?|opmerking|did you|equipment|related|more |reader|tips?\b)/i.test(x.t));if(end>0)rest=rest.slice(0,end);
  const st=rest.findIndex(x=>x.t.length<40&&/(instructions|method|directions|bereiding|zo maak|preparation|steps|werkwijze)/i.test(x.t));if(st>=0)rest=rest.slice(st+1);
  const nb=rest.filter(x=>x.nb);out.steps=(nb.length>1?nb:rest.filter(x=>x.t.length>10&&!x.head)).map(x=>x.t).slice(0,40);
  return tidy(out);
}
const pinId=u=>(u.match(/pinterest\.[a-z.]+\/pin\/(?:[^/]*--)?(\d{6,})/i)||[])[1];
async function resolvePin(url){ // short pin.it links
  if(!/^https?:\/\/pin\.it\//i.test(url))return url;
  const [t,h]=(await Promise.allSettled([getPage(url,false),getPage(url,true)])).map(x=>x.value||'');
  const fin=(t.match(/^Final URL: (\S+)/m)||[])[1]||'';if(/pinterest\./.test(fin))return safeUrl(fin);
  const c=(h.match(/<(?:link|meta)[^>]*(?:canonical|og:url)[^>]*(?:href|content)="([^"]+)"/i)||[])[1];if(c&&/pinterest\./.test(c)&&new URL(c).pathname.length>1)return safeUrl(c);
  const id=(h.match(/pinterest\.[a-z.]+\/pin\/(?:[^/"']*--)?(\d{6,})/i)||[])[1];return id?'https://www.pinterest.com/pin/'+id+'/':url;
}
const pinInfo=p=>({id:p.id,link:safeUrl(p.link||''),title:plain(p.rich_metadata&&(p.rich_metadata.title||p.rich_metadata.name)||p.description||'').slice(0,90),img:safeUrl((p.images&&(p.images['564x']||p.images['237x'])||{}).url||'')});
async function pidget(path){const r=await fetch('https://widgets.pinterest.com/v3/pidgets/'+path);if(!r.ok)throw Error('pinterest');const j=await r.json();if(j.status!=='success')throw Error('pinterest');return j.data}
async function boardPins(url){
  const p=new URL(url).pathname.split('/').filter(Boolean).map(decodeURIComponent);
  const d=await pidget(p.length>1&&!/^(_|pins)/.test(p[1])?`boards/${encodeURIComponent(p[0])}/${encodeURIComponent(p[1])}/pins/`:`users/${encodeURIComponent(p[0])}/pins/`);
  return{name:d.board&&d.board.name||p[0],pins:(d.pins||[]).map(pinInfo).filter(x=>x.img)};
}
// Recipe cards as the common WordPress recipe plugins write them
function fromCard(html){
  const d=new DOMParser().parseFromString(html.replace(/<br\s*\/?>/gi,'\n').replace(/<\/(span|label|strong|a)>(?=<|\w)/gi,'</$1> '),'text/html');
  d.querySelectorAll('input,button,svg,script,style,noscript,figure,img,label:empty,.sr-only,.screen-reader-text,.wprm-screen-reader-text,.wprm-checkbox-container,.tr-ingredient-checkbox-container').forEach(x=>x.remove());
  const tx=e=>(e?e.textContent:'').replace(/\s+/g,' ').replace(/\s+([,.;:)])/g,'$1').replace(/\(\s+/g,'(').trim();
  d.querySelectorAll('.wprm-recipe-ingredient-notes').forEach(e=>{const t=e.textContent.trim();if(t&&!/^[(,]/.test(t))e.textContent='('+t+')'});
  const box=(...s)=>s.map(x=>d.querySelector(x)).find(Boolean);
  const list=(b,item,head)=>b?[...b.querySelectorAll(item+','+head)].filter(e=>!e.parentElement.closest(item)).map(e=>e.matches(item)?tx(e):tx(e)&&tx(e).length<60&&!/^(ingredients|instructions|method|directions):?$/i.test(tx(e))?tx(e).replace(/:$/,'')+':':'').filter(Boolean):[];
  let ing=[],steps=[],time='',makes='';
  const w=box('.wprm-recipe-ingredients-container');
  if(w){const c=w.closest('.wprm-recipe')||d;ing=list(w,'.wprm-recipe-ingredient','.wprm-recipe-group-name');steps=[...(c.querySelector('.wprm-recipe-instructions-container')||d).querySelectorAll('.wprm-recipe-instruction-text')].map(tx);
    time=tx(c.querySelector('.wprm-recipe-total-time-container')).replace(/^[^\d]*/,'');makes=[tx(c.querySelector('.wprm-recipe-servings')),tx(c.querySelector('.wprm-recipe-servings-unit'))].filter(Boolean).join(' ')}
  else if(box('.tasty-recipes-ingredients')){ing=list(box('.tasty-recipes-ingredients-body','.tasty-recipes-ingredients'),'li','h4,h3,p');steps=list(box('.tasty-recipes-instructions-body','.tasty-recipes-instructions'),'li','h9');time=tx(box('.tasty-recipes-total-time'));makes=tx(box('.tasty-recipes-yield'))}
  else if(box('.jetpack-recipe-ingredients')){ing=list(box('.jetpack-recipe-ingredients'),'li','h4,h5');steps=(box('.jetpack-recipe-directions','.e-instructions')?.textContent||'').split(/\n+/).map(x=>x.trim()).filter(x=>x.length>10)}
  else if(box('.mv-create-ingredients')){ing=list(box('.mv-create-ingredients'),'li','h4');steps=list(box('.mv-create-instructions'),'li','h9')}
  if(ing.length<2)return null;
  if(/^\d+$/.test(makes))makes+=' servings';
  return tidy({ing,steps,mins:times(time).reduce((s,x)=>s+x.hi,0),makes:makes.slice(0,60)});
}
function pageText(html){
  const d=new DOMParser().parseFromString(html,'text/html');d.querySelectorAll('script,style,figure,.mw-editsection,.infobox,.navbox,sup.reference').forEach(e=>e.remove());
  d.querySelectorAll('ol').forEach(o=>[...o.children].forEach((l,i)=>l.prepend('\n'+(i+1)+'. ')));d.querySelectorAll('ul>li').forEach(l=>l.prepend('\n* '));d.querySelectorAll('h1,h2,h3,h4,h5').forEach(h=>h.prepend('\n# '));d.querySelectorAll('p,li,h1,h2,h3,h4,h5,div,tr').forEach(x=>x.append('\n'));d.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));
  return d.body.textContent;
}
async function fromSite(url){
  if(/(^|\.)wikibooks\.org$/.test(new URL(url).hostname)){try{const j=await(await fetch('https://en.wikibooks.org/w/api.php?origin=*&action=parse&prop=text&format=json&page='+encodeURIComponent(decodeURIComponent(new URL(url).pathname.replace('/wiki/',''))))).json();const q=fromText(pageText(j.parse.text['*']));q.title=plain(j.parse.title).replace(/^Cookbook:/,'');return q.ing.length>1&&q.steps.length?q:null}catch{return null}}
  const u=new URL(url),slug=(u.pathname.split('/').filter(Boolean).pop()||'').replace(/\.html?$/,'');if(!slug)return null;
  const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);
  try{const x=await fetch(`${u.origin}/wp-json/wp/v2/posts?slug=${encodeURIComponent(slug)}&_embed=wp:featuredmedia&_fields=id,title,content,_links,_embedded`,{signal:c.signal});if(!x.ok)return null;const p=(await x.json())[0];if(!p?.content)return null;
    const html=p.content.rendered||'';let q=fromCard(html);
    if(!q){q=fromText(pageText(html));if(q.ing.filter(l=>parseIng(l).k).length<3||!q.steps.length)return null}
    q.pid=p.id;q.rate=ratingFrom(html)||undefined;q.title=plain(p.title?.rendered);q.img=safeUrl(p._embedded?.['wp:featuredmedia']?.[0]?.source_url||'');return q;
  }catch{return null}finally{clearTimeout(t)}
}
async function readRecipe(url){
  const own=await fromSite(url);if(own&&own.steps.length)return own;
  const [h,m]=await Promise.allSettled([getPage(url,true),getPage(url,false)]);
  const a=h.status==='fulfilled'?fromLD(h.value):null;if(a&&a.ing.length)return a;
  if(m.status==='fulfilled'){const b=fromText(m.value);if(!/just a moment|access denied/i.test(b.title)&&b.ing.filter(x=>parseIng(x).k).length>1)return b;if(!/just a moment|access denied/i.test(b.title))return{title:b.title,img:b.img,ing:[],steps:[]}}
  return{title:'',img:'',ing:[],steps:[]};
}
async function importLink(input){
  let url=safeUrl((input.match(/https?:\/\/[^\s]+/)||[])[0]||'');if(!url)throw Error('nolink');
  url=await resolvePin(url);const id=pinId(url);
  if(id){
    const pin=pinInfo((await pidget('pins/info/?pin_ids='+id))[0]||{});
    const ext=pin.link&&!/pinterest\./i.test(new URL(pin.link).hostname)?pin.link:'';
    const r=ext?await readRecipe(ext):{ing:[],steps:[]};
    return{...r,title:r.title||pin.title||'Saved pin',img:pin.img||r.img,src:ext||url};
  }
  return{...await readRecipe(url),src:url};
}

// ---------- cake designer ----------
const cakeHeight=c=>c.n*2.2+(c.n-1)*.8;
function buildCake(c){
  const ar=Math.PI*c.a*c.a/4/314.16,H=cakeHeight(c),wrap=(Math.PI*c.a*c.a/4+Math.PI*c.a*H)/942.5,base=PARTS.base[c.base],cov=PARTS.cover[c.cover],ing=[],steps=[],w=n=>n>=10?Math.round(n):+n.toFixed(1);
  const add=(p,f,label)=>{if(!p.ing.length)return;ing.push(label+':',...p.ing.map(([g,n])=>w(g*f)+' g '+n));p.steps.forEach(s=>steps.push(label+': '+s.replace('{n}',c.n)))};
  add(base,ar*c.n,base.name);
  const gaps=c.n-1,fills=c.fills.slice(0,Math.min(2,gaps));
  fills.forEach((k,j)=>add(PARTS.fill[k],ar*Math.ceil((gaps-j)/fills.length),PARTS.fill[k].name));
  add(cov,wrap,c.cover==='ganache'&&fills.includes('ganache')?'Ganache coat':cov.name);
  steps.push(`Assembly: Stack ${c.n} layers of ${base.name.toLowerCase()} with ${fills.map(k=>PARTS.fill[k].name.toLowerCase()).join(' and ')}${fills.length>1?', alternating':' in between'}. Chill for 1 hour.`,'Finish: '+cov.put);
  return{title:`${base.name}, ${fills.map(k=>PARTS.fill[k].name.toLowerCase()).join(', ')}`,ing,steps,makes:Math.max(6,Math.round(c.a*c.a/28))+' slices',tin:{s:'round',a:c.a},cake:{...c,fills}};
}

// ---------- recipe search across baking sites that allow it ----------
const SITES=[['Laura’s Bakery','www.laurasbakery.nl'],['David Lebovitz','www.davidlebovitz.com'],['The Perfect Loaf','www.theperfectloaf.com'],['Pardon Your French','www.pardonyourfrench.com'],['Pies and Tacos','www.piesandtacos.com'],['The Flavor Bender','www.theflavorbender.com'],['Smitten Kitchen','smittenkitchen.com'],['Handle the Heat','handletheheat.com'],['Bake With Zoha','bakewithzoha.com'],['Life Love and Sugar','www.lifeloveandsugar.com'],['Bigger Bolder Baking','www.biggerbolderbaking.com']];
// Second round, for anything the first eleven don't have plenty of
const WORLD=[['What To Cook Today','whattocooktoday.com'],['Rasa Malaysia','rasamalaysia.com'],['Hot Thai Kitchen','hot-thai-kitchen.com'],['Foxy Folksy','www.foxyfolksy.com'],['Kawaling Pinoy','www.kawalingpinoy.com'],['Woman Scribbles','www.womanscribbles.net'],['The Woks of Life','thewoksoflife.com'],['Omnivore’s Cookbook','omnivorescookbook.com'],['Sift & Simmer','www.siftandsimmer.com'],['Teak & Thyme','teakandthyme.com'],['Christie at Home','christieathome.com'],['Wok and Kin','www.wokandkin.com'],['Keeping It Relle','keepingitrelle.com'],['Milk and Pop','milkandpop.com'],['Wild Wild Whisk','wildwildwhisk.com'],['El Mundo Eats','www.elmundoeats.com'],['Eat Little Bird','eatlittlebird.com'],['The Little Epicurean','thelittleepicurean.com'],['Just One Cookbook','www.justonecookbook.com'],['Sudachi','sudachirecipes.com'],['Okonomi Kitchen','okonomikitchen.com'],['Chopstick Chronicles','www.chopstickchronicles.com'],['My Korean Kitchen','mykoreankitchen.com'],['Cook with Manali','www.cookwithmanali.com'],['Lin’s Food','www.linsfood.com'],['Feel Good Foodie','feelgoodfoodie.net'],['Cleobuttera','cleobuttera.com'],['Amira’s Pantry','amiraspantry.com'],['Hungry Paprikas','www.hungrypaprikas.com'],['Persian Mama','persianmama.com'],['Unicorns in the Kitchen','www.unicornsinthekitchen.com'],['Give Recipe','www.giverecipe.com'],['The Mediterranean Dish','www.themediterraneandish.com'],['Mexico in My Kitchen','www.mexicoinmykitchen.com'],['Isabel Eats','www.isabeleats.com'],['My Colombian Recipes','www.mycolombianrecipes.com'],['Brazilian Kitchen Abroad','braziliankitchenabroad.com'],['African Bites','www.africanbites.com'],['Precious Core','www.preciouscore.com'],['196 Flavors','www.196flavors.com'],['International Cuisine','www.internationalcuisine.com'],['Curious Cuisiniere','www.curiouscuisiniere.com'],['The Daring Gourmet','www.daringgourmet.com'],['Scandicuisine','scandicuisine.com'],['True North Kitchen','true-north-kitchen.com'],['Natasha’s Kitchen','natashaskitchen.com'],['Valentina’s Corner','valentinascorner.com'],['The Bossy Kitchen','www.thebossykitchen.com'],['An Italian in My Kitchen','anitalianinmykitchen.com'],['Christina’s Cucina','www.christinascucina.com'],['Taste of Artisan','tasteofartisan.com'],['Baking Sense','www.baking-sense.com'],['Snixy Kitchen','www.snixykitchen.com'],['Minimalist Baker','minimalistbaker.com'],['Rainbow Nourishments','www.rainbownourishments.com'],['Gretchen’s Vegan Bakery','gretchensveganbakery.com'],['Wikibooks Cookbook','en.wikibooks.org']];
const NL=Object.fromEntries('appeltaart:apple pie,appel:apple,kaneel:cinnamon,kardemom:cardamom,citroen:lemon,limoen:lime,sinaasappel:orange,chocolade:chocolate,koekjes:cookies,koekje:cookie,taart:cake,taartje:tart,brood:bread,broodjes:rolls,bolletjes:buns,peer:pear,peren:pear,kersen:cherry,kers:cherry,aardbei:strawberry,aardbeien:strawberry,framboos:raspberry,frambozen:raspberry,bosbessen:blueberry,braam:blackberry,bramen:blackberry,pruim:plum,pruimen:plum,rabarber:rhubarb,abrikoos:apricot,amandel:almond,hazelnoot:hazelnut,walnoot:walnut,pinda:peanut,kokos:coconut,gember:ginger,wortel:carrot,pompoen:pumpkin,honing:honey,karamel:caramel,koffie:coffee,saffraan:saffron,sesam:sesame,vijgen:fig,dadels:date,kwark:quark,bladerdeeg:puff pastry,zuurdesem:sourdough,spekkoek:lapis'.split(',').map(x=>x.split(':')));
const english=q=>q.toLowerCase().split(/\s+/).map(w=>NL[w]||w).join(' ');
const stem=w=>w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(?<=\w{3})(?:ies|y)$/,'i').replace(/(?<=\w{3})s$/,'');
const queryWords=q=>(q.match(/[\p{L}]{3,}/gu)||[q]).filter(w=>!/^(recipe|recept|with|and|met|the|voor|for|van|de|het|een)s?$/i.test(w)).map(stem);
const titleScore=(title,words)=>{const have=title.split(/[^\p{L}\p{M}]+/u).map(stem);return words.length?words.filter(w=>have.some(h=>h.startsWith(w))).length/words.length:0};
async function wikiSearch(name,q){
  const r=await fetch('https://en.wikibooks.org/w/api.php?origin=*&action=query&format=json&generator=search&gsrnamespace=102&gsrlimit=8&prop=pageimages|categories&cllimit=200&clcategories=Category:Recipes&piprop=thumbnail&pithumbsize=600&gsrsearch='+encodeURIComponent(q+' incategory:Recipes'));
  const w=queryWords(q);return Object.values((await r.json()).query?.pages||{}).sort((x,y)=>x.index-y.index).map((p,i)=>{const title=p.title.replace(/^Cookbook:/,'');return{title,link:'https://en.wikibooks.org/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_')),img:safeUrl(p.thumbnail?.source||''),big:'',site:name,i,score:titleScore(title,w)}});
}
async function searchSite([name,host],q,order='relevance',exact=false,mentions=false){
  if(host==='en.wikibooks.org')return wikiSearch(name,q);
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{
    const res=await fetch(`https://${host}/wp-json/wp/v2/posts?search=${encodeURIComponent(q)}&per_page=${exact?16:6}&orderby=${order}&_embed=wp:featuredmedia&_fields=id,title,link,_links,_embedded`,{signal:c.signal});if(!res.ok)throw Error('status '+res.status);
    const words=queryWords(q);
    return(await res.json()).map((p,i)=>{
      const m=p._embedded?.['wp:featuredmedia']?.[0]||{},big=Object.values(m.media_details?.sizes||{}).filter(x=>x.width>=900&&x.source_url).sort((x,y)=>x.width-y.width)[0],z=Object.values(m.media_details?.sizes||{}).filter(x=>x.width>=480&&x.source_url).sort((x,y)=>x.width-y.width)[0],title=plain(p.title?.rendered),have=title.split(/[^\p{L}]+/u).map(stem);
      return{pid:p.id,title,link:safeUrl(p.link),img:safeUrl(z?.source_url||m.source_url||''),big:safeUrl(big?.source_url||m.source_url||''),site:name,i,score:exact?+words.every(w=>have.includes(w)):titleScore(title,words)};
    }).filter(x=>x.link&&x.title&&(x.score>0||mentions)&&!/^\d+\b|^what (is|are)\b|best .*recipes$|roundup|giveaway|travelogue|\bresort\b|\brestaurant\b|gift guide/i.test(x.title));
  }finally{clearTimeout(t)}
}

// ---------- ratings and reviews, as the recipe sites publish them ----------
const okRate=x=>x&&x.a>=1&&x.a<=5?{a:Math.round(x.a*100)/100,n:Math.max(0,Math.round(x.n)||0)}:null;
function ratingFrom(html){
  const d=new DOMParser().parseFromString(html,'text/html'),T=s=>d.querySelector(s)?.textContent.trim()||'',f=s=>parseFloat(String(s||'').replace(',','.')),int=s=>parseInt(String(s||'').replace(/[.,](?=\d{3})/g,''),10);
  let e=d.querySelector('.wprm-recipe-rating[data-average]');if(e)return okRate({a:f(e.dataset.average),n:int(e.dataset.count)});
  if(T('.wprm-recipe-rating-average'))return okRate({a:f(T('.wprm-recipe-rating-average')),n:int(T('.wprm-recipe-rating-count'))||1});
  if(e=d.querySelector('.wprm-recipe-rating'))return okRate({a:e.querySelectorAll('.wprm-rating-star-full').length+e.querySelectorAll('[class*="wprm-rating-star-half"],.wprm-rating-star-50').length/2,n:0});
  if(e=d.querySelector('[data-mv-create-rating]'))return okRate({a:f(e.dataset.mvCreateRating),n:int(e.dataset.mvCreateTotalRatings)});
  if(e=d.querySelector('.penci-rate-number'))return okRate({a:f(e.textContent),n:int((e.closest('.penci-recipe-rating')?.textContent.match(/(\d+)\s*vote/i)||[])[1])});
  // "4.3 from 4 reviews", "4.6/5 - (9 votes)"
  for(const x of d.querySelectorAll('.tasty-recipes-rating-label,a.tasty-recipes-rating,.tasty-recipes-rating,.rating,.kksr-legend,.kk-star-ratings')){
    const m=((x.getAttribute('aria-label')||'')+' '+x.textContent).replace(/\s+/g,' ').match(/([1-5](?:[.,]\d+)?)\s*(?:\/\s*5|stars?|out of 5(?: stars)?)?\s*(?:from|based on|-)?\s*\(?\s*([\d.,]+)\s*(?:reviews?|votes?|ratings?)/i);
    if(m)return okRate({a:f(m[1]),n:int(m[2])});
  }
  return null;
}
// A single 5-star vote shouldn't beat 4.8 from 200 people, so few votes are pulled towards the average
const rankRate=x=>x?(x.a*(x.n||1)+4.3*6)/((x.n||1)+6):0;
const RATES=new Map(); // link → {a,n} or null
async function loadRatings(list,step){
  const by={};list.filter(h=>h.pid&&!RATES.has(h.link)).forEach(h=>(by[new URL(h.link).origin]=by[new URL(h.link).origin]||[]).push(h));
  await Promise.all(Object.entries(by).map(async([o,hs])=>{
    const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
    try{const x=await fetch(`${o}/wp-json/wp/v2/posts?include=${hs.map(h=>h.pid).join()}&per_page=${hs.length}&_fields=id,content`,{signal:c.signal});if(!x.ok)return;const j=await x.json();hs.forEach(h=>{const p=j.find(p=>p.id===h.pid);if(p)RATES.set(h.link,ratingFrom(p.content?.rendered||''))});step()}catch{}finally{clearTimeout(t)}
  }));
}
function readComment(c){
  const d=new DOMParser().parseFromString(c.content?.rendered||'','text/html'),i=d.querySelector('img.wprm-comment-rating');
  const s=+c.meta?.wprm_comment_rating||d.querySelectorAll('.wprm-rating-star-full').length||d.querySelectorAll('.tasty-recipes-rating-solid').length||+((i?.alt||'').match(/\d/)||[0])[0];
  d.querySelectorAll('.wprm-comment-rating,.tasty-recipes-ratings,svg,script,style').forEach(e=>e.remove());
  return{s:s>=1&&s<=5?s:0,text:d.body.textContent.replace(/\s+/g,' ').trim(),name:plain(c.author_name).split(/[\s@]/)[0].slice(0,24)||'Someone',at:Date.parse(c.date)||0};
}
async function getReviews(url,pid){
  const u=new URL(url),get=async p=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const x=await fetch(u.origin+'/wp-json/wp/v2/'+p,{signal:c.signal});return x.ok?await x.json():null}catch{return null}finally{clearTimeout(t)}};
  let rate=RATES.get(url);
  if(!pid||rate===undefined){const slug=(u.pathname.split('/').filter(Boolean).pop()||'').replace(/\.html?$/,'');const j=await get('posts?_fields=id,content&'+(pid?'include='+pid:'slug='+encodeURIComponent(slug)));if(!j?.[0])return null;pid=j[0].id;rate=ratingFrom(j[0].content?.rendered||'');RATES.set(url,rate)}
  const c=await get(`comments?post=${pid}&per_page=60&_fields=content,parent,meta,author_name,date`);
  const list=(Array.isArray(c)?c:[]).filter(x=>!x.parent).map(readComment).filter(x=>x.text.length>15).sort((x,y)=>!!y.s-!!x.s||y.at-x.at);
  if(!rate){const s=list.filter(x=>x.s);if(s.length)rate=okRate({a:s.reduce((t,x)=>t+x.s,0)/s.length,n:s.length})}
  return{pid,rate,list};
}
