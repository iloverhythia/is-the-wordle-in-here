/* Crate Lab: a case-opening game with its own play-money currency, Shards. The items are made-up collectibles.
   Shards are free and fake: they can't be bought, sold or cashed out, and they don't mix with any other currency. */
window.LAB=(()=>{
const KEY='wr-lab',root=document.querySelector('#lab');if(!root)return null;
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||null}catch(e){return null}};
const L=Object.assign({bal:500,inv:[],n:0,opened:0,spent:0,xp:0,lvl:1,keys:{},best:null,free:0,daily:{t:0,streak:0},drip:0,tu:0,up:[0,0],cf:[0,0],log:[],earned:0},load()||{});
const save=()=>{if(window.WR_HOLD)return;try{localStorage.setItem(KEY,JSON.stringify(L));window.WR_MARK&&WR_MARK(KEY)}catch(e){}};
// items from the first version (inside WordSINO) move over here once
try{const s=JSON.parse(localStorage.getItem('wr-sino')||'null');if(s&&s.lab&&s.lab.inv&&s.lab.inv.length&&!L.moved){L.inv=s.lab.inv.concat(L.inv);L.n=Math.max(L.n,s.lab.n||0);L.opened+=s.lab.opened||0;L.best=L.best||s.lab.best||null;L.moved=1;delete s.lab;localStorage.setItem('wr-sino',JSON.stringify(s));save()}}catch(e){}
const rnd=()=>{const a=new Uint32Array(2);crypto.getRandomValues(a);return (a[0]*2**21+(a[1]>>>11))/2**53};
const r2=n=>Math.round(n*100)/100,esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>(Math.round(n*100)/100).toLocaleString(undefined,{minimumFractionDigits:n<1000&&n%1?2:0,maximumFractionDigits:2});
const SH='<i class="lb-sh" aria-hidden="true"></i>';
const snd=k=>{try{(window.sfx&&sfx[k]||(()=>{}))()}catch(e){}};
const note=t=>{try{toast(t)}catch(e){}};

/* ---------- catalogue ---------- */
const TIER=[{n:'Common',c:'#8fa8c4',p:.7992,v:.3},{n:'Rare',c:'#3f8cff',p:.1598,v:1.3},{n:'Epic',c:'#a855ff',p:.032,v:5.5},{n:'Legendary',c:'#ff3d6e',p:.0064,v:22},{n:'Mythic',c:'#ffc531',p:.0026,v:70}];
const PER=[5,4,3,2,2],FAC={1:[1],2:[.8,1.2],3:[.75,1,1.25],4:[.7,.9,1.1,1.3],5:[.7,.85,1,1.15,1.3]};
const WEAR=[['Pristine',0,.07,.08,1.5,'#38f8c8'],['Crisp',.07,.15,.22,1.2,'#7be36a'],['Handled',.15,.38,.4,1,'#f5d33f'],['Worn',.38,.45,.1,.85,'#ff9640'],['Battered',.45,1,.2,.7,'#ff4f5e']];
const SIGN=.1,SIGNX=1.6;
const EVW=WEAR.reduce((a,w)=>a+w[3]*w[4],0)*(1+SIGN*(SIGNX-1)),EVT=TIER.reduce((a,t)=>a+t.p*t.v,0),K=.92/(EVW*EVT);
// every item is a letter-tile skin: a pattern painted in a finish's two colours
const mix=(c,k)=>`color-mix(in srgb,${c} ${k}%,transparent)`;
const PAT=[['Gloss',(a,z)=>`linear-gradient(160deg,${a},${z})`],['Stripes',(a,z)=>`repeating-linear-gradient(135deg,${a} 0 6px,${z} 6px 12px)`],
 ['Pinstripe',(a,z)=>`repeating-linear-gradient(90deg,${a} 0 5px,${z} 5px 7px)`],['Checker',(a,z)=>`conic-gradient(${a} 25%,${z} 0 50%,${a} 0 75%,${z} 0) 0 0/14px 14px`],
 ['Polka',(a,z)=>`radial-gradient(${z} 24%,transparent 27%) 0 0/11px 11px,${a}`],['Grid',(a,z)=>`linear-gradient(${z} 1.5px,transparent 1.5px) 0 0/9px 9px,linear-gradient(90deg,${z} 1.5px,transparent 1.5px) 0 0/9px 9px,${a}`],
 ['Diamonds',(a,z)=>`linear-gradient(45deg,${z} 25%,transparent 25% 75%,${z} 75%) 0 0/14px 14px,linear-gradient(45deg,${z} 25%,transparent 25% 75%,${z} 75%) 7px 7px/14px 14px,${a}`],
 ['Sunburst',(a,z)=>`repeating-conic-gradient(from 0deg at 50% 60%,${a} 0 10deg,${z} 10deg 20deg)`],['Ripple',(a,z)=>`repeating-radial-gradient(circle at 50% 50%,${a} 0 4px,${z} 4px 8px)`],
 ['Bubbles',(a,z)=>`radial-gradient(circle at 28% 30%,${z} 0 12%,transparent 13%),radial-gradient(circle at 72% 62%,${z} 0 18%,transparent 19%),radial-gradient(circle at 24% 80%,${z} 0 8%,transparent 9%),radial-gradient(circle at 80% 18%,${z} 0 7%,transparent 8%),${a}`],
 ['Plaid',(a,z)=>`repeating-linear-gradient(0deg,transparent 0 7px,${mix(z,60)} 7px 11px),repeating-linear-gradient(90deg,transparent 0 7px,${mix(z,60)} 7px 11px),${a}`],
 ['Carbon',(a,z)=>`linear-gradient(45deg,${z} 25%,transparent 25% 75%,${z} 75%) 0 0/6px 6px,linear-gradient(-45deg,${z} 25%,transparent 25% 75%,${z} 75%) 3px 0/6px 6px,${a}`],
 ['Split',(a,z)=>`linear-gradient(135deg,${a} 50%,${z} 50%)`],['Scales',(a,z)=>`radial-gradient(circle at 50% 0,transparent 52%,${z} 54% 64%,transparent 66%) 0 0/12px 10px,radial-gradient(circle at 50% 0,transparent 52%,${z} 54% 64%,transparent 66%) 6px 5px/12px 10px,${a}`],
 ['Glow',(a,z)=>`radial-gradient(circle at 50% 40%,${z},${a} 72%)`],['Chevron',(a,z)=>`linear-gradient(135deg,${z} 25%,transparent 25%) -7px 0/14px 14px,linear-gradient(225deg,${z} 25%,transparent 25%) -7px 0/14px 14px,${a}`],
 ['Tartan',(a,z)=>`repeating-linear-gradient(45deg,transparent 0 5px,${mix(z,45)} 5px 7px),repeating-linear-gradient(-45deg,transparent 0 5px,${mix(z,45)} 5px 7px),${a}`],
 ['Pixel',(a,z)=>`conic-gradient(${z} 25%,transparent 0) 0 0/8px 8px,conic-gradient(${mix(z,45)} 25%,transparent 0) 4px 4px/8px 8px,${a}`],
 ['Horizon',(a,z)=>`linear-gradient(180deg,${a} 0 48%,${z} 52%)`],['Terrazzo',(a,z)=>`radial-gradient(circle at 20% 25%,${z} 0 5%,transparent 6%),radial-gradient(circle at 65% 20%,${mix(z,70)} 0 7%,transparent 8%),radial-gradient(circle at 45% 60%,${z} 0 4%,transparent 5%),radial-gradient(circle at 80% 75%,${z} 0 6%,transparent 7%),radial-gradient(circle at 15% 80%,${mix(z,70)} 0 5%,transparent 6%),${a}`],
 ['Waves',(a,z)=>`radial-gradient(circle at 50% 100%,transparent 40%,${z} 42% 58%,transparent 60%) 0 0/14px 10px,${a}`],['Bars',(a,z)=>`linear-gradient(90deg,${a} 0 33%,${z} 33% 66%,${a} 66%)`]];
const MPAT=[['Hologram',(a,z)=>`linear-gradient(120deg,transparent 30%,rgba(255,255,255,.55) 45%,transparent 60%),conic-gradient(from 30deg,${a},${z},#fff,${a},${z},${a})`],
 ['Aurora',(a,z)=>`linear-gradient(180deg,transparent 40%,rgba(0,0,0,.25)),repeating-linear-gradient(100deg,${mix(z,0)} 0 4px,${mix(z,70)} 6px 8px,${mix(z,0)} 12px 16px),linear-gradient(160deg,${a},${z} 55%,${a})`],
 ['Starfield',(a,z)=>`radial-gradient(1.5px 1.5px at 20% 30%,#fff,transparent),radial-gradient(1px 1px at 70% 22%,#fff,transparent),radial-gradient(2px 2px at 40% 72%,#fff,transparent),radial-gradient(1px 1px at 84% 62%,#fff,transparent),radial-gradient(1.5px 1.5px at 12% 84%,#fff,transparent),radial-gradient(circle at 70% 70%,${z},${a} 70%)`],
 ['Prismatic',(a,z)=>`linear-gradient(135deg,rgba(255,255,255,.5),transparent 40%),repeating-conic-gradient(from 0deg,${a} 0 15deg,${z} 15deg 30deg,#fff 30deg 33deg)`],
 ['Molten',(a,z)=>`radial-gradient(circle at 30% 70%,#fff8 0 6%,transparent 20%),radial-gradient(ellipse at 70% 30%,${z},transparent 60%),repeating-radial-gradient(circle at 40% 60%,${a} 0 5px,${z} 7px 10px)`],
 ['Nebula',(a,z)=>`radial-gradient(circle at 30% 30%,${mix(z,90)},transparent 45%),radial-gradient(circle at 75% 70%,#fff6,transparent 30%),radial-gradient(1px 1px at 60% 40%,#fff,transparent),radial-gradient(circle at 60% 60%,${a},#05030f)`],
 ['Gemcut',(a,z)=>`conic-gradient(from 45deg at 50% 50%,${a},#fff 12%,${z} 25%,${a} 37%,#fff 50%,${z} 62%,${a} 75%,#fff 87%,${a})`],['Crown Foil',(a,z)=>`linear-gradient(115deg,transparent 35%,#fff9 48%,transparent 60%),repeating-linear-gradient(45deg,${a} 0 3px,${z} 3px 6px)`]];
const LET='ABCDEFGHIJKLMNOPRSTUVWYZ';
const FIN=[['Midnight Ink','#1b2a6b','#3b6cff'],['Coral Serif','#ff7a5c','#ffc4a8'],['Neon Margin','#2bff88','#00b3ff'],['Paper Tiger','#ff9f1c','#2b2b2b'],['Gilded Edge','#c9971a','#fff1a8'],
 ['Static Bloom','#b9b9c6','#ff5ea8'],['Velvet Comma','#6a0f49','#d0407a'],['Arctic Draft','#bfefff','#3aa8f0'],['Lava Script','#ff3b1f','#ffb000'],['Jade Index','#0f8a5f','#8fe8bd'],
 ['Ember Glyph','#a52a00','#ff7a2e'],['Cobalt Quote','#0047ab','#7fb0ff'],['Rose Footnote','#ff8fab','#ffe0ea'],['Storm Ledger','#3a4a5e','#a7bccf'],['Sunset Italic','#ff5f6d','#ffc371'],
 ['Ghost Font','#e8e8f0','#8a90a8'],['Prism Spine','#7f5cff','#00e0c6'],['Moss Chapter','#4b6b2a','#b4d47a'],['Plum Draft','#5b2a86','#c99bff'],['Copper Kern','#8a4b22','#e39a5c'],
 ['Toxic Highlight','#c6ff00','#1d3b00'],['Candy Stripe','#ff4f8b','#ffffff'],['Bubblegum Bold','#ff8ad8','#8ad8ff'],['Ocean Drop','#005f73','#4fd1c5'],['Thunder Clap','#1e1e3f','#ffe94d'],
 ['Cherry Petal','#ffb7c5','#c2185b'],['Frost Bite','#e0f7ff','#7fb8d6'],['Desert Mirage','#e2b874','#c0603a'],['Royal Ink','#3b1e78','#d4af37'],['Pixel Burst','#ff3d7f','#3dd6ff'],
 ['Retro Wave','#ff2fb9','#3a1cff'],['Carbon Weave','#1c1c1c','#5a5a5a'],['Marble Swirl','#f4f1ea','#9a948a'],['Firework','#1a0f3a','#ff9a3c'],['Glitch','#00ffd5','#ff006e'],
 ['Lemon Zest','#fff04a','#7ccf3a'],['Mint Leaf','#3fd6a0','#e9fff7'],['Rust Belt','#6b2f1a','#d0773a'],['Night Owl','#14142b','#6d6dd6'],['Peach Fuzz','#ffbe98','#ff8a65']];
const MFIN=[['Hologram','#ff7ad9','#7affea'],['Aurora','#3dffb0','#8a5cff'],['Starfall','#1b1446','#ffd76a'],['Sunfire','#ff4d00','#ffe14d'],['Opal','#e9f3ff','#ffb3e6'],['Void','#05030f','#7a4cff'],['Galaxy','#24115e','#ff5fd2'],['Molten Gold','#b8860b','#fff3a0']];
const CASE=[['Pocket','👛',5,'#8fa8c4','#4a5a78'],['Doodle','✏️',8,'#ffd84a','#ff8a3d'],['Stationery','📎',10,'#9fe8ff','#3a7bd5'],['Arcade','🕹️',15,'#ff3df2','#3d1bff'],['Garden','🌷',20,'#7dff9b','#ff6fb3'],
 ['Ocean','🌊',25,'#3de2ff','#0040ff'],['Retro','📻',35,'#ff9a3d','#c2185b'],['Explorer','🧭',50,'#e2b874','#2f6b4f'],['Candy','🍬',60,'#ff8ad8','#8ad8ff'],['Frost','❄️',75,'#e0f7ff','#4aa3ff'],
 ['Ember','🔥',100,'#ffcc00','#ff2a00'],['Jungle','🌿',120,'#b4ff3d','#0f7a3d'],['Neon','💡',150,'#2bff88','#00b3ff'],['Desert','🌵',200,'#ffd18a','#c0603a'],['Thunder','⚡',250,'#ffe94d','#5b2aff'],
 ['Midnight','🌙',300,'#6d6dd6','#0a0a2a'],['Galaxy','🌌',400,'#ff5fd2','#24115e'],['Prism','🔷',500,'#00e0c6','#7f5cff'],['Royal','👑',750,'#ffd76a','#6a1b9a'],['Glitch','👾',1000,'#00ffd5','#ff006e'],
 ['Vault','🏦',1500,'#c9d3e0','#2a3240'],['Dragon','🐉',2500,'#ff3d3d','#3d0a0a'],['Legends','🏆',5000,'#ffc531','#ff3d6e'],['Final Word','💎',10000,'#7affea','#ff7ad9']];
const seeded=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const CASES=CASE.map(([n,ic,p,a,z],ci)=>{const R=seeded(ci*7919+17),used=new Set(),items=[];
  TIER.forEach((t,ti)=>{const fac=FAC[PER[ti]].slice().sort(()=>R()-.5);for(let k=0;k<PER[ti];k++){let b,f,key;
    let pi;do{pi=Math.floor(R()*(ti===4?MPAT.length:PAT.length));f=ti===4?MFIN[Math.floor(R()*MFIN.length)]:FIN[Math.floor(R()*FIN.length)];b=(ti===4?MPAT:PAT)[pi];key=b[0]+f[0]}while(used.has(key)||(ti<4&&items.some(x=>x.b===b[0])));
    used.add(key);items.push({b:b[0],pf:b[1],fin:f[0],a:f[1],z:f[2],t:ti,fac:fac[k],ci,L:LET[Math.floor(R()*LET.length)]})}});
  return {n:n+' Case',ic,p,items,a,z}});
const def=it=>CASES[it.c].items[it.i];
const wearOf=f=>{for(let w=0;w<WEAR.length;w++)if(f<WEAR[w][2])return w;return WEAR.length-1};
const valOf=(c,i,w,s)=>{const d=CASES[c].items[i];return r2(Math.max(.01,CASES[c].p*TIER[d.t].v*K*d.fac*WEAR[w][4]*(s?SIGNX:1)))};
const val=it=>valOf(it.c,it.i,wearOf(it.f),it.s);
const nm=d=>(d.t===4?'★ ':'')+d.b;
const lum=h=>{const m=/^#([0-9a-f]{6})$/i.exec(h);if(!m)return .5;const n=parseInt(m[1],16);return (.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};
function tileOf(d,f=.25,s=0){const w=wearOf(f),dark=(lum(d.a)+lum(d.z))/2<.55;
  const wear=w===0?'linear-gradient(125deg,transparent 30%,rgba(255,255,255,.35) 45%,transparent 55%),':w>=3?`repeating-linear-gradient(115deg,transparent 0 ${w===4?7:11}px,rgba(255,255,255,${w===4?.22:.14}) ${w===4?7:11}px ${w===4?8:12}px),repeating-linear-gradient(35deg,transparent 0 13px,rgba(0,0,0,.18) 13px 14px),`:'';
  return {bg:wear+d.pf(d.a,d.z),edge:s?'#c99410':`color-mix(in srgb,${dark?d.z:d.a} 55%,#000)`,hi:s?'rgba(255,225,120,.75)':'rgba(255,255,255,.55)',ink:dark?'#ffffff':'#17121f',ts:dark?'0 -1px 0 rgba(0,0,0,.45)':'0 1px 0 rgba(255,255,255,.6)'}}
const tvars=tl=>`--tbg:${tl.bg};--tedge:${tl.edge};--thi:${tl.hi};--tink:${tl.ink};--tts:${tl.ts}`;
const rollWear=()=>{let r=rnd();for(let w=0;w<WEAR.length;w++){if((r-=WEAR[w][3])<0)return w}return 2};
const floatIn=w=>+(WEAR[w][1]+rnd()*(WEAR[w][2]-WEAR[w][1])).toFixed(5);
const mk=(c,i,f,s,real=true)=>({id:real?++L.n:0,c,i,f,s:s?1:0,t:Date.now()});
function rollCase(ci,real=true){const c=CASES[ci];let r=rnd(),t=0;for(;t<4;t++){if((r-=TIER[t].p)<0)break}const pool=c.items.map((x,i)=>i).filter(i=>c.items[i].t===t);
  return mk(ci,pool[Math.floor(rnd()*pool.length)],floatIn(rollWear()),rnd()<SIGN,real)}
const CAT=[];CASES.forEach((c,ci)=>c.items.forEach((d,i)=>WEAR.forEach((w,wi)=>[0,1].forEach(s=>CAT.push({c:ci,i,w:wi,s,v:valOf(ci,i,wi,s)})))));CAT.sort((a,b)=>a.v-b.v);
const firstAt=v=>{let lo=0,hi=CAT.length;while(lo<hi){const m=(lo+hi)>>1;if(CAT[m].v<v)lo=m+1;else hi=m}return lo};

/* ---------- money, levels, rewards ---------- */
const need=l=>Math.round(150*1.4**(l-1));
function spend(v){if(!(v>0))return false;if(v>L.bal+1e-9){note('Not enough Shards');pulseBal();return false}L.bal=r2(L.bal-v);L.spent=r2(L.spent+v);xp(v);save();bal();return true}
function gain(v,show=true){v=r2(v);if(v<=0)return;L.bal=r2(L.bal+v);L.earned=r2(L.earned+v);save();bal();if(show)pop('+'+fmt(v))}
function xp(v){L.xp+=v;let up=false;while(L.xp>=need(L.lvl)){L.xp-=need(L.lvl);L.lvl++;up=true;const g=25*L.lvl,ck=Math.min(CASES.length-1,Math.floor(L.lvl/2));
  L.bal=r2(L.bal+g);L.keys[ck]=(L.keys[ck]||0)+1;setTimeout(()=>{pop(`Level ${L.lvl}!`,'#ffc531');note(`Level ${L.lvl}: +${g} Shards and a key for the ${CASES[ck].n}`);burst('#ffc531',90)},300)}
  if(up)save();hdr()}
const DRIP_MS=2*3600e3,DRIP=150;
const broke=()=>L.bal<5&&tot(L.inv)<5;
const dripLeft=()=>broke()?0:Math.max(0,L.drip+DRIP_MS-Date.now());
const dayLeft=()=>Math.max(0,L.daily.t+20*3600e3-Date.now());
const dayAmt=()=>100*Math.min(7,(Date.now()-L.daily.t<48*3600e3?L.daily.streak:0)+1);
const hm=ms=>{const m=Math.ceil(ms/60000);return m>=60?Math.floor(m/60)+'h '+(m%60)+'m':m+'m'};

/* ---------- styles ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#lab{--bg:#07060f;--glass:rgba(255,255,255,.055);--line:rgba(255,255,255,.09);--txt:#eef0ff;--dim:#8f93b8;--c1:#3de2ff;--c2:#b04dff;--c3:#ff3df2;
 background:radial-gradient(1200px 600px at 15% -10%,rgba(61,226,255,.18),transparent 60%),radial-gradient(900px 600px at 100% 10%,rgba(176,77,255,.22),transparent 60%),radial-gradient(900px 500px at 50% 120%,rgba(255,61,242,.14),transparent 60%),var(--bg);
 color:var(--txt);padding:0;overflow:hidden;font-family:Archivo,system-ui,sans-serif}
#lab *{box-sizing:border-box}
#lab .lb-grid-bg{position:absolute;left:-50%;right:-50%;bottom:-10%;height:55%;background-image:linear-gradient(rgba(61,226,255,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(176,77,255,.16) 1px,transparent 1px);background-size:44px 44px;
 transform:perspective(420px) rotateX(62deg);transform-origin:50% 100%;mask-image:linear-gradient(transparent,#000 40%);-webkit-mask-image:linear-gradient(transparent,#000 40%);animation:lbgrid 3s linear infinite;pointer-events:none;opacity:.7}
@keyframes lbgrid{to{background-position:0 44px,0 0}}
#lab .lb-stars{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(1.5px 1.5px at 20% 30%,#fff8,transparent),radial-gradient(1px 1px at 70% 20%,#fff6,transparent),radial-gradient(1.5px 1.5px at 40% 70%,#fff5,transparent),radial-gradient(1px 1px at 85% 60%,#fff7,transparent),radial-gradient(1px 1px at 10% 85%,#fff5,transparent),radial-gradient(1.5px 1.5px at 60% 45%,#fff4,transparent);animation:lbtw 4s ease-in-out infinite alternate}
@keyframes lbtw{to{opacity:.4}}
.lb-wrap{position:relative;z-index:1;width:100%;max-width:980px;height:100%;display:flex;flex-direction:column;padding:max(12px,env(safe-area-inset-top)) 14px 0}
.lb-top{display:flex;align-items:center;gap:10px}
.lb-back{min-height:42px;padding:0 14px;border-radius:12px;background:var(--glass);border:1px solid var(--line);color:var(--txt);font-weight:800}
.lb-logo{flex:1;min-width:0;font:400 clamp(20px,5.4vw,30px)/1 "Archivo Black";letter-spacing:.06em;background:linear-gradient(90deg,var(--c1),var(--c2),var(--c3),var(--c1));background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:lbsh 6s linear infinite;filter:drop-shadow(0 0 14px rgba(120,120,255,.45));white-space:nowrap}
@keyframes lbsh{to{background-position:300% 0}}
.lb-bal{display:flex;align-items:center;gap:7px;padding:6px 6px 6px 12px;border-radius:999px;background:linear-gradient(135deg,rgba(61,226,255,.16),rgba(176,77,255,.16));border:1px solid rgba(125,170,255,.35);box-shadow:0 0 18px rgba(61,226,255,.18),inset 0 0 12px rgba(176,77,255,.15);font:400 17px "Archivo Black";white-space:nowrap}
.lb-bal.pulse{animation:lbpu .5s}@keyframes lbpu{30%{transform:scale(1.08);box-shadow:0 0 0 3px #ff4f5e}}
.lb-bal button{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--c1),var(--c2));color:#05040c;font:400 18px/1 "Archivo Black"}
.lb-sh{display:inline-block;width:.78em;height:.78em;transform:rotate(45deg);border-radius:.16em;background:linear-gradient(135deg,#7affea,#3de2ff 35%,#b04dff 75%,#ff3df2);box-shadow:0 0 .5em rgba(61,226,255,.8),inset 0 0 0 .08em rgba(255,255,255,.5);margin:0 .38em 0 .1em;vertical-align:-.04em;flex:none}
.lb-lvl{display:flex;align-items:center;gap:10px;margin:10px 0 6px;font:800 12px Archivo;color:var(--dim)}
.lb-lvl b{font:400 13px "Archivo Black";color:var(--txt);padding:3px 9px;border-radius:8px;background:linear-gradient(135deg,var(--c2),var(--c3));box-shadow:0 0 12px rgba(176,77,255,.5)}
.lb-xp{flex:1;height:8px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden}.lb-xp i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--c1),var(--c2),var(--c3));box-shadow:0 0 10px var(--c1);transition:width .5s}
.lb-feed{display:flex;gap:6px;overflow:hidden;mask-image:linear-gradient(90deg,#000 80%,transparent);-webkit-mask-image:linear-gradient(90deg,#000 80%,transparent);padding:4px 0;min-height:52px}
.lb-fd{flex:none;display:flex;align-items:center;gap:7px;padding:5px 10px 5px 5px;border-radius:12px;background:var(--glass);border:1px solid var(--line);border-bottom:2px solid var(--r);font-size:11px;font-weight:800;animation:lbin .5s cubic-bezier(.2,1.4,.4,1);max-width:200px}
.lb-fd span:first-child{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;font-size:20px;background:radial-gradient(circle at 35% 30%,var(--z),var(--a));flex:none}
.lb-fd small{display:block;color:var(--dim);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lb-fd div{min-width:0}.lb-fd b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@keyframes lbin{from{transform:translateX(-30px) scale(.8);opacity:0}}
.lb-nav{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:6px 0 10px}.lb-nav::-webkit-scrollbar{display:none}
.lb-nav button{flex:none;display:flex;align-items:center;gap:6px;min-height:42px;padding:0 15px;border-radius:13px;background:var(--glass);border:1px solid var(--line);color:var(--dim);font-weight:800;font-size:14px;transition:.2s}
.lb-nav button[aria-selected=true]{color:#05040c;background:linear-gradient(135deg,var(--c1),var(--c2));border-color:transparent;box-shadow:0 0 20px rgba(61,226,255,.35)}
.lb-main{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:2px 2px 30px;scrollbar-width:thin;display:flex;flex-direction:column;gap:12px}
.lb-panel{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.025));border:1px solid var(--line);border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:12px;backdrop-filter:blur(6px)}
.lb-h{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font:400 15px "Archivo Black";letter-spacing:.02em}.lb-h small{font:800 12px Archivo;color:var(--dim)}
.lb-btn{min-height:54px;border-radius:15px;font:400 18px "Archivo Black";color:#05040c;background:linear-gradient(135deg,var(--c1),var(--c2) 60%,var(--c3));background-size:200% 100%;box-shadow:0 6px 0 #3a1c6e,0 0 26px rgba(176,77,255,.45);transition:transform .1s,background-position .4s;display:flex;align-items:center;justify-content:center;gap:4px;width:100%}
.lb-btn:hover{background-position:100% 0}.lb-btn:active{transform:translateY(4px);box-shadow:0 2px 0 #3a1c6e}.lb-btn:disabled{opacity:.4;transform:none;filter:grayscale(.6)}
.lb-btn.gold{background:linear-gradient(135deg,#fff0a0,#ffc531,#ff8a3d);box-shadow:0 6px 0 #7a4a00,0 0 26px rgba(255,197,49,.5)}
.lb-sm{min-height:40px;padding:0 13px;border-radius:12px;background:var(--glass);border:1px solid var(--line);color:var(--txt);font-weight:800;font-size:14px}.lb-sm:disabled{opacity:.4}
.lb-sm.on{background:linear-gradient(135deg,var(--c1),var(--c2));color:#05040c;border-color:transparent}
.lb-seg{display:flex;gap:6px;flex-wrap:wrap}.lb-seg .lb-sm{flex:1}
.lb-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.lb-row .grow{flex:1}
.lb-cases{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}
.lb-case{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:16px 8px 12px;border-radius:20px;background:radial-gradient(120% 80% at 50% 0%,color-mix(in srgb,var(--a) 26%,transparent),transparent 70%),var(--glass);border:1px solid var(--line);color:var(--txt);font-weight:800;font-size:13px;transition:transform .25s,box-shadow .25s,border-color .25s;overflow:hidden}
.lb-case:hover{transform:translateY(-4px);border-color:color-mix(in srgb,var(--a) 60%,transparent);box-shadow:0 10px 30px -8px var(--a)}
.lb-case .pr{display:flex;align-items:center;font:400 14px "Archivo Black";padding:4px 10px;border-radius:9px;background:rgba(0,0,0,.35)}
.lb-case .key{position:absolute;top:8px;right:8px;font-size:11px;padding:2px 7px;border-radius:7px;background:#ffc531;color:#3a2600;box-shadow:0 0 12px #ffc531}
.lb-crate{position:relative;width:86px;height:80px;margin:4px 0 6px;animation:lbfl 3.2s ease-in-out infinite;animation-delay:var(--d,0s)}
.lb-case:hover .lb-crate{animation-duration:1.2s}
@keyframes lbfl{50%{transform:translateY(-6px) rotate(-1.5deg)}}
.lb-crate .box{position:absolute;left:4px;right:4px;bottom:0;height:58px;border-radius:9px;background:linear-gradient(160deg,var(--a),var(--z));box-shadow:inset 0 0 0 3px rgba(255,255,255,.22),inset 0 -10px 0 rgba(0,0,0,.25),0 10px 24px -6px var(--a);display:grid;place-items:center;font-size:30px;overflow:hidden}
.lb-crate .box::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 42%,rgba(0,0,0,.18) 42% 58%,transparent 58%)}
.lb-crate .box::after{content:"";position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.45) 50%,transparent 60%);transform:translateX(-60%);animation:lbglint 4s ease-in-out infinite;animation-delay:var(--d,0s)}
@keyframes lbglint{60%,100%{transform:translateX(60%)}}
.lb-crate .box span{position:relative;z-index:1;filter:drop-shadow(0 3px 2px rgba(0,0,0,.4))}
.lb-crate .lid{position:absolute;left:0;right:0;top:4px;height:20px;border-radius:8px;background:linear-gradient(180deg,color-mix(in srgb,var(--a) 80%,#fff),var(--a));box-shadow:inset 0 0 0 3px rgba(255,255,255,.25),0 4px 0 rgba(0,0,0,.25);z-index:2}
.lb-crate .lid::after{content:"";position:absolute;left:50%;top:6px;width:14px;height:12px;margin-left:-7px;border-radius:3px;background:#1a1530;box-shadow:inset 0 0 0 2px rgba(255,255,255,.3)}
.lb-crate.big{width:150px;height:140px}.lb-crate.big .box{height:102px;font-size:52px;border-radius:14px}.lb-crate.big .lid{height:34px;border-radius:12px}
.lb-crate.open .lid{animation:lblid .7s ease-in forwards}@keyframes lblid{to{transform:translateY(-60px) rotate(-25deg);opacity:0}}
.lb-crate.shake{animation:lbshk .08s linear infinite}@keyframes lbshk{25%{transform:translate(-2px,1px) rotate(-1deg)}75%{transform:translate(2px,-1px) rotate(1deg)}}
.lb-it{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:10px 7px 9px;border-radius:16px;min-width:0;overflow:hidden;color:var(--txt);
 background:radial-gradient(120% 70% at 50% 110%,color-mix(in srgb,var(--r) 45%,transparent),transparent 65%),linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border:1px solid color-mix(in srgb,var(--r) 35%,transparent);font-size:11px;font-weight:800;line-height:1.25}
.lb-it::after{content:"";position:absolute;left:12%;right:12%;bottom:0;height:3px;border-radius:3px;background:var(--r);box-shadow:0 0 12px var(--r)}
.lb-art{position:relative;width:60px;height:60px;display:grid;place-items:center;font-size:32px;margin-bottom:5px}
.lb-art .t{--s:54px;position:relative;z-index:1;box-shadow:inset 0 -4px 0 var(--tedge),0 6px 14px rgba(0,0,0,.45);transition:transform .25s}
.lb-it:hover .lb-art .t{transform:rotate(-6deg) scale(1.06)}
.lb-art::before{content:"";position:absolute;inset:-2px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--r) 55%,transparent),transparent 68%)}
.lb-it .eqb{position:absolute;top:6px;right:6px;font-size:9.5px;padding:2px 5px;border-radius:6px;background:var(--c1);color:#05040c}
.lb-fd .t{flex:none;box-shadow:inset 0 -3px 0 var(--tedge)}
.lb-art span{position:relative;filter:drop-shadow(0 4px 3px rgba(0,0,0,.45))}
.lb-it .nm{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}.lb-it .fn{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dim);font-weight:700}
.lb-wear{position:relative;width:86%;height:4px;border-radius:4px;margin:5px 0 3px;background:linear-gradient(90deg,#38f8c8 0 7%,#7be36a 7% 15%,#f5d33f 15% 38%,#ff9640 38% 45%,#ff4f5e 45%)}
.lb-wear i{position:absolute;top:-3px;width:3px;height:10px;margin-left:-1.5px;border-radius:2px;background:#fff;box-shadow:0 0 6px #fff}
.lb-it .wr{font-size:10px;color:var(--dim);font-weight:700}
.lb-it .v{display:flex;align-items:center;font:400 13px "Archivo Black";margin-top:2px}
.lb-it .sg{position:absolute;top:6px;left:6px;font-size:9.5px;padding:2px 5px;border-radius:6px;background:linear-gradient(135deg,#fff0a0,#ffc531);color:#3a2600}
.lb-it.t4{border-color:#ffc531;box-shadow:0 0 22px -4px #ffc531}.lb-it.t4 .lb-art::before{inset:-6px;background:conic-gradient(from 0deg,#ffc531,transparent 25%,#ff3df2,transparent 60%,#3de2ff,transparent 85%,#ffc531);filter:blur(3px);animation:lbspin 4s linear infinite}
@keyframes lbspin{to{transform:rotate(360deg)}}
.lb-it.t3{box-shadow:0 0 18px -6px var(--r)}
.lb-it.myst .lb-art::before{inset:4px;border-radius:12px;background:radial-gradient(circle,#fff3a0,#b8860b);animation:lbspin 3s linear infinite}.lb-it.myst .lb-art span{font:400 28px "Archivo Black";color:#3a2600;filter:none}
button.lb-it{cursor:pointer;transition:transform .15s}button.lb-it:hover{transform:translateY(-2px)}
button.lb-it.on{outline:2px solid var(--c1);outline-offset:-2px;box-shadow:0 0 18px rgba(61,226,255,.45)}
button.lb-it.on::before{content:"✓";position:absolute;top:6px;right:6px;width:20px;height:20px;border-radius:50%;background:var(--c1);color:#05040c;font-size:12px;display:grid;place-items:center;z-index:2}
.lb-items{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:9px}
.lb-strip{position:relative;width:100%;height:206px;overflow:hidden;border-radius:18px;background:linear-gradient(180deg,rgba(0,0,0,.45),rgba(20,10,40,.6));border:1px solid var(--line);box-shadow:inset 0 0 40px rgba(0,0,0,.6)}
.lb-strip.sm{height:150px}.lb-strip.sm .fn,.lb-strip.sm .wr,.lb-strip.sm .sg{display:none}.lb-strip.sm .lb-wear{margin:3px 0}
.lb-strip .tr{position:absolute;left:0;top:10px;bottom:10px;display:flex;gap:8px;will-change:transform;mask-image:none}
.lb-strip .tr .lb-it{width:112px;flex:none}
.lb-strip.sm .tr .lb-it{width:112px;padding-top:6px}.lb-strip.sm .lb-art{width:46px;height:46px;font-size:24px;margin-bottom:2px}.lb-strip.sm .lb-art .t{--s:42px}
.lb-strip::before{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(90deg,var(--bg) 0,transparent 18%,transparent 82%,var(--bg) 100%)}
.lb-strip::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;z-index:3;background:linear-gradient(transparent,#fff,transparent);box-shadow:0 0 14px 2px var(--c1)}
.lb-mk{position:absolute;left:50%;z-index:4;width:0;height:0;margin-left:-9px;border:9px solid transparent}.lb-mk.t{top:0;border-top-color:#fff;filter:drop-shadow(0 0 6px var(--c1))}.lb-mk.b{bottom:0;border-bottom-color:#fff;filter:drop-shadow(0 0 6px var(--c1))}
.lb-odds{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:6px}
.lb-odds div{display:flex;justify-content:space-between;gap:6px;padding:8px 10px;border-radius:11px;background:rgba(0,0,0,.28);border-left:3px solid var(--r);font-size:12px;font-weight:800}.lb-odds b{color:var(--r)}
.lb-sel{min-height:40px;border-radius:12px;background:rgba(0,0,0,.35);color:var(--txt);border:1px solid var(--line);padding:0 10px;font:800 14px Archivo}
.lb-bar{position:sticky;bottom:0;z-index:5;display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px;border-radius:16px;background:rgba(12,10,28,.92);border:1px solid var(--line);box-shadow:0 -8px 24px rgba(0,0,0,.5);backdrop-filter:blur(8px)}
.lb-bar span{flex:1;min-width:130px;font-weight:800;font-size:14px;display:flex;align-items:center;flex-wrap:wrap}
.lb-slots{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.lb-slot{border:2px dashed rgba(255,255,255,.14);border-radius:16px;min-height:150px;display:grid;place-items:center;font-size:26px;color:var(--dim)}
.lb-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center}
.lb-pot{background:rgba(0,0,0,.3);border:1px solid var(--line);border-radius:18px;padding:10px;display:flex;flex-direction:column;gap:8px;min-height:170px;align-self:stretch;transition:.4s}
.lb-pot.win{border-color:#ffc531;box-shadow:0 0 0 2px #ffc531,0 0 30px rgba(255,197,49,.35)}.lb-pot.lose{opacity:.35;filter:grayscale(.7)}
.lb-pot .lb-items{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))}.lb-pot .lb-art{width:44px;height:44px;font-size:22px}.lb-pot .lb-art .t{--s:40px}
.lb-gauge{position:relative;width:230px;height:230px;margin:0 auto}.lb-gauge svg{width:100%;height:100%;transform:rotate(-90deg);filter:drop-shadow(0 0 12px rgba(255,197,49,.35))}
.lb-needle{position:absolute;inset:0;transition:transform 4.2s cubic-bezier(.12,.7,.08,1)}.lb-needle::before{content:"";position:absolute;left:50%;top:-6px;margin-left:-10px;border:10px solid transparent;border-top:24px solid #fff;filter:drop-shadow(0 0 8px var(--c1))}
.lb-gauge .mid{position:absolute;inset:0;display:grid;place-items:center;text-align:center;font:400 34px "Archivo Black"}.lb-gauge .mid small{display:block;font:800 12px Archivo;color:var(--dim)}
.lb-coin{width:110px;height:110px;position:relative;transform-style:preserve-3d;margin:0 auto}
.lb-coin div{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font:400 46px "Archivo Black";backface-visibility:hidden}
.lb-coin .h{background:radial-gradient(circle at 35% 30%,#b8fbff,#3de2ff 45%,#0a6f9e);color:#032;box-shadow:inset 0 0 0 6px rgba(255,255,255,.3),0 0 30px rgba(61,226,255,.6)}
.lb-coin .t{background:radial-gradient(circle at 35% 30%,#ffc6fb,#ff3df2 45%,#7a0a6e);color:#300;transform:rotateY(180deg);box-shadow:inset 0 0 0 6px rgba(255,255,255,.3),0 0 30px rgba(255,61,242,.6)}
.lb-face{width:28px;height:28px;border-radius:50%;display:inline-grid;place-items:center;font:400 13px "Archivo Black";flex:none}.lb-face.h{background:#3de2ff;color:#032}.lb-face.t{background:#ff3df2;color:#300}
.lb-pop{animation:lbpop .6s cubic-bezier(.2,1.6,.4,1) both}@keyframes lbpop{0%{transform:scale(.3) rotateY(100deg);opacity:0}100%{transform:none;opacity:1}}
.lb-empty{color:var(--dim);text-align:center;font-size:14px;padding:22px 6px;font-weight:700}
.lb-note{color:var(--dim);font-size:12px;line-height:1.45;margin:0}
.lb-stat{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.lb-stat div{padding:12px;border-radius:14px;background:rgba(0,0,0,.28);border:1px solid var(--line)}
.lb-stat small{display:block;color:var(--dim);font-weight:800;font-size:11px;text-transform:uppercase;letter-spacing:.06em}.lb-stat b{display:flex;align-items:center;font:400 18px "Archivo Black";margin-top:4px}
.lb-log{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:700}.lb-log div{display:flex;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:10px;background:rgba(0,0,0,.22)}.lb-log small{color:var(--dim)}
.lb-flash{position:fixed;inset:0;z-index:60;pointer-events:none;background:radial-gradient(circle,var(--f),transparent 70%);animation:lbfla 1s ease-out forwards}@keyframes lbfla{0%{opacity:.85}100%{opacity:0}}
.lb-popup{position:fixed;left:50%;top:16%;z-index:61;transform:translateX(-50%);pointer-events:none;display:flex;align-items:center;padding:10px 20px;border-radius:16px;font:400 26px "Archivo Black";color:#05040c;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:0 0 30px rgba(61,226,255,.6);animation:lbpp 1.5s ease forwards;white-space:nowrap}
@keyframes lbpp{0%{opacity:0;transform:translate(-50%,16px) scale(.85)}15%{opacity:1;transform:translate(-50%,0) scale(1.05)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-24px)}}
#lab canvas.lb-fx{position:fixed;inset:0;width:100%;height:100%;z-index:59;pointer-events:none}
.lb-open{display:flex;flex-direction:column;align-items:center;gap:6px;padding:6px 0}
.lb-reward{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;background:rgba(0,0,0,.28);border:1px solid var(--line)}.lb-reward .ic{font-size:30px;width:48px;text-align:center}
.lb-reward div{flex:1;min-width:0}.lb-reward small{display:block;color:var(--dim);font-weight:700;font-size:12px}
@media(max-width:560px){.lb-vs.up{grid-template-columns:1fr 1fr}.lb-vs.up .lb-gauge{grid-column:1/-1;order:-1;width:190px;height:190px}.lb-slots{grid-template-columns:repeat(3,1fr)}
 .lb-items{grid-template-columns:repeat(auto-fill,minmax(104px,1fr))}.lb-cases{grid-template-columns:repeat(2,1fr)}.lb-vs.cf{grid-template-columns:1fr 1fr}.lb-vs.cf .mid{grid-column:1/-1;order:-1}}
@media (prefers-reduced-motion:reduce){#lab .lb-grid-bg,.lb-crate,.lb-crate .box::after,.lb-logo{animation:none}}
</style>`);

/* ---------- effects ---------- */
let fxc=null,fx=[],fxRaf=0;
function burst(col,n=60,x,y){if(!fxc)return;const W=innerWidth,H=innerHeight;x=x??W/2;y=y??H*.4;const cols=[col,'#ffffff',col,'#3de2ff','#ff3df2'];
  for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,s=4+rnd()*9;fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-4,l:1,c:cols[i%cols.length],r:2+rnd()*4,sp:rnd()*.3})}
  if(!fxRaf)fxRaf=requestAnimationFrame(fxLoop)}
function fxLoop(){const c=fxc.getContext('2d'),d=devicePixelRatio||1;if(fxc.width!==innerWidth*d){fxc.width=innerWidth*d;fxc.height=innerHeight*d}c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,innerWidth,innerHeight);
  let n=0;for(const p of fx){p.x+=p.vx;p.y+=p.vy;p.vy+=.28;p.vx*=.985;p.l-=.012;if(p.l>0){fx[n++]=p;c.globalAlpha=Math.min(1,p.l*1.5);c.fillStyle=p.c;c.save();c.translate(p.x,p.y);c.rotate(p.l*12*p.sp);c.fillRect(-p.r,-p.r/2,p.r*2,p.r);c.restore()}}
  fx.length=n;c.globalAlpha=1;fxRaf=n?requestAnimationFrame(fxLoop):0;if(!n)c.clearRect(0,0,innerWidth,innerHeight)}
function flashScr(col){const e=document.createElement('div');e.className='lb-flash';e.style.setProperty('--f',col);root.appendChild(e);setTimeout(()=>e.remove(),1000)}
function pop(t,col){const e=document.createElement('div');e.className='lb-popup';if(col)e.style.background=col;e.innerHTML=(t[0]==='+'?SH:'')+t;root.appendChild(e);setTimeout(()=>e.remove(),1500)}
function pulseBal(){const b=root.querySelector('.lb-bal');if(b){b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse')}}

/* ---------- pieces of UI ---------- */
const card=(it,o={})=>{const d=def(it),t=TIER[d.t],w=wearOf(it.f),tag=o.btn?'button':'div';
  return `<${tag} class="lb-it t${d.t}${o.cls?' '+o.cls:''}" style="--r:${t.c};--a:${d.a};--z:${d.z}" ${o.btn?`data-${o.btn}="${it.id}"`:''} title="${esc(nm(d)+' | '+d.fin+' · '+WEAR[w][0]+' '+it.f.toFixed(5)+' · '+t.n)}">
   ${it.s?'<span class="sg">✒ SIGNED</span>':''}<div class="lb-art"><i class="t" style="${tvars(tileOf(d,it.f,it.s))}">${d.L}</i></div>${L.eq===it.id&&it.id?'<span class="eqb">EQUIPPED</span>':''}<div class="nm">${esc(nm(d))}</div><div class="fn">${esc(d.fin)}</div>
   ${o.nowear?'':`<div class="lb-wear"><i style="left:${(it.f*100).toFixed(1)}%"></i></div><div class="wr">${WEAR[w][0]} · ${it.f.toFixed(3)}</div>`}<div class="v">${SH}${fmt(o.v??val(it))}</div></${tag}>`};
const catCard=(e,o={})=>card({c:e.c,i:e.i,f:(WEAR[e.w][1]+WEAR[e.w][2])/2,s:e.s,id:o.id??0},o);
const myst=()=>`<div class="lb-it myst t4" style="--r:${TIER[4].c};--a:#ffc531;--z:#fff3a0"><div class="lb-art"><span>?</span></div><div class="nm">★ Mythic</div><div class="fn">Something rare</div><div class="lb-wear" style="opacity:0"></div><div class="wr">&nbsp;</div><div class="v">&nbsp;</div></div>`;
const reelCard=it=>def(it).t===4?myst():card(it);
const crate=(c,i,cls='')=>`<div class="lb-crate ${cls}" style="--a:${c.a};--z:${c.z};--d:${-(i*.37)%3}s"><div class="lid"></div><div class="box"><span>${c.ic}</span></div></div>`;
const tot=a=>r2(a.reduce((s,x)=>s+val(x),0));
const curT=()=>{try{return window.WR_TILE?WR_TILE.get():null}catch(e){return null}};
const eqId=()=>{const t=curT();return typeof t==='string'&&t.startsWith('lab#')?+t.slice(4):0};
const free=a=>a.filter(x=>x.id!==eqId());
function equipTile(it){try{if(!it||!window.WR_TILE)return;if(!eqId())L.prevTile=curT();WR_TILE.set('lab#'+it.id);save();snd('coin');pop('Tile equipped!','linear-gradient(135deg,#3de2ff,#b04dff)');burst(TIER[def(it).t].c,50)}catch(e){}}
function unequipIfGone(){try{const id=eqId();if(id&&!L.inv.some(x=>x.id===id))WR_TILE.set(L.prevTile&&!String(L.prevTile).startsWith('lab#')?L.prevTile:'antique')}catch(e){}}
const byId=id=>L.inv.find(x=>x.id===+id);
const addInv=a=>{a.forEach(x=>L.inv.unshift(x));const b=a.reduce((m,x)=>!m||val(x)>val(m)?x:m,null);if(b&&(!L.best||val(b)>val(L.best)))L.best=Object.assign({},b);save()};
const drop=ids=>{const s=new Set(ids.map(Number));L.inv=L.inv.filter(x=>!s.has(x.id));save();unequipIfGone()};
const logIt=t=>{L.log.unshift({t,at:Date.now()});L.log.length=Math.min(L.log.length,30);save()};
const sell=ids=>{const a=free(ids.map(byId).filter(Boolean));if(!a.length)return;const v=tot(a);drop(a.map(x=>x.id));gain(v);snd('coin');logIt(`Sold ${a.length} item${a.length>1?'s':''} for ${fmt(v)}`)};
const BOTS=['InkSlinger','QuietQuill','PageTurner','LoudLetters','SerifSam','MarginMia','KernKing','Lexi','Paperboy','Novella','Glyphy','CommaKid','TypoTim','Wordsmith','NeonNib','CrateCat','ShardShark','Vowel'];

/* ---------- screen ---------- */
let tab='cases',ci=-1,nOpen=1,quick=false,busy=false,sort='new',tf=-1,timers=[],feedT=0;
const sel={inv:new Set(),tu:[],up:new Set(),cf:new Set()};let tuTier=0,upT=null,upMul=2,side='h',flipState=null,lastOpen=null;
const T=(f,ms)=>{const h=setTimeout(f,ms);timers.push(h);return h};
const TABS=[['cases','📦','Cases'],['inv','🎒','Inventory'],['tu','⚗️','Trade Up'],['up','🎯','Upgrader'],['cf','🪙','Coinflip'],['rw','🎁','Rewards']];
let $b,$nav;
function frame(){root.innerHTML=`<div class="lb-stars"></div><div class="lb-grid-bg"></div><canvas class="lb-fx"></canvas>
  <div class="lb-wrap"><div class="lb-top"><button class="lb-back" data-lhome>‹ Menu</button><div class="lb-logo">CRATE LAB</div><div class="lb-bal"><span data-lbal></span><button data-lfree aria-label="Free Shards">+</button></div></div>
  <div class="lb-lvl" data-lvl></div><div class="lb-feed" data-feed aria-label="Live drops"></div><nav class="lb-nav" role="tablist" data-nav></nav><main class="lb-main" data-body></main></div>`;
  fxc=root.querySelector('.lb-fx');$b=root.querySelector('[data-body]');$nav=root.querySelector('[data-nav]');fx=[];fxRaf=0;bal();hdr();feedFill()}
function bal(){const e=root.querySelector('[data-lbal]');if(e)e.innerHTML=SH+fmt(L.bal)}
function hdr(){const e=root.querySelector('[data-lvl]');if(!e)return;const pc=Math.min(100,L.xp/need(L.lvl)*100);e.innerHTML=`<b>LV ${L.lvl}</b><div class="lb-xp"><i style="width:${pc}%"></i></div><span>${fmt(L.xp)} / ${fmt(need(L.lvl))} XP</span>`}
function nav(){$nav.innerHTML=TABS.map(([k,ic,n])=>`<button role="tab" data-ltab="${k}" aria-selected="${tab===k}"><span>${ic}</span>${n}${k==='inv'?` <small>${L.inv.length}</small>`:''}${k==='rw'&&(!dayLeft()||!dripLeft())?' <small style="color:#ffc531">●</small>':''}</button>`).join('')}
function draw(){nav();({cases:drawCases,inv:drawInv,tu:drawTU,up:drawUp,cf:drawCF,rw:drawRW})[tab]()}
// live feed of other players' drops: just for atmosphere
function feedOne(){const ci=Math.floor(rnd()**1.6*CASES.length);let t=rnd()<.55?1:rnd()<.6?2:rnd()<.7?3:4;const c=CASES[ci],pool=c.items.filter(x=>x.t===t),d=pool[Math.floor(rnd()*pool.length)];
  return `<div class="lb-fd" style="--r:${TIER[t].c}"><i class="t" style="--s:34px;font-size:18px;${tvars(tileOf(d,rnd()*.5))}">${d.L}</i><div><b>${esc(nm(d))}</b><small>${BOTS[Math.floor(rnd()*BOTS.length)]} · ${c.n}</small></div></div>`}
function feedFill(){const f=root.querySelector('[data-feed]');if(f)f.innerHTML=Array.from({length:10},feedOne).join('')}
function feedTick(){const f=root.querySelector('[data-feed]');if(!f||!root.classList.contains('on'))return;f.insertAdjacentHTML('afterbegin',feedOne());while(f.children.length>14)f.lastElementChild.remove()}
function addMine(it){const f=root.querySelector('[data-feed]');if(!f)return;const d=def(it);f.insertAdjacentHTML('afterbegin',`<div class="lb-fd" style="--r:${TIER[d.t].c};border-color:var(--c1)"><i class="t" style="--s:34px;font-size:18px;${tvars(tileOf(d,it.f,it.s))}">${d.L}</i><div><b>${esc(nm(d))}</b><small>You · ${CASES[it.c].n}</small></div></div>`)}
const sortItems=a=>{const b=a.slice();if(sort==='hi')b.sort((x,y)=>val(y)-val(x));else if(sort==='lo')b.sort((x,y)=>val(x)-val(y));else if(sort==='rar')b.sort((x,y)=>def(y).t-def(x).t||val(y)-val(x));return b};
const sortSel=()=>`<select class="lb-sel" data-lsort>${[['new','Newest'],['hi','Value: high'],['lo','Value: low'],['rar','Rarity']].map(([k,n])=>`<option value="${k}"${sort===k?' selected':''}>${n}</option>`).join('')}</select>`;
const pickGrid=(items,key,set,max=300)=>items.length?`<div class="lb-items">${items.slice(0,max).map(x=>card(x,{btn:key,cls:(set.has?set.has(x.id):set.includes(x.id))?'on':''})).join('')}</div>${items.length>max?`<p class="lb-empty">Showing ${max} of ${items.length}.</p>`:''}`:`<p class="lb-empty">Nothing here yet. Open some cases first.</p>`;

/* cases */
function drawCases(){
  if(ci<0){$b.innerHTML=`<div class="lb-panel" style="padding:12px 14px"><div class="lb-h"><span>Choose a case</span><small>Opened ${L.opened.toLocaleString()} · Inventory ${fmt(tot(L.inv))} Shards</small></div></div>
    <div class="lb-cases">${CASES.map((c,i)=>`<button class="lb-case" style="--a:${c.a};--z:${c.z}" data-lcase="${i}">${L.keys[i]?`<span class="key">🔑 ${L.keys[i]}</span>`:''}${crate(c,i)}<span>${c.n}</span><span class="pr">${SH}${fmt(c.p)}</span></button>`).join('')}</div>`;return}
  const c=CASES[ci],sm=nOpen>2,k=L.keys[ci]||0;
  $b.innerHTML=`<div class="lb-row"><button class="lb-sm" data-lcback>‹ All cases</button><span class="grow"></span></div>
   <div class="lb-panel" style="align-items:center;background:radial-gradient(70% 90% at 50% 0%,color-mix(in srgb,${c.a} 30%,transparent),transparent 70%),rgba(255,255,255,.03)">
    <div class="lb-open">${crate(c,0,'big')}<div style="font:400 24px 'Archivo Black';letter-spacing:.03em">${c.n}</div></div>
    <div data-reels style="display:flex;flex-direction:column;gap:8px;width:100%">${Array.from({length:nOpen},()=>`<div class="lb-strip${sm?' sm':''}"><span class="lb-mk t"></span><span class="lb-mk b"></span><div class="tr">${Array.from({length:10},()=>reelCard(rollCase(ci,false))).join('')}</div></div>`).join('')}</div>
    <div data-res style="width:100%"></div>
    <div class="lb-seg" style="width:100%">${[1,2,3,4,5].map(n=>`<button class="lb-sm ${n===nOpen?'on':''}" data-lnopen="${n}">${n}×</button>`).join('')}</div>
    <button class="lb-btn" data-lopen ${busy?'disabled':''}>Open ${nOpen>1?nOpen+'× ':''}for ${SH}${fmt(c.p*nOpen)}</button>
    ${k?`<button class="lb-btn gold" data-lkey ${busy?'disabled':''}>🔑 Open with a key (${k} left)</button>`:''}
    <label class="lb-row" style="font-weight:800;font-size:14px;color:var(--dim);align-self:flex-start"><input type="checkbox" data-lquick ${quick?'checked':''}> Quick open</label></div>
   <div class="lb-panel"><div class="lb-h"><span>Inside</span><small>Values shown for Handled condition</small></div>
    <div class="lb-odds">${TIER.map(t=>`<div style="--r:${t.c}"><span>${t.n}</span><b>${(t.p*100).toFixed(2)}%</b></div>`).join('')}</div>
    <div class="lb-items">${c.items.map((d,i)=>i).reverse().map(i=>c.items[i].t===4?myst():card({c:ci,i,f:.25,s:0,id:0},{nowear:1})).join('')}</div>
    <p class="lb-note">Mythic items stay a secret until someone opens one. Condition changes value: Pristine ×1.5 down to Battered ×0.7. One in ten items is Signed (×1.6).</p></div>`}
function openCase(useKey){if(busy)return;const c=CASES[ci],n=useKey?1:nOpen;
  if(useKey){if(!(L.keys[ci]>0))return;L.keys[ci]--;if(!L.keys[ci])delete L.keys[ci];save()}else if(!spend(c.p*n))return;
  busy=true;snd('tap');L.opened+=n;if(useKey&&nOpen!==1){nOpen=1;drawCases()}
  const wins=Array.from({length:n},()=>rollCase(ci));addInv(wins);lastOpen=wins.map(x=>x.id);
  const reels=[...$b.querySelectorAll('.lb-strip')],cr=$b.querySelector('.lb-crate.big');$b.querySelectorAll('[data-lopen],[data-lkey]').forEach(b=>b.disabled=true);$b.querySelector('[data-res]').innerHTML='';
  const best=Math.max(...wins.map(x=>def(x).t));
  const finish=()=>{busy=false;const v=tot(wins);if(cr){cr.classList.remove('shake','open')}
    if(best>=2){flashScr(TIER[best].c);burst(TIER[best].c,best>=4?220:best>=3?140:70)}snd(best>=2||v>=c.p*n?'coin':'back');if(best>=3)pop(TIER[best].n+'!',`linear-gradient(135deg,#fff,${TIER[best].c})`);
    wins.forEach(addMine);const res=$b.querySelector('[data-res]');if(!res)return;const live=wins.filter(x=>byId(x.id));
    res.innerHTML=`<div class="lb-panel" style="background:rgba(0,0,0,.25)"><div class="lb-h"><span>You got ${SH}${fmt(v)}</span><small>${useKey?'free with a key':`from ${fmt(c.p*n)}`}</small></div><div class="lb-items">${wins.map((x,j)=>card(x,{cls:'lb-pop'}).replace('class="lb-it','style="animation-delay:'+j*.08+'s" class="lb-it')).join('')}</div>
     <div class="lb-row"><button class="lb-sm grow" data-lsellnew ${live.length?'':'disabled'}>Sell ${live.length>1?'all':'it'} for ${SH}${fmt(tot(live))}</button><button class="lb-sm grow" data-lkeep>Keep</button>${n===1?`<button class="lb-sm grow" data-lequipnew="${wins[0].id}">Equip tile</button>`:''}<button class="lb-sm grow" data-lagain>Open again</button></div></div>`;
    $b.querySelectorAll('[data-lopen],[data-lkey]').forEach(b=>b.disabled=false);nav()};
  if(cr){cr.classList.add('shake');T(()=>{cr.classList.remove('shake');cr.classList.add('open')},quick?150:500)}
  if(quick||!reels.length){reels.forEach((r,k)=>{const tr=r.querySelector('.tr');if(k>=n){r.style.display='none';return}tr.innerHTML=card(wins[k]);tr.style.transition='none';tr.style.transform=`translateX(${r.clientWidth/2-56}px)`});T(finish,quick?300:0);return}
  const STEP=120,AT=48;
  reels.forEach((r,k)=>{const tr=r.querySelector('.tr');if(k>=n){r.style.display='none';return}
    tr.innerHTML=Array.from({length:54},(_,i)=>i===AT?card(wins[k]):reelCard(rollCase(ci,false))).join('');tr.style.transition='none';tr.style.transform='translateX(0)';
    const off=AT*STEP+56-r.clientWidth/2+(rnd()*90-45),dur=5.2+k*.4;void tr.offsetWidth;T(()=>{tr.style.transition=`transform ${dur}s cubic-bezier(.06,.7,.08,1)`;tr.style.transform=`translateX(${-off}px)`},450);
    if(k===0){let last=-1;const t0=performance.now()+450;const tick=()=>{if(!tr.isConnected)return;const x=-new DOMMatrixReadOnly(getComputedStyle(tr).transform).m41,i=Math.floor((x+r.clientWidth/2)/STEP);
      if(i!==last){last=i;snd('tap')}if(performance.now()-t0<dur*1000)requestAnimationFrame(tick)};requestAnimationFrame(tick)}});
  const endAt=450+(5.2+(n-1)*.4)*1000;
  T(()=>{reels.forEach((r,k)=>{if(k<n){const tr=r.querySelector('.tr');tr.style.transition='transform .3s ease';tr.style.transform=`translateX(${-(AT*STEP+56-r.clientWidth/2)}px)`}});T(finish,330)},endAt)}

/* inventory */
function drawInv(){const items=sortItems(L.inv).filter(x=>tf<0||def(x).t===tf);[...sel.inv].forEach(id=>{if(!byId(id))sel.inv.delete(id)});const sv=tot([...sel.inv].map(byId).filter(Boolean));
  $b.innerHTML=`<div class="lb-panel"><div class="lb-h"><span>${L.inv.length} items · ${SH}${fmt(tot(L.inv))}</span>${sortSel()}</div>
    <div class="lb-seg">${[[-1,'All','#fff'],...TIER.map((t,k)=>[k,t.n,t.c])].map(([k,n,c])=>`<button class="lb-sm ${tf===k?'on':''}" data-ltf="${k}" style="border-bottom:2px solid ${c}">${n}</button>`).join('')}</div></div>
   ${pickGrid(items,'lisel',sel.inv)}
   <div class="lb-bar"><span>${sel.inv.size} selected · ${SH}${fmt(sv)}</span><button class="lb-sm" data-liall>All</button><button class="lb-sm" data-licheap>Under 1</button><button class="lb-sm" data-linone ${sel.inv.size?'':'disabled'}>Clear</button>${sel.inv.size===1?`<button class="lb-sm" data-liequip ${[...sel.inv][0]===eqId()?'disabled':''}>${[...sel.inv][0]===eqId()?'Equipped':'Equip tile'}</button>`:''}<button class="lb-sm on" data-lisell ${sel.inv.size&&![...sel.inv].includes(eqId())?'':'disabled'}>Sell</button></div>
   <p class="lb-note">Every item is a letter-tile skin. Pick one and tap <b>Equip tile</b> to play with it everywhere, or equip it from Shop → Tiles. An equipped tile can’t be sold or traded.</p>`}

/* trade up */
function tuOdds(a){const out=new Map(),s=a.every(x=>x.s),f=a.reduce((m,x)=>m+x.f,0)/a.length,w=wearOf(f);
  a.forEach(x=>{const c=CASES[x.c],pool=c.items.map((d,i)=>i).filter(i=>c.items[i].t===tuTier+1);pool.forEach(i=>{const k=x.c+':'+i;out.set(k,(out.get(k)||0)+1/a.length/pool.length)})});
  return {f,w,s,list:[...out].map(([k,p])=>{const [c,i]=k.split(':').map(Number);return {c,i,p,v:valOf(c,i,w,s)}}).sort((a,b)=>b.v-a.v)}}
function drawTU(){sel.tu=sel.tu.filter(id=>byId(id));const a=sel.tu.map(byId),items=sortItems(free(L.inv)).filter(x=>def(x).t===tuTier&&!sel.tu.includes(x.id));
  const o=a.length?tuOdds(a):null,ev=o?r2(o.list.reduce((m,x)=>m+x.p*x.v,0)):0;
  $b.innerHTML=`<div class="lb-panel"><div class="lb-h"><span>⚗️ Trade Up</span><small>5 items in → 1 item of the next rarity out</small></div>
   <div class="lb-seg">${TIER.slice(0,4).map((t,k)=>`<button class="lb-sm ${tuTier===k?'on':''}" data-ltut="${k}" style="border-bottom:2px solid ${TIER[k+1].c}">${t.n} → ${TIER[k+1].n}</button>`).join('')}</div>
   <div class="lb-slots">${Array.from({length:5},(_,k)=>a[k]?card(a[k],{btn:'ltuout'}):'<div class="lb-slot">+</div>').join('')}</div>
   ${o?`<div class="lb-h"><small>In ${fmt(tot(a))} · float ${o.f.toFixed(4)} (${WEAR[o.w][0]})${o.s?' · all Signed':''}</small><small>Average out ${fmt(ev)}</small></div>
    <div class="lb-odds">${o.list.map(x=>{const d=CASES[x.c].items[x.i];return `<div style="--r:${TIER[d.t].c}"><span style="display:flex;align-items:center;gap:6px"><i class="t" style="--s:22px;font-size:12px;flex:none;${tvars(tileOf(d,o.f,o.s))}">${d.L}</i>${esc(nm(d))} | ${esc(d.fin)}</span><b>${(x.p*100).toFixed(1)}% · ${fmt(x.v)}</b></div>`}).join('')}</div>`:''}
   <div data-ltures></div>
   <button class="lb-btn" data-ltugo ${a.length===5&&!busy?'':'disabled'}>Trade up${a.length<5?` (${a.length}/5)`:''}</button>
   <p class="lb-note">The new item’s float is the average of the five. It comes from the cases your items came from, so more items from one case means better odds for that case.</p></div>
   <div class="lb-h"><span>Your ${TIER[tuTier].n} items <small>(${items.length})</small></span>${sortSel()}</div>${pickGrid(items,'ltuin',[])}`}
function doTU(){if(busy||sel.tu.length!==5)return;const a=sel.tu.map(byId);if(a.some(x=>!x))return;const o=tuOdds(a);let r=rnd(),pick=o.list[0];for(const x of o.list){if((r-=x.p)<0){pick=x;break}}
  busy=true;const it=mk(pick.c,pick.i,+o.f.toFixed(5),o.s);drop(sel.tu);addInv([it]);sel.tu=[];L.tu++;save();snd('tap');
  const box=$b.querySelector('[data-ltures]');box.innerHTML=`<div class="lb-row" style="justify-content:center"><div style="width:140px" class="lb-crate shake">${myst()}</div></div>`;
  $b.querySelector('[data-ltugo]').disabled=true;
  T(()=>{busy=false;const d=def(it);box.innerHTML=`<div class="lb-row" style="justify-content:center"><div style="width:160px">${card(it,{cls:'lb-pop'})}</div></div>`;flashScr(TIER[d.t].c);burst(TIER[d.t].c,d.t>=3?150:60);
    snd(d.t>=3||val(it)>tot(a)?'coin':'back');if(d.t>=3)pop(TIER[d.t].n+'!',`linear-gradient(135deg,#fff,${TIER[d.t].c})`);addMine(it);logIt(`Trade up → ${nm(d)} (${fmt(val(it))})`);nav()},1300)}

/* upgrader */
const upIn=()=>[...sel.up].map(byId).filter(Boolean);
const upChance=(v,t)=>Math.min(.8,v/t*.92);
function targets(v){const lo=firstAt(v*upMul),out=[],seen=new Set();for(let k=lo;k<CAT.length&&out.length<18;k++){const e=CAT[k],key=e.c+':'+e.i;if(seen.has(key))continue;seen.add(key);out.push(e)}return out}
function drawUp(){const a=upIn(),v=tot(a);if(upT&&upT.v<=v)upT=null;const ch=upT?upChance(v,upT.v):0,list=sortItems(free(L.inv)).filter(x=>!sel.up.has(x.id)),R=92,C=2*Math.PI*R;
  $b.innerHTML=`<div class="lb-panel"><div class="lb-h"><span>🎯 Upgrader</span><small>Risk your items for a better one</small></div>
   <div class="lb-vs up"><div class="lb-pot"><div class="lb-h"><small>YOUR ITEMS</small><small>${SH}${fmt(v)}</small></div>${a.length?`<div class="lb-items">${a.map(x=>card(x,{btn:'lupout'})).join('')}</div>`:'<p class="lb-empty">Pick up to 6 items below</p>'}</div>
    <div class="lb-gauge"><svg viewBox="0 0 230 230"><circle cx="115" cy="115" r="${R}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="20"/><circle cx="115" cy="115" r="${R}" fill="none" stroke="url(#lbg)" stroke-width="20" stroke-dasharray="${C*ch} ${C}"/>
     <defs><linearGradient id="lbg"><stop offset="0" stop-color="#ffc531"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient></defs></svg><div class="lb-needle" data-lneedle></div><div class="mid"><div>${(ch*100).toFixed(1)}%<small>CHANCE</small></div></div></div>
    <div class="lb-pot"><div class="lb-h"><small>TARGET</small><small>${upT?fmt(upT.v/Math.max(v,.01))+'×':''}</small></div>${upT?catCard(upT):'<p class="lb-empty">Pick a target</p>'}</div></div>
   <div data-lupres></div>
   <button class="lb-btn" data-lupgo ${a.length&&upT&&!busy?'':'disabled'}>Upgrade${upT&&a.length?` to ${SH}${fmt(upT.v)}`:''}</button>
   <p class="lb-note">Stop in the gold and the target is yours. Miss and the items you put in are gone. Up to 80% chance.</p></div>
   <div class="lb-panel"><div class="lb-h"><span>Targets</span><div class="lb-seg">${[1.5,2,3,5,10,25].map(m=>`<button class="lb-sm ${upMul===m?'on':''}" data-lupm="${m}">${m}×</button>`).join('')}</div></div>
    ${v?`<div class="lb-items">${targets(v).map(e=>catCard(e,{btn:'lupt',id:CAT.indexOf(e),cls:upT===e?'on':''})).join('')}</div>`:'<p class="lb-empty">Pick your items first.</p>'}</div>
   <div class="lb-h"><span>Your items <small>(max 6)</small></span>${sortSel()}</div>${pickGrid(list,'lupin',sel.up)}`}
function doUp(){const a=upIn();if(busy||!a.length||!upT)return;const v=tot(a),ch=upChance(v,upT.v),win=rnd()<ch,t=upT;busy=true;
  $b.querySelector('[data-lupgo]').disabled=true;const nd=$b.querySelector('[data-lneedle]');
  const deg=win?rnd()*ch*360*.94+ch*360*.03:ch*360+3+rnd()*(360-ch*360-6);nd.style.transform=`rotate(${360*6+deg}deg)`;snd('tap');
  T(()=>{drop(a.map(x=>x.id));sel.up.clear();L.up[win?0:1]++;let got=null;if(win){got=mk(t.c,t.i,floatIn(t.w),t.s);addInv([got]);snd('coin');flashScr('#ffc531');burst('#ffc531',150);pop('UPGRADED!','linear-gradient(135deg,#fff0a0,#ffc531)');addMine(got)}else{snd('back');flashScr('#ff3d6e')}
    logIt(win?`Upgrade won: ${nm(def(got))} (${fmt(val(got))})`:`Upgrade lost ${fmt(v)}`);busy=false;upT=null;save();draw();
    const r=$b.querySelector('[data-lupres]');if(r)r.innerHTML=win?`<div class="lb-row" style="justify-content:center"><div style="width:160px">${card(got,{cls:'lb-pop'})}</div></div>`:`<p class="lb-empty" style="color:#ff6b8a">Missed! It was ${(ch*100).toFixed(1)}%.</p>`},4400)}

/* coinflip */
function botStake(v){const want=v*(.97+rnd()*.06),items=[];let left=want;
  for(let k=0;k<4&&left>.05;k++){const hi=firstAt(left+1e-9)-1,lo=firstAt(left*(k===3?.6:.25));if(hi<lo||hi<0)break;const e=CAT[lo+Math.floor(rnd()*(hi-lo+1))];items.push(mk(e.c,e.i,floatIn(e.w),e.s,false));left-=e.v}
  return {items,tok:r2(Math.max(0,want-items.reduce((m,x)=>m+val(x),0))),name:BOTS[Math.floor(rnd()*BOTS.length)]}}
function drawCF(){const a=[...sel.cf].map(byId).filter(Boolean),v=tot(a),list=sortItems(free(L.inv)).filter(x=>!sel.cf.has(x.id)),f=flipState,os=side==='h'?'t':'h';
  const pot=(who,items,tk,face,cls,btn)=>`<div class="lb-pot ${cls||''}"><div class="lb-h"><span style="display:flex;align-items:center;gap:8px"><span class="lb-face ${face}">${face==='h'?'C':'P'}</span>${esc(who)}</span><small>${SH}${fmt(tot(items)+(tk||0))}</small></div>${items.length?`<div class="lb-items">${items.map(x=>card(x,btn?{btn}:{})).join('')}</div>`:`<p class="lb-empty">${who==='You'?'Pick items below':'Waiting for a player…'}</p>`}${tk?`<small style="font-weight:800;display:flex;align-items:center">+ ${SH}${fmt(tk)}</small>`:''}</div>`;
  $b.innerHTML=`<div class="lb-panel"><div class="lb-h"><span>🪙 Coinflip</span><small>${L.cf[0]} won · ${L.cf[1]} lost</small></div>
   <div class="lb-vs cf">${pot('You',f?f.mine:a,0,side,f&&f.done?(f.win?'win':'lose'):'',f?'':'lcfout')}
    <div class="mid"><div class="lb-coin" data-lcoin style="transform:rotateY(${side==='t'?180:0}deg)"><div class="h">C</div><div class="t">P</div></div></div>
    ${pot(f&&f.bot?f.bot.name:'Opponent',f&&f.bot?f.bot.items:[],f&&f.bot?f.bot.tok:0,os,f&&f.done?(f.win?'lose':'win'):'')}</div>
   ${f?(f.done?`<p class="lb-empty" style="color:${f.win?'#ffc531':'#ff6b8a'};font-size:18px">${f.win?`You won ${fmt(f.potV)} Shards of items!`:`${esc(f.bot.name)} took it.`}</p><button class="lb-btn" data-lcfagain>New flip</button>`:'<p class="lb-empty">Flipping…</p>'):
    `<div class="lb-seg"><button class="lb-sm ${side==='h'?'on':''}" data-lside="h">🔵 Cyan side</button><button class="lb-sm ${side==='t'?'on':''}" data-lside="t">🟣 Pink side</button></div>
     <button class="lb-btn" data-lcfgo ${a.length?'':'disabled'}>Start flip · ${SH}${fmt(v)}</button><p class="lb-note">Another player joins with items worth about the same. 50/50, the winner takes both sides.</p>`}</div>
   ${f?'':`<div class="lb-h"><span>Your items <small>(max 10)</small></span>${sortSel()}</div>${pickGrid(list,'lcfin',sel.cf)}`}`}
function doCF(){const a=[...sel.cf].map(byId).filter(Boolean);if(busy||!a.length)return;busy=true;const v=tot(a);drop(a.map(x=>x.id));sel.cf.clear();
  flipState={mine:a,bot:null,done:false};draw();snd('tap');
  T(()=>{flipState.bot=botStake(v);draw();const win=rnd()<.5,face=win?side:(side==='h'?'t':'h');
    const coin=$b.querySelector('[data-lcoin]');const from=side==='t'?180:0;coin.style.transition='none';coin.style.transform=`rotateY(${from}deg)`;void coin.offsetWidth;
    coin.style.transition='transform 2.4s cubic-bezier(.2,.7,.2,1)';coin.style.transform=`rotateY(${from+2160+((face==='t'?180:0)-from+360)%360}deg) translateZ(0)`;
    T(()=>{const b=flipState.bot;flipState.done=true;flipState.win=win;flipState.potV=r2(v+tot(b.items)+b.tok);
      if(win){addInv([...a,...b.items.map(x=>mk(x.c,x.i,x.f,x.s))]);if(b.tok)gain(b.tok,false);L.cf[0]++;snd('coin');burst(face==='h'?'#3de2ff':'#ff3df2',120);pop('+'+fmt(flipState.potV))}else{L.cf[1]++;snd('back')}
      logIt(win?`Coinflip won ${fmt(flipState.potV)} vs ${b.name}`:`Coinflip lost ${fmt(v)} vs ${b.name}`);save();busy=false;draw();
      const c2=$b.querySelector('[data-lcoin]');if(c2)c2.style.transform=`rotateY(${face==='t'?180:0}deg)`},2500)},1300)}

/* rewards */
function drawRW(){const dl=dayLeft(),fl=dripLeft(),keys=Object.entries(L.keys);
  $b.innerHTML=`<div class="lb-panel"><div class="lb-h"><span>🎁 Rewards</span><small>Shards are free play money</small></div>
   <div class="lb-reward"><span class="ic">📅</span><div><b>Daily bonus</b><small>Streak ${L.daily.streak||0} · come back every day for up to 700</small></div><button class="lb-sm ${dl?'':'on'}" data-lday ${dl?'disabled':''}>${dl?hm(dl):`${SH}${dayAmt()}`}</button></div>
   <div class="lb-reward"><span class="ic">💧</span><div><b>Shard drip</b><small>${broke()?'Out of Shards? Here, have some.':'Free Shards every 2 hours'}</small></div><button class="lb-sm ${fl?'':'on'}" data-ldrip ${fl?'disabled':''}>${fl?hm(fl):`${SH}${DRIP}`}</button></div>
   <div class="lb-reward"><span class="ic">⭐</span><div><b>Level ${L.lvl}</b><small>Every Shard you spend is XP. Each level gives Shards and a case key.</small><div class="lb-xp" style="margin-top:6px"><i style="width:${Math.min(100,L.xp/need(L.lvl)*100)}%"></i></div></div><span style="font:400 13px 'Archivo Black'">+${25*(L.lvl+1)}</span></div></div>
   <div class="lb-panel"><div class="lb-h"><span>🔑 Your keys</span></div>${keys.length?`<div class="lb-cases">${keys.map(([i,n])=>`<button class="lb-case" style="--a:${CASES[i].a};--z:${CASES[i].z}" data-lcase="${i}"><span class="key">🔑 ${n}</span>${crate(CASES[i],+i)}<span>${CASES[i].n}</span></button>`).join('')}</div>`:'<p class="lb-empty">Level up to earn keys.</p>'}</div>
   <div class="lb-panel"><div class="lb-h"><span>📊 Stats</span></div><div class="lb-stat">
    <div><small>Cases opened</small><b>${L.opened.toLocaleString()}</b></div><div><small>Shards spent</small><b>${SH}${fmt(L.spent)}</b></div><div><small>Inventory</small><b>${SH}${fmt(tot(L.inv))}</b></div>
    <div><small>Trade ups</small><b>${L.tu}</b></div><div><small>Upgrades</small><b>${L.up[0]} ✓ ${L.up[1]} ✗</b></div><div><small>Coinflips</small><b>${L.cf[0]} ✓ ${L.cf[1]} ✗</b></div></div>
    ${L.best?`<div class="lb-h"><small>BEST DROP</small></div><div style="width:150px">${card(L.best)}</div>`:''}</div>
   <div class="lb-panel"><div class="lb-h"><span>📜 History</span></div>${L.log.length?`<div class="lb-log">${L.log.slice(0,15).map(l=>`<div><span>${esc(l.t)}</span><small>${new Date(l.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small></div>`).join('')}</div>`:'<p class="lb-empty">Nothing yet.</p>'}</div>`}
function claimDay(){if(dayLeft())return;const a=dayAmt();L.daily.streak=Date.now()-L.daily.t<48*3600e3?L.daily.streak+1:1;L.daily.t=Date.now();gain(a);burst('#3de2ff',80);snd('coin');save();draw()}
function claimDrip(){if(dripLeft())return;L.drip=Date.now();gain(DRIP);burst('#3de2ff',60);snd('coin');save();draw()}

/* ---------- events ---------- */
root.addEventListener('change',e=>{if(e.target.matches('[data-lsort]')){sort=e.target.value;draw()}else if(e.target.matches('[data-lquick]'))quick=e.target.checked});
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('lhome' in d){if(busy)return note('Wait for it to finish');snd('back');show('menu');return}
  if('lfree' in d){if(busy)return;tab='rw';draw();return}
  if(d.ltab){if(busy)return note('Wait for it to finish');tab=d.ltab;if(tab==='cases')ci=-1;snd('tap');draw();$b.scrollTop=0;return}
  if(d.lcase!=null){if(busy)return;tab='cases';ci=+d.lcase;nOpen=1;snd('tap');draw();$b.scrollTop=0;return}
  if('lcback' in d){if(busy)return;ci=-1;draw();return}
  if(d.lnopen){if(busy)return;nOpen=+d.lnopen;draw();return}
  if('lopen' in d)return openCase(false);
  if('lkey' in d)return openCase(true);
  if('lagain' in d){if(busy)return;drawCases();openCase(false);return}
  if('lsellnew' in d){sell(lastOpen||[]);lastOpen=null;b.disabled=true;b.textContent='Sold';nav();return}
  if('lkeep' in d){b.closest('.lb-panel').remove();return}
  if(d.ltf!=null){tf=+d.ltf;draw();return}
  if(d.lisel){const id=+d.lisel;if(id===eqId()&&!sel.inv.has(id)&&sel.inv.size){note('That tile is equipped');}sel.inv.has(id)?sel.inv.delete(id):sel.inv.add(id);draw();return}
  if('liall' in d){free(L.inv).filter(x=>tf<0||def(x).t===tf).forEach(x=>sel.inv.add(x.id));draw();return}
  if('licheap' in d){free(L.inv).filter(x=>val(x)<1).forEach(x=>sel.inv.add(x.id));draw();return}
  if('linone' in d){sel.inv.clear();draw();return}
  if('lisell' in d){sell(free([...sel.inv].map(byId).filter(Boolean)).map(x=>x.id));sel.inv.clear();draw();return}
  if('liequip' in d){equipTile(byId([...sel.inv][0]));sel.inv.clear();draw();return}
  if(d.lequipnew){equipTile(byId(d.lequipnew));b.disabled=true;b.textContent='Equipped';return}
  if(d.ltut){tuTier=+d.ltut;sel.tu=[];draw();return}
  if(d.ltuin){if(busy)return;if(sel.tu.length<5){sel.tu.push(+d.ltuin);snd('tap')}else note('5 items max');draw();return}
  if(d.ltuout){if(busy)return;sel.tu=sel.tu.filter(x=>x!==+d.ltuout);draw();return}
  if('ltugo' in d)return doTU();
  if(d.lupin){if(busy)return;if(sel.up.size>=6)return note('6 items max');sel.up.add(+d.lupin);snd('tap');draw();return}
  if(d.lupout){if(busy)return;sel.up.delete(+d.lupout);draw();return}
  if(d.lupm){if(busy)return;upMul=+d.lupm;upT=null;draw();return}
  if(d.lupt){if(busy)return;upT=CAT[+d.lupt];snd('tap');draw();return}
  if('lupgo' in d)return doUp();
  if(d.lside){side=d.lside;snd('tap');draw();return}
  if(d.lcfin){if(sel.cf.size>=10)return note('10 items max');sel.cf.add(+d.lcfin);snd('tap');draw();return}
  if(d.lcfout){sel.cf.delete(+d.lcfout);draw();return}
  if('lcfgo' in d)return doCF();
  if('lcfagain' in d){flipState=null;draw();return}
  if('lday' in d)return claimDay();
  if('ldrip' in d)return claimDrip()});
// settle anything half-done if the page is hidden or closed, so nothing is lost
function settle(){if(flipState&&!flipState.done){addInv(flipState.mine);flipState=null}timers.forEach(clearTimeout);timers=[];busy=false}
addEventListener('pagehide',()=>{if(flipState&&!flipState.done)settle();save()});

function open(){if(!$b||!root.contains($b))frame();else{bal();hdr()}if(busy)return;draw();
  clearInterval(feedT);feedT=setInterval(()=>{if(!root.classList.contains('on')){clearInterval(feedT);feedT=0;return}feedTick();if(tab==='rw'&&!busy&&!$b.querySelector('input:focus'))nav()},3200)}
function tile(id){if(typeof id!=='string'||!id.startsWith('lab#'))return null;const it=byId(id.slice(4));if(!it)return null;const d=def(it),t=tileOf(d,it.f,it.s);
  return Object.assign({id,name:nm(d)+' | '+d.fin,price:0,rc:TIER[d.t].c,sub:`${TIER[d.t].n} · ${WEAR[wearOf(it.f)][0]}${it.s?' · Signed':''}`},t)}
function tiles(){const seen=new Set(),out=[];const a=L.inv.slice().sort((x,y)=>def(y).t-def(x).t||val(y)-val(x));
  for(const it of a){const k=it.c+':'+it.i+':'+wearOf(it.f)+':'+it.s;if(seen.has(k)&&it.id!==eqId())continue;seen.add(k);out.push(tile('lab#'+it.id));if(out.length>=80)break}
  const e=eqId();if(e&&!out.some(t=>t.id==='lab#'+e)){const t=tile('lab#'+e);if(t)out.unshift(t)}return out}
// the equipped Crate Lab tile is drawn as soon as this file has loaded
return {open,tile,tiles,_test:{L,CASES,TIER,WEAR,CAT,val,valOf,rollCase,K,save,settle}};
})();
// draw the equipped Crate Lab tile now that LAB exists (the menu drew the default before this file loaded)
try{const t=window.WR_TILE&&WR_TILE.get();if(window.LAB&&typeof t==='string'&&t.startsWith('lab#'))WR_TILE.refresh()}catch(e){}
