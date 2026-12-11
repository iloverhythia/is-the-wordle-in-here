/* WordSINO: a play-money casino. WordTokens are free and fake: they can't be bought, sold or cashed out. */
window.SINO=(()=>{
const KEY='wr-sino',$=s=>document.querySelector(s);
const st=Object.assign({bal:1000,claim:0,stats:{bets:0,wag:0,won:0,big:0},hist:[]},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}})());
if(!isFinite(st.bal)||st.bal<0)st.bal=1000;
const save=()=>{if(window.WR_HOLD)return;try{localStorage.setItem(KEY,JSON.stringify(st));window.WR_MARK&&WR_MARK(KEY)}catch(e){}};
const rnd=()=>{const a=new Uint32Array(2);crypto.getRandomValues(a);return (a[0]*2**21+(a[1]>>>11))/2**53};
const ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)];
const fmt=n=>(Math.round(n*100)/100).toLocaleString(undefined,{maximumFractionDigits:2});
const fx=n=>(n>=100?n.toFixed(0):n>=10?n.toFixed(1):n.toFixed(2))+'×';
const TOK='<i class="t wt" aria-hidden="true"><b>W</b></i>';
const snd=k=>{try{(window.sfx&&sfx[k]||(()=>{}))()}catch(e){}};
const note=t=>{try{toast(t)}catch(e){}};
const root=$('#sino');let game=null,cleanup=null;

/* ---------- money ---------- */
function balUI(){root.querySelectorAll('[data-bal]').forEach(e=>e.innerHTML=TOK+fmt(st.bal))}
function take(b){if(!(b>0)){note('Enter a bet');return false}if(b>st.bal+1e-9){note('Not enough WordTokens');return false}
  st.bal=Math.round((st.bal-b)*100)/100;st.stats.bets++;st.stats.wag+=b;save();balUI();vipCheck();return true}
function pay(gid,bet,mult){const win=Math.round(bet*mult*100)/100;st.bal=Math.round((st.bal+win)*100)/100;st.stats.won+=win;
  if(win-bet>st.stats.big)st.stats.big=win-bet;chalTrack(gid,bet,mult);st.hist.unshift({g:gid,b:bet,m:mult,t:Date.now()});st.hist.length=Math.min(st.hist.length,30);save();balUI();
  if(mult>=1.0001){snd('coin');flash(`+${fmt(win)}`,mult>=10)}else snd('back');return win}
function flash(t,big){const el=document.createElement('div');el.className='sn-flash'+(big?' big':'');el.innerHTML=TOK+t;root.appendChild(el);setTimeout(()=>el.remove(),1500)}
const betBox=(id,def=10)=>`<div class="sn-bet"><label>Bet</label><div class="sn-betin">${TOK}<input type="number" min="1" step="1" value="${def}" data-betin="${id}" inputmode="decimal"><button data-bm="0.5">½</button><button data-bm="2">2×</button><button data-bm="max">Max</button></div></div>`;
const getBet=el=>{const i=el.querySelector('[data-betin]');return Math.round(Math.max(0,+i.value||0)*100)/100};
root.addEventListener('click',e=>{const b=e.target.closest('[data-bm]');if(!b)return;const i=b.closest('.sn-bet').querySelector('input');let v=+i.value||0;
  v=b.dataset.bm==='max'?Math.floor(st.bal):Math.max(1,Math.round(v*+b.dataset.bm*100)/100);i.value=Math.min(v,Math.max(1,Math.floor(st.bal)));snd('tap')});

/* ---------- VIP, daily reward, challenges, favourites ---------- */
const VIP=[[0,'Bronze',0],[1000,'Silver',200],[5000,'Gold',750],[25000,'Platinum',2500],[100000,'Diamond',8000],[500000,'Ruby',30000],[2e6,'Legend',100000]];
const vipLv=w=>{let l=0;VIP.forEach((v,i)=>{if(w>=v[0])l=i});return l};
if(st.vip==null)st.vip=vipLv(st.stats.wag);
function vipCheck(){const l=vipLv(st.stats.wag);while(st.vip<l){st.vip++;const [,n,b]=VIP[st.vip];st.bal=Math.round((st.bal+b)*100)/100;save();balUI();snd('coin');note(`VIP ${n}! Level-up bonus: ${b.toLocaleString()} WordTokens`)}}
const DAY_MS=20*3600e3;
st.daily=st.daily||{t:0,streak:0};
const dailyLeft=()=>Math.max(0,st.daily.t+DAY_MS-Date.now());
const dailyAmt=()=>250*Math.min(7,(Date.now()-st.daily.t<48*3600e3?st.daily.streak:0)+1);
function claimDaily(){if(dailyLeft())return;st.daily.streak=Date.now()-st.daily.t<48*3600e3?st.daily.streak+1:1;st.daily.t=Date.now();const a=250*Math.min(7,st.daily.streak);
  st.bal=Math.round((st.bal+a)*100)/100;save();balUI();snd('coin');flash('+'+a.toLocaleString())}
// three challenges a day
const CHAL=[['bets','Place 25 bets',25,300],['wins','Win 10 bets',10,400],['big5','Hit a 5× or bigger win',1,500],['games','Play 5 different games',5,400],['wag','Bet 2,000 WordTokens in total',2000,500],
  ['big2x','Win 2× or more 5 times',5,450],['cards','Win 3 card games',3,400],['bets60','Place 60 bets',60,700]];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function chals(){if(!st.ch||st.ch.day!==today()){const ids=CHAL.map(c=>c[0]);for(let i=ids.length-1;i>0;i--){const j=ri(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}
  st.ch={day:today(),list:ids.slice(0,3).map(id=>({id,p:0,cl:0})),games:[]};save()}return st.ch}
const CARDG=new Set(['Blackjack','Higher Lower','Video Poker','Baccarat']);
function chalTrack(gid,bet,mult){const c=chals();if(!c.games.includes(gid))c.games.push(gid);
  c.list.forEach(x=>{const d=CHAL.find(k=>k[0]===x.id);if(!d)return;
    if(x.id==='bets'||x.id==='bets60')x.p++;else if(x.id==='wins'&&mult>1)x.p++;else if(x.id==='big5'&&mult>=5)x.p++;else if(x.id==='games')x.p=c.games.length;
    else if(x.id==='wag')x.p+=bet;else if(x.id==='big2x'&&mult>=2)x.p++;else if(x.id==='cards'&&mult>1&&CARDG.has(gid))x.p++;x.p=Math.min(x.p,d[2])})}
st.fav=st.fav||[];
const CATS=[['all','All'],['fav','★ Favourites'],['orig','Originals'],['cards','Cards & table'],['slots','Slots & wheels'],['lotto','Lottery & cases']];
const CATOF={slots:'slots',cases:'lotto',plinko:'orig',coin:'orig',hilo:'cards',wheel:'slots',mines:'orig',towers:'orig',crash:'orig',dice:'orig',bj:'cards',roul:'cards',keno:'lotto'};
let lcat='all',lq='';

/* ---------- styles ---------- */
const css=`#sino *{box-sizing:border-box}
.sn-wrap{width:100%;max-width:560px;height:100%;display:flex;flex-direction:column;align-items:center}
.sn-wrap .head h2{font-size:clamp(22px,6.5vw,30px)}
.sn-bal{gap:8px;padding:5px 6px 5px 12px}.sn-bal [data-bal]{display:inline-flex;align-items:center;line-height:1}.sn-bal [data-bal] .wt{vertical-align:0}
.sn-bal button{width:30px;height:30px;border-radius:50%;background:var(--btn);color:var(--btnI);font:400 18px/1 "Archivo Black";box-shadow:0 3px 0 var(--btnE)}
.wt{--s:1.15em;display:inline-grid;font-size:inherit;margin-right:5px;vertical-align:-.2em;box-shadow:inset 0 -2px 0 var(--tedge),0 1px 0 rgba(0,0,0,.2)}.wt::after{display:none}
.wt b{font:400 .62em/1 "Archivo Black";color:var(--tink)}
.sn-scroll{width:100%;flex:1;overflow-y:auto;overscroll-behavior:contain;padding-bottom:24px;scrollbar-width:thin}
.sn-lobby .mode .t{--s:52px;font-size:22px}
.sn-h{font:800 15px Archivo;margin:18px 2px 8px;opacity:.85}
.sn-hist .row{min-height:46px;font-size:14px}.sn-hist .row b{font:400 15px "Archivo Black";font-variant-numeric:tabular-nums}
.sn-hist .w{color:var(--card)}.sn-hist .l{color:var(--bad)}
.sn-note{font-size:13px;opacity:.7;text-align:center;margin:16px 6px 0;line-height:1.4}
.sn-game{display:flex;flex-direction:column;gap:12px;width:100%}
.sn-stage{order:-1;background:rgba(0,0,0,.16);border-radius:18px;padding:16px;min-height:260px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;position:relative;overflow:hidden}
.sn-ctl{background:rgba(255,255,255,.08);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px}
.sn-ctl .big{margin:4px 0 6px;min-height:52px;font-size:19px}.sn-ctl .big:disabled{opacity:.5;cursor:default;transform:none}
.sn-ctl .big.alt{background:linear-gradient(rgba(255,255,255,.2),rgba(255,255,255,.1));color:var(--ink);text-shadow:none;box-shadow:0 6px 0 rgba(0,0,0,.22)}
.sn-bet label,.sn-lab{font:800 13px Archivo;opacity:.8}
.sn-betin{display:flex;align-items:center;gap:6px;background:rgba(0,0,0,.22);border-radius:14px;padding:5px 5px 5px 12px;margin-top:5px}
.sn-betin input{flex:1;min-width:0;background:none;border:0;color:var(--ink);font:400 18px "Archivo Black";outline:0}
.sn-betin button{min-height:38px;padding:0 11px;border-radius:10px;background:rgba(255,255,255,.13);font-weight:800;font-size:14px}
.sn-seg{display:flex;gap:6px;flex-wrap:wrap}.sn-seg button{flex:1;min-height:42px;border-radius:12px;background:rgba(255,255,255,.1);font-weight:800;font-size:14px;padding:0 8px}.sn-seg button.on{background:var(--card);color:#14201f}
.sn-info{display:flex;justify-content:space-between;gap:10px;font-size:14px;font-weight:700;opacity:.9;text-align:center}
.sn-big{font:400 44px/1 "Archivo Black";font-variant-numeric:tabular-nums}
.sn-flash{position:fixed;left:50%;top:18%;transform:translateX(-50%);display:flex;align-items:center;padding:10px 18px;border-radius:16px;background:var(--card);color:#14201f;font:400 24px "Archivo Black";z-index:50;animation:snf 1.4s ease forwards;pointer-events:none;box-shadow:0 6px 0 rgba(0,0,0,.2)}
.sn-flash.big{font-size:34px;background:#ffd76a;color:#3a2600}
@keyframes snf{0%{opacity:0;transform:translate(-50%,14px) scale(.9)}15%{opacity:1;transform:translate(-50%,0) scale(1.04)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-20px)}}
.sn-reels{display:flex;gap:8px;padding:12px;border-radius:18px;background:var(--slot);box-shadow:inset 0 4px 10px rgba(0,0,0,.35)}
.sn-reel{display:flex;flex-direction:column;gap:8px}.sn-sym{--s:68px}
.sn-sym.hit{outline:4px solid var(--card);outline-offset:2px;animation:snp .6s ease infinite alternate}@keyframes snp{to{transform:translateY(-3px)}}
.sn-paytab{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:100%}.sn-paytab div{background:rgba(0,0,0,.16);border-radius:12px;padding:8px 4px;text-align:center;font:400 14px "Archivo Black"}
.sn-paytab .t{--s:20px;font-size:12px;display:inline-grid;margin:0 1px}
.sn-cases{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}.sn-case{padding:12px 6px;border-radius:16px;background:rgba(255,255,255,.1);border:2px solid transparent;text-align:center;font-weight:800;font-size:14px}
.sn-case.on{border-color:var(--card);background:rgba(255,255,255,.16)}.sn-case .ic{font-size:32px;display:block}
.sn-strip{width:100%;height:124px;overflow:hidden;position:relative;border-radius:14px;background:var(--slot);box-shadow:inset 0 4px 10px rgba(0,0,0,.35)}.sn-strip::after{content:"";position:absolute;left:50%;top:6px;bottom:6px;width:4px;margin-left:-2px;border-radius:4px;background:var(--card)}
.sn-track{display:flex;gap:6px;position:absolute;left:0;top:12px;will-change:transform}
.sn-item{width:94px;height:100px;flex:none;border-radius:14px;background:rgba(255,255,255,.1);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:11px;font-weight:800;border-bottom:4px solid var(--r);text-align:center;padding:4px}
.sn-item .ic{font-size:32px}.sn-odds{display:flex;flex-wrap:wrap;gap:6px;width:100%}.sn-odds div{flex:1 1 30%;font-size:12px;padding:6px 8px;border-radius:10px;background:rgba(0,0,0,.16);border-left:4px solid var(--r);font-weight:700}
.sn-coin{width:140px;height:140px;position:relative;transform-style:preserve-3d;transition:transform 1.6s cubic-bezier(.2,.7,.2,1)}
.sn-coin div{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font:400 60px "Archivo Black";backface-visibility:hidden;box-shadow:inset 0 -8px 0 rgba(0,0,0,.18),inset 0 0 0 6px rgba(255,255,255,.25),0 8px 0 rgba(0,0,0,.2)}
.sn-coin .h{background:#f5c542;color:#6a4a00}.sn-coin .t{background:var(--card);color:#14201f;transform:rotateY(180deg)}
.sn-pcard{width:110px;height:154px;border-radius:14px;background:#fbf7ee;color:#1d1b3a;display:flex;flex-direction:column;justify-content:space-between;padding:10px;font:400 28px "Archivo Black";box-shadow:0 6px 0 rgba(0,0,0,.2)}
.sn-pcard.r{color:#d23c3c}.sn-pcard .mid{font-size:50px;text-align:center}.sn-pcard .bt{transform:rotate(180deg)}
.sn-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.sn-mini{width:44px;height:62px;border-radius:9px;background:#fbf7ee;color:#1d1b3a;display:grid;place-items:center;font:400 16px "Archivo Black";box-shadow:0 3px 0 rgba(0,0,0,.2)}.sn-mini.r{color:#d23c3c}.sn-mini.back{background:var(--btn);box-shadow:inset 0 0 0 4px rgba(255,255,255,.35),0 3px 0 rgba(0,0,0,.2);color:transparent}
.sn-mines{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:min(100%,360px)}
.sn-tile{aspect-ratio:1;border-radius:12px;background:var(--slot);box-shadow:inset 0 3px 6px rgba(0,0,0,.4);font-size:26px;display:grid;place-items:center;transition:transform .1s}
.sn-tile:not(:disabled):hover{background:color-mix(in srgb,var(--slot),#fff 12%)}.sn-tile.gem{background:var(--card);box-shadow:inset 0 -4px 0 rgba(0,0,0,.15)}.sn-tile.boom{background:var(--bad);box-shadow:inset 0 -4px 0 rgba(0,0,0,.2)}
.sn-tile.dim{opacity:.45}
.sn-tower{display:flex;flex-direction:column-reverse;gap:6px;width:min(100%,380px)}.sn-trow{display:flex;gap:6px;align-items:center}.sn-trow .m{width:58px;font:400 12px "Archivo Black";opacity:.75;text-align:right}
.sn-trow .sn-tile{flex:1;aspect-ratio:auto;height:40px;font-size:20px}.sn-trow.act .sn-tile:not(.gem):not(.boom){box-shadow:inset 0 3px 6px rgba(0,0,0,.4),0 0 0 3px var(--card)}
.sn-range{width:100%;accent-color:var(--card)}
.sn-dice{width:100%;height:16px;border-radius:99px;position:relative;background:linear-gradient(90deg,var(--bad) var(--a),var(--card) var(--a))}.sn-dice.under{background:linear-gradient(90deg,var(--card) var(--a),var(--bad) var(--a))}
.sn-dice i{position:absolute;top:-34px;transform:translateX(-50%);background:#fbf7ee;color:#1d1b3a;font:400 13px "Archivo Black";padding:5px 8px;border-radius:9px;font-style:normal;transition:left .5s cubic-bezier(.2,.8,.2,1)}
.sn-rgrid{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;width:100%}.sn-rgrid button{min-height:34px;border-radius:7px;font:400 12px "Archivo Black";color:#fff}
.sn-rgrid .red{background:#c43d4c}.sn-rgrid .blk{background:#26232f}.sn-rgrid .grn{background:#2f8a4c;grid-column:span 12}.sn-rgrid button.on{outline:3px solid #ffd76a;outline-offset:-2px}
.sn-rball{width:110px;height:110px;border-radius:50%;display:grid;place-items:center;font:400 46px "Archivo Black";color:#fff;box-shadow:inset 0 -8px 0 rgba(0,0,0,.2),0 6px 0 rgba(0,0,0,.2)}
canvas.sn-cv{width:100%;max-width:520px;display:block}
.sn-faucet{display:flex;flex-direction:column;gap:10px;align-items:center;text-align:center}.sn-faucet .scr{display:flex;gap:5px;justify-content:center;flex-wrap:wrap}.sn-faucet .scr .t{--s:40px}
.sn-faucet input{width:100%;min-height:50px;padding:0 12px;border-radius:14px;border:0;background:rgba(0,0,0,.12);color:inherit;font:400 20px "Archivo Black";text-align:center;text-transform:uppercase}
.sn-faucet .big{margin:0}
.sn-vip{display:flex;gap:14px;align-items:center;padding:14px 16px;border-radius:18px;background:rgba(255,255,255,.1);margin-bottom:10px}.sn-vip>.t{--s:48px;font-size:22px;flex:none}.sn-vip>div{flex:1;min-width:0}.sn-vip b{font:400 18px "Archivo Black"}.sn-vip small{display:block;font-size:12.5px;opacity:.75;margin-top:4px}
.sn-bar{height:8px;border-radius:99px;background:rgba(0,0,0,.22);overflow:hidden;margin-top:6px}.sn-bar i{display:block;height:100%;background:var(--card);border-radius:99px}
.sn-quick{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sn-quick .big{min-height:64px;font-size:16px;line-height:1.15;margin-bottom:6px;display:flex;flex-direction:column;align-items:center;justify-content:center}.sn-quick .big small{font:700 12px Archivo;opacity:.75;margin-top:3px}.sn-quick .big:disabled{opacity:.6;cursor:default}
.sn-ch .row{min-height:64px;padding:8px 0}.sn-ch span{font-weight:700;font-size:14px}.sn-ch small{font-size:12px;opacity:.65}.sn-ch .w{color:var(--card);font-size:13px}
.sn-claim{min-height:38px;padding:0 12px;border-radius:11px;background:var(--btn);color:var(--btnI);box-shadow:0 3px 0 var(--btnE);font:400 14px "Archivo Black";white-space:nowrap;display:flex;align-items:center}.sn-claim:disabled{opacity:.4;box-shadow:none}
.sn-cats{display:flex;gap:6px;overflow-x:auto;margin:18px 0 10px;scrollbar-width:none}.sn-cats button{flex:none;min-height:40px;padding:0 13px;border-radius:12px;background:rgba(255,255,255,.1);font-weight:800;font-size:14px}.sn-cats button[aria-selected=true]{background:var(--card);color:#14201f}
.sn-search{width:100%;min-height:44px;border-radius:12px;border:0;background:rgba(0,0,0,.2);color:var(--ink);padding:0 14px;font:700 15px Archivo;margin-bottom:12px;outline:0}
.sn-lobby .mode{position:relative}.sn-lobby .mode[hidden]{display:none}.sn-fav{margin-left:auto;font-size:22px;opacity:.3;padding:6px;line-height:1;flex:none}.sn-fav.on{opacity:1;color:#ffd76a}.sn-fav:hover{opacity:.8}
.sn-chip{padding:4px 9px;border-radius:99px;background:rgba(0,0,0,.25);font:400 12px "Archivo Black"}.sn-chip.w{background:var(--card);color:#14201f}
.sn-vpt{display:grid;grid-template-columns:1fr 1fr;gap:3px 12px;font-size:12.5px}.sn-vpt div{display:flex;justify-content:space-between;padding:3px 8px;border-radius:7px}.sn-vpt div.on{background:var(--card);color:#14201f}.sn-vpt b{font-family:"Archivo Black";font-weight:400}
.sn-vcard{width:clamp(54px,16vw,84px);aspect-ratio:5/7;border-radius:11px;background:#fbf7ee;color:#1d1b3a;display:flex;flex-direction:column;align-items:center;justify-content:center;font:400 clamp(18px,5vw,28px) "Archivo Black";box-shadow:0 4px 0 rgba(0,0,0,.25);position:relative;transition:transform .15s}
.sn-vcard.r{color:#d23c3c}.sn-vcard span{font-size:.9em}.sn-vcard.back{background:var(--btn)}.sn-vcard.hold{transform:translateY(-10px);outline:3px solid var(--card)}.sn-vcard em{position:absolute;bottom:-22px;font:400 11px "Archivo Black";color:var(--card);font-style:normal}
.sn-bac{display:grid;grid-template-columns:1fr 1fr;gap:14px;width:100%;text-align:center}.sn-bac .sn-row{min-height:66px;margin-top:6px}
.sn-scr{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:min(100%,300px);touch-action:none}.sn-sc{aspect-ratio:1;border-radius:14px;background:repeating-linear-gradient(45deg,#b9b4c8 0 6px,#a9a3bb 6px 12px);font:400 30px "Archivo Black";color:#5e5873;display:grid;place-items:center;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.sn-sc.off{background:var(--slot);box-shadow:inset 0 3px 6px rgba(0,0,0,.4)}.sn-sc .t{--s:62%;font-size:26px}.sn-sc.hit{outline:4px solid var(--card)}
.sn-track2{width:100%;display:flex;flex-direction:column;gap:6px}.sn-track2 .lane{position:relative;height:46px;border-radius:12px;background:var(--slot);box-shadow:inset 0 3px 6px rgba(0,0,0,.35)}.sn-track2 .lane::after{content:"";position:absolute;right:8px;top:6px;bottom:6px;width:4px;background:repeating-linear-gradient(#fff 0 5px,#000 5px 10px);opacity:.5}
.sn-track2 .t{--s:38px;font-size:18px;position:absolute;top:4px;left:0;transition:left .05s linear}.sn-track2 .t.me{outline:3px solid var(--card);outline-offset:1px}
.sn-balloon{--z:1;width:110px;height:130px;position:relative;transform:scale(var(--z));transform-origin:50% 100%;transition:transform .15s}.sn-balloon span{position:absolute;inset:0;border-radius:50% 50% 48% 48%;background:radial-gradient(circle at 35% 30%,#fff8,transparent 30%),var(--coral);box-shadow:inset -8px -10px 0 rgba(0,0,0,.15)}
.sn-balloon::after{content:"";position:absolute;left:50%;bottom:-14px;border:8px solid transparent;border-top-color:var(--coral);transform:translateX(-50%)}.sn-balloon.pop span{animation:snpop .35s forwards}.sn-balloon.pop::after{opacity:0}@keyframes snpop{50%{transform:scale(1.3)}to{transform:scale(0);opacity:0}}
.sn-rps button{min-height:74px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}.sn-rps span{font-size:30px}.sn-hand{font-size:72px;line-height:1}`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);

/* ---------- games ---------- */
const G={};
const TC=()=>{const cs=getComputedStyle(document.documentElement),v=k=>cs.getPropertyValue(k).trim();return {card:v('--card')||'#bfe3dc',btn:v('--btn')||'#aeadf2',slot:v('--slot')||'#272036',coral:v('--coral')||'#ff6a4d',bad:v('--bad')||'#ff8f84',ink:v('--ink')||'#f6efe1'}};
const BADGE={slots:'SL',cases:'CA',plinko:'PL',coin:'CF',hilo:'HL',wheel:'FW',mines:'MI',towers:'TW',crash:'CR',dice:'DI',bj:'BJ',roul:'RO',keno:'KE',limbo:'LI',vpoker:'VP',bacc:'BA',scratch:'SC',race:'LR',pump:'BP',rps:'RP'};
const COL={slots:['#7c3aed','#db2777'],cases:['#ea580c','#b45309'],plinko:['#0891b2','#2563eb'],coin:['#ca8a04','#a16207'],hilo:['#be123c','#7f1d1d'],wheel:['#9333ea','#4f46e5'],
  mines:['#15803d','#065f46'],towers:['#0f766e','#1e3a8a'],crash:['#dc2626','#9a3412'],dice:['#4338ca','#1e40af'],bj:['#166534','#14532d'],roul:['#991b1b','#1f2937'],keno:['#c026d3','#6d28d9'],word:['#0d9488','#0369a1']};

// SLOTS: 3 reels x 3 rows, 5 lines
G.slots={name:'Letter Slots',ic:'🎰',d:'Line up three letters. W W W pays 330×.',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('slots',10)}<button class="big" data-play>Spin</button><div class="sn-lab">3 in a line pays (per line = bet ÷ 5)</div><div class="sn-paytab">${SL.map(s=>`<div>${[0,1,2].map(()=>`<i class="t">${s[0]}</i>`).join('')}<br>${s[1]}×</div>`).join('')}<div><i class="t">E</i><i class="t">E</i> ·<br>2.2×</div></div></div>
   <div class="sn-stage"><div class="sn-reels">${[0,1,2].map(r=>`<div class="sn-reel" data-reel="${r}">${[0,1,2].map(()=>`<div class="sn-sym t">${pick(SL)[0]}</div>`).join('')}</div>`).join('')}</div><div class="sn-info" style="gap:18px"><span data-msg>Good luck!</span></div></div></div>`,
  init(el){let busy=false;el.querySelector('[data-play]').onclick=()=>{if(busy)return;const bet=getBet(el);if(!take(bet))return;busy=true;snd('tap');
    const grid=[0,1,2].map(()=>[0,1,2].map(()=>slotSym()));const reels=[...el.querySelectorAll('[data-reel]')];el.querySelectorAll('.hit').forEach(x=>x.classList.remove('hit'));
    reels.forEach((r,i)=>{const cells=[...r.children];const iv=setInterval(()=>cells.forEach(c=>c.textContent=pick(SL)[0]),60);
      setTimeout(()=>{clearInterval(iv);cells.forEach((c,k)=>c.textContent=grid[i][k][0]);snd('tap');if(i===2)done()},600+i*380)});
    function done(){const {mult,hits}=slotEval(grid);hits.forEach(([c,r])=>reels[c].children[r].classList.add('hit'));pay('Slots',bet,mult);
      el.querySelector('[data-msg]').textContent=mult>0?`Won ${fx(mult)}!`:'No win';busy=false}}}};
const SL=[['E',9,30],['S',13,24],['R',22,18],['K',44,12],['Q',110,7],['W',330,3.4]];
const slotSym=()=>{const tot=SL.reduce((a,s)=>a+s[2],0);let r=rnd()*tot;for(const s of SL){if((r-=s[2])<0)return s}return SL[0]};
const LINES=[[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]];
function slotEval(g){let m=0;const hits=[];LINES.forEach(L=>{const a=g[0][L[0]][0],b=g[1][L[1]][0],c=g[2][L[2]][0];
  if(a===b&&b===c){m+=SL.find(s=>s[0]===a)[1]/5;hits.push([0,L[0]],[1,L[1]],[2,L[2]])}else if(a==='E'&&b==='E'){m+=2.2/5;hits.push([0,L[0]],[1,L[1]])}});return {mult:m,hits}}

// CASES
const CASES=[{n:'Starter Case',ic:'📦',p:50,items:[['Paper Clip','📎',.2,40],['Pencil','✏️',.5,26],['Bookmark','🔖',1,16],['Thesaurus','📗',1.8,10],['Golden Pen','🖋️',4,5.4],['Crystal Quill','🪶',12,2.2],['Diamond Dictionary','💎',40,.4]]},
 {n:'Scholar Case',ic:'🎁',p:250,items:[['Rubber Stamp','🔏',.25,38],['Ink Bottle','🧴',.6,26],['Atlas','🗺️',1.1,17],['Gold Medal','🥇',2,11],['Trophy','🏆',5,5.4],['Crown','👑',15,2.2],['Rocket Novel','🚀',60,.4]]},
 {n:'Legend Case',ic:'💼',p:1000,items:[['Dust','🌫️',.1,42],['Coin Pouch','👛',.5,24],['Treasure Map','🧭',1.2,16],['Dragon Egg','🥚',2.5,10],['Phoenix Feather','🔥',6,5.3],['Golden Alphabet','🌟',20,2.3],['The Final Word','🐉',100,.4]]}];
// scale every case to about a 95% return, keeping the items' relative values
CASES.forEach(c=>{const t=c.items.reduce((a,x)=>a+x[3],0),ev=c.items.reduce((a,x)=>a+x[2]*x[3],0)/t;c.items.forEach(x=>x[2]=Math.round(x[2]*.95/ev*100)/100)});
const RAR=['#c9c4b8','#9fe0b0','#8fc8f0','#b9a5f5','#f5a5d0','#ffb13b','#ffd76a'];
G.cases={name:'Cases',ic:'📦',d:'Open a case, win an item',
  ui:()=>`<div class="sn-game"><div class="sn-ctl"><div class="sn-lab">Pick a case</div><div class="sn-cases">${CASES.map((c,i)=>`<button class="sn-case ${i?'':'on'}" data-case="${i}"><span class="ic">${c.ic}</span>${c.n.split(' ')[0]}<br>${TOK}${c.p}</button>`).join('')}</div>
   <button class="big" data-play>Open for ${TOK}<span data-cp>${CASES[0].p}</span></button><div class="sn-lab">Inside</div><div class="sn-odds" data-odds></div></div>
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
   <div class="sn-lab">Rows</div><div class="sn-seg" data-rows>${[8,12,16].map(r=>`<button data-v="${r}" class="${r===12?'on':''}">${r}</button>`).join('')}</div><button class="big" data-play>Drop ball</button></div>
   <div class="sn-stage"><canvas class="sn-cv" width="520" height="460"></canvas></div></div>`,
  init(el){let risk='med',rows=12;const cv=el.querySelector('canvas'),c=cv.getContext('2d'),balls=[];let raf=0,hl={};
    const seg=(sel,f)=>el.querySelector(sel).onclick=e=>{const b=e.target.closest('[data-v]');if(!b||balls.length)return;el.querySelectorAll(sel+' button').forEach(x=>x.classList.toggle('on',x===b));f(b.dataset.v);snd('tap');draw()};
    seg('[data-risk]',v=>risk=v);seg('[data-rows]',v=>rows=+v);
    const geo=()=>{const W=520,top=30,gap=(W-40)/(rows+2),dy=(460-110)/rows;return {W,top,gap,dy}};
    const pegXY=(r,i)=>{const {W,top,gap,dy}=geo();return [W/2+(i-r/2)*gap,top+r*dy]};
    const binCol=m=>m>=10?TC().coral:m>=3?'#ffb13b':m>=1.2?'#ffd76a':m>=1?TC().card:TC().btn;
    function draw(){const M=plinkoMults(rows,risk),{W,gap,dy,top}=geo();c.clearRect(0,0,520,460);c.fillStyle=TC().ink;
      for(let r=1;r<=rows;r++)for(let i=0;i<=r;i++){const [x,y]=pegXY(r,i);c.beginPath();c.arc(x,y,3.2,0,7);c.fill()}
      const by=top+rows*dy+18;M.forEach((m,k)=>{const x=W/2+(k-rows/2)*gap,w=gap-3;const h=hl[k]&&performance.now()-hl[k]<300?6:0;c.fillStyle=binCol(m);c.beginPath();c.roundRect(x-w/2,by+h,w,28,6);c.fill();
        c.fillStyle='#1d1b3a';c.font=`900 ${rows>12?9:11}px Archivo`;c.textAlign='center';c.textBaseline='middle';c.fillText(m+'×',x,by+14+h)});
      balls.forEach(b=>{c.fillStyle=TC().coral;c.beginPath();c.arc(b.x,b.y,7,0,7);c.fill();c.fillStyle='#ffffff88';c.beginPath();c.arc(b.x-2,b.y-2,2.5,0,7);c.fill()})}
    function tick(){const now=performance.now();for(let i=balls.length-1;i>=0;i--){const b=balls[i],t=(now-b.t0)/150,s=Math.floor(t),f=t-s;
        if(s>=b.path.length){const k=b.path.reduce((a,v)=>a+v,0);hl[k]=now;pay('Plinko',b.bet,plinkoMults(b.rows,b.risk)[k]);balls.splice(i,1);continue}
        let col=0;for(let j=0;j<s;j++)col+=b.path[j];const [x0,y0]=s===0?[pegXY(0,0)[0],geo().top-14]:pegXY(s,col),[x1,y1]=pegXY(s+1,col+b.path[s]);
        b.x=x0+(x1-x0)*f;b.y=y0+(y1-y0)*f-Math.sin(f*Math.PI)*10}
      draw();raf=balls.length||Object.values(hl).some(t=>now-t<300)?requestAnimationFrame(tick):0}
    el.querySelector('[data-play]').onclick=()=>{const bet=getBet(el);if(!take(bet))return;snd('tap');balls.push({bet,rows,risk,t0:performance.now(),path:Array.from({length:rows},()=>ri(2)),x:260,y:10});if(!raf)raf=requestAnimationFrame(tick)};
    draw();return ()=>cancelAnimationFrame(raf)}};

// COINFLIP
G.coin={name:'Coinflip',ic:'🪙',d:'Heads or tails, 1.96×',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('coin',25)}<div class="sn-lab">Call it</div><div class="sn-seg" data-side><button data-v="H" class="on">Heads (W)</button><button data-v="T">Tails (R)</button></div><button class="big" data-play>Flip</button><div class="sn-info"><span>Payout</span><b>1.96×</b></div></div>
   <div class="sn-stage" style="perspective:800px"><div class="sn-coin" data-coin><div class="h">W</div><div class="t">R</div></div><div class="sn-info"><span data-msg>Heads is W, tails is R.</span></div></div></div>`,
  init(el){let side='H',busy=false,rot=0;el.querySelector('[data-side]').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;side=b.dataset.v;el.querySelectorAll('[data-side] button').forEach(x=>x.classList.toggle('on',x===b));snd('tap')};
    el.querySelector('[data-play]').onclick=()=>{if(busy)return;const bet=getBet(el);if(!take(bet))return;busy=true;const r=rnd()<.5?'H':'T';rot+=1800+(r==='T'?180:0)-(rot%360);
      el.querySelector('[data-coin]').style.transform=`rotateY(${rot}deg)`;setTimeout(()=>{const win=r===side;pay('Coinflip',bet,win?1.96:0);el.querySelector('[data-msg]').textContent=(r==='H'?'Heads':'Tails')+(win?' — you win!':' — you lose');busy=false},1650)}}};

// HIGHER / LOWER
const CR=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],SU=['♠','♥','♦','♣'];
const pcard=(v,s)=>`<div class="sn-pcard ${s===1||s===2?'r':''}"><div>${CR[v-1]}${SU[s]}</div><div class="mid">${SU[s]}</div><div class="bt">${CR[v-1]}${SU[s]}</div></div>`;
G.hilo={name:'Higher Lower',ic:'🃏',d:'Guess the next card, cash out',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('hilo',10)}<button class="big" data-play>Start</button><div class="sn-row" style="flex-wrap:nowrap"><button class="big alt" data-g="hi" style="flex:1" disabled>Higher or same<br><small data-mh></small></button><button class="big alt" data-g="lo" style="flex:1" disabled>Lower or same<br><small data-ml></small></button></div>
   <button class="big" data-cash disabled>Cash out</button><button data-skip class="back" disabled>Skip card</button></div>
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
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('wheel',10)}<div class="sn-lab">Risk</div><div class="sn-seg" data-risk><button data-v="low" class="on">Low</button><button data-v="med">Medium</button><button data-v="high">High</button></div><button class="big" data-play>Spin</button><div class="sn-odds" data-odds></div></div>
   <div class="sn-stage"><canvas class="sn-cv" width="440" height="440" style="max-width:380px"></canvas><div class="sn-info"><span data-msg>Spin the wheel!</span></div></div></div>`,
  init(el){let risk='low',ang=0,busy=false;const cv=el.querySelector('canvas'),c=cv.getContext('2d');
    const col=m=>m===0?TC().slot:m<1.4?TC().card:m<1.8?TC().btn:m<2.5?'#ffd76a':m<4?'#ffb13b':TC().coral;
    const odds=()=>{const S=WH[risk],u=[...new Set(S)].sort((a,b)=>a-b);el.querySelector('[data-odds]').innerHTML=u.map(m=>`<div style="--r:${col(m)}">${fx(m)} · ${(S.filter(x=>x===m).length/S.length*100).toFixed(0)}%</div>`).join('')};
    function draw(){const S=WH[risk],n=S.length;c.clearRect(0,0,440,440);c.save();c.translate(220,220);c.rotate(ang);
      for(let i=0;i<n;i++){const a0=i/n*Math.PI*2-Math.PI/2-Math.PI/n,a1=a0+Math.PI*2/n;c.fillStyle=col(S[i]);c.beginPath();c.moveTo(0,0);c.arc(0,0,200,a0,a1);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;c.stroke();
        c.save();c.rotate((a0+a1)/2);c.fillStyle=S[i]?'#1d1b3a':'#fff8';c.font='15px "Archivo Black"';c.textAlign='right';c.textBaseline='middle';c.fillText(S[i]?S[i]+'×':'0',188,0);c.restore()}
      c.restore();c.fillStyle=TC().slot;c.beginPath();c.arc(220,220,44,0,7);c.fill();c.fillStyle=TC().card;c.font='26px "Archivo Black"';c.textAlign='center';c.textBaseline='middle';c.fillText('W',220,221);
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
   <button class="big" data-play>Start</button><button class="big alt" data-cash disabled>Cash out</button></div>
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
   <button class="big" data-play>Start</button><button class="big alt" data-cash disabled>Cash out</button></div><div class="sn-stage"><div class="sn-tower" data-tw></div></div></div>`,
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
   <button class="big" data-play>Launch</button><button class="big alt" data-cash disabled>Cash out</button><div class="sn-lab">Recent crashes</div><div class="sn-row" data-recent style="justify-content:flex-start"></div></div>
   <div class="sn-stage"><canvas class="sn-cv" width="520" height="320"></canvas><div class="sn-big" data-mult style="position:absolute;top:40%">1.00×</div></div></div>`,
  init(el){const q=k=>el.querySelector(k),cv=el.querySelector('canvas'),c=cv.getContext('2d');let on=false,raf=0,bet=0,cp=1,t0=0,cashed=false,pts=[];const recent=[];
    const mOf=t=>Math.exp(.11*t);
    function draw(m,dead){c.clearRect(0,0,520,320);c.strokeStyle='#ffffff14';for(let i=1;i<5;i++){c.beginPath();c.moveTo(0,i*64);c.lineTo(520,i*64);c.stroke()}
      if(pts.length>1){const tm=Math.max(8,pts[pts.length-1][0]),mm=Math.max(2,m);c.strokeStyle=dead?TC().bad:TC().card;c.lineWidth=4;c.beginPath();
        pts.forEach(([t,v],i)=>{const x=20+t/tm*480,y=300-(v-1)/(mm-1)*260;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();const [t,v]=pts[pts.length-1];c.font='28px serif';c.fillText(dead?'💥':'🚀',20+t/tm*480-14,300-(v-1)/(mm-1)*260)}}
    draw(1);
    const fin=()=>{on=false;cancelAnimationFrame(raf);q('[data-play]').disabled=false;q('[data-cash]').disabled=true;recent.unshift(cp);recent.length=Math.min(8,recent.length);
      q('[data-recent]').innerHTML=recent.map(v=>`<span style="padding:4px 8px;border-radius:8px;font-weight:900;font-size:12px;background:${v>=2?'var(--card)':'var(--bad)'};color:#14201f">${v.toFixed(2)}×</span>`).join('')};
    const cash=m=>{if(!on||cashed)return;cashed=true;pay('Crash',bet,m);q('[data-cash]').disabled=true;q('[data-cash]').textContent=`Cashed ${fx(m)}`};
    q('[data-play]').onclick=()=>{bet=getBet(el);if(!take(bet))return;const u=rnd();cp=Math.max(1,Math.floor(97/(1-u)/100*100)/100);if(u<.03)cp=1;
      on=true;cashed=false;pts=[];t0=performance.now();q('[data-play]').disabled=true;q('[data-cash]').disabled=false;q('[data-cash]').textContent='Cash out';snd('tap');
      const auto=+q('[data-auto]').value||0;
      const step=now=>{const t=(now-t0)/1000,m=mOf(t);if(m>=cp){pts.push([Math.log(cp)/.11,cp]);draw(cp,true);q('[data-mult]').innerHTML=`<span style="color:var(--bad)">Crashed ${cp.toFixed(2)}×</span>`;if(!cashed)pay('Crash',bet,0);fin();return}
        pts.push([t,m]);draw(m);q('[data-mult]').textContent=m.toFixed(2)+'×';if(!cashed)q('[data-cash]').textContent=`Cash out ${fmt(bet*m)}`;if(auto>1&&m>=auto)cash(auto);raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
    q('[data-cash]').onclick=()=>{if(on)cash(Math.floor(mOf((performance.now()-t0)/1000)*100)/100)};return ()=>cancelAnimationFrame(raf)}};

// DICE
G.dice={name:'Dice',ic:'🎲',d:'Roll over or under your target',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('dice',10)}<div class="sn-seg" data-mode><button data-v="over" class="on">Roll over</button><button data-v="under">Roll under</button></div>
   <div class="sn-lab">Target</div><input type="range" class="sn-range" min="2" max="98" value="50" data-tg><div class="sn-info"><span>Chance <b data-ch></b></span><span>Payout <b data-px></b></span></div><button class="big" data-play>Roll</button></div>
   <div class="sn-stage"><div class="sn-big" data-roll>50.00</div><div style="width:100%;padding:40px 10px 0"><div class="sn-dice" data-bar><i data-pin style="left:50%">50</i></div></div></div></div>`,
  init(el){let mode='over',tg=50;const q=k=>el.querySelector(k);
    const ch=()=>mode==='over'?(100-tg)/100:tg/100,upd=()=>{q('[data-ch]').textContent=(ch()*100).toFixed(0)+'%';q('[data-px]').textContent=fx(.99/ch());const b=q('[data-bar]');b.style.setProperty('--a',tg+'%');b.classList.toggle('under',mode==='under')};
    upd();q('[data-tg]').oninput=e=>{tg=+e.target.value;upd()};q('[data-mode]').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;mode=b.dataset.v;el.querySelectorAll('[data-mode] button').forEach(x=>x.classList.toggle('on',x===b));upd();snd('tap')};
    q('[data-play]').onclick=()=>{const bet=getBet(el);if(!take(bet))return;const r=Math.floor(rnd()*10000)/100,win=mode==='over'?r>tg:r<tg;
      q('[data-roll]').textContent=r.toFixed(2);q('[data-roll]').style.color=win?'var(--card)':'var(--bad)';q('[data-pin]').style.left=r+'%';q('[data-pin]').textContent=r.toFixed(2);pay('Dice',bet,win?.99/ch():0)}}};

// BLACKJACK
G.bj={name:'Blackjack',ic:'♠️',d:'Beat the dealer to 21',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('bj',20)}<button class="big" data-play>Deal</button><div class="sn-row" style="flex-wrap:nowrap"><button class="big alt" data-a="hit" style="flex:1" disabled>Hit</button><button class="big alt" data-a="stand" style="flex:1" disabled>Stand</button></div><button class="big alt" data-a="dbl" disabled>Double</button>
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
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('roul',10)}<div class="sn-lab">Your bet: <b data-sel>Red (2×)</b></div><div class="sn-seg" data-quick style="flex-wrap:wrap">${[['red','Red'],['black','Black'],['odd','Odd'],['even','Even'],['low','1–18'],['high','19–36']].map(([k,n])=>`<button data-v="${k}" class="${k==='red'?'on':''}" style="flex:1 1 30%">${n}</button>`).join('')}</div><button class="big" data-play>Spin</button></div>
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
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('keno',10)}<div class="sn-lab">Pick 1–6 letters</div><div class="sn-odds" data-pays></div><div class="sn-row"><button class="back" data-clear>Clear</button><button class="back" data-rand>Random</button></div><button class="big" data-play>Draw</button></div>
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

// LIMBO: the result is 0.99/(1-u), so the chance to reach a target t is 0.99/t
const limboRoll=()=>Math.max(1,Math.floor(99/(100*(1-rnd()))*100)/100);
G.limbo={name:'Limbo',ic:'🎈',d:'Pick a target multiplier. Beat it to win.',cat:'orig',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('limbo',10)}<div class="sn-lab">Target multiplier</div><div class="sn-betin"><input type="number" min="1.01" max="10000" step="0.01" value="2" data-tgt><span style="font-weight:800;opacity:.7;padding-right:8px">×</span></div>
   <div class="sn-info"><span>Win chance <b data-ch></b></span><span>Payout <b data-px></b></span></div><button class="big" data-play>Bet</button></div>
   <div class="sn-stage"><div class="sn-big" data-res style="font-size:64px">1.00×</div><div class="sn-info"><span data-msg>Beat your target to win.</span></div><div class="sn-row" data-last></div></div></div>`,
  init(el){const q=k=>el.querySelector(k);let busy=false,last=[];const tg=()=>Math.min(10000,Math.max(1.01,+q('[data-tgt]').value||2));
    const upd=()=>{q('[data-ch]').textContent=(99/tg()).toFixed(2)+'%';q('[data-px]').textContent=fx(tg())};upd();q('[data-tgt]').oninput=upd;
    q('[data-play]').onclick=()=>{if(busy)return;const t=tg(),bet=getBet(el);if(!take(bet))return;busy=true;const r=limboRoll(),win=r>=t,out=q('[data-res]');out.style.color='';
      const t0=performance.now(),D=650,show=Math.min(r,t*3,10000);(function a(now){const k=Math.min(1,(now-t0)/D),v=1+(show-1)*(1-Math.pow(1-k,3));out.textContent=(k<1?v:r).toFixed(2)+'×';
        if(k<1)return requestAnimationFrame(a);out.style.color=win?'var(--card)':'var(--bad)';pay('Limbo',bet,win?t:0);q('[data-msg]').textContent=win?`Beat ${fx(t)}!`:`Needed ${fx(t)}`;
        last.unshift(r);last.length=Math.min(8,last.length);q('[data-last]').innerHTML=last.map(v=>`<span class="sn-chip ${v>=2?'w':''}">${fx(v)}</span>`).join('');busy=false})(t0)}}};

// VIDEO POKER (Jacks or Better)
const VP=[['Royal Flush',800],['Straight Flush',50],['Four of a Kind',25],['Full House',9],['Flush',6],['Straight',4],['Three of a Kind',3],['Two Pair',2],['Jacks or Better',1]];
function vpEval(h){const vs=h.map(c=>c.v).sort((a,b)=>a-b),cnt={};vs.forEach(v=>cnt[v]=(cnt[v]||0)+1);const n=Object.values(cnt).sort((a,b)=>b-a);
  const fl=h.every(c=>c.s===h[0].s),uniq=new Set(vs).size===5,royal=uniq&&vs.join()==='1,10,11,12,13',str=uniq&&(vs[4]-vs[0]===4||royal);
  if(fl&&royal)return 0;if(fl&&str)return 1;if(n[0]===4)return 2;if(n[0]===3&&n[1]===2)return 3;if(fl)return 4;if(str)return 5;if(n[0]===3)return 6;if(n[0]===2&&n[1]===2)return 7;
  if(n[0]===2){const p=+Object.keys(cnt).find(k=>cnt[k]===2);if(p===1||p>=11)return 8}return -1}
const deck=()=>{const d=[];for(let s=0;s<4;s++)for(let v=1;v<=13;v++)d.push({v,s});for(let i=d.length-1;i>0;i--){const j=ri(i+1);[d[i],d[j]]=[d[j],d[i]]}return d};
G.vpoker={name:'Video Poker',ic:'🂡',d:'Jacks or Better. Hold cards, then draw.',cat:'cards',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('vpoker',10)}<button class="big" data-play>Deal</button><div class="sn-vpt">${VP.map(([n,m],i)=>`<div data-vr="${i}"><span>${n}</span><b>${m}×</b></div>`).join('')}</div></div>
   <div class="sn-stage"><div class="sn-row" data-hand>${'<div class="sn-vcard back"></div>'.repeat(5)}</div><div class="sn-info"><span data-msg>Deal, tap cards to hold, then draw.</span></div></div></div>`,
  init(el){const q=k=>el.querySelector(k);let D=null,H=[],hold=[],phase=0,bet=0;
    const card=(c,i)=>`<button class="sn-vcard ${c.s===1||c.s===2?'r':''} ${hold[i]?'hold':''}" data-ci="${i}" ${phase!==1?'disabled':''}><b>${CR[c.v-1]}</b><span>${SU[c.s]}</span>${hold[i]?'<em>HELD</em>':''}</button>`;
    const ren=()=>{q('[data-hand]').innerHTML=H.map(card).join('');q('[data-play]').textContent=phase===1?'Draw':'Deal'};
    q('[data-hand]').onclick=e=>{const b=e.target.closest('[data-ci]');if(!b||phase!==1)return;hold[+b.dataset.ci]=!hold[+b.dataset.ci];snd('tap');ren()};
    q('[data-play]').onclick=()=>{el.querySelectorAll('[data-vr]').forEach(x=>x.classList.remove('on'));
      if(phase!==1){bet=getBet(el);if(!take(bet))return;D=deck();H=D.splice(0,5);hold=[0,0,0,0,0];phase=1;snd('tap');ren();const r=vpEval(H);q('[data-msg]').textContent=r>=0?`You have ${VP[r][0]} — hold it!`:'Tap the cards you want to keep.';return}
      H=H.map((c,i)=>hold[i]?c:D.shift());phase=2;ren();const r=vpEval(H),m=r>=0?VP[r][1]:0;if(r>=0)q(`[data-vr="${r}"]`).classList.add('on');pay('Video Poker',bet,m);q('[data-msg]').textContent=r>=0?`${VP[r][0]}! ${fx(m)}`:'No win'}}};

// BACCARAT
const bv=c=>c>=10?0:c;
function baccaratDeal(){const c=()=>ri(13)+1,P=[c(),c()],B=[c(),c()],t=h=>h.reduce((a,x)=>a+bv(x),0)%10;let p3=null;
  if(t(P)<8&&t(B)<8){if(t(P)<=5){p3=c();P.push(p3)}const b=t(B);
    if(p3==null){if(b<=5)B.push(c())}else{const v=bv(p3);if(b<=2||(b===3&&v!==8)||(b===4&&v>=2&&v<=7)||(b===5&&v>=4&&v<=7)||(b===6&&v>=6&&v<=7))B.push(c())}}
  return {P,B,p:t(P),b:t(B)}}
G.bacc={name:'Baccarat',ic:'🎴',d:'Player, Banker or Tie',cat:'cards',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('bacc',20)}<div class="sn-seg" data-side><button data-v="P" class="on">Player 2×</button><button data-v="B">Banker 1.95×</button><button data-v="T">Tie 9×</button></div><button class="big" data-play>Deal</button><div class="sn-lab">A tie returns Player and Banker bets.</div></div>
   <div class="sn-stage"><div class="sn-bac"><div><div class="sn-lab">Player <b data-pv></b></div><div class="sn-row" data-ph></div></div><div><div class="sn-lab">Banker <b data-bv></b></div><div class="sn-row" data-bh></div></div></div><div class="sn-big" data-msg style="font-size:24px">Place a bet</div></div></div>`,
  init(el){const q=k=>el.querySelector(k);let side='P',busy=false;
    q('[data-side]').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;side=b.dataset.v;el.querySelectorAll('[data-side] button').forEach(x=>x.classList.toggle('on',x===b));snd('tap')};
    const mini=v=>{const s=ri(4);return `<div class="sn-mini ${s===1||s===2?'r':''}">${CR[v-1]}${SU[s]}</div>`};
    q('[data-play]').onclick=()=>{if(busy)return;const bet=getBet(el);if(!take(bet))return;busy=true;const r=baccaratDeal();q('[data-ph]').innerHTML='';q('[data-bh]').innerHTML='';q('[data-pv]').textContent='';q('[data-bv]').textContent='';q('[data-msg]').textContent='…';
      const seq=[['p',r.P[0]],['b',r.B[0]],['p',r.P[1]],['b',r.B[1]],...(r.P[2]?[['p',r.P[2]]]:[]),...(r.B[2]?[['b',r.B[2]]]:[])];let i=0;
      const iv=setInterval(()=>{const [w,v]=seq[i++];q(w==='p'?'[data-ph]':'[data-bh]').insertAdjacentHTML('beforeend',mini(v));snd('tap');
        if(i>=seq.length){clearInterval(iv);q('[data-pv]').textContent=r.p;q('[data-bv]').textContent=r.b;const res=r.p>r.b?'P':r.b>r.p?'B':'T';
          const m=res==='T'?(side==='T'?9:1):side===res?(res==='P'?2:1.95):0;pay('Baccarat',bet,m);q('[data-msg]').textContent=res==='T'?'Tie!':(res==='P'?'Player wins':'Banker wins');busy=false}},420)}}};

// SCRATCH CARDS: the outcome is chosen first (about a 95% return), then a card is built to show it
const SCR=[['W',100,.0013],['Q',20,.0075],['K',5,.05],['R',2,.12],['E',1,.18]];
function scratchCard(){let r=rnd(),win=null;for(const s of SCR){if((r-=s[2])<0){win=s;break}}
  const L='EKQRWABCDFGHIJLMNOPSTUVXYZ'.split(''),cells=[],used={};if(win){cells.push(win[0],win[0],win[0]);used[win[0]]=3}
  while(cells.length<9){const l=pick(L);if((used[l]||0)>=2)continue;used[l]=(used[l]||0)+1;cells.push(l)}
  for(let i=cells.length-1;i>0;i--){const j=ri(i+1);[cells[i],cells[j]]=[cells[j],cells[i]]}return {cells,win}}
G.scratch={name:'Scratch Cards',ic:'🎟️',d:'Scratch 9 tiles. Three of a kind wins.',cat:'lotto',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('scratch',10)}<button class="big" data-play>Buy card</button><button class="big alt" data-all disabled>Reveal all</button><div class="sn-paytab">${SCR.map(s=>`<div>${[0,1,2].map(()=>`<i class="t">${s[0]}</i>`).join('')}<br>${s[1]}×</div>`).join('')}</div></div>
   <div class="sn-stage"><div class="sn-scr" data-grid>${'<button class="sn-sc" disabled></button>'.repeat(9)}</div><div class="sn-info"><span data-msg>Buy a card, then tap or drag to scratch.</span></div></div></div>`,
  init(el){const q=k=>el.querySelector(k);let C=null,bet=0,left=0,down=false;
    const reveal=b=>{if(!C||b.classList.contains('off'))return;b.classList.add('off');b.innerHTML=`<i class="t">${C.cells[+b.dataset.i]}</i>`;snd('tap');if(--left===0)finish()};
    const finish=()=>{const m=C.win?C.win[1]:0;if(C.win)el.querySelectorAll('.sn-sc').forEach(b=>{if(C.cells[+b.dataset.i]===C.win[0])b.classList.add('hit')});pay('Scratch',bet,m);
      q('[data-msg]').textContent=C.win?`Three ${C.win[0]}s — ${fx(m)}!`:'No match this time';q('[data-all]').disabled=true;q('[data-play]').disabled=false;C=null};
    q('[data-play]').onclick=()=>{if(C)return;bet=getBet(el);if(!take(bet))return;C=scratchCard();left=9;
      q('[data-grid]').innerHTML=C.cells.map((_,i)=>`<button class="sn-sc" data-i="${i}">?</button>`).join('');q('[data-all]').disabled=false;q('[data-play]').disabled=true;q('[data-msg]').textContent='Scratch!';snd('tap')};
    q('[data-all]').onclick=()=>el.querySelectorAll('.sn-sc:not(.off)').forEach(reveal);
    const g=q('[data-grid]');g.addEventListener('pointerdown',e=>{down=true;const b=e.target.closest('.sn-sc[data-i]');if(b)reveal(b)});
    g.addEventListener('pointerover',e=>{if(!down)return;const b=e.target.closest('.sn-sc[data-i]');if(b)reveal(b)});addEventListener('pointerup',()=>down=false)}};

// LETTER RACE: six identical runners, so each wins 1 time in 6
const RUN=['A','B','C','D','E','F'];
function raceSim(){const pos=RUN.map(()=>0),fin=[],frames=[];let t=0;while(fin.length<6&&t<400){t++;RUN.forEach((_,i)=>{if(fin.includes(i))return;pos[i]+=.55+rnd()*1.1+(rnd()<.06?1.8:0)});
  RUN.map((_,i)=>i).filter(i=>!fin.includes(i)&&pos[i]>=100).sort((a,b)=>pos[b]-pos[a]).forEach(i=>fin.push(i));frames.push(pos.map(p=>Math.min(100,p)))}return {fin,frames}}
G.race={name:'Letter Race',ic:'🏁',d:'Back a letter to win or place',cat:'orig',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('race',10)}<div class="sn-lab">Your runner</div><div class="sn-seg" data-run>${RUN.map((l,i)=>`<button data-v="${i}" class="${i?'':'on'}">${l}</button>`).join('')}</div>
   <div class="sn-seg" data-kind><button data-v="win" class="on">Win 5.7×</button><button data-v="top2">Top 2 2.85×</button></div><button class="big" data-play>Start race</button></div>
   <div class="sn-stage"><div class="sn-track2">${RUN.map((l,i)=>`<div class="lane"><i class="t" data-r="${i}">${l}</i></div>`).join('')}</div><div class="sn-info"><span data-msg>Pick a letter and start the race.</span></div></div></div>`,
  init(el){const q=k=>el.querySelector(k);let me=0,kind='win',busy=false;
    const seg=(sel,f)=>q(sel).onclick=e=>{const b=e.target.closest('[data-v]');if(!b||busy)return;f(b.dataset.v);q(sel).querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));snd('tap')};
    seg('[data-run]',v=>{me=+v;el.querySelectorAll('[data-r]').forEach((t,i)=>t.classList.toggle('me',i===me))});seg('[data-kind]',v=>kind=v);q('[data-r="0"]').classList.add('me');
    q('[data-play]').onclick=()=>{if(busy)return;const bet=getBet(el);if(!take(bet))return;busy=true;const {fin,frames}=raceSim(),rs=[...el.querySelectorAll('[data-r]')];let f=0;q('[data-msg]').textContent='And they’re off!';
      const iv=setInterval(()=>{const fr=frames[Math.min(f,frames.length-1)];rs.forEach((t,i)=>t.style.left=`calc(${fr[i]}% - ${fr[i]*.44}px)`);
        if(++f>=frames.length){clearInterval(iv);const place=fin.indexOf(me),win=kind==='win'?place===0:place<=1;pay('Letter Race',bet,win?(kind==='win'?5.7:2.85):0);
          q('[data-msg]').textContent=`${RUN[fin[0]]} wins, ${RUN[fin[1]]} second — your ${RUN[me]} came ${['1st','2nd','3rd','4th','5th','6th'][place]}`;busy=false;setTimeout(()=>{if(!busy)rs.forEach(t=>t.style.left='0')},2500)}},45)}}};

// BALLOON PUMP: each pump survives with chance s; cashing out after k pumps pays 0.97/s^k
const BAL={low:.9,med:.8,high:.65};
G.pump={name:'Balloon Pump',ic:'🎈',d:'Pump it up, cash out before it pops',cat:'orig',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('pump',10)}<div class="sn-seg" data-risk><button data-v="low" class="on">Low</button><button data-v="med">Medium</button><button data-v="high">High</button></div>
   <button class="big" data-play>Start</button><div class="sn-row" style="flex-wrap:nowrap"><button class="big alt" data-pump style="flex:1" disabled>Pump</button><button class="big alt" data-cash style="flex:1" disabled>Cash out</button></div></div>
   <div class="sn-stage"><div class="sn-balloon" data-b><span></span></div><div class="sn-big" data-m>1.00×</div><div class="sn-info"><span data-msg>Each pump raises the multiplier.</span></div></div></div>`,
  init(el){const q=k=>el.querySelector(k);let risk='low',on=false,k=0,bet=0;const m=n=>.97/Math.pow(BAL[risk],n);
    const ren=()=>{const b=q('[data-b]');b.style.setProperty('--z',1+k*.12);q('[data-m]').textContent=fx(k?m(k):1);q('[data-pump]').disabled=!on;q('[data-cash]').disabled=!on||!k;q('[data-play]').disabled=on;
      q('[data-msg]').textContent=on?`Next pump: ${fx(m(k+1))} · ${(100-BAL[risk]*100).toFixed(0)}% pop chance`:q('[data-msg]').textContent};
    q('[data-risk]').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||on)return;risk=b.dataset.v;q('[data-risk]').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));snd('tap')};
    q('[data-play]').onclick=()=>{bet=getBet(el);if(!take(bet))return;on=true;k=0;q('[data-b]').classList.remove('pop');snd('tap');ren()};
    q('[data-pump]').onclick=()=>{if(!on)return;if(rnd()<BAL[risk]){k++;snd('tap');ren()}else{on=false;q('[data-b]').classList.add('pop');q('[data-msg]').textContent='POP! The balloon burst.';pay('Balloon',bet,0);k=0;ren()}};
    q('[data-cash]').onclick=()=>{if(!on||!k)return;on=false;const mm=m(k);pay('Balloon',bet,mm);q('[data-msg]').textContent=`Cashed out at ${fx(mm)}`;k=0;ren()};ren()}};

// ROCK PAPER SCISSORS: win 1.94×, draw returns the bet
const RPS=[['✊','Rock'],['✋','Paper'],['✌️','Scissors']];
G.rps={name:'Rock Paper Scissors',ic:'✊',d:'Beat the house. A draw returns your bet.',cat:'orig',
  ui:()=>`<div class="sn-game"><div class="sn-ctl">${betBox('rps',10)}<div class="sn-lab">Your throw · win 1.94×</div><div class="sn-seg sn-rps" data-th>${RPS.map(([e,n],i)=>`<button data-v="${i}"><span>${e}</span>${n}</button>`).join('')}</div></div>
   <div class="sn-stage"><div class="sn-row" style="gap:28px;align-items:center"><div class="sn-hand" data-me>❔</div><b style="font:400 22px 'Archivo Black';opacity:.6">VS</b><div class="sn-hand" data-house>❔</div></div><div class="sn-info"><span data-msg>Pick a throw to play.</span></div></div></div>`,
  init(el){const q=k=>el.querySelector(k);let busy=false;
    q('[data-th]').onclick=e=>{const b=e.target.closest('[data-v]');if(!b||busy)return;const bet=getBet(el);if(!take(bet))return;busy=true;const me=+b.dataset.v,h=ri(3);q('[data-me]').textContent=RPS[me][0];
      let n=0;const iv=setInterval(()=>{q('[data-house]').textContent=RPS[n++%3][0];if(n>9){clearInterval(iv);q('[data-house]').textContent=RPS[h][0];const r=(me-h+3)%3;
        pay('RPS',bet,r===1?1.94:r===0?1:0);q('[data-msg]').textContent=r===1?`${RPS[me][1]} beats ${RPS[h][1].toLowerCase()} — you win!`:r===0?'Draw — bet returned':`${RPS[h][1]} beats ${RPS[me][1].toLowerCase()}`;busy=false}},70)}}};

/* ---------- free tokens ---------- */
const FAU_MS=2*3600e3;
let fau=null;
function faucetUI(){const wait=st.claim+FAU_MS-Date.now();const list=((window.WORDS&&WORDS.common)||'planet garden silver rocket puzzle window').split(/\s+/).filter(w=>w.length>=5&&w.length<=7&&/^[a-z]+$/.test(w));
  const w=pick(list);let s=w;for(let k=0;k<20&&s===w;k++)s=w.split('').sort(()=>rnd()-.5).join('');fau=w;
  return `<div class="sn-faucet"><h2 style="margin:0">Free WordTokens</h2>
   ${wait<=0?`<button class="big" data-claim style="width:100%">Claim ${TOK}500</button>`:`<div class="sn-lab">Next free 500 in ${Math.ceil(wait/60000)} min</div>`}
   <div class="sn-lab" style="margin-top:8px">Or unscramble a word for ${TOK}100 (any time)</div><div class="scr">${s.toUpperCase().split('').map(c=>`<div class="t">${c}</div>`).join('')}</div><input data-ans maxlength="10" autocomplete="off" placeholder="Your answer"><button class="big alt" data-solve style="width:100%">Check</button><button class="big ghost" data-fclose style="width:100%">Close</button>
   <p class="sn-note">WordTokens are play money. They can't be bought, sold or cashed out, and they don't affect your Word Rack coins.</p></div>`}

/* ---------- screens ---------- */
function lobby(){game=null;if(cleanup){cleanup();cleanup=null}const c=chals(),v=st.vip,nx=VIP[v+1],pr=nx?Math.min(100,(st.stats.wag-VIP[v][0])/(nx[0]-VIP[v][0])*100):100,dl=dailyLeft();
  const hm=ms=>{const m=Math.ceil(ms/60000);return m>=60?Math.floor(m/60)+'h '+m%60+'m':m+'m'};
  root.innerHTML=`<div class="sn-wrap"><div class="head"><button class="back" data-home>‹ Back</button><h2>WordSINO</h2><div class="money sn-bal"><span data-bal></span><button data-fau aria-label="Get free WordTokens">+</button></div></div>
   <div class="sn-scroll sn-lobby">
   <div class="sn-vip"><i class="t">${VIP[v][1][0]}</i><div><b>VIP ${VIP[v][1]}</b><div class="sn-bar"><i style="width:${pr}%"></i></div><small>${nx?`${fmt(Math.max(0,nx[0]-st.stats.wag))} more bet to ${nx[1]} · bonus ${TOK}${nx[2].toLocaleString()}`:'Top level reached!'}</small></div></div>
   <div class="sn-quick"><button class="big ${dl?'alt':''}" data-daily ${dl?'disabled':''}>${dl?`Daily reward in ${hm(dl)}`:`<span>Daily reward ${TOK}${dailyAmt().toLocaleString()}</span>`}<small>Streak ${st.daily.streak||0} day${st.daily.streak===1?'':'s'}</small></button><button class="big alt" data-fau>Free tokens<small>Every 2 hours</small></button></div>
   <h3 class="sn-h">Today’s challenges</h3><div class="panel sn-ch">${c.list.map((x,i)=>{const d=CHAL.find(k=>k[0]===x.id);const done=x.p>=d[2];return `<div class="row"><div style="flex:1;min-width:0"><span>${d[1]}</span><div class="sn-bar"><i style="width:${x.p/d[2]*100}%"></i></div><small>${fmt(x.p)} / ${fmt(d[2])}</small></div>${x.cl?'<b class="w">Done ✓</b>':`<button class="sn-claim" data-chc="${i}" ${done?'':'disabled'}>${TOK}${d[3]}</button>`}</div>`}).join('')}</div>
   <div class="sn-cats" role="tablist">${CATS.map(([k,n])=>`<button role="tab" aria-selected="${lcat===k}" data-cat="${k}">${n}</button>`).join('')}</div>
   <input class="sn-search" type="search" placeholder="Search games…" value="${lq}" data-q autocomplete="off">
   <div data-glist>${Object.entries(G).map(([k,g])=>`<button class="mode" data-g="${k}" data-c="${g.cat||CATOF[k]||'orig'}" data-n="${(g.name+' '+g.d).toLowerCase()}"><div class="t">${BADGE[k]}</div><div><b>${g.name}</b><span>${g.d}</span></div><span class="sn-fav ${st.fav.includes(k)?'on':''}" data-fav="${k}" role="button" aria-label="Favourite ${g.name}">★</span></button>`).join('')}<p class="sn-note" data-none hidden>No games here yet.</p></div>
   <h3 class="sn-h">Your stats</h3><div class="panel sn-hist"><div class="row"><span>Bets placed</span><b>${st.stats.bets.toLocaleString()}</b></div><div class="row"><span>Total bet</span><b>${fmt(st.stats.wag)}</b></div><div class="row"><span>Total won</span><b>${fmt(st.stats.won)}</b></div><div class="row"><span>Biggest win</span><b class="w">+${fmt(st.stats.big)}</b></div></div>
   <h3 class="sn-h">Recent bets</h3><div class="panel sn-hist">${st.hist.length?st.hist.slice(0,12).map(h=>`<div class="row"><span>${h.g} · ${fmt(h.b)}</span><b class="${h.m>=1?'w':'l'}">${fx(h.m)} ${h.m>=1?'+':''}${fmt(h.b*h.m-h.b)}</b></div>`).join(''):'<div class="row"><span>No bets yet</span></div>'}</div>
   <p class="sn-note">WordTokens are free play money, just for fun. They can't be bought, sold or cashed out.</p></div></div>`;balUI();filt()}
function filt(){const l=root.querySelector('[data-glist]');if(!l)return;let n=0;l.querySelectorAll('.mode').forEach(m=>{const k=m.dataset.g,ok=(lcat==='all'||(lcat==='fav'?st.fav.includes(k):m.dataset.c===lcat))&&(!lq||m.dataset.n.includes(lq));m.hidden=!ok;if(ok)n++});
  l.querySelector('[data-none]').hidden=n>0;l.querySelector('[data-none]').textContent=lcat==='fav'&&!lq?'Tap ★ on a game to add it here.':'No games match.'}
root.addEventListener('input',e=>{if(e.target.matches('[data-q]')){lq=e.target.value.trim().toLowerCase();filt()}});
function open(k){const g=G[k];if(!g)return;if(cleanup){cleanup();cleanup=null}game=k;
  root.innerHTML=`<div class="sn-wrap"><div class="head"><button class="back" data-lobby>‹ Lobby</button><h2>${g.name}</h2><div class="money sn-bal"><span data-bal></span><button data-fau aria-label="Get free WordTokens">+</button></div></div><div class="sn-scroll" data-gel>${g.ui()}</div></div>`;
  balUI();cleanup=g.init(root.querySelector('[data-gel]'))||null}
root.addEventListener('click',e=>{
  if(e.target.closest('[data-home]')){if(cleanup){cleanup();cleanup=null}snd('back');show('menu');return}
  if(e.target.closest('[data-lobby]')){snd('back');lobby();return}
  const fv=e.target.closest('[data-fav]');if(fv){const k=fv.dataset.fav,i=st.fav.indexOf(k);if(i<0)st.fav.push(k);else st.fav.splice(i,1);fv.classList.toggle('on',i<0);save();snd('tap');filt();return}
  const ct=e.target.closest('[data-cat]');if(ct){lcat=ct.dataset.cat;root.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-selected',b===ct));snd('tap');filt();return}
  if(e.target.closest('[data-daily]')){claimDaily();lobby();return}
  const cc=e.target.closest('[data-chc]');if(cc){const x=chals().list[+cc.dataset.chc],d=CHAL.find(k=>k[0]===x.id);if(x.cl||x.p<d[2])return;x.cl=1;st.bal=Math.round((st.bal+d[3])*100)/100;save();snd('coin');flash('+'+d[3]);lobby();return}
  const c=e.target.closest('.mode[data-g]');if(c){snd('tap');open(c.dataset.g);return}
  if(e.target.closest('[data-fau]')){snd('tap');modal(faucetUI(),true);return}});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-fclose]')){snd('tap');try{closeModal()}catch(x){}return}
  if(e.target.closest('[data-claim]')){if(Date.now()<st.claim+FAU_MS)return;st.claim=Date.now();st.bal+=500;save();balUI();snd('coin');flash('+500');try{closeModal()}catch(x){}}
  if(e.target.closest('[data-solve]')){const i=document.querySelector('[data-ans]');if(!i)return;if(i.value.trim().toLowerCase()===fau){st.bal+=100;save();balUI();snd('coin');flash('+100');try{modal(faucetUI(),true)}catch(x){}}else{note('Not quite, try again');i.select()}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('#sheet [data-fclose]')&&document.querySelector('#veil.on'))return closeModal();if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-ans]'))document.querySelector('[data-solve]')?.click()});
return {open(){if(game&&G[game])open(game);else lobby()},ext:{G,BADGE,CATOF,st,save,take,balUI,snd,note,flash,TOK,fmt,fx,rnd,ri,pick,modal:(h,c)=>{try{modal(h,c)}catch(e){}}},_test:{st,G,KPAY:()=>null,slotEval,plinkoMults,WH,CASES,rnd,limboRoll,vpEval,baccaratDeal,scratchCard,raceSim,deck,VIP,CHAL,chals}};
})();
