/* WordSINO: a play-money casino. WordTokens are free and fake: they can't be bought, sold or cashed out. */
window.SINO=(()=>{
const KEY='wr-sino',$=s=>document.querySelector(s);
const st=Object.assign({bal:1000,claim:0,stats:{bets:0,wag:0,won:0,big:0},hist:[]},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}})());
if(!isFinite(st.bal)||st.bal<0)st.bal=1000;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const rnd=()=>{const a=new Uint32Array(2);crypto.getRandomValues(a);return (a[0]*2**21+(a[1]>>>11))/2**53};
const ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)];
const fmt=n=>(Math.round(n*100)/100).toLocaleString(undefined,{maximumFractionDigits:2});
const fx=n=>(n>=100?n.toFixed(0):n>=10?n.toFixed(1):n.toFixed(2))+'×';
const TOK='<i class="wt" aria-hidden="true">W</i>';
const snd=k=>{try{(window.sfx&&sfx[k]||(()=>{}))()}catch(e){}};
const note=t=>{try{toast(t)}catch(e){}};
const root=$('#sino');let game=null,cleanup=null;

/* ---------- money ---------- */
function balUI(){root.querySelectorAll('[data-bal]').forEach(e=>e.innerHTML=TOK+fmt(st.bal))}
function take(b){if(!(b>0)){note('Enter a bet');return false}if(b>st.bal+1e-9){note('Not enough WordTokens');return false}
  st.bal=Math.round((st.bal-b)*100)/100;st.stats.bets++;st.stats.wag+=b;save();balUI();return true}
function pay(gid,bet,mult){const win=Math.round(bet*mult*100)/100;st.bal=Math.round((st.bal+win)*100)/100;st.stats.won+=win;
  if(win-bet>st.stats.big)st.stats.big=win-bet;st.hist.unshift({g:gid,b:bet,m:mult,t:Date.now()});st.hist.length=Math.min(st.hist.length,30);save();balUI();
  if(mult>=1.0001){snd('coin');flash(`+${fmt(win)}`,mult>=10)}else snd('back');return win}
function flash(t,big){const el=document.createElement('div');el.className='sn-flash'+(big?' big':'');el.innerHTML=TOK+t;root.appendChild(el);setTimeout(()=>el.remove(),1500)}
const betBox=(id,def=10)=>`<div class="sn-bet"><label>Bet</label><div class="sn-betin">${TOK}<input type="number" min="1" step="1" value="${def}" data-betin="${id}" inputmode="decimal"><button data-bm="0.5">½</button><button data-bm="2">2×</button><button data-bm="max">Max</button></div></div>`;
const getBet=el=>{const i=el.querySelector('[data-betin]');return Math.round(Math.max(0,+i.value||0)*100)/100};
root.addEventListener('click',e=>{const b=e.target.closest('[data-bm]');if(!b)return;const i=b.closest('.sn-bet').querySelector('input');let v=+i.value||0;
  v=b.dataset.bm==='max'?Math.floor(st.bal):Math.max(1,Math.round(v*+b.dataset.bm*100)/100);i.value=Math.min(v,Math.max(1,Math.floor(st.bal)));snd('tap')});

/* ---------- styles ---------- */
const css=`#sino{background:radial-gradient(120% 70% at 50% 0,#22184a,#0d0f1f 60%,#07080f);color:#eef0ff;padding:0;overflow:hidden}
#sino *{box-sizing:border-box}:where(#sino) :where(button){font:inherit;color:inherit;cursor:pointer;border:0;background:none}
.sn-wrap{width:100%;max-width:760px;height:100%;display:flex;flex-direction:column;padding:max(12px,env(safe-area-inset-top)) 14px max(12px,env(safe-area-inset-bottom))}
.sn-top{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.sn-back{padding:9px 14px;border-radius:12px;background:#ffffff14;font-weight:800}
.sn-logo{font:900 22px/1 Archivo,sans-serif;letter-spacing:.5px;background:linear-gradient(90deg,#7cff6b,#3fe0ff 50%,#c77dff);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px #7cff6b55)}
.sn-bal{margin-left:auto;display:flex;align-items:center;gap:6px;padding:8px 8px 8px 12px;border-radius:14px;background:#0008;border:1px solid #7cff6b44;font-weight:900;font-variant-numeric:tabular-nums}
.sn-bal button{width:28px;height:28px;border-radius:9px;background:#7cff6b;color:#0b1a0a!important;font-weight:900}
.wt{display:inline-grid;place-items:center;width:1.25em;height:1.25em;border-radius:30%;background:linear-gradient(160deg,#a8ff9a,#3fcf4a);color:#0b2a0d;font:900 .75em/1 Archivo,sans-serif;font-style:normal;margin-right:4px;box-shadow:inset 0 -2px 0 #0003;vertical-align:-.2em}
.sn-scroll{flex:1;overflow-y:auto;overscroll-behavior:contain;padding-bottom:20px}
.sn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.sn-card{position:relative;padding:16px 12px 14px;border-radius:18px;text-align:left;background:linear-gradient(160deg,var(--c1),var(--c2));min-height:118px;overflow:hidden;box-shadow:0 6px 18px #0006,inset 0 1px 0 #fff3;transition:transform .15s}
.sn-card:hover{transform:translateY(-3px)}.sn-card b{display:block;font:900 18px/1.1 Archivo,sans-serif;margin-top:6px}.sn-card span{display:block;font-size:12px;opacity:.85;margin-top:3px;font-weight:600}
.sn-card .ic{font-size:34px;line-height:1;filter:drop-shadow(0 3px 4px #0005)}.sn-card .tag{position:absolute;right:10px;top:10px;font-size:10px;font-weight:900;padding:3px 7px;border-radius:99px;background:#0006}
.sn-h{font:900 14px Archivo,sans-serif;opacity:.7;letter-spacing:.6px;text-transform:uppercase;margin:18px 2px 8px}
.sn-hist{display:flex;flex-direction:column;gap:4px}.sn-hist div{display:flex;justify-content:space-between;padding:8px 12px;border-radius:10px;background:#ffffff0d;font-size:13px;font-weight:700}
.sn-hist .w{color:#7cff6b}.sn-hist .l{color:#ff7a8a}
.sn-note{font-size:12px;opacity:.6;text-align:center;margin-top:16px;line-height:1.4}
.sn-game{display:grid;grid-template-columns:260px 1fr;gap:12px;align-items:start}@media(max-width:640px){.sn-game{grid-template-columns:1fr}.sn-ctl{order:2}}
.sn-ctl,.sn-stage{background:#ffffff0b;border:1px solid #ffffff14;border-radius:18px;padding:14px}
.sn-ctl{display:flex;flex-direction:column;gap:10px}.sn-stage{min-height:320px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;position:relative;overflow:hidden}
.sn-bet label,.sn-lab{font-size:12px;font-weight:800;opacity:.7;text-transform:uppercase;letter-spacing:.5px}
.sn-betin{display:flex;align-items:center;gap:4px;background:#0006;border-radius:12px;padding:4px 4px 4px 10px;margin-top:4px}
.sn-betin input{flex:1;min-width:0;background:none;border:0;color:#fff;font:800 16px Archivo,sans-serif;outline:0}
.sn-betin button{padding:7px 9px;border-radius:9px;background:#ffffff16;font-weight:800;font-size:13px}
.sn-go{padding:14px;border-radius:14px;background:linear-gradient(180deg,#8dff7d,#3fcf4a);color:#08210a!important;font:900 17px Archivo,sans-serif;box-shadow:0 4px 0 #23802b,0 0 20px #7cff6b44}
.sn-go:active{transform:translateY(2px);box-shadow:0 2px 0 #23802b}.sn-go:disabled{filter:grayscale(.8) brightness(.7);cursor:default}
.sn-go.alt{background:linear-gradient(180deg,#ffd76a,#f0a020);color:#2a1800!important;box-shadow:0 4px 0 #a86a00}
.sn-seg{display:flex;gap:4px;background:#0006;border-radius:12px;padding:4px}.sn-seg button{flex:1;padding:8px 4px;border-radius:9px;font-weight:800;font-size:13px}.sn-seg button.on{background:#7cff6b;color:#08210a!important}
.sn-info{display:flex;justify-content:space-between;font-size:13px;font-weight:700;opacity:.85}
.sn-big{font:900 44px/1 Archivo,sans-serif;font-variant-numeric:tabular-nums}
.sn-flash{position:fixed;left:50%;top:22%;transform:translateX(-50%);padding:12px 20px;border-radius:16px;background:#0b1a0ccc;border:2px solid #7cff6b;font:900 26px Archivo,sans-serif;color:#7cff6b;z-index:50;animation:snf 1.5s ease forwards;pointer-events:none}
.sn-flash.big{font-size:40px;border-color:#ffd76a;color:#ffd76a;box-shadow:0 0 40px #ffd76a77}
@keyframes snf{0%{opacity:0;transform:translate(-50%,20px) scale(.8)}15%{opacity:1;transform:translate(-50%,0) scale(1.05)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-30px)}}
.sn-reels{display:flex;gap:8px;padding:12px;border-radius:18px;background:#000a;box-shadow:inset 0 0 0 3px #c77dff66,0 0 30px #c77dff33}
.sn-reel{display:flex;flex-direction:column;gap:6px}.sn-sym{width:74px;height:70px;border-radius:12px;background:linear-gradient(#fff,#e6e2f5);color:#1d1b3a;display:grid;place-items:center;font:900 36px Archivo,sans-serif}
.sn-sym.hit{box-shadow:0 0 0 3px #7cff6b,0 0 16px #7cff6b;animation:snp .6s ease infinite alternate}@keyframes snp{to{transform:scale(1.06)}}
.sn-paytab{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;font-size:12px;font-weight:700;opacity:.85;width:100%}.sn-paytab div{background:#0005;border-radius:8px;padding:5px;text-align:center}
.sn-cases{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}.sn-case{padding:12px 6px;border-radius:14px;background:#0005;border:2px solid transparent;text-align:center;font-weight:800;font-size:13px}
.sn-case.on{border-color:#7cff6b}.sn-case .ic{font-size:34px;display:block}
.sn-strip{width:100%;height:120px;overflow:hidden;position:relative;border-radius:14px;background:#0008}.sn-strip::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;background:#ffd76a;box-shadow:0 0 12px #ffd76a}
.sn-track{display:flex;gap:6px;position:absolute;left:0;top:10px;will-change:transform}
.sn-item{width:94px;height:100px;flex:none;border-radius:12px;background:#ffffff10;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:11px;font-weight:800;border-bottom:4px solid var(--r);text-align:center;padding:4px}
.sn-item .ic{font-size:34px}.sn-odds{display:flex;flex-wrap:wrap;gap:4px;width:100%}.sn-odds div{flex:1 1 30%;font-size:11px;padding:5px;border-radius:8px;background:#0005;border-left:3px solid var(--r);font-weight:700}
.sn-coin{width:140px;height:140px;position:relative;transform-style:preserve-3d;transition:transform 1.6s cubic-bezier(.2,.7,.2,1)}
.sn-coin div{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font:900 54px Archivo,sans-serif;backface-visibility:hidden;box-shadow:inset 0 0 0 8px #0002,0 8px 20px #0007}
.sn-coin .h{background:radial-gradient(circle at 35% 30%,#fff3b0,#f5c542 60%,#b8860b);color:#6a4a00}.sn-coin .t{background:radial-gradient(circle at 35% 30%,#e6f0ff,#9fb4d8 60%,#5a6f98);color:#1d2a4a;transform:rotateY(180deg)}
.sn-pcard{width:110px;height:154px;border-radius:14px;background:#fff;color:#1d1b3a;display:flex;flex-direction:column;justify-content:space-between;padding:10px;font:900 30px Archivo,sans-serif;box-shadow:0 8px 20px #0007}
.sn-pcard.r{color:#d7263d}.sn-pcard .mid{font-size:52px;text-align:center}.sn-pcard .bt{transform:rotate(180deg)}
.sn-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.sn-mini{width:44px;height:62px;border-radius:8px;background:#fff;color:#1d1b3a;display:grid;place-items:center;font:900 17px Archivo,sans-serif}.sn-mini.r{color:#d7263d}.sn-mini.back{background:repeating-linear-gradient(45deg,#7c4dff 0 6px,#5a2fd8 6px 12px);color:transparent}
.sn-mines{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;width:min(100%,360px)}
.sn-tile{aspect-ratio:1;border-radius:12px;background:linear-gradient(#3a3f6a,#2a2e52);box-shadow:0 4px 0 #1a1d38;font-size:28px;display:grid;place-items:center;transition:transform .12s}
.sn-tile:not(:disabled):hover{transform:translateY(-2px);background:linear-gradient(#4a5088,#353a68)}.sn-tile.gem{background:linear-gradient(#2a5a3a,#1f4a2e);box-shadow:0 4px 0 #12301d}.sn-tile.boom{background:linear-gradient(#7a1f2a,#5a1520);box-shadow:0 4px 0 #3a0d14}
.sn-tile.dim{opacity:.45}
.sn-tower{display:flex;flex-direction:column-reverse;gap:6px;width:min(100%,360px)}.sn-trow{display:flex;gap:6px;align-items:center}.sn-trow .m{width:58px;font-size:12px;font-weight:800;opacity:.7;text-align:right}
.sn-trow .sn-tile{flex:1;aspect-ratio:auto;height:40px;font-size:20px}.sn-trow.act .sn-tile:not(.gem):not(.boom){box-shadow:0 4px 0 #1a1d38,0 0 0 2px #7cff6b}
.sn-range{width:100%;accent-color:#7cff6b}
.sn-dice{width:100%;height:16px;border-radius:99px;position:relative;background:linear-gradient(90deg,#ff5a6e var(--a),#4ade80 var(--a))}.sn-dice.under{background:linear-gradient(90deg,#4ade80 var(--a),#ff5a6e var(--a))}
.sn-dice i{position:absolute;top:-30px;transform:translateX(-50%);background:#fff;color:#1d1b3a;font:900 13px Archivo,sans-serif;padding:4px 7px;border-radius:8px;font-style:normal;transition:left .5s cubic-bezier(.2,.8,.2,1)}
.sn-rgrid{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;width:100%}.sn-rgrid button{padding:8px 0;border-radius:6px;font-weight:900;font-size:12px}
.sn-rgrid .red{background:#c8243a}.sn-rgrid .blk{background:#22252f}.sn-rgrid .grn{background:#1f8a4c;grid-column:span 12}.sn-rgrid button.on{outline:3px solid #ffd76a;outline-offset:-2px}
.sn-rball{width:110px;height:110px;border-radius:50%;display:grid;place-items:center;font:900 46px Archivo,sans-serif;box-shadow:inset 0 0 0 6px #fff3,0 0 30px #0008}
canvas.sn-cv{width:100%;max-width:520px;display:block}
.sn-faucet{display:flex;flex-direction:column;gap:10px;align-items:center;text-align:center}.sn-faucet .scr{font:900 34px Archivo,sans-serif;letter-spacing:6px}
.sn-faucet input{width:100%;padding:12px;border-radius:12px;border:0;background:#0006;color:#fff;font:800 18px Archivo,sans-serif;text-align:center;text-transform:uppercase}`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);

/* ---------- games ---------- */
const G={};
const COL={slots:['#7c3aed','#db2777'],cases:['#ea580c','#b45309'],plinko:['#0891b2','#2563eb'],coin:['#ca8a04','#a16207'],hilo:['#be123c','#7f1d1d'],wheel:['#9333ea','#4f46e5'],
  mines:['#15803d','#065f46'],towers:['#0f766e','#1e3a8a'],crash:['#dc2626','#9a3412'],dice:['#4338ca','#1e40af'],bj:['#166534','#14532d'],roul:['#991b1b','#1f2937'],keno:['#c026d3','#6d28d9'],word:['#0d9488','#0369a1']};

// SLOTS: 3 reels x 3 rows, 5 lines
G.slots={name:'Slots',ic:'🎰',d:'5 lines, letter jackpot',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('slots',10)}<button class="sn-go" data-play>Spin</button><div class="sn-lab">3 in a line pays (per line = bet ÷ 5)</div><div class="sn-paytab">${SL.map(s=>`<div>${s[0]} ${s[0]} ${s[0]}<br>${s[1]}×</div>`).join('')}<div>🍒 🍒 ·<br>2.2×</div></div></div>
   <div class="sn-stage"><div class="sn-reels">${[0,1,2].map(r=>`<div class="sn-reel" data-reel="${r}">${[0,1,2].map(()=>`<div class="sn-sym">${pick(SL)[0]}</div>`).join('')}</div>`).join('')}</div><div class="sn-info" style="gap:18px"><span data-msg>Good luck!</span></div></div></div>`,
  init(el){let busy=false;el.querySelector('[data-play]').onclick=()=>{if(busy)return;const bet=getBet(el);if(!take(bet))return;busy=true;snd('tap');
    const grid=[0,1,2].map(()=>[0,1,2].map(()=>slotSym()));const reels=[...el.querySelectorAll('[data-reel]')];el.querySelectorAll('.hit').forEach(x=>x.classList.remove('hit'));
    reels.forEach((r,i)=>{const cells=[...r.children];const iv=setInterval(()=>cells.forEach(c=>c.textContent=pick(SL)[0]),60);
      setTimeout(()=>{clearInterval(iv);cells.forEach((c,k)=>c.textContent=grid[i][k][0]);snd('tap');if(i===2)done()},600+i*380)});
    function done(){const {mult,hits}=slotEval(grid);hits.forEach(([c,r])=>reels[c].children[r].classList.add('hit'));pay('Slots',bet,mult);
      el.querySelector('[data-msg]').textContent=mult>0?`Won ${fx(mult)}!`:'No win';busy=false}}}};
const SL=[['🍒',9,30],['🍋',13,24],['🔔',22,18],['⭐',44,12],['💎',110,7],['W',330,3.4]];
const slotSym=()=>{const tot=SL.reduce((a,s)=>a+s[2],0);let r=rnd()*tot;for(const s of SL){if((r-=s[2])<0)return s}return SL[0]};
const LINES=[[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]];
function slotEval(g){let m=0;const hits=[];LINES.forEach(L=>{const a=g[0][L[0]][0],b=g[1][L[1]][0],c=g[2][L[2]][0];
  if(a===b&&b===c){m+=SL.find(s=>s[0]===a)[1]/5;hits.push([0,L[0]],[1,L[1]],[2,L[2]])}else if(a==='🍒'&&b==='🍒'){m+=2.2/5;hits.push([0,L[0]],[1,L[1]])}});return {mult:m,hits}}

// CASES
const CASES=[{n:'Starter Case',ic:'📦',p:50,items:[['Paper Clip','📎',.2,40],['Pencil','✏️',.5,26],['Bookmark','🔖',1,16],['Thesaurus','📗',1.8,10],['Golden Pen','🖋️',4,5.4],['Crystal Quill','🪶',12,2.2],['Diamond Dictionary','💎',40,.4]]},
 {n:'Scholar Case',ic:'🎁',p:250,items:[['Rubber Stamp','🔏',.25,38],['Ink Bottle','🧴',.6,26],['Atlas','🗺️',1.1,17],['Gold Medal','🥇',2,11],['Trophy','🏆',5,5.4],['Crown','👑',15,2.2],['Rocket Novel','🚀',60,.4]]},
 {n:'Legend Case',ic:'💼',p:1000,items:[['Dust','🌫️',.1,42],['Coin Pouch','👛',.5,24],['Treasure Map','🧭',1.2,16],['Dragon Egg','🥚',2.5,10],['Phoenix Feather','🔥',6,5.3],['Golden Alphabet','🌟',20,2.3],['The Final Word','🐉',100,.4]]}];
// scale every case to about a 95% return, keeping the items' relative values
CASES.forEach(c=>{const t=c.items.reduce((a,x)=>a+x[3],0),ev=c.items.reduce((a,x)=>a+x[2]*x[3],0)/t;c.items.forEach(x=>x[2]=Math.round(x[2]*.95/ev*100)/100)});
const RAR=['#9aa3ad','#4ade80','#3fa9ff','#8a5cf0','#e040fb','#ff9f1c','#ffd76a'];
G.cases={name:'Cases',ic:'📦',d:'Open a case, win an item',
  ui:()=>`<div class="sn-game"><div class="sn-ctl"><div class="sn-lab">Pick a case</div><div class="sn-cases">${CASES.map((c,i)=>`<button class="sn-case ${i?'':'on'}" data-case="${i}"><span class="ic">${c.ic}</span>${c.n.split(' ')[0]}<br>${TOK}${c.p}</button>`).join('')}</div>
   <button class="sn-go" data-play>Open for ${TOK}<span data-cp>${CASES[0].p}</span></button><div class="sn-lab">Inside</div><div class="sn-odds" data-odds></div></div>
   <div class="sn-stage"><div class="sn-strip"><div class="sn-track" data-track></div></div><div class="sn-info"><span data-msg>Each item is worth a multiple of the case price.</span></div></div></div>`,
  init(el){let ci=0,busy=false;const tr=el.querySelector('[data-track]');
    const item=(it,k)=>`<div class="sn-item" style="--r:${RAR[k]}"><span class="ic">${it[1]}</span>${it[0]}<span style="opacity:.7">${fx(it[2])}</span></div>`;
    const roll=c=>{const tot=c.items.reduce((a,x)=>a+x[3],0);let r=rnd()*tot;for(let k=0;k<c.items.length;k++){if((r-=c.items[k][3])<0)return k}return 0};
    const odds=()=>{const c=CASES[ci],tot=c.items.reduce((a,x)=>a+x[3],0);el.querySelector('[data-odds]').innerHTML=c.items.map((x,k)=>`<div style="--r:${RAR[k]}">${x[1]} ${fmt(c.p*x[2])} · ${(x[3]/tot*100).toFixed(1)}%</div>`).join('');el.querySelector('[data-cp]').textContent=c.p;
      tr.style.transition='none';tr.style.transform='none';tr.innerHTML=Array.from({length:12},()=>{const k=roll(c);return item(c.items[k],k)}).join('')};
    odds();
    el.querySelector('.sn-cases').onclick=e=>{const b=e.target.closest('[data-case]');if(!b||busy)return;ci=+b.dataset.case;el.querySelectorAll('.sn-case').forEach(x=>x.classList.toggle('on',x===b));snd('tap');odds()};
    el.querySelector('[data-play]').onclick=()=>{if(busy)return;const c=CASES[ci];if(!take(c.p))return;busy=true;const win=roll(c),N=48,at=42;
      const ks=Array.from({length:N},(_,i)=>i===at?win:roll(c));tr.style.transition='none';tr.style.transform='translateX(0)';tr.innerHTML=ks.map(k=>item(c.items[k],k)).join('');
      const w=100,off=at*w+47-tr.parentElement.clientWidth/2+(rnd()*70-35);void tr.offsetWidth;tr.style.transition='transform 5s cubic-bezier(.1,.75,.12,1)';tr.style.transform=`translateX(${-off}px)`;
      setTimeout(()=>{const it=c.items[win];pay('Cases',c.p,it[2]);el.querySelector('[data-msg]').innerHTML=`You got <b style="color:${RAR[win]}">${it[1]} ${it[0]}</b>, worth ${TOK}${fmt(c.p*it[2])}`;busy=false},5200)}}};

// PLINKO
const PK={};
function plinkoMults(n,risk){const key=n+risk;if(PK[key])return PK[key];const f={low:1.12,med:1.32,high:1.62}[risk]**(16/n);
  const C=k=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r};const raw=[];for(let k=0;k<=n;k++)raw.push(f**Math.abs(k-n/2));
  const ev=raw.reduce((a,m,k)=>a+m*C(k)/2**n,0),sc=.98/ev;return PK[key]=raw.map(m=>{const v=m*sc;return v>=10?Math.round(v):Math.round(v*10)/10})}
G.plinko={name:'Plinko',ic:'🔻',d:'Drop balls through the pegs',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('plinko',10)}<div class="sn-lab">Risk</div><div class="sn-seg" data-risk>${['low','med','high'].map(r=>`<button data-v="${r}" class="${r==='med'?'on':''}">${r==='med'?'Medium':r[0].toUpperCase()+r.slice(1)}</button>`).join('')}</div>
   <div class="sn-lab">Rows</div><div class="sn-seg" data-rows>${[8,12,16].map(r=>`<button data-v="${r}" class="${r===12?'on':''}">${r}</button>`).join('')}</div><button class="sn-go" data-play>Drop ball</button></div>
   <div class="sn-stage"><canvas class="sn-cv" width="520" height="460"></canvas></div></div>`,
  init(el){let risk='med',rows=12;const cv=el.querySelector('canvas'),c=cv.getContext('2d'),balls=[];let raf=0,hl={};
    const seg=(sel,f)=>el.querySelector(sel).onclick=e=>{const b=e.target.closest('[data-v]');if(!b||balls.length)return;el.querySelectorAll(sel+' button').forEach(x=>x.classList.toggle('on',x===b));f(b.dataset.v);snd('tap');draw()};
    seg('[data-risk]',v=>risk=v);seg('[data-rows]',v=>rows=+v);
    const geo=()=>{const W=520,top=30,gap=(W-40)/(rows+2),dy=(460-110)/rows;return {W,top,gap,dy}};
    const pegXY=(r,i)=>{const {W,top,gap,dy}=geo();return [W/2+(i-r/2)*gap,top+r*dy]};
    const binCol=m=>m>=10?'#ff4d6d':m>=3?'#ff9f1c':m>=1.2?'#ffd23f':m>=1?'#a8e05f':'#4ade80';
    function draw(){const M=plinkoMults(rows,risk),{W,gap,dy,top}=geo();c.clearRect(0,0,520,460);c.fillStyle='#fff';
      for(let r=1;r<=rows;r++)for(let i=0;i<=r;i++){const [x,y]=pegXY(r,i);c.beginPath();c.arc(x,y,3.2,0,7);c.fill()}
      const by=top+rows*dy+18;M.forEach((m,k)=>{const x=W/2+(k-rows/2)*gap,w=gap-3;const h=hl[k]&&performance.now()-hl[k]<300?6:0;c.fillStyle=binCol(m);c.beginPath();c.roundRect(x-w/2,by+h,w,28,6);c.fill();
        c.fillStyle='#1d1b3a';c.font=`900 ${rows>12?9:11}px Archivo`;c.textAlign='center';c.textBaseline='middle';c.fillText(m+'×',x,by+14+h)});
      balls.forEach(b=>{c.fillStyle='#ff4fd8';c.shadowColor='#ff4fd8';c.shadowBlur=12;c.beginPath();c.arc(b.x,b.y,7,0,7);c.fill();c.shadowBlur=0})}
    function tick(){const now=performance.now();for(let i=balls.length-1;i>=0;i--){const b=balls[i],t=(now-b.t0)/150,s=Math.floor(t),f=t-s;
        if(s>=b.path.length){const k=b.path.reduce((a,v)=>a+v,0);hl[k]=now;pay('Plinko',b.bet,plinkoMults(b.rows,b.risk)[k]);balls.splice(i,1);continue}
        let col=0;for(let j=0;j<s;j++)col+=b.path[j];const [x0,y0]=s===0?[pegXY(0,0)[0],geo().top-14]:pegXY(s,col),[x1,y1]=pegXY(s+1,col+b.path[s]);
        b.x=x0+(x1-x0)*f;b.y=y0+(y1-y0)*f-Math.sin(f*Math.PI)*10}
      draw();raf=balls.length||Object.values(hl).some(t=>now-t<300)?requestAnimationFrame(tick):0}
    el.querySelector('[data-play]').onclick=()=>{const bet=getBet(el);if(!take(bet))return;snd('tap');balls.push({bet,rows,risk,t0:performance.now(),path:Array.from({length:rows},()=>ri(2)),x:260,y:10});if(!raf)raf=requestAnimationFrame(tick)};
    draw();return ()=>cancelAnimationFrame(raf)}};

// COINFLIP
G.coin={name:'Coinflip',ic:'🪙',d:'Heads or tails, 1.96×',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('coin',25)}<div class="sn-lab">Call it</div><div class="sn-seg" data-side><button data-v="H" class="on">Heads (W)</button><button data-v="T">Tails (R)</button></div><button class="sn-go" data-play>Flip</button><div class="sn-info"><span>Payout</span><b>1.96×</b></div></div>
   <div class="sn-stage" style="perspective:800px"><div class="sn-coin" data-coin><div class="h">W</div><div class="t">R</div></div><div class="sn-info"><span data-msg>Heads is W, tails is R.</span></div></div></div>`,
  init(el){let side='H',busy=false,rot=0;el.querySelector('[data-side]').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;side=b.dataset.v;el.querySelectorAll('[data-side] button').forEach(x=>x.classList.toggle('on',x===b));snd('tap')};
    el.querySelector('[data-play]').onclick=()=>{if(busy)return;const bet=getBet(el);if(!take(bet))return;busy=true;const r=rnd()<.5?'H':'T';rot+=1800+(r==='T'?180:0)-(rot%360);
      el.querySelector('[data-coin]').style.transform=`rotateY(${rot}deg)`;setTimeout(()=>{const win=r===side;pay('Coinflip',bet,win?1.96:0);el.querySelector('[data-msg]').textContent=(r==='H'?'Heads':'Tails')+(win?' — you win!':' — you lose');busy=false},1650)}}};

// HIGHER / LOWER
const CR=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],SU=['♠','♥','♦','♣'];
const pcard=(v,s)=>`<div class="sn-pcard ${s===1||s===2?'r':''}"><div>${CR[v-1]}${SU[s]}</div><div class="mid">${SU[s]}</div><div class="bt">${CR[v-1]}${SU[s]}</div></div>`;
G.hilo={name:'Higher Lower',ic:'🃏',d:'Guess the next card, cash out',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('hilo',10)}<button class="sn-go" data-play>Start</button><div class="sn-row" style="flex-wrap:nowrap"><button class="sn-go alt" data-g="hi" style="flex:1" disabled>Higher or same<br><small data-mh></small></button><button class="sn-go alt" data-g="lo" style="flex:1" disabled>Lower or same<br><small data-ml></small></button></div>
   <button class="sn-go" data-cash disabled>Cash out</button><button data-skip class="sn-back" disabled>Skip card</button></div>
   <div class="sn-stage"><div data-card></div><div class="sn-big" data-mult>1.00×</div><div class="sn-row" data-trail></div></div></div>`,
  init(el){let v=ri(13)+1,s=ri(4),on=false,mult=1,bet=0;const q=k=>el.querySelector(k);
    const upd=()=>{q('[data-card]').innerHTML=pcard(v,s);const ph=(14-v)/13,pl=v/13;q('[data-mh]').textContent=fx(.97/ph);q('[data-ml]').textContent=fx(.97/pl);q('[data-mult]').textContent=fx(mult);
      ['[data-g=hi]','[data-g=lo]','[data-skip]'].forEach(k=>q(k).disabled=!on);q('[data-cash]').disabled=!on||mult<=1;q('[data-cash]').textContent=on?`Cash out ${fmt(bet*mult)}`:'Cash out';q('[data-play]').disabled=on};
    upd();q('[data-play]').onclick=()=>{bet=getBet(el);if(!take(bet))return;on=true;mult=1;q('[data-trail]').innerHTML='';snd('tap');upd()};
    q('[data-skip]').onclick=()=>{v=ri(13)+1;s=ri(4);snd('tap');upd()};
    el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{if(!on)return;const hi=b.dataset.g==='hi',p=hi?(14-v)/13:v/13,nv=ri(13)+1,ns=ri(4);
      q('[data-trail]').insertAdjacentHTML('beforeend',`<div class="sn-mini ${s===1||s===2?'r':''}">${CR[v-1]}${SU[s]}</div>`);
      const ok=hi?nv>=v:nv<=v;v=nv;s=ns;if(ok){mult*=.97/p;snd('tap')}else{on=false;pay('Higher Lower',bet,0);mult=0}upd();if(!ok)setTimeout(()=>{mult=1;upd()},900)});
    q('[data-cash]').onclick=()=>{if(!on)return;on=false;pay('Higher Lower',bet,mult);mult=1;upd()}}};

// FORTUNE WHEEL
const WH={low:[1.5,1.2,1.2,0,1.5,1.2,1.2,0,1.5,1.2,1.2,0,1.5,1.2,1.2,0,1.5,1.2,1.2,0],
  med:[0,1.5,0,2,0,1.5,0,3,0,1.5,0,2,0,1.5,0,3.5,0,1.5,0,1.2],
  high:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,19.6]};
G.wheel={name:'Fortune Wheel',ic:'🎡',d:'Spin for a multiplier',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('wheel',10)}<div class="sn-lab">Risk</div><div class="sn-seg" data-risk><button data-v="low" class="on">Low</button><button data-v="med">Medium</button><button data-v="high">High</button></div><button class="sn-go" data-play>Spin</button><div class="sn-odds" data-odds></div></div>
   <div class="sn-stage"><canvas class="sn-cv" width="440" height="440" style="max-width:380px"></canvas><div class="sn-info"><span data-msg>Spin the wheel!</span></div></div></div>`,
  init(el){let risk='low',ang=0,busy=false;const cv=el.querySelector('canvas'),c=cv.getContext('2d');
    const col=m=>m===0?'#2a2e52':m<1.4?'#4ade80':m<1.8?'#3fa9ff':m<2.5?'#ffd23f':m<4?'#ff9f1c':'#ff4d6d';
    const odds=()=>{const S=WH[risk],u=[...new Set(S)].sort((a,b)=>a-b);el.querySelector('[data-odds]').innerHTML=u.map(m=>`<div style="--r:${col(m)}">${fx(m)} · ${(S.filter(x=>x===m).length/S.length*100).toFixed(0)}%</div>`).join('')};
    function draw(){const S=WH[risk],n=S.length;c.clearRect(0,0,440,440);c.save();c.translate(220,220);c.rotate(ang);
      for(let i=0;i<n;i++){const a0=i/n*Math.PI*2-Math.PI/2-Math.PI/n,a1=a0+Math.PI*2/n;c.fillStyle=col(S[i]);c.beginPath();c.moveTo(0,0);c.arc(0,0,200,a0,a1);c.fill();c.strokeStyle='#0d0f1f';c.lineWidth=2;c.stroke();
        c.save();c.rotate((a0+a1)/2);c.fillStyle=S[i]?'#1d1b3a':'#fff8';c.font='900 15px Archivo';c.textAlign='right';c.textBaseline='middle';c.fillText(S[i]?S[i]+'×':'0',188,0);c.restore()}
      c.restore();c.fillStyle='#0d0f1f';c.beginPath();c.arc(220,220,44,0,7);c.fill();c.fillStyle='#7cff6b';c.font='900 22px Archivo';c.textAlign='center';c.textBaseline='middle';c.fillText('W',220,221);
      c.fillStyle='#ffd76a';c.beginPath();c.moveTo(205,4);c.lineTo(235,4);c.lineTo(220,34);c.fill()}
    odds();draw();
    el.querySelector('[data-risk]').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||busy)return;risk=b.dataset.v;el.querySelectorAll('[data-risk] button').forEach(x=>x.classList.toggle('on',x===b));odds();draw();snd('tap')};
    el.querySelector('[data-play]').onclick=()=>{if(busy)return;const bet=getBet(el);if(!take(bet))return;busy=true;const S=WH[risk],n=S.length,k=ri(n);
      const tgt=-k/n*Math.PI*2+(rnd()-.5)*Math.PI*2/n*.7,from=ang,to=tgt-Math.PI*2*(5+ri(3))-((from%(Math.PI*2))+Math.PI*2)%(Math.PI*2)+from+Math.ceil(0)*0;
      const end=from-((from-tgt)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI*2*5,t0=performance.now(),D=4200;
      const step=now=>{const t=Math.min(1,(now-t0)/D),e=1-Math.pow(1-t,4);ang=from+(end-from)*e;draw();if(t<1)requestAnimationFrame(step);else{pay('Wheel',bet,S[k]);el.querySelector('[data-msg]').textContent=S[k]?`Landed on ${fx(S[k])}!`:'Landed on 0×';busy=false}};requestAnimationFrame(step)}}};

// MINES
G.mines={name:'Mines',ic:'💣',d:'Find gems, dodge mines',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('mines',10)}<div class="sn-lab">Mines</div><input type="range" class="sn-range" min="1" max="24" value="3" data-mn><div class="sn-info"><span>Mines: <b data-mv>3</b></span><span>Next: <b data-nx></b></span></div>
   <button class="sn-go" data-play>Start</button><button class="sn-go alt" data-cash disabled>Cash out</button></div>
   <div class="sn-stage"><div class="sn-mines">${Array.from({length:25},(_,i)=>`<button class="sn-tile" data-t="${i}" disabled></button>`).join('')}</div><div class="sn-big" data-mult>1.00×</div></div></div>`,
  init(el){let mines=3,on=false,bet=0,bombs=new Set(),open=0,mult=1;const q=k=>el.querySelector(k),tiles=[...el.querySelectorAll('[data-t]')];
    const mAt=k=>{let m=.97;for(let i=0;i<k;i++)m*=(25-i)/(25-mines-i);return m};
    const upd=()=>{q('[data-mv]').textContent=mines;q('[data-nx]').textContent=fx(mAt(open+1));q('[data-mult]').textContent=fx(open?mAt(open):1);q('[data-play]').disabled=on;q('[data-mn]').disabled=on;
      q('[data-cash]').disabled=!on||!open;q('[data-cash]').textContent=on&&open?`Cash out ${fmt(bet*mAt(open))}`:'Cash out'};
    upd();q('[data-mn]').oninput=e=>{mines=+e.target.value;upd()};
    const reveal=()=>tiles.forEach((t,i)=>{t.disabled=true;if(!t.textContent){t.textContent=bombs.has(i)?'💣':'💎';t.classList.add('dim',bombs.has(i)?'boom':'gem')}});
    q('[data-play]').onclick=()=>{bet=getBet(el);if(!take(bet))return;on=true;open=0;bombs=new Set();while(bombs.size<mines)bombs.add(ri(25));
      tiles.forEach(t=>{t.disabled=false;t.textContent='';t.className='sn-tile'});snd('tap');upd()};
    tiles.forEach((t,i)=>t.onclick=()=>{if(!on||t.textContent)return;t.disabled=true;if(bombs.has(i)){t.textContent='💥';t.classList.add('boom');on=false;pay('Mines',bet,0);reveal();upd();return}
      t.textContent='💎';t.classList.add('gem');open++;snd('tap');if(open===25-mines){on=false;pay('Mines',bet,mAt(open));reveal()}upd()});
    q('[data-cash]').onclick=()=>{if(!on||!open)return;on=false;pay('Mines',bet,mAt(open));reveal();upd()}}};

// TOWERS
const TW={easy:[4,1],med:[3,1],hard:[2,1],expert:[3,2]};
G.towers={name:'Towers',ic:'🗼',d:'Climb 8 floors, avoid traps',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('towers',10)}<div class="sn-lab">Difficulty</div><div class="sn-seg" data-diff>${Object.keys(TW).map(k=>`<button data-v="${k}" class="${k==='med'?'on':''}">${k==='med'?'Medium':k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>
   <button class="sn-go" data-play>Start</button><button class="sn-go alt" data-cash disabled>Cash out</button></div><div class="sn-stage"><div class="sn-tower" data-tw></div></div></div>`,
  init(el){let diff='med',on=false,bet=0,row=0,traps=[];const q=k=>el.querySelector(k);
    const p=()=>{const [n,b]=TW[diff];return (n-b)/n},mAt=r=>.97/p()**r;
    function build(){const [n]=TW[diff];q('[data-tw]').innerHTML=Array.from({length:8},(_,r)=>`<div class="sn-trow ${on&&r===row?'act':''}"><span class="m">${fx(mAt(r+1))}</span>${Array.from({length:n},(_,i)=>`<button class="sn-tile" data-r="${r}" data-i="${i}" ${on&&r===row?'':'disabled'}></button>`).join('')}</div>`).join('');
      q('[data-play]').disabled=on;q('[data-cash]').disabled=!on||!row;q('[data-cash]').textContent=on&&row?`Cash out ${fmt(bet*mAt(row))}`:'Cash out'}
    const setRow=()=>el.querySelectorAll('.sn-trow').forEach((r,k)=>{r.classList.toggle('act',on&&k===row);r.querySelectorAll('.sn-tile').forEach(t=>{if(!t.textContent)t.disabled=!(on&&k===row)})});
    const upCash=()=>{q('[data-play]').disabled=on;q('[data-cash]').disabled=!on||!row;q('[data-cash]').textContent=on&&row?`Cash out ${fmt(bet*mAt(row))}`:'Cash out'};
    const revealAll=()=>{const [n]=TW[diff];traps.forEach((tr,r)=>{for(let i=0;i<n;i++){const t=el.querySelector(`[data-r="${r}"][data-i="${i}"]`);t.disabled=true;if(!t.textContent){t.textContent=tr.has(i)?'☠️':'⭐';t.classList.add('dim',tr.has(i)?'boom':'gem')}}})};
    build();q('[data-diff]').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||on)return;diff=b.dataset.v;el.querySelectorAll('[data-diff] button').forEach(x=>x.classList.toggle('on',x===b));build();snd('tap')};
    q('[data-play]').onclick=()=>{bet=getBet(el);if(!take(bet))return;on=true;row=0;const [n,b]=TW[diff];traps=Array.from({length:8},()=>{const s=new Set();while(s.size<b)s.add(ri(n));return s});build();snd('tap')};
    q('[data-tw]').onclick=e=>{const t=e.target.closest('[data-r]');if(!t||!on||+t.dataset.r!==row||t.textContent)return;const i=+t.dataset.i;
      if(traps[row].has(i)){t.textContent='☠️';t.classList.add('boom');on=false;pay('Towers',bet,0);revealAll();upCash();return}
      t.textContent='⭐';t.classList.add('gem');el.querySelectorAll(`[data-r="${row}"]`).forEach(x=>x.disabled=true);row++;snd('tap');
      if(row===8){on=false;pay('Towers',bet,mAt(8));revealAll()}else setRow();upCash()};
    q('[data-cash]').onclick=()=>{if(!on||!row)return;on=false;pay('Towers',bet,mAt(row));revealAll();upCash()}}};

// CRASH
G.crash={name:'Crash',ic:'🚀',d:'Cash out before it crashes',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('crash',10)}<div class="sn-lab">Auto cash out at (optional)</div><div class="sn-betin"><input type="number" min="1.01" step="0.01" placeholder="e.g. 2.00" data-auto><span style="padding-right:8px;font-weight:800">×</span></div>
   <button class="sn-go" data-play>Launch</button><button class="sn-go alt" data-cash disabled>Cash out</button><div class="sn-lab">Recent crashes</div><div class="sn-row" data-recent style="justify-content:flex-start"></div></div>
   <div class="sn-stage"><canvas class="sn-cv" width="520" height="320"></canvas><div class="sn-big" data-mult style="position:absolute;top:40%">1.00×</div></div></div>`,
  init(el){const q=k=>el.querySelector(k),cv=el.querySelector('canvas'),c=cv.getContext('2d');let on=false,raf=0,bet=0,cp=1,t0=0,cashed=false,pts=[];const recent=[];
    const mOf=t=>Math.exp(.11*t);
    function draw(m,dead){c.clearRect(0,0,520,320);c.strokeStyle='#ffffff14';for(let i=1;i<5;i++){c.beginPath();c.moveTo(0,i*64);c.lineTo(520,i*64);c.stroke()}
      if(pts.length>1){const tm=Math.max(8,pts[pts.length-1][0]),mm=Math.max(2,m);c.strokeStyle=dead?'#ff4d6d':'#7cff6b';c.lineWidth=4;c.beginPath();
        pts.forEach(([t,v],i)=>{const x=20+t/tm*480,y=300-(v-1)/(mm-1)*260;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();const [t,v]=pts[pts.length-1];c.font='28px serif';c.fillText(dead?'💥':'🚀',20+t/tm*480-14,300-(v-1)/(mm-1)*260)}}
    draw(1);
    const fin=()=>{on=false;cancelAnimationFrame(raf);q('[data-play]').disabled=false;q('[data-cash]').disabled=true;recent.unshift(cp);recent.length=Math.min(8,recent.length);
      q('[data-recent]').innerHTML=recent.map(v=>`<span style="padding:4px 8px;border-radius:8px;font-weight:900;font-size:12px;background:${v>=2?'#1f5a2e':'#5a1f2a'}">${v.toFixed(2)}×</span>`).join('')};
    const cash=m=>{if(!on||cashed)return;cashed=true;pay('Crash',bet,m);q('[data-cash]').disabled=true;q('[data-cash]').textContent=`Cashed ${fx(m)}`};
    q('[data-play]').onclick=()=>{bet=getBet(el);if(!take(bet))return;const u=rnd();cp=Math.max(1,Math.floor(97/(1-u)/100*100)/100);if(u<.03)cp=1;
      on=true;cashed=false;pts=[];t0=performance.now();q('[data-play]').disabled=true;q('[data-cash]').disabled=false;q('[data-cash]').textContent='Cash out';snd('tap');
      const auto=+q('[data-auto]').value||0;
      const step=now=>{const t=(now-t0)/1000,m=mOf(t);if(m>=cp){pts.push([Math.log(cp)/.11,cp]);draw(cp,true);q('[data-mult]').innerHTML=`<span style="color:#ff4d6d">Crashed ${cp.toFixed(2)}×</span>`;if(!cashed)pay('Crash',bet,0);fin();return}
        pts.push([t,m]);draw(m);q('[data-mult]').textContent=m.toFixed(2)+'×';if(!cashed)q('[data-cash]').textContent=`Cash out ${fmt(bet*m)}`;if(auto>1&&m>=auto)cash(auto);raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
    q('[data-cash]').onclick=()=>{if(on)cash(Math.floor(mOf((performance.now()-t0)/1000)*100)/100)};return ()=>cancelAnimationFrame(raf)}};

// DICE
G.dice={name:'Dice',ic:'🎲',d:'Roll over or under your target',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('dice',10)}<div class="sn-seg" data-mode><button data-v="over" class="on">Roll over</button><button data-v="under">Roll under</button></div>
   <div class="sn-lab">Target</div><input type="range" class="sn-range" min="2" max="98" value="50" data-tg><div class="sn-info"><span>Chance <b data-ch></b></span><span>Payout <b data-px></b></span></div><button class="sn-go" data-play>Roll</button></div>
   <div class="sn-stage"><div class="sn-big" data-roll>50.00</div><div style="width:100%;padding:40px 10px 0"><div class="sn-dice" data-bar><i data-pin style="left:50%">50</i></div></div></div></div>`,
  init(el){let mode='over',tg=50;const q=k=>el.querySelector(k);
    const ch=()=>mode==='over'?(100-tg)/100:tg/100,upd=()=>{q('[data-ch]').textContent=(ch()*100).toFixed(0)+'%';q('[data-px]').textContent=fx(.99/ch());const b=q('[data-bar]');b.style.setProperty('--a',tg+'%');b.classList.toggle('under',mode==='under')};
    upd();q('[data-tg]').oninput=e=>{tg=+e.target.value;upd()};q('[data-mode]').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;mode=b.dataset.v;el.querySelectorAll('[data-mode] button').forEach(x=>x.classList.toggle('on',x===b));upd();snd('tap')};
    q('[data-play]').onclick=()=>{const bet=getBet(el);if(!take(bet))return;const r=Math.floor(rnd()*10000)/100,win=mode==='over'?r>tg:r<tg;
      q('[data-roll]').textContent=r.toFixed(2);q('[data-roll]').style.color=win?'#7cff6b':'#ff5a6e';q('[data-pin]').style.left=r+'%';q('[data-pin]').textContent=r.toFixed(2);pay('Dice',bet,win?.99/ch():0)}}};

// BLACKJACK
G.bj={name:'Blackjack',ic:'♠️',d:'Beat the dealer to 21',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('bj',20)}<button class="sn-go" data-play>Deal</button><div class="sn-row" style="flex-wrap:nowrap"><button class="sn-go alt" data-a="hit" style="flex:1" disabled>Hit</button><button class="sn-go alt" data-a="stand" style="flex:1" disabled>Stand</button></div><button class="sn-go alt" data-a="dbl" disabled>Double</button>
   <div class="sn-lab">Blackjack pays 3:2 · dealer stands on 17</div></div>
   <div class="sn-stage"><div class="sn-lab">Dealer <b data-dv></b></div><div class="sn-row" data-dh></div><div class="sn-big" data-msg style="font-size:24px">Place a bet</div><div class="sn-row" data-ph></div><div class="sn-lab">You <b data-pv></b></div></div></div>`,
  init(el){const q=k=>el.querySelector(k);let P=[],D=[],on=false,bet=0,hide=true;
    const draw=()=>({v:ri(13)+1,s:ri(4)}),val=h=>{let t=0,a=0;h.forEach(c=>{const v=c.v>10?10:c.v;t+=v===1?11:v;if(v===1)a++});while(t>21&&a){t-=10;a--}return t};
    const card=(c,back)=>back?'<div class="sn-mini back">?</div>':`<div class="sn-mini ${c.s===1||c.s===2?'r':''}">${CR[c.v-1]}${SU[c.s]}</div>`;
    const ren=()=>{q('[data-ph]').innerHTML=P.map(c=>card(c)).join('');q('[data-dh]').innerHTML=D.map((c,i)=>card(c,i===1&&hide)).join('');q('[data-pv]').textContent=P.length?val(P):'';
      q('[data-dv]').textContent=D.length?(hide?val([D[0]]):val(D)):'';el.querySelectorAll('[data-a]').forEach(b=>b.disabled=!on);q('[data-a=dbl]').disabled=!on||P.length>2||st.bal<bet;q('[data-play]').disabled=on};
    const end=(m,msg)=>{on=false;hide=false;q('[data-msg]').textContent=msg;ren();pay('Blackjack',bet,m)};
    const dealer=()=>{hide=false;while(val(D)<17)D.push(draw());const p=val(P),d=val(D);if(d>21||p>d)end(2,d>21?'Dealer busts — you win!':'You win!');else if(p===d)end(1,'Push');else end(0,'Dealer wins')};
    q('[data-play]').onclick=()=>{bet=getBet(el);if(!take(bet))return;P=[draw(),draw()];D=[draw(),draw()];on=true;hide=true;q('[data-msg]').textContent='Hit or stand?';snd('tap');ren();
      const pb=val(P)===21,db=val(D)===21;if(pb||db){hide=false;if(pb&&db)end(1,'Both blackjack — push');else if(pb)end(2.5,'Blackjack!');else end(0,'Dealer blackjack')}};
    el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(!on)return;const a=b.dataset.a;snd('tap');
      if(a==='dbl'){if(!take(bet))return;bet*=2;P.push(draw());ren();if(val(P)>21)end(0,'Bust!');else dealer();return}
      if(a==='hit'){P.push(draw());ren();if(val(P)>21)end(0,'Bust!');else if(val(P)===21)dealer()}else dealer()});
    ren()}};

// ROULETTE
const REDS=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
G.roul={name:'Roulette',ic:'🎯',d:'Red, black, odd, even or a number',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('roul',10)}<div class="sn-lab">Your bet: <b data-sel>Red (2×)</b></div><div class="sn-seg" data-quick style="flex-wrap:wrap">${[['red','Red'],['black','Black'],['odd','Odd'],['even','Even'],['low','1–18'],['high','19–36']].map(([k,n])=>`<button data-v="${k}" class="${k==='red'?'on':''}" style="flex:1 1 30%">${n}</button>`).join('')}</div><button class="sn-go" data-play>Spin</button></div>
   <div class="sn-stage"><div class="sn-rball" data-ball style="background:#1f8a4c">0</div><div class="sn-rgrid">${'<button class="grn" data-n="0">0 · 36×</button>'+Array.from({length:36},(_,i)=>`<button class="${REDS.has(i+1)?'red':'blk'}" data-n="${i+1}">${i+1}</button>`).join('')}</div><div class="sn-info"><span data-msg>Tap a number for a 36× bet.</span></div></div></div>`,
  init(el){let sel='red',busy=false;const q=k=>el.querySelector(k);const NAMES={red:'Red',black:'Black',odd:'Odd',even:'Even',low:'1–18',high:'19–36'};
    const mark=()=>{el.querySelectorAll('[data-quick] button').forEach(b=>b.classList.toggle('on',b.dataset.v===sel));el.querySelectorAll('[data-n]').forEach(b=>b.classList.toggle('on',b.dataset.n===sel));
      q('[data-sel]').textContent=NAMES[sel]?NAMES[sel]+' (2×)':'Number '+sel+' (36×)'};
    q('[data-quick]').onclick=e=>{const b=e.target.closest('[data-v]');if(b){sel=b.dataset.v;mark();snd('tap')}};
    el.querySelector('.sn-rgrid').onclick=e=>{const b=e.target.closest('[data-n]');if(b){sel=b.dataset.n;mark();snd('tap')}};
    const colr=n=>n===0?'#1f8a4c':REDS.has(n)?'#c8243a':'#22252f';
    q('[data-play]').onclick=()=>{if(busy)return;const bet=getBet(el);if(!take(bet))return;busy=true;const n=ri(37),ball=q('[data-ball]');let k=0;
      const iv=setInterval(()=>{const r=ri(37);ball.textContent=r;ball.style.background=colr(r);if(++k>22){clearInterval(iv);ball.textContent=n;ball.style.background=colr(n);
        const win=NAMES[sel]?(n!==0&&({red:REDS.has(n),black:!REDS.has(n),odd:n%2===1,even:n%2===0,low:n<=18,high:n>=19})[sel]):+sel===n;
        pay('Roulette',bet,win?(NAMES[sel]?2:36):0);q('[data-msg]').textContent=`${n} ${n===0?'green':REDS.has(n)?'red':'black'} — ${win?'you win!':'no luck'}`;busy=false}},70+k*4)}}};

// KENO (letters)
G.keno={name:'Letter Keno',ic:'🔤',d:'Pick letters, 10 get drawn',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('keno',10)}<div class="sn-lab">Pick 1–6 letters</div><div class="sn-odds" data-pays></div><div class="sn-row"><button class="sn-back" data-clear>Clear</button><button class="sn-back" data-rand>Random</button></div><button class="sn-go" data-play>Draw</button></div>
   <div class="sn-stage"><div class="sn-mines" style="grid-template-columns:repeat(7,1fr)">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l=>`<button class="sn-tile" data-l="${l}" style="font:900 20px Archivo">${l}</button>`).join('')}</div><div class="sn-info"><span data-msg>10 of 26 letters are drawn.</span></div></div></div>`,
  init(el){const q=k=>el.querySelector(k),sel=new Set();let busy=false;
    // payouts by picks -> hits (about 96% return)
    const PAY={1:[0,2.5],2:[0,1.2,5],3:[0,.5,2,10],4:[0,0,1.5,6,24],5:[0,0,1,3,14,60],6:[0,0,.5,2,8,40,200]};
    {const C=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r};for(let n=1;n<=6;n++){let e=0;for(let h=0;h<=n;h++)e+=PAY[n][h]*C(n,h)*C(26-n,10-h)/C(26,10);PAY[n]=PAY[n].map(m=>Math.round(m*.96/e*10)/10)}}
    const pays=()=>{const n=sel.size;q('[data-pays]').innerHTML=n?PAY[n].map((m,h)=>m?`<div style="--r:#7cff6b">${h} hit${h===1?'':'s'}: ${m}×</div>`:'').join(''):'<div style="--r:#888">Pick some letters</div>'};
    const mark=()=>{el.querySelectorAll('[data-l]').forEach(b=>{b.classList.remove('gem','boom','dim');b.style.outline=sel.has(b.dataset.l)?'3px solid #7cff6b':''});pays()};mark();
    el.querySelector('.sn-mines').onclick=e=>{const b=e.target.closest('[data-l]');if(!b||busy)return;const l=b.dataset.l;if(sel.has(l))sel.delete(l);else if(sel.size<6)sel.add(l);else note('Up to 6 letters');snd('tap');mark()};
    q('[data-clear]').onclick=()=>{if(!busy){sel.clear();mark()}};q('[data-rand]').onclick=()=>{if(busy)return;sel.clear();const L='ABCDEFGHIJKLMNOPQRSTUVWXYZ';while(sel.size<5)sel.add(L[ri(26)]);mark()};
    q('[data-play]').onclick=()=>{if(busy)return;if(!sel.size){note('Pick at least one letter');return}const bet=getBet(el);if(!take(bet))return;busy=true;mark();
      const L='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),drawn=[];while(drawn.length<10){const l=L[ri(26)];if(!drawn.includes(l))drawn.push(l)}let i=0;
      const iv=setInterval(()=>{const l=drawn[i],b=el.querySelector(`[data-l="${l}"]`);b.classList.add(sel.has(l)?'gem':'boom');snd('tap');
        if(++i>=10){clearInterval(iv);const h=[...sel].filter(l=>drawn.includes(l)).length,m=PAY[sel.size][h]||0;pay('Keno',bet,m);q('[data-msg]').textContent=`${h} hit${h===1?'':'s'} — ${m?fx(m):'no win'}`;busy=false}},160)}}};

/* ---------- free tokens ---------- */
const FAU_MS=2*3600e3;
let fau=null;
function faucetUI(){const wait=st.claim+FAU_MS-Date.now();const list=((window.WORDS&&WORDS.common)||'planet garden silver rocket puzzle window').split(/\s+/).filter(w=>w.length>=5&&w.length<=7&&/^[a-z]+$/.test(w));
  const w=pick(list);let s=w;for(let k=0;k<20&&s===w;k++)s=w.split('').sort(()=>rnd()-.5).join('');fau=w;
  return `<div class="sn-faucet"><h2 style="margin:0">Free WordTokens</h2>
   ${wait<=0?`<button class="sn-go" data-claim style="width:100%">Claim ${TOK}500</button>`:`<div class="sn-lab">Next free 500 in ${Math.ceil(wait/60000)} min</div>`}
   <div class="sn-lab" style="margin-top:8px">Or unscramble a word for ${TOK}100 (any time)</div><div class="scr">${s.toUpperCase()}</div><input data-ans maxlength="10" autocomplete="off" placeholder="Your answer"><button class="sn-go alt" data-solve style="width:100%">Check</button>
   <p class="sn-note">WordTokens are play money. They can't be bought, sold or cashed out, and they don't affect your Word Rack coins.</p></div>`}

/* ---------- screens ---------- */
function lobby(){game=null;if(cleanup){cleanup();cleanup=null}
  root.innerHTML=`<div class="sn-wrap"><div class="sn-top"><button class="sn-back" data-home>‹ Back</button><div class="sn-logo">WordSINO</div><div class="sn-bal"><span data-bal></span><button data-fau aria-label="Free tokens">+</button></div></div>
   <div class="sn-scroll"><div class="sn-grid">${Object.entries(G).map(([k,g])=>`<button class="sn-card" data-g="${k}" style="--c1:${COL[k][0]};--c2:${COL[k][1]}"><span class="ic">${g.ic}</span><b>${g.name}</b><span>${g.d}</span></button>`).join('')}</div>
   <div class="sn-h">Your stats</div><div class="sn-hist"><div><span>Bets placed</span><b>${st.stats.bets.toLocaleString()}</b></div><div><span>Total wagered</span><b>${fmt(st.stats.wag)}</b></div><div><span>Total paid out</span><b>${fmt(st.stats.won)}</b></div><div><span>Biggest win</span><b class="w">+${fmt(st.stats.big)}</b></div></div>
   <div class="sn-h">Recent bets</div><div class="sn-hist">${st.hist.length?st.hist.slice(0,12).map(h=>`<div><span>${h.g} · ${fmt(h.b)}</span><b class="${h.m>=1?'w':'l'}">${fx(h.m)} ${h.m>=1?'+':''}${fmt(h.b*h.m-h.b)}</b></div>`).join(''):'<div><span>No bets yet</span></div>'}</div>
   <p class="sn-note">WordSINO uses WordTokens, a free play-money currency for fun only. Nothing here can be bought, sold or cashed out.</p></div></div>`;balUI()}
function open(k){const g=G[k];if(!g)return;if(cleanup){cleanup();cleanup=null}game=k;
  root.innerHTML=`<div class="sn-wrap"><div class="sn-top"><button class="sn-back" data-lobby>‹ Lobby</button><div class="sn-logo" style="font-size:18px">${g.ic} ${g.name}</div><div class="sn-bal"><span data-bal></span><button data-fau aria-label="Free tokens">+</button></div></div><div class="sn-scroll" data-gel>${g.ui()}</div></div>`;
  balUI();cleanup=g.init(root.querySelector('[data-gel]'))||null}
root.addEventListener('click',e=>{
  if(e.target.closest('[data-home]')){if(cleanup){cleanup();cleanup=null}snd('back');show('menu');return}
  if(e.target.closest('[data-lobby]')){snd('back');lobby();return}
  const c=e.target.closest('.sn-card[data-g]');if(c){snd('tap');open(c.dataset.g);return}
  if(e.target.closest('[data-fau]')){snd('tap');modal(faucetUI(),true);return}});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-claim]')){if(Date.now()<st.claim+FAU_MS)return;st.claim=Date.now();st.bal+=500;save();balUI();snd('coin');flash('+500');try{closeModal()}catch(x){}}
  if(e.target.closest('[data-solve]')){const i=document.querySelector('[data-ans]');if(!i)return;if(i.value.trim().toLowerCase()===fau){st.bal+=100;save();balUI();snd('coin');flash('+100');try{modal(faucetUI(),true)}catch(x){}}else{note('Not quite, try again');i.select()}}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-ans]'))document.querySelector('[data-solve]')?.click()});
return {open(){if(game&&G[game])open(game);else lobby()},_test:{st,G,KPAY:()=>null,slotEval,plinkoMults,WH,CASES,rnd}};
})();
