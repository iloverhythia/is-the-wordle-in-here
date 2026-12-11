/* Crate Lab: a case-opening game inside WordSINO. The items are made-up collectibles, worth play-money WordTokens only:
   nothing here can be bought, sold or cashed out for real money. */
(()=>{
const S=window.SINO;if(!S||!S.ext)return;
const {G,BADGE,st,save,take,balUI,snd,note,flash,TOK,fmt,rnd}=S.ext;
const L=Object.assign({inv:[],n:0,opened:0,spent:0,best:null,free:0,tu:0,up:[0,0],cf:[0,0],log:[]},st.lab||{});st.lab=L;
const r2=n=>Math.round(n*100)/100,esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- catalogue ---------- */
// rarity tiers: chance to open, and value relative to the case price
const TIER=[{n:'Common',c:'#9fb4c9',p:.7992,v:.3},{n:'Rare',c:'#5f86ff',p:.1598,v:1.3},{n:'Epic',c:'#b06bff',p:.032,v:5.5},{n:'Legendary',c:'#ff5f7a',p:.0064,v:22},{n:'Mythic',c:'#ffc43d',p:.0026,v:70}];
const PER=[5,4,3,2,2],FAC={1:[1],2:[.8,1.2],3:[.75,1,1.25],4:[.7,.9,1.1,1.3],5:[.7,.85,1,1.15,1.3]};
// condition: float range, how often it drops, value multiplier
const WEAR=[['Pristine',0,.07,.08,1.5],['Crisp',.07,.15,.22,1.2],['Handled',.15,.38,.4,1],['Worn',.38,.45,.1,.85],['Battered',.45,1,.2,.7]];
const SIGN=.1,SIGNX=1.6;
const EVW=WEAR.reduce((a,w)=>a+w[3]*w[4],0)*(1+SIGN*(SIGNX-1)),EVT=TIER.reduce((a,t)=>a+t.p*t.v,0),K=.92/(EVW*EVT);
const BASE=[['Quill','🪶'],['Fountain Pen','🖋️'],['Pencil','✏️'],['Crayon','🖍️'],['Paintbrush','🖌️'],['Typewriter','⌨️'],['Notebook','📓'],['Scroll','📜'],['Envelope','✉️'],['Compass','🧭'],
 ['Lantern','🏮'],['Pocket Watch','⌚'],['Hourglass','⌛'],['Telescope','🔭'],['Magnifier','🔍'],['Old Key','🗝️'],['Padlock','🔒'],['Backpack','🎒'],['Top Hat','🎩'],['Glasses','👓'],
 ['Sneaker','👟'],['Skateboard','🛹'],['Headphones','🎧'],['Microphone','🎤'],['Trumpet','🎺'],['Drum','🥁'],['Guitar','🎸'],['Camera','📷'],['Radio','📻'],['Joystick','🕹️'],
 ['Dice','🎲'],['Kite','🪁'],['Yo-yo','🪀'],['Rocket','🚀'],['Robot','🤖'],['Teddy','🧸'],['Umbrella','☂️'],['Globe','🌍'],['Map','🗺️'],['Candle','🕯️'],
 ['Bell','🔔'],['Medal','🏅'],['Trophy','🏆'],['Shield','🛡️'],['Crystal Ball','🔮'],['Gem','💎'],['Ring','💍'],['Chess Piece','♟️'],['Puzzle Piece','🧩'],['Balloon','🎈']];
const MBASE=[['Golden Typewriter','⌨️'],['Phoenix Quill','🪶'],['Star Compass','🧭'],['Moon Lantern','🏮'],['Dragon Egg','🥚'],['Comet','☄️'],['Crystal Hourglass','⌛'],['Royal Crown','👑'],
 ['Rainbow Kite','🪁'],['Space Rocket','🚀'],['Lucky Dice','🎲'],['Grand Trophy','🏆'],['Wishing Star','🌟'],['Unicorn','🦄']];
const FIN=[['Midnight Ink','#1b2a6b','#3b6cff'],['Coral Serif','#ff7a5c','#ffc4a8'],['Neon Margin','#2bff88','#00b3ff'],['Paper Tiger','#ff9f1c','#2b2b2b'],['Gilded Edge','#c9971a','#fff1a8'],
 ['Static Bloom','#b9b9c6','#ff5ea8'],['Velvet Comma','#6a0f49','#d0407a'],['Arctic Draft','#bfefff','#3aa8f0'],['Lava Script','#ff3b1f','#ffb000'],['Jade Index','#0f8a5f','#8fe8bd'],
 ['Ember Glyph','#a52a00','#ff7a2e'],['Cobalt Quote','#0047ab','#7fb0ff'],['Rose Footnote','#ff8fab','#ffe0ea'],['Storm Ledger','#3a4a5e','#a7bccf'],['Sunset Italic','#ff5f6d','#ffc371'],
 ['Ghost Font','#e8e8f0','#8a90a8'],['Prism Spine','#7f5cff','#00e0c6'],['Moss Chapter','#4b6b2a','#b4d47a'],['Plum Draft','#5b2a86','#c99bff'],['Copper Kern','#8a4b22','#e39a5c'],
 ['Toxic Highlight','#c6ff00','#1d3b00'],['Candy Stripe','#ff4f8b','#ffffff'],['Bubblegum Bold','#ff8ad8','#8ad8ff'],['Ocean Drop','#005f73','#4fd1c5'],['Thunder Clap','#1e1e3f','#ffe94d'],
 ['Cherry Petal','#ffb7c5','#c2185b'],['Frost Bite','#e0f7ff','#7fb8d6'],['Desert Mirage','#e2b874','#c0603a'],['Royal Ink','#3b1e78','#d4af37'],['Pixel Burst','#ff3d7f','#3dd6ff'],
 ['Retro Wave','#ff2fb9','#3a1cff'],['Carbon Weave','#1c1c1c','#5a5a5a'],['Marble Swirl','#f4f1ea','#9a948a'],['Firework','#1a0f3a','#ff9a3c'],['Glitch','#00ffd5','#ff006e'],
 ['Lemon Zest','#fff04a','#7ccf3a'],['Mint Leaf','#3fd6a0','#e9fff7'],['Rust Belt','#6b2f1a','#d0773a'],['Night Owl','#14142b','#6d6dd6'],['Peach Fuzz','#ffbe98','#ff8a65']];
const MFIN=[['Hologram','#ff7ad9','#7affea'],['Aurora','#3dffb0','#8a5cff'],['Starfall','#1b1446','#ffd76a'],['Sunfire','#ff4d00','#ffe14d'],['Opal','#e9f3ff','#ffb3e6'],['Void','#05030f','#7a4cff'],['Galaxy','#24115e','#ff5fd2'],['Molten Gold','#b8860b','#fff3a0']];
const CASE=[['Pocket','👛',5],['Doodle','✏️',8],['Stationery','📎',10],['Arcade','🕹️',15],['Garden','🌷',20],['Ocean','🌊',25],['Retro','📻',35],['Explorer','🧭',50],
 ['Candy','🍬',60],['Frost','❄️',75],['Ember','🔥',100],['Jungle','🌿',120],['Neon','💡',150],['Desert','🌵',200],['Thunder','⚡',250],['Midnight','🌙',300],
 ['Galaxy','🌌',400],['Prism','🔷',500],['Royal','👑',750],['Glitch','👾',1000],['Vault','🏦',1500],['Dragon','🐉',2500],['Legends','🏆',5000],['Final Word','💎',10000]];
const seeded=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const CASES=CASE.map(([n,ic,p],ci)=>{const R=seeded(ci*7919+17),used=new Set(),items=[];
  TIER.forEach((t,ti)=>{const fac=FAC[PER[ti]].slice().sort(()=>R()-.5);for(let k=0;k<PER[ti];k++){let b,f,key;
    do{b=ti===4?MBASE[Math.floor(R()*MBASE.length)]:BASE[Math.floor(R()*BASE.length)];f=ti===4?MFIN[Math.floor(R()*MFIN.length)]:FIN[Math.floor(R()*FIN.length)];key=b[0]+f[0]}while(used.has(key)||(ti<4&&items.some(x=>x.b===b[0])));
    used.add(key);items.push({b:b[0],e:b[1],fin:f[0],a:f[1],z:f[2],t:ti,fac:fac[k],ci})}});
  const col=FIN[(ci*5)%FIN.length];return {n:n+' Case',ic,p,items,a:col[1],z:col[2]}});
const def=it=>CASES[it.c].items[it.i];
const wearOf=f=>{for(let w=0;w<WEAR.length;w++)if(f<WEAR[w][2])return w;return WEAR.length-1};
const valOf=(c,i,w,s)=>{const d=CASES[c].items[i];return r2(Math.max(.01,CASES[c].p*TIER[d.t].v*K*d.fac*WEAR[w][4]*(s?SIGNX:1)))};
const val=it=>valOf(it.c,it.i,wearOf(it.f),it.s);
const nm=d=>(d.t===4?'★ ':'')+d.b;
const rollWear=()=>{let r=rnd();for(let w=0;w<WEAR.length;w++){if((r-=WEAR[w][3])<0)return w}return 2};
const floatIn=w=>+(WEAR[w][1]+rnd()*(WEAR[w][2]-WEAR[w][1])).toFixed(5);
const mk=(c,i,f,s)=>({id:++L.n,c,i,f,s:s?1:0,t:Date.now()});
function rollCase(ci){const c=CASES[ci];let r=rnd(),t=0;for(;t<4;t++){if((r-=TIER[t].p)<0)break}const pool=c.items.map((x,i)=>i).filter(i=>c.items[i].t===t);
  const i=pool[Math.floor(rnd()*pool.length)];return mk(ci,i,floatIn(rollWear()),rnd()<SIGN)}
// every item at every condition, for upgrade targets and bot stakes
const CAT=[];CASES.forEach((c,ci)=>c.items.forEach((d,i)=>WEAR.forEach((w,wi)=>[0,1].forEach(s=>CAT.push({c:ci,i,w:wi,s,v:valOf(ci,i,wi,s)})))));CAT.sort((a,b)=>a.v-b.v);
const firstAt=v=>{let lo=0,hi=CAT.length;while(lo<hi){const m=(lo+hi)>>1;if(CAT[m].v<v)lo=m+1;else hi=m}return lo};

/* ---------- styles ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
.cl-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;width:100%;padding:2px 0}.cl-tabs::-webkit-scrollbar{display:none}
.cl-tabs button{flex:none;min-height:40px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.1);font-weight:800;font-size:14px}.cl-tabs button[aria-selected=true]{background:var(--card);color:#14201f}
.cl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;width:100%}
.cl-case{border-radius:16px;padding:10px 6px 9px;text-align:center;font-weight:800;font-size:13px;background:linear-gradient(160deg,color-mix(in srgb,var(--a) 45%,transparent),rgba(255,255,255,.06));border:2px solid rgba(255,255,255,.08);display:flex;flex-direction:column;align-items:center;gap:2px}
.cl-case .ic{font-size:36px;line-height:1.15;filter:drop-shadow(0 3px 0 rgba(0,0,0,.25))}.cl-case small{display:flex;align-items:center;font:400 13px "Archivo Black"}
.cl-case.free{border-color:#ffd76a}
.cl-it{position:relative;border-radius:14px;padding:8px 5px 7px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:1px;font-size:11px;font-weight:800;line-height:1.15;
 background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.04));border-bottom:4px solid var(--r);overflow:hidden;min-width:0}
.cl-it .csw{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font-size:30px;background:radial-gradient(circle at 35% 30%,var(--z),var(--a));box-shadow:0 0 0 3px color-mix(in srgb,var(--r) 70%,transparent),0 4px 0 rgba(0,0,0,.25);margin-bottom:4px}
.cl-it b{max-width:100%;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cl-it small{opacity:.7;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cl-it em{font:400 12px "Archivo Black";font-style:normal;display:flex;align-items:center;margin-top:2px}.cl-it em .wt{--s:1em}
.cl-it .sg{position:absolute;top:5px;left:5px;font-size:10px;background:#ffd76a;color:#3a2600;border-radius:6px;padding:1px 4px}
.cl-it.myst .csw{background:radial-gradient(circle,#fff3a0,#b8860b);font:400 26px "Archivo Black";color:#3a2600}
button.cl-it{cursor:pointer;border-top:0;border-left:0;border-right:0}button.cl-it.on{outline:3px solid var(--card);outline-offset:-3px;background:rgba(255,255,255,.2)}
button.cl-it.on::after{content:"✓";position:absolute;top:4px;right:6px;width:20px;height:20px;border-radius:50%;background:var(--card);color:#14201f;font-size:12px;display:grid;place-items:center}
.cl-strip{width:100%;height:150px;overflow:hidden;position:relative;border-radius:14px;background:var(--slot);box-shadow:inset 0 4px 10px rgba(0,0,0,.35)}
.cl-strip.sm{height:128px}.cl-strip::after{content:"";position:absolute;left:50%;top:4px;bottom:4px;width:4px;margin-left:-2px;border-radius:4px;background:#ffd76a;box-shadow:0 0 10px #ffd76a}
.cl-track{display:flex;gap:6px;position:absolute;left:0;top:8px;bottom:8px;will-change:transform}.cl-track .cl-it{width:96px;flex:none}
.cl-strip.sm .cl-it .csw{width:42px;height:42px;font-size:24px}
.cl-bar{position:sticky;bottom:0;display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:var(--slot);padding:10px;border-radius:16px;box-shadow:0 -6px 18px rgba(0,0,0,.3);z-index:2}
.cl-bar span{flex:1;min-width:120px;font-weight:800;font-size:14px;display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.cl-bar button,.cl-sm{min-height:40px;padding:0 12px;border-radius:12px;background:rgba(255,255,255,.13);font-weight:800;font-size:14px}.cl-bar button.go{background:var(--card);color:#14201f}
.cl-bar button:disabled,.cl-sm:disabled{opacity:.45}
.cl-row{display:flex;gap:8px;align-items:center;width:100%;flex-wrap:wrap}.cl-row .grow{flex:1}
.cl-sec{background:rgba(255,255,255,.07);border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:10px;width:100%}
.cl-h{font:800 14px Archivo;opacity:.85;display:flex;justify-content:space-between;align-items:center;gap:8px}
.cl-odds{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}.cl-odds div{font-size:12px;padding:6px 8px;border-radius:10px;background:rgba(0,0,0,.16);border-left:4px solid var(--r);font-weight:700;display:flex;justify-content:space-between;gap:6px}
.cl-slots{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.cl-slot{border:2px dashed rgba(255,255,255,.2);border-radius:14px;min-height:128px;display:grid;place-items:center;font-size:24px;opacity:.6}
.cl-gauge{position:relative;width:210px;height:210px;margin:0 auto}.cl-gauge svg{width:100%;height:100%;transform:rotate(-90deg)}
.cl-needle{position:absolute;inset:0;transition:transform 4s cubic-bezier(.12,.7,.1,1)}.cl-needle::before{content:"";position:absolute;left:50%;top:-4px;margin-left:-9px;border:9px solid transparent;border-top:20px solid var(--ink)}
.cl-gauge .mid{position:absolute;inset:0;display:grid;place-items:center;text-align:center;font:400 30px "Archivo Black"}.cl-gauge .mid small{display:block;font:800 12px Archivo;opacity:.7}
.cl-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:start;width:100%}.cl-pot{background:rgba(0,0,0,.16);border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:6px;min-height:150px}
.cl-pot.win{box-shadow:0 0 0 3px #ffd76a}.cl-pot.lose{opacity:.45}.cl-pot .cl-grid{grid-template-columns:repeat(auto-fill,minmax(78px,1fr))}.cl-pot .cl-it .csw{width:38px;height:38px;font-size:20px}
.cl-face{width:30px;height:30px;border-radius:50%;display:inline-grid;place-items:center;font:400 15px "Archivo Black";flex:none}.cl-face.h{background:#f5c542;color:#6a4a00}.cl-face.t{background:var(--card);color:#14201f}
.cl-pop{animation:clpop .5s cubic-bezier(.2,1.6,.4,1)}@keyframes clpop{0%{transform:scale(.4) rotateY(90deg);opacity:0}100%{transform:none;opacity:1}}
.cl-glow{box-shadow:0 0 0 3px var(--r),0 0 26px var(--r)}
.cl-sel{background:rgba(0,0,0,.22);color:var(--ink);border:0;border-radius:12px;min-height:40px;padding:0 10px;font:800 14px Archivo}
.cl-empty{opacity:.65;text-align:center;font-size:14px;padding:18px 6px}
@media(max-width:560px){.cl-vs.up{grid-template-columns:1fr 1fr}.cl-vs.up .cl-gauge{grid-column:1/-1;order:-1}}
@media(max-width:420px){.cl-slots{grid-template-columns:repeat(3,1fr)}.cl-grid{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))}}
</style>`);

/* ---------- small helpers ---------- */
const card=(it,o={})=>{const d=def(it),t=TIER[d.t],w=wearOf(it.f),tag=o.btn?'button':'div';
  return `<${tag} class="cl-it${o.cls?' '+o.cls:''}" style="--r:${t.c};--a:${d.a};--z:${d.z}" ${o.btn?`data-${o.btn}="${it.id}" aria-pressed="${!!o.on}"`:''} title="${esc(nm(d)+' | '+d.fin+' · '+WEAR[w][0]+' '+it.f.toFixed(4))}">
   ${it.s?'<span class="sg">✒ Signed</span>':''}<span class="csw">${d.e}</span><b>${esc(nm(d))}</b><small>${esc(d.fin)}</small><small>${WEAR[w][0]} · ${it.f.toFixed(3)}</small><em>${TOK}${fmt(val(it))}</em></${tag}>`};
const catCard=(e,o={})=>card({c:e.c,i:e.i,f:(WEAR[e.w][1]+WEAR[e.w][2])/2,s:e.s,id:o.id||0},o);
const myst=()=>`<div class="cl-it myst" style="--r:${TIER[4].c}"><span class="csw">?</span><b>★ Mythic</b><small>Something special</small><em>&nbsp;</em></div>`;
const reelCard=(ci,it)=>def(it).t===4&&it.fake?myst():card(it);
const tot=a=>r2(a.reduce((s,x)=>s+val(x),0));
const byId=id=>L.inv.find(x=>x.id===+id);
const addInv=a=>{a.forEach(x=>L.inv.unshift(x));const b=a.reduce((m,x)=>!m||val(x)>val(m)?x:m,null);if(b&&(!L.best||val(b)>val(L.best)))L.best=Object.assign({},b);save()};
const drop=ids=>{const s=new Set(ids.map(Number));L.inv=L.inv.filter(x=>!s.has(x.id));save()};
const credit=(v,why)=>{v=r2(v);st.bal=r2(st.bal+v);st.stats.won=r2(st.stats.won+v);if(why)st.hist.unshift({g:why,b:0,m:1,t:Date.now()}),st.hist.length=Math.min(st.hist.length,30);save();balUI()};
const sell=ids=>{const a=ids.map(byId).filter(Boolean);if(!a.length)return;const v=tot(a);drop(a.map(x=>x.id));credit(v);snd('coin');flash('+'+fmt(v));logIt(`Sold ${a.length} item${a.length>1?'s':''} for ${fmt(v)}`)};
const logIt=t=>{L.log.unshift({t,at:Date.now()});L.log.length=Math.min(L.log.length,25);save()};
const FREE_MS=4*3600e3;
const BOTS=['InkSlinger','QuietQuill','PageTurner','LoudLetters','SerifSam','Margin Mia','KernKing','Lexi','Paperboy','Novella','Glyphy','Comma Kid','Typo Tim','Wordsmith'];

/* ---------- the game ---------- */
G.lab={name:'Crate Lab',ic:'📦',cat:'lotto',d:'Open 24 cases, trade up, upgrade and coinflip your items',
 ui:()=>`<div class="sn-game" style="gap:10px"><div class="cl-tabs" role="tablist" data-tabs></div><div data-body style="display:flex;flex-direction:column;gap:10px;width:100%"></div></div>`,
 init(el){
  let tab='cases',ci=-1,nOpen=1,quick=false,busy=false,sort='new',tf=-1;const timers=[];
  const sel={inv:new Set(),tu:[],up:new Set(),cf:new Set()};let tuTier=0,upT=null,upMul=2,side='h',flipState=null,lastOpen=null;
  const T=(f,ms)=>{const h=setTimeout(f,ms);timers.push(h);return h};
  const body=el.querySelector('[data-body]'),tabsEl=el.querySelector('[data-tabs]');
  const TABS=[['cases','Cases'],['inv','Inventory'],['tu','Trade up'],['up','Upgrader'],['cf','Coinflip']];
  function tabs(){tabsEl.innerHTML=TABS.map(([k,n])=>`<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${n}${k==='inv'?` (${L.inv.length})`:''}</button>`).join('')}
  function draw(){tabs();({cases:drawCases,inv:drawInv,tu:drawTU,up:drawUp,cf:drawCF})[tab]()}
  const sortItems=a=>{const b=a.slice();if(sort==='hi')b.sort((x,y)=>val(y)-val(x));else if(sort==='lo')b.sort((x,y)=>val(x)-val(y));else if(sort==='rar')b.sort((x,y)=>def(y).t-def(x).t||val(y)-val(x));return b};
  const sortSel=()=>`<select class="cl-sel" data-sort><option value="new"${sort==='new'?' selected':''}>Newest</option><option value="hi"${sort==='hi'?' selected':''}>Value: high</option><option value="lo"${sort==='lo'?' selected':''}>Value: low</option><option value="rar"${sort==='rar'?' selected':''}>Rarity</option></select>`;
  const pickGrid=(items,key,set,max=400)=>items.length?`<div class="cl-grid">${items.slice(0,max).map(x=>card(x,{btn:key,on:set.has?set.has(x.id):set.includes(x.id)})).join('')}</div>${items.length>max?`<p class="cl-empty">Showing ${max} of ${items.length}.</p>`:''}`:`<p class="cl-empty">Nothing here yet. Open some cases first.</p>`;

  /* cases */
  function drawCases(){
   if(ci<0){const fl=L.free+FREE_MS-Date.now();
    body.innerHTML=`<div class="cl-sec"><div class="cl-h"><span>Opened ${L.opened.toLocaleString()} · Inventory ${TOK}${fmt(tot(L.inv))}</span></div>
     ${L.best?`<div class="cl-row"><span class="grow" style="font-size:13px;opacity:.8">Best drop: <b style="color:${TIER[def(L.best).t].c}">${esc(nm(def(L.best)))} | ${esc(def(L.best).fin)}</b> (${fmt(val(L.best))})</span></div>`:''}
     <button class="big ${fl>0?'alt':''}" data-free ${fl>0?'disabled':''}>${fl>0?`Free case in ${Math.ceil(fl/60000)>=60?Math.floor(fl/3600000)+'h '+Math.ceil(fl%3600000/60000)+'m':Math.ceil(fl/60000)+'m'}`:'🎁 Open your free Pocket Case'}</button></div>
     <div class="cl-grid">${CASES.map((c,i)=>`<button class="cl-case" style="--a:${c.a}" data-case="${i}"><span class="ic">${c.ic}</span>${c.n}<small>${TOK}${fmt(c.p)}</small></button>`).join('')}</div>`;return}
   const c=CASES[ci],sm=nOpen>2;
   body.innerHTML=`<div class="cl-row"><button class="cl-sm" data-cback>‹ All cases</button><b class="grow" style="font:400 20px 'Archivo Black'">${c.ic} ${c.n}</b></div>
    <div data-reels style="display:flex;flex-direction:column;gap:8px;width:100%">${Array.from({length:nOpen},()=>`<div class="cl-strip${sm?' sm':''}"><div class="cl-track">${Array.from({length:9},()=>reelCard(ci,fakeRoll(ci))).join('')}</div></div>`).join('')}</div>
    <div data-res></div>
    <div class="cl-sec"><div class="cl-row"><span class="sn-lab">How many</span><div class="sn-seg grow">${[1,2,3,4,5].map(n=>`<button data-nopen="${n}" class="${n===nOpen?'on':''}">${n}</button>`).join('')}</div></div>
     <button class="big" data-open ${busy?'disabled':''}>Open ${nOpen>1?nOpen+' for':'for'} ${TOK}${fmt(c.p*nOpen)}</button>
     <label class="cl-row" style="font-weight:800;font-size:14px"><input type="checkbox" data-quick ${quick?'checked':''}> Quick open (skip the spin)</label></div>
    <div class="cl-sec"><div class="cl-h">Inside this case</div><div class="cl-grid">${c.items.slice().reverse().map((d,i)=>card({c:ci,i:c.items.length-1-i,f:.2,s:0,id:0})).join('').replace(/<small>Handled · 0\.200<\/small>/g,'')}</div>
     <div class="cl-odds">${TIER.map((t,k)=>`<div style="--r:${t.c}"><span>${t.n}</span><b>${(t.p*100).toFixed(2)}%</b></div>`).join('')}</div>
     <p style="font-size:12px;opacity:.7;margin:0">Condition changes the value: Pristine ×1.5 down to Battered ×0.7. 1 in 10 items is Signed (×1.6). Shown values are Handled.</p></div>`}
  const fakeRoll=ci=>{const it=rollCase(ci);L.n--;it.id=0;it.fake=1;return it};
  function openCase(free){if(busy)return;const c=CASES[ci],n=free?1:nOpen;if(!free&&!take(c.p*n))return;
   if(free){L.free=Date.now()}busy=true;snd('tap');L.opened+=n;if(!free)L.spent=r2(L.spent+c.p*n);
   const wins=Array.from({length:n},()=>rollCase(ci));addInv(wins);lastOpen=wins.map(x=>x.id);
   const reels=[...body.querySelectorAll('.cl-strip')];const ob=body.querySelector('[data-open]');if(ob)ob.disabled=true;
   const finish=()=>{busy=false;const v=tot(wins),best=Math.max(...wins.map(x=>def(x).t));
    if(best>=2||v>=c.p*n)snd('coin');else snd('back');if(best>=3)flash(TIER[best].n+'!',true);
    st.hist.unshift({g:'Crate Lab · '+c.n,b:r2(c.p*n),m:free?1:v/(c.p*n),t:Date.now()});st.hist.length=Math.min(st.hist.length,30);save();
    const res=body.querySelector('[data-res]');if(!res)return;const live=wins.filter(x=>byId(x.id));
    res.innerHTML=`<div class="cl-sec"><div class="cl-h"><span>You got ${TOK}${fmt(v)}${free?'':` from ${TOK}${fmt(c.p*n)}`}</span></div><div class="cl-grid">${wins.map(x=>card(x,{cls:'cl-pop'+(def(x).t>=2?' cl-glow':'')})).join('')}</div>
     <div class="cl-row"><button class="cl-sm grow" data-sellnew ${live.length?'':'disabled'}>Sell ${live.length>1?'all':'it'} for ${fmt(tot(live))}</button><button class="cl-sm grow" data-keep>Keep</button></div></div>`;
    const b2=body.querySelector('[data-open]');if(b2)b2.disabled=false;tabs()};
   if(quick||!reels.length){reels.forEach((r,k)=>{if(wins[k])r.querySelector('.cl-track').innerHTML=card(wins[k]);r.querySelector('.cl-track').style.transform=`translateX(${r.clientWidth/2-48}px)`});finish();return}
   reels.forEach((r,k)=>{const tr=r.querySelector('.cl-track');if(k>=n){r.style.display='none';return}const N=52,at=46;
    const ks=Array.from({length:N},(_,i)=>i===at?card(wins[k]):reelCard(ci,fakeRoll(ci)));
    tr.style.transition='none';tr.style.transform='translateX(0)';tr.innerHTML=ks.join('');
    const off=at*102+48-r.clientWidth/2+(rnd()*76-38);void tr.offsetWidth;tr.style.transition=`transform ${5+k*.35}s cubic-bezier(.08,.72,.1,1)`;tr.style.transform=`translateX(${-off}px)`;
    // tick as items pass the marker
    let lastI=-1;const t0=performance.now(),dur=(5+k*.35)*1000;const tick=()=>{if(!tr.isConnected)return;const m=new DOMMatrixReadOnly(getComputedStyle(tr).transform),x=-m.m41,i=Math.floor((x+r.clientWidth/2)/102);
     if(i!==lastI){lastI=i;if(k===0)snd('tap')}if(performance.now()-t0<dur)requestAnimationFrame(tick)};requestAnimationFrame(tick)});
   T(()=>{reels.forEach((r,k)=>{if(k<n){const tr=r.querySelector('.cl-track');tr.style.transition='transform .25s ease';const cur=new DOMMatrixReadOnly(getComputedStyle(tr).transform).m41;
     tr.style.transform=`translateX(${-(46*102+48-r.clientWidth/2)}px)`}});T(finish,300)},5000+(n-1)*350+150)}

  /* inventory */
  function drawInv(){const items=sortItems(L.inv).filter(x=>tf<0||def(x).t===tf);[...sel.inv].forEach(id=>{if(!byId(id))sel.inv.delete(id)});
   const sv=tot([...sel.inv].map(byId).filter(Boolean));
   body.innerHTML=`<div class="cl-sec"><div class="cl-h"><span>${L.inv.length} items · worth ${TOK}${fmt(tot(L.inv))}</span>${sortSel()}</div>
     <div class="sn-seg">${[[-1,'All'],...TIER.map((t,k)=>[k,t.n])].map(([k,n])=>`<button data-tf="${k}" class="${tf===k?'on':''}" style="${k>=0?`box-shadow:inset 0 -3px 0 ${TIER[k].c}`:''}">${n}</button>`).join('')}</div></div>
    ${pickGrid(items,'isel',sel.inv)}
    <div class="cl-bar"><span>${sel.inv.size} selected · ${TOK}${fmt(sv)}</span><button data-iall>Select all</button><button data-icheap>Under 1</button><button data-inone ${sel.inv.size?'':'disabled'}>Clear</button><button class="go" data-isell ${sel.inv.size?'':'disabled'}>Sell</button></div>`}

  /* trade up: 5 items of one rarity become 1 of the next */
  function tuOdds(a){const out=new Map(),s=a.every(x=>x.s),f=a.reduce((m,x)=>m+x.f,0)/a.length,w=wearOf(f);
   a.forEach(x=>{const c=CASES[x.c],pool=c.items.map((d,i)=>i).filter(i=>c.items[i].t===tuTier+1);pool.forEach(i=>{const k=x.c+':'+i;out.set(k,(out.get(k)||0)+1/a.length/pool.length)})});
   return {f,w,s,list:[...out].map(([k,p])=>{const [c,i]=k.split(':').map(Number);return {c,i,p,v:valOf(c,i,w,s)}}).sort((a,b)=>b.v-a.v)}}
  function drawTU(){sel.tu=sel.tu.filter(id=>byId(id));const a=sel.tu.map(byId),items=sortItems(L.inv).filter(x=>def(x).t===tuTier&&!sel.tu.includes(x.id));
   const o=a.length?tuOdds(a):null,ev=o?r2(o.list.reduce((m,x)=>m+x.p*x.v,0)):0;
   body.innerHTML=`<div class="cl-sec"><div class="cl-h"><span>Put in 5 items of the same rarity, get 1 of the next rarity</span></div>
    <div class="sn-seg">${TIER.slice(0,4).map((t,k)=>`<button data-tut="${k}" class="${tuTier===k?'on':''}" style="box-shadow:inset 0 -3px 0 ${t.c}">${t.n} → ${TIER[k+1].n}</button>`).join('')}</div>
    <div class="cl-slots">${Array.from({length:5},(_,k)=>a[k]?card(a[k],{btn:'tuout'}):'<div class="cl-slot">+</div>').join('')}</div>
    ${o?`<div class="cl-h"><span>In ${TOK}${fmt(tot(a))} · average float ${o.f.toFixed(4)} (${WEAR[o.w][0]})${o.s?' · all Signed':''}</span><span>Average out ${TOK}${fmt(ev)}</span></div>
     <div class="cl-odds">${o.list.map(x=>{const d=CASES[x.c].items[x.i];return `<div style="--r:${TIER[d.t].c}"><span>${d.e} ${esc(nm(d))} | ${esc(d.fin)}</span><b>${(x.p*100).toFixed(1)}% · ${fmt(x.v)}</b></div>`}).join('')}</div>`:''}
    <div data-tures></div>
    <button class="big" data-tugo ${a.length===5&&!busy?'':'disabled'}>Trade up${a.length<5?` (${a.length}/5)`:''}</button><p style="font-size:12px;opacity:.7;margin:0">The new item’s float is the average of the five you put in. It comes from the cases those items came from: more items from one case means better odds for that case.</p></div>
    <div class="cl-h"><span>Your ${TIER[tuTier].n} items (${items.length})</span>${sortSel()}</div>${pickGrid(items,'tuin',[])}`}
  function doTU(){if(busy||sel.tu.length!==5)return;const a=sel.tu.map(byId);if(a.some(x=>!x))return;const o=tuOdds(a);let r=rnd(),pick=o.list[0];for(const x of o.list){if((r-=x.p)<0){pick=x;break}}
   busy=true;const it=mk(pick.c,pick.i,+o.f.toFixed(5),o.s);drop(sel.tu);addInv([it]);sel.tu=[];L.tu++;save();snd('tap');
   const box=body.querySelector('[data-tures]');box.innerHTML=`<div class="cl-row" style="justify-content:center"><div style="width:130px">${myst()}</div></div>`;
   T(()=>{busy=false;box.innerHTML=`<div class="cl-row" style="justify-content:center"><div style="width:150px">${card(it,{cls:'cl-pop cl-glow'})}</div></div>`;snd(def(it).t>=3||val(it)>tot(a)?'coin':'back');
    if(def(it).t>=3)flash(TIER[def(it).t].n+'!',true);logIt(`Trade up → ${nm(def(it))} (${fmt(val(it))})`);tabs();const b=body.querySelector('[data-tugo]');if(b)b.disabled=true},1100)}

  /* upgrader */
  const upIn=()=>[...sel.up].map(byId).filter(Boolean);
  const upChance=(v,t)=>Math.min(.8,v/t*.92);
  function targets(v){const lo=firstAt(v*upMul),out=[];for(let k=lo;k<CAT.length&&out.length<18;k++)out.push(CAT[k]);return out}
  function drawUp(){const a=upIn(),v=tot(a);if(upT&&upT.v<=v)upT=null;const ch=upT?upChance(v,upT.v):0,list=sortItems(L.inv).filter(x=>!sel.up.has(x.id));
   const R=90,C=2*Math.PI*R;
   body.innerHTML=`<div class="cl-sec"><div class="cl-vs up"><div class="cl-pot"><div class="cl-h">Your items</div>${a.length?`<div class="cl-grid">${a.map(x=>card(x,{btn:'upout'})).join('')}</div>`:'<p class="cl-empty">Pick items below</p>'}<b style="display:flex;align-items:center">${TOK}${fmt(v)}</b></div>
     <div class="cl-gauge" style="width:150px;height:150px;align-self:center"><svg viewBox="0 0 210 210"><circle cx="105" cy="105" r="${R}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="16"/><circle data-arc cx="105" cy="105" r="${R}" fill="none" stroke="#ffd76a" stroke-width="16" stroke-dasharray="${C*ch} ${C}" stroke-linecap="butt"/></svg>
      <div class="cl-needle" data-needle></div><div class="mid"><div>${(ch*100).toFixed(1)}%<small>chance</small></div></div></div>
     <div class="cl-pot"><div class="cl-h">Target</div>${upT?catCard(upT):'<p class="cl-empty">Pick a target</p>'}</div></div>
    <div data-upres></div>
    <button class="big" data-upgo ${a.length&&upT&&!busy?'':'disabled'}>Upgrade${upT&&a.length?` to ${TOK}${fmt(upT.v)}`:''}</button>
    <p style="font-size:12px;opacity:.7;margin:0">If the needle stops in the gold part you get the target. If not, the items you put in are gone. Up to 80% chance.</p></div>
    <div class="cl-sec"><div class="cl-h"><span>Targets</span><div class="sn-seg">${[1.5,2,3,5,10,25].map(m=>`<button data-upm="${m}" class="${upMul===m?'on':''}">${m}×</button>`).join('')}</div></div>
     ${v?`<div class="cl-grid">${targets(v).map(e=>catCard(e,{btn:'upt',on:upT&&upT===e,id:CAT.indexOf(e)})).join('')}</div>`:'<p class="cl-empty">Pick your items first to see targets.</p>'}</div>
    <div class="cl-h"><span>Your items (max 6)</span>${sortSel()}</div>${pickGrid(list,'upin',sel.up)}`}
  function doUp(){const a=upIn();if(busy||!a.length||!upT)return;const v=tot(a),ch=upChance(v,upT.v),win=rnd()<ch;busy=true;const t=upT;
   const btn=body.querySelector('[data-upgo]');btn.disabled=true;const nd=body.querySelector('[data-needle]');
   const deg=win?rnd()*ch*360*.94+ch*360*.03:ch*360+3+rnd()*(360-ch*360-6);nd.style.transform=`rotate(${360*5+deg}deg)`;snd('tap');
   T(()=>{drop(a.map(x=>x.id));sel.up.clear();L.up[win?0:1]++;let got=null;if(win){got=mk(t.c,t.i,floatIn(t.w),t.s);addInv([got]);snd('coin');flash('Upgraded!',true)}else snd('back');
    logIt(win?`Upgrade won: ${nm(def(got))} (${fmt(val(got))})`:`Upgrade lost ${fmt(v)}`);busy=false;upT=null;save();draw();
    const r=body.querySelector('[data-upres]');if(r)r.innerHTML=win?`<div class="cl-row" style="justify-content:center"><div style="width:150px">${card(got,{cls:'cl-pop cl-glow'})}</div></div>`:`<p class="cl-empty" style="opacity:1;color:var(--bad);font-weight:800">Missed! ${(ch*100).toFixed(1)}% this time.</p>`},4200)}

  /* coinflip against a bot that matches your stake */
  function botStake(v){const want=v*(.97+rnd()*.06),items=[];let left=want;
   for(let k=0;k<4&&left>.05;k++){const hi=firstAt(left+1e-9)-1,lo=firstAt(left*(k===3?.6:.25));if(hi<lo||hi<0)break;const e=CAT[lo+Math.floor(rnd()*(hi-lo+1))];items.push(mk(e.c,e.i,floatIn(e.w),e.s));L.n--;left-=e.v}
   items.forEach(x=>x.id=0);return {items,tok:r2(Math.max(0,want-items.reduce((m,x)=>m+val(x),0))),name:BOTS[Math.floor(rnd()*BOTS.length)]}}
  function drawCF(){const a=[...sel.cf].map(byId).filter(Boolean),v=tot(a),list=sortItems(L.inv).filter(x=>!sel.cf.has(x.id)),f=flipState;
   const pot=(who,items,tk,face,cls)=>`<div class="cl-pot ${cls||''}"><div class="cl-h"><span>${who}</span><span class="cl-face ${face}">${face==='h'?'W':'R'}</span></div>${items.length?`<div class="cl-grid">${items.map(x=>card(x,who==='You'&&!f?{btn:'cfout'}:{})).join('')}</div>`:`<p class="cl-empty">${who==='You'?'Pick items below':'Waiting…'}</p>`}${tk?`<small style="font-weight:800">+ ${TOK}${fmt(tk)}</small>`:''}<b style="display:flex;align-items:center">${TOK}${fmt(tot(items)+(tk||0))}</b></div>`;
   body.innerHTML=`<div class="cl-sec"><div class="cl-vs">${pot('You',f?f.mine:a,0,side,f&&f.done?(f.win?'win':'lose'):'')}
     <div style="align-self:center"><div class="sn-coin" data-coin style="width:84px;height:84px"><div class="h" style="font-size:36px">W</div><div class="t" style="font-size:36px">R</div></div></div>
     ${pot(f&&f.bot?f.bot.name:'Opponent',f&&f.bot?f.bot.items:[],f&&f.bot?f.bot.tok:0,side==='h'?'t':'h',f&&f.done?(f.win?'lose':'win'):'')}</div>
    ${f?(f.done?`<p class="cl-empty" style="opacity:1;font-weight:800;color:${f.win?'var(--card)':'var(--bad)'}">${f.win?`You won ${TOK}${fmt(f.potV)}!`:'They won this one.'}</p><button class="big" data-cfagain>New flip</button>`:'<p class="cl-empty">Flipping…</p>'):
     `<div class="cl-row"><span class="sn-lab">Your side</span><div class="sn-seg grow"><button data-side="h" class="${side==='h'?'on':''}">W side</button><button data-side="t" class="${side==='t'?'on':''}">R side</button></div></div>
      <button class="big" data-cfgo ${a.length?'':'disabled'}>Start flip for ${TOK}${fmt(v)}</button><p style="font-size:12px;opacity:.7;margin:0">A player joins with items worth about the same. 50/50, winner takes both sides.</p>`}
    <div class="cl-h"><span>Record</span><span>${L.cf[0]} won · ${L.cf[1]} lost</span></div></div>
    ${f?'':`<div class="cl-h"><span>Your items (max 10)</span>${sortSel()}</div>${pickGrid(list,'cfin',sel.cf)}`}`}
  function doCF(){const a=[...sel.cf].map(byId).filter(Boolean);if(busy||!a.length)return;busy=true;const v=tot(a);drop(a.map(x=>x.id));sel.cf.clear();
   flipState={mine:a,bot:null,done:false};draw();snd('tap');
   T(()=>{flipState.bot=botStake(v);draw();const win=rnd()<.5,face=win?side:(side==='h'?'t':'h');
    const coin=body.querySelector('[data-coin]');coin.style.transition='none';coin.style.transform='rotateY(0)';void coin.offsetWidth;coin.style.transition='transform 2s cubic-bezier(.2,.7,.2,1)';coin.style.transform=`rotateY(${1800+(face==='t'?180:0)}deg)`;
    T(()=>{const b=flipState.bot;flipState.done=true;flipState.win=win;flipState.potV=r2(v+tot(b.items)+b.tok);
     if(win){addInv([...a,...b.items.map(x=>mk(x.c,x.i,x.f,x.s))]);if(b.tok)credit(b.tok);L.cf[0]++;snd('coin');flash('+'+fmt(flipState.potV))}else{L.cf[1]++;snd('back')}
     logIt(win?`Coinflip won ${fmt(flipState.potV)} vs ${b.name}`:`Coinflip lost ${fmt(v)} vs ${b.name}`);save();busy=false;draw();
     const c2=body.querySelector('[data-coin]');if(c2){c2.style.transition='none';c2.style.transform=`rotateY(${face==='t'?180:0}deg)`}},2100)},1300)}

  el.addEventListener('change',e=>{if(e.target.matches('[data-sort]')){sort=e.target.value;draw()}else if(e.target.matches('[data-quick]'))quick=e.target.checked});
  el.addEventListener('click',e=>{const q=s=>e.target.closest(s),b=q('button,[data-quick]');if(!b)return;const d=b.dataset;
   if(d.tab){if(busy)return note('Wait for it to finish');tab=d.tab;snd('tap');draw();return}
   if(d.case!=null){ci=+d.case;snd('tap');draw();return}
   if('cback' in d){if(busy)return;ci=-1;draw();return}
   if('free' in d){if(L.free+FREE_MS>Date.now()||busy)return;ci=0;nOpen=1;draw();openCase(true);return}
   if(d.nopen){if(busy)return;nOpen=+d.nopen;draw();return}
   if('open' in d)return openCase(false);
   if('sellnew' in d){sell(lastOpen||[]);lastOpen=null;b.disabled=true;b.textContent='Sold';tabs();return}
   if('keep' in d){b.closest('.cl-sec').remove();return}
   if(d.tf!=null){tf=+d.tf;draw();return}
   if(d.isel){const id=+d.isel;sel.inv.has(id)?sel.inv.delete(id):sel.inv.add(id);draw();return}
   if('iall' in d){L.inv.filter(x=>tf<0||def(x).t===tf).forEach(x=>sel.inv.add(x.id));draw();return}
   if('icheap' in d){L.inv.filter(x=>val(x)<1).forEach(x=>sel.inv.add(x.id));draw();return}
   if('inone' in d){sel.inv.clear();draw();return}
   if('isell' in d){sell([...sel.inv]);sel.inv.clear();draw();return}
   if(d.tut){tuTier=+d.tut;sel.tu=[];draw();return}
   if(d.tuin){if(sel.tu.length<5){sel.tu.push(+d.tuin);snd('tap')}else note('5 items max');draw();return}
   if(d.tuout){sel.tu=sel.tu.filter(x=>x!==+d.tuout);draw();return}
   if('tugo' in d)return doTU();
   if(d.upin){if(busy)return;if(sel.up.size>=6)return note('6 items max');sel.up.add(+d.upin);snd('tap');draw();return}
   if(d.upout){if(busy)return;sel.up.delete(+d.upout);draw();return}
   if(d.upm){upMul=+d.upm;upT=null;draw();return}
   if(d.upt){if(busy)return;upT=CAT[+d.upt];snd('tap');draw();return}
   if('upgo' in d)return doUp();
   if(d.side){side=d.side;draw();return}
   if(d.cfin){if(sel.cf.size>=10)return note('10 items max');sel.cf.add(+d.cfin);snd('tap');draw();return}
   if(d.cfout){sel.cf.delete(+d.cfout);draw();return}
   if('cfgo' in d)return doCF();
   if('cfagain' in d){flipState=null;draw();return}});
  draw();
  // the free-case timer counts down while you look at the case list
  const iv=setInterval(()=>{if(tab==='cases'&&ci<0&&!busy&&body.querySelector('[data-free][disabled]'))drawCases()},30000);
  return ()=>{timers.forEach(clearTimeout);clearInterval(iv);
   // anything mid-flip is settled straight away so leaving never loses it
   if(flipState&&!flipState.done){addInv(flipState.mine);flipState=null}busy=false}}};
BADGE.lab='CL';
S._lab={CASES,TIER,WEAR,CAT,val,valOf,rollCase,L,K,EVW,EVT};
})();
