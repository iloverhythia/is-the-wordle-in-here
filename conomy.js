/* WordConomy: an economy simulator. Earn Wordbucks by begging, searching, fishing, hunting, digging, working and more. Play money only. */
window.CONOMY=(()=>{
const KEY='wr-conomy',$=s=>document.querySelector(s),root=$('#conomy');
const rnd=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/2**32};
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[Math.floor(rnd()*a.length)],chance=p=>rnd()<p;
const fmt=n=>Math.floor(n).toLocaleString();
const B='<i class="t wb" aria-hidden="true"><b>$</b></i>';
const snd=k=>{try{(window.sfx&&sfx[k]||(()=>{}))()}catch(e){}};
const note=t=>{try{toast(t)}catch(e){}};

/* ---------- items ---------- */
// type: tool, use, loot, food, collect, pet
const IT={
 rod:{n:'Fishing Rod',ic:'🎣',p:1500,t:'tool',d:'Lets you fish. Might snap on a big catch.'},
 bow:{n:'Hunting Bow',ic:'🏹',p:2000,t:'tool',d:'Lets you hunt. Might break.'},
 shovel:{n:'Shovel',ic:'⛏️',p:1500,t:'tool',d:'Lets you dig for treasure.'},
 laptop:{n:'Laptop',ic:'💻',p:2500,t:'tool',d:'Lets you post words online for likes.'},
 padlock:{n:'Padlock',ic:'🔒',p:800,t:'use',d:'Blocks one robbery of your wallet. Used up when it works.'},
 lifesaver:{n:'Life Saver',ic:'🛟',p:1200,t:'use',d:'Saves your wallet once if you “die”.'},
 clover:{n:'Lucky Clover',ic:'🍀',p:900,t:'use',d:'Use: better luck on everything for 10 minutes.'},
 energy:{n:'Energy Drink',ic:'🥤',p:600,t:'use',d:'Use: resets all your cooldowns.'},
 banknote:{n:'Bank Note',ic:'🧾',p:3000,t:'use',d:'Use: adds 5,000–15,000 bank space.'},
 scratch:{n:'Scratch Card',ic:'🎟️',p:250,t:'use',d:'Use: scratch for a chance at 20,000.'},
 petfood:{n:'Pet Food',ic:'🥫',p:150,t:'use',d:'Feeds your pet.'},
 xpboost:{n:'Thesaurus',ic:'📘',p:2000,t:'use',d:'Use: double XP for 10 minutes.'},
 trophy:{n:'Word Trophy',ic:'🏆',p:250000,t:'collect',d:'A shiny flex. Does nothing.'},
 crown:{n:'Golden Crown',ic:'👑',p:1000000,t:'collect',d:'The ultimate flex.'},
 typewriter:{n:'Golden Typewriter',ic:'⌨️',p:5000000,t:'collect',d:'Only legends own one.'},
 // fishing
 boot:{n:'Old Boot',ic:'👢',s:5,t:'loot'},fish:{n:'Fish',ic:'🐟',s:60,t:'loot'},shrimp:{n:'Shrimp',ic:'🦐',s:90,t:'loot'},tropical:{n:'Tropical Fish',ic:'🐠',s:160,t:'loot'},
 puffer:{n:'Pufferfish',ic:'🐡',s:320,t:'loot'},squid:{n:'Squid',ic:'🦑',s:450,t:'loot'},octopus:{n:'Octopus',ic:'🐙',s:1400,t:'loot'},shark:{n:'Shark',ic:'🦈',s:3000,t:'loot'},whale:{n:'Whale',ic:'🐋',s:12000,t:'loot'},
 // hunting
 rabbit:{n:'Rabbit',ic:'🐇',s:110,t:'loot'},duck:{n:'Duck',ic:'🦆',s:150,t:'loot'},turkey:{n:'Turkey',ic:'🦃',s:280,t:'loot'},boar:{n:'Boar',ic:'🐗',s:600,t:'loot'},
 deer:{n:'Deer',ic:'🦌',s:900,t:'loot'},fox:{n:'Fox',ic:'🦊',s:1300,t:'loot'},bear:{n:'Bear',ic:'🐻',s:3500,t:'loot'},dragon:{n:'Dragon',ic:'🐉',s:30000,t:'loot'},
 // digging
 worm:{n:'Worm',ic:'🪱',s:20,t:'loot'},rock:{n:'Rock',ic:'🪨',s:8,t:'loot'},coin:{n:'Old Coin',ic:'🪙',s:350,t:'loot'},letter:{n:'Lost Letter',ic:'✉️',s:700,t:'loot'},
 ring:{n:'Ring',ic:'💍',s:2200,t:'loot'},fossil:{n:'Fossil',ic:'🦴',s:4000,t:'loot'},gem:{n:'Gemstone',ic:'💎',s:8000,t:'loot'},rune:{n:'Rune Tile',ic:'🔠',s:15000,t:'loot'},
 // crafted
 taco:{n:'Fish Taco',ic:'🌮',s:520,t:'food'},sushi:{n:'Sushi Platter',ic:'🍣',s:900,t:'food'},stew:{n:'Hearty Stew',ic:'🍲',s:700,t:'food'},
 relic:{n:'Ancient Relic',ic:'🏺',s:40000,t:'collect'},feast:{n:'Royal Feast',ic:'🍱',s:9000,t:'food'}};
Object.values(IT).forEach(x=>{if(x.p&&!x.s)x.s=Math.round(x.p*.35)});
const RECIPES=[['taco',{fish:3}],['sushi',{tropical:2,fish:1,shrimp:1}],['stew',{rabbit:1,duck:1,worm:2}],['feast',{taco:2,sushi:2,stew:2,turkey:1}],['relic',{fossil:1,gem:1,ring:1,rune:1}]];
const PETS={dog:{n:'Dog',ic:'🐶',p:5000},cat:{n:'Cat',ic:'🐱',p:5000},parrot:{n:'Parrot',ic:'🦜',p:9000},hamster:{n:'Hamster',ic:'🐹',p:3000},owl:{n:'Owl',ic:'🦉',p:15000},dragon:{n:'Baby Dragon',ic:'🐲',p:150000}};
const JOBS=[['Paperboy','🗞️',1,320],['Librarian','📚',3,520],['Barista','☕',5,700],['Proofreader','🔍',8,1000],['Crossword Maker','🧩',12,1400],['Sign Painter','🖌️',16,1900],['Poet','🪶',20,2600],['Editor','📝',26,3400],['Lexicographer','📖',33,4500],['Bestselling Author','✒️',42,6500]];
const STOCKS=[['VOWL','Vowel Inc',120],['CNSN','Consonant Co',60],['PUNZ','Pun Labs',25],['INKY','Inkwell Ltd',200],['QUIL','Quill Corp',8]];
const BOTS=['Lexi Loot','Captain Comma','Syllabelle','Noun Sense','Verb Al','Ada Jective','Pro Noun','Ellipsis','Quill Gates','Para Graph','Hyphen Hank','Ty Po'];
const CD={beg:25,search:20,fish:35,hunt:35,dig:35,crime:40,post:45,work:60,highlow:15,rob:60};

/* ---------- state ---------- */
const fresh=()=>({wallet:250,bank:0,bankMax:2500,xp:0,lvl:1,inv:{},cd:{},job:null,shifts:0,pet:null,deaths:0,daily:0,dstreak:0,weekly:0,
  luck:0,xpb:0,stk:{},px:null,pxT:0,stats:{earned:0,actions:0,fishC:0,huntC:0,digC:0,robs:0,robbed:0,crafts:0},ach:[],bots:null,log:[]});
let S=Object.assign(fresh(),(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}})());
const save=()=>{if(window.WR_HOLD)return;try{localStorage.setItem(KEY,JSON.stringify(S));window.WR_MARK&&WR_MARK(KEY)}catch(e){}};
if(!S.bots)S.bots=BOTS.map((n,i)=>({n,w:ri(200,4000)*(i+1),pad:chance(.3)}));
if(!S.px){S.px={};STOCKS.forEach(([t,,p])=>S.px[t]=[p])}
if(S.px[STOCKS[0][0]].length<2)S.pxT=Date.now()-40*15000;
const net=()=>S.wallet+S.bank+Object.entries(S.inv).reduce((a,[k,n])=>a+(IT[k]?(IT[k].p||IT[k].s||0)*n:0),0)+Object.entries(S.stk).reduce((a,[t,n])=>a+n*last(t),0);
const last=t=>S.px[t][S.px[t].length-1];
const has=k=>(S.inv[k]||0)>0,add=(k,n=1)=>{S.inv[k]=(S.inv[k]||0)+n;if(S.inv[k]<=0)delete S.inv[k]};
const needXp=l=>Math.round(100*l**1.5);
const lucky=()=>S.luck>Date.now();
const petBonus=()=>S.pet&&S.pet.food>Date.now()-24*3600e3?Math.min(.25,.03+S.pet.lv*.02):0;
function gain(n,why){n=Math.round(n*(1+petBonus()));S.wallet+=n;S.stats.earned+=Math.max(0,n);return n}
function xp(n){if(S.xpb>Date.now())n*=2;S.xp+=n;let up=false;while(S.xp>=needXp(S.lvl)){S.xp-=needXp(S.lvl);S.lvl++;S.bankMax+=2500;up=true}
  if(up){snd('coin');note(`Level up! You're level ${S.lvl}. +2,500 bank space`)}S.bankMax+=ri(15,45)}
function die(why){if(has('lifesaver')){add('lifesaver',-1);return `…but your ${IT.lifesaver.ic} Life Saver kicked in. You keep your wallet.`}
  const lost=S.wallet;S.wallet=0;S.deaths++;return `You lost your whole wallet (${B}${fmt(lost)}). Keep a ${IT.lifesaver.ic} Life Saver next time!`}

/* ---------- styles ---------- */
const css=`#conomy{padding:0;overflow:hidden}
#conomy *{box-sizing:border-box}:where(#conomy) :where(button){font:inherit;color:inherit;cursor:pointer;border:0;background:none}
.ec-wrap{width:100%;max-width:640px;height:100%;display:flex;flex-direction:column;padding:max(16px,env(safe-area-inset-top)) 16px max(10px,env(safe-area-inset-bottom))}
.ec-wrap>.head{margin-bottom:10px}.ec-wrap>.head h2{min-width:0;font-size:clamp(20px,6.4vw,32px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}@media(max-width:480px){.ec-money .money+.money{display:none}}.ec-money{display:flex;gap:6px}.ec-money .money{font-size:15px;padding:6px 11px}.ec-money .money small{font:800 10px Archivo,sans-serif;opacity:.6;text-transform:uppercase}
.wb{--s:1.15em;display:inline-grid;font-size:inherit;margin-right:4px;vertical-align:-.2em;font-style:normal;box-shadow:inset 0 -2px 0 var(--tedge),0 1px 0 rgba(0,0,0,.2)}.wb::after{display:none}.wb b{font:400 .62em/1 "Archivo Black";color:var(--tink)}
.ec-lv{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;margin-bottom:12px}.ec-lv>b{font:400 14px "Archivo Black";white-space:nowrap}.ec-lv>span{opacity:.75;white-space:nowrap}
.ec-xp{flex:1;height:8px;border-radius:99px;background:rgba(0,0,0,.2);overflow:hidden}.ec-xp i{display:block;height:100%;background:var(--card);border-radius:99px}
.ec-tabs{display:flex;gap:6px;overflow-x:auto;margin-bottom:10px;padding-bottom:6px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.25) transparent;flex:none;cursor:grab}.ec-tabs::-webkit-scrollbar{height:5px}.ec-tabs::-webkit-scrollbar-thumb{background:rgba(255,255,255,.25);border-radius:9px}@media(min-width:700px){.ec-tabs{flex-wrap:wrap;overflow:visible;cursor:auto}}.ec-tabs button{flex:none;min-height:40px;padding:0 13px;border-radius:12px;background:rgba(255,255,255,.1);font-weight:800;font-size:14px}.ec-tabs button.on{background:var(--card);color:#14201f}
.ec-body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding-bottom:16px}
.ec-body>p{font-size:14px;opacity:.8;margin:0 2px 12px;line-height:1.4}
.ec-res{display:flex;gap:14px;align-items:center;padding:14px 16px;border-radius:18px;background:rgba(0,0,0,.16);border-left:5px solid rgba(255,255,255,.3);margin-bottom:12px;animation:ecin .3s ease}
.ec-res .ec-big{font-size:40px;line-height:1}.ec-res b{display:block;font:400 17px "Archivo Black",sans-serif}.ec-res p{margin:3px 0 0;font-size:14px;opacity:.85;line-height:1.35}
.ec-res.bad{border-left-color:var(--bad)}.ec-res.good{border-left-color:var(--card)}
@keyframes ecin{from{opacity:0;transform:translateY(6px)}}
.ec-acts{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
.ec-act{display:flex;align-items:center;gap:10px;text-align:left;padding:12px;border-radius:16px;background:rgba(255,255,255,.1);border:2px solid transparent;position:relative;min-height:70px;overflow:hidden}
.ec-act:hover:not(:disabled){border-color:rgba(255,255,255,.25)}.ec-act .t{--s:40px;font-size:16px;flex:none}
.ec-act b{display:block;font:400 16px "Archivo Black",sans-serif}.ec-act small{display:block;font-size:12px;opacity:.75;line-height:1.25}
.ec-act.wait{background:rgba(0,0,0,.12)}.ec-act.wait .t{opacity:.45}.ec-act.wait b{opacity:.6}.ec-act .cd{font-weight:800;font-variant-numeric:tabular-nums}
.ec-h{font:800 15px Archivo,sans-serif;margin:18px 2px 8px}
.ec-list{width:100%;background:rgba(0,0,0,.16);border-radius:18px;padding:4px 14px}.ec-row{display:flex;align-items:center;gap:12px;min-height:60px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.1)}.ec-row:last-child{border-bottom:0}
.ec-row .ic{font-size:26px;width:34px;text-align:center;flex:none}.ec-row .tx{flex:1;min-width:0}.ec-row .tx b{display:block;font-weight:800}.ec-row .tx small{display:block;font-size:13px;opacity:.7}
.ec-btn{min-height:38px;padding:0 13px;border-radius:11px;background:var(--btn);color:var(--btnI)!important;box-shadow:0 3px 0 var(--btnE);font-weight:800;font-size:13px;white-space:nowrap;margin-bottom:3px}
.ec-btn.g{background:var(--card);color:#14201f!important;box-shadow:0 3px 0 rgba(0,0,0,.25)}.ec-btn.r{background:var(--bad);color:#fff!important;box-shadow:0 3px 0 rgba(0,0,0,.25)}.ec-btn.n{background:rgba(255,255,255,.13);color:var(--ink)!important;box-shadow:0 3px 0 rgba(0,0,0,.2)}
.ec-btn:active:not(:disabled){transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.25)}.ec-btn:disabled{opacity:.4;cursor:default}
.sheet .ec-btn.n{background:rgba(0,0,0,.08);color:#14201f!important;box-shadow:0 3px 0 rgba(0,0,0,.12)}
.ec-log{background:rgba(0,0,0,.16);border-radius:18px;padding:4px 14px}.ec-log div{font-size:13px;padding:9px 0;line-height:1.35;border-bottom:1px solid rgba(255,255,255,.08)}.ec-log div:last-child{border-bottom:0}
.ec-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:560px){.ec-grid2{grid-template-columns:1fr}}
.ec-card{padding:16px;border-radius:18px;background:rgba(0,0,0,.16)}.ec-card h3{margin:0 0 8px;font:800 16px Archivo,sans-serif}
.ec-card .ec-pill{display:flex;justify-content:space-between;font-weight:800;font-size:14px;padding:8px 0}
.ec-in{display:flex;gap:6px;align-items:center;background:rgba(0,0,0,.2);border-radius:12px;padding:4px 4px 4px 12px;min-height:46px}.ec-in input{flex:1;min-width:0;background:none;border:0;color:var(--ink);font:800 16px Archivo,sans-serif;outline:0}
.ec-choice{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.ec-choice button{padding:14px 6px;border-radius:14px;background:rgba(0,0,0,.08);font-weight:800;font-size:14px;box-shadow:0 4px 0 rgba(0,0,0,.12)}.ec-choice button .ic{font-size:30px;display:block}
.ec-choice button:hover{background:rgba(0,0,0,.14)}
.ec-game{text-align:center;padding:2px}.ec-game .w{font:400 32px "Archivo Black",sans-serif;letter-spacing:5px;margin:10px 0}.ec-game input{width:100%;padding:12px;border-radius:12px;border:0;background:rgba(0,0,0,.08);color:#14201f;font:800 18px Archivo,sans-serif;text-align:center;text-transform:uppercase;margin-bottom:12px}
.ec-timer{height:8px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden;margin:8px 0 14px}.ec-timer i{display:block;height:100%;background:var(--btn);transition:width linear}
.ec-badges{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}.ec-badge{padding:10px;border-radius:12px;background:rgba(255,255,255,.06);font-size:12px;font-weight:700;opacity:.45}.ec-badge.on{opacity:1;background:rgba(255,255,255,.12)}.ec-badge b{display:block;font-size:14px}
canvas.ec-cv{width:100%;height:70px;display:block}
.ec-pet{font-size:84px;text-align:center;animation:ecb 2.4s ease-in-out infinite}@keyframes ecb{50%{transform:translateY(-6px)}}
.ec-bar{height:10px;border-radius:99px;background:rgba(0,0,0,.2);overflow:hidden}.ec-bar i{display:block;height:100%;background:var(--card);border-radius:99px}
.ec-scene{position:relative;height:160px;border-radius:18px;background:rgba(0,0,0,.16);overflow:hidden;margin-bottom:12px;cursor:pointer;container-type:inline-size}
.ec-ground{position:absolute;left:0;right:0;bottom:0;height:28px;background:rgba(0,0,0,.18)}.ec-ground.dirt{height:40px;background:rgba(110,70,35,.45)}
.ec-water{position:absolute;right:0;bottom:0;width:55%;height:34px;background:rgba(110,170,255,.3);border-radius:40px 0 0 0}
.ec-a{position:absolute;line-height:1;translate:-50% 0;pointer-events:none;transform-origin:50% 100%}.ec-a>span{display:inline-block;transform-origin:50% 90%}
.ec-cap{position:absolute;top:12px;left:12px;right:12px;text-align:center;font:400 15px "Archivo Black",sans-serif;text-shadow:0 2px 0 rgba(0,0,0,.25);pointer-events:none}
.ec-siren{position:absolute;inset:0;opacity:0;animation:eA-siren .4s linear infinite;pointer-events:none}
.ec-card2{position:absolute;left:50%;bottom:36px;translate:-50% 0}.ec-card2 .t{--s:72px}
@keyframes eA-siren{0%,100%{opacity:1;background:rgba(255,90,90,.28)}50%{opacity:1;background:rgba(90,140,255,.28)}}
@keyframes eA-in{from{transform:translateX(var(--fx,40cqw))}}
@keyframes eA-out{to{transform:translateX(var(--tx,40cqw));opacity:0}}
@keyframes eA-run{from{transform:translateX(var(--tx))}to{transform:translateX(var(--tx2));opacity:0}}@keyframes eA-run2{to{transform:translateX(-20cqw);opacity:0}}
@keyframes eA-walk{to{transform:translateX(var(--tx,40cqw))}}
@keyframes eA-hop{50%{transform:translateY(-7px)}}
@keyframes eA-bob{50%{transform:translateY(-5px)}}
@keyframes eA-pop{0%{transform:scale(0)}60%{transform:scale(1.25)}100%{transform:scale(1)}}
@keyframes eA-fly{from{transform:translate(var(--fx),var(--fy)) scale(.5);opacity:0}25%{opacity:1}}
@keyframes eA-arc{0%{transform:translate(0,20px) scale(.4);opacity:0}45%{transform:translate(-6cqw,-60px) scale(1.2);opacity:1}100%{transform:translate(-12cqw,20px) scale(1)}}
@keyframes eA-swim{0%{transform:translateY(0);opacity:0}30%{opacity:1}100%{transform:translate(20cqw,0);opacity:0}}
@keyframes eA-shake{25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}
@keyframes eA-chop{40%{transform:rotate(-35deg)}70%{transform:rotate(15deg)}}
@keyframes eA-sweep{0%{transform:translateX(-24cqw)}50%{transform:translateX(24cqw)}100%{transform:translateX(0)}}
@keyframes eA-float{from{opacity:0;transform:translate(0,0) scale(.5)}20%{opacity:1}to{opacity:0;transform:translate(var(--dx,0),-90px) scale(1)}}
@keyframes eA-fade{from{opacity:0}}@keyframes eA-gone{to{opacity:0}}
@keyframes eA-spark{0%{opacity:0;transform:scale(0)}50%{opacity:1;transform:scale(1.3) rotate(20deg)}100%{opacity:0;transform:scale(.6) rotate(40deg)}}
@keyframes eA-drop{from{transform:translateY(-70px);opacity:0}}
@keyframes eA-rise{from{transform:translateY(40px);opacity:0}}
@keyframes eA-arrow{0%{transform:translateX(0);opacity:1}95%{opacity:1}100%{transform:translateX(var(--tx));opacity:0}}
@keyframes eA-flipout{to{transform:rotateY(90deg)}}@keyframes eA-flipin{from{transform:rotateY(90deg)}}`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);

/* ---------- actions ---------- */
const ACTS=[['beg','Beg','🥺','#6d4fa0','#4b3482'],['search','Search','🔎','#1f7a8c','#155e6b'],['fish','Fish','🎣','#1d6fb8','#154f86'],['hunt','Hunt','🏹','#3f7a2f','#2b5a20'],
 ['dig','Dig','⛏️','#8a5a2b','#6a421c'],['crime','Crime','🦹','#b8323f','#8a1f2b'],['post','Post','💻','#4f46e5','#3730a3'],['work','Work','💼','#0f766e','#0b5752'],
 ['highlow','High-Low','🔢','#a16207','#7a4a05'],['daily','Daily','📅','#c2410c','#9a3412'],['weekly','Weekly','🗓️','#be185d','#9d174d']];
let res=null,tab='play',tick=0;
const say=(ic,title,text,kind)=>{const k=curAct;curAct=null;res={ic,title,text,kind,story:k&&!RM.matches?k:null};S.log.unshift(`${ic} <b>${title}</b> — ${text.replace(/<[^>]+>/g,'')}`);S.log.length=Math.min(40,S.log.length);S.stats.actions++;save();checkAch();render()};
const cdLeft=k=>Math.max(0,Math.ceil(((S.cd[k]||0)-Date.now())/1000));
const setCd=k=>S.cd[k]=Date.now()+CD[k]*1000;
const lootRoll=tbl=>{const L=lucky()?1.6:1,tot=tbl.reduce((a,x)=>a+(x[2]?x[1]*L:x[1]),0);let r=rnd()*tot;for(const x of tbl){r-=x[2]?x[1]*L:x[1];if(r<0)return x[0]}return tbl[0][0]};
const NPC=['Grandma Glossary','Mr. Semicolon','A friendly librarian','Dictionary Dan','Auntie Acronym','A passing poet','The Spelling Bee','Sir Serif','Lady Lowercase','Uncle Umlaut','A confused tourist','Your neighbour Nina'];
const BEGNO=['“Get a job!”','“I only have exact change for the bus.”','“Sorry, I spent it all on vowels.”','“Ask me again in a sentence.”','“No. Next question.”','“I left my wallet in my other dictionary.”'];
/* ---------- story scenes: a short animated vignette before each result ---------- */
let curAct=null,sceneEl=null,sceneT=0;
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const SDUR=2300;
// one actor: emoji at x% / y px from the floor; `o` animates the wrapper (movement), `i` the emoji itself (bob, shake)
const A=(e,x,y,sz,o='',i='',v='')=>`<span class="ec-a" style="left:${x}%;bottom:${y}px;font-size:${sz}px;${o?`animation:${o};`:''}${v}"><span${i?` style="animation:${i}"`:''}>${e}</span></span>`;
const cap=(t,a,b)=>`<div class="ec-cap" style="animation:eA-fade .2s ${a?a+140:0}ms both${b?`,eA-gone .12s ${b}ms forwards`:''}">${t}</div>`;
const sparks=(x,y,d)=>[[-12,30],[14,44],[2,-6]].map(([dx,dy],i)=>A('✨',x+dx,y+dy,18,`eA-spark .7s ${d+120+i*110}ms both`)).join('');
function finale(ic,kind,x=50,y=34,d=1300){return A(ic,x,y,46,`eA-pop .45s ${d}ms both`,kind==='bad'?`eA-shake .18s ${d+450}ms 3`:'')+(kind==='good'?sparks(x,y,d):kind==='bad'?A('💢',x+9,y+40,18,`eA-pop .3s ${d+400}ms both`):'')}
const PLACE={couch:'🛋️',library:'📚',mailbox:'📬',park:'🌳',attic:'🏚️',laundry:'🧺','bus stop':'🚏',dumpster:'🗑️',car:'🚗',pocket:'👖',fountain:'⛲',museum:'🏛️',sewer:'🕳️','haunted house':'👻'};
function sceneHTML(r){const{story:k,ic,kind,title,text}=r;const bad=kind==='bad',plain=text.replace(/<[^>]+>/g,'');let h='',bg='';
  if(k==='beg'){const who=title.replace(' felt generous','');
    h=A('🧍',20,28,50)+A('🤲',29,40,22,'','eA-hop .5s 0s 3')+A('🚶',68,28,50,`eA-in .9s 0ms both${bad?',eA-gone .05s 1250ms forwards':''}`,'','--fx:45cqw')+cap('You hold out your hands…',0,750)+cap(`${who} walks by…`,800,1350);
    h+=bad?A('💬',72,84,30,'eA-pop .3s 1250ms both')+A('🙅',68,28,50,'eA-pop .3s 1250ms both')+cap(plain,1400):[0,1,2,3].map(i=>A('🪙',27,60,22,`eA-fly .55s ${1150+i*130}ms both`,'','--fx:40cqw;--fy:0px')).join('')+cap('Coins!',1400)+sparks(26,52,1500)}
  else if(k==='search'){const p=title.replace('You searched the ','');
    h=A(PLACE[p]||'📦',50,26,64,'eA-fade .3s both')+A('🔎',50,62,30,'eA-sweep 1.1s 200ms both')+cap(`Searching the ${p}…`,0,1250)+finale(bad?ic:'💰',kind,62,84);}
  else if(k==='fish'){bg='<div class="ec-water"></div>';const got=!(bad&&ic==='🎣');
    h=A('🧍',14,28,50)+A('🎣',24,48,34,'','eA-chop .4s 0ms')+A('🔴',66,28,14,'eA-drop .4s 350ms both','eA-bob .5s 800ms 4')+cap('Casting your line…',0,700)+cap('Waiting for a bite…',750,1250)+A('❗',66,56,26,'eA-pop .25s 1050ms both')+A('💦',66,30,30,'eA-pop .3s 1250ms both,eA-gone .3s 1650ms forwards')+(got?A(ic,64,30,44,'eA-arc .7s 1300ms both')+(kind==='good'?sparks(60,60,1500):''):A('🐟',66,10,30,'eA-swim .9s 1300ms both')+cap('It got away!',1400))}
  else if(k==='hunt'){const got=!(bad&&ic==='🏹');
    h=A('🌳',72,24,66)+A('🌿',86,24,40,'','eA-shake .2s 900ms 3')+A('🧍',12,28,50,ic==='🐻'?'eA-run2 .7s 1500ms forwards':'')+A('🏹',22,40,32,ic==='🐻'?'eA-gone .1s 1500ms forwards':'')+A('➶',24,52,30,'eA-arrow .5s 450ms both','','--tx:48cqw')+cap('Aiming…',0,500)+cap('Fire!',500,1200)+(got?(ic==='🐻'?A('🐻',80,28,50,'eA-in .6s 1200ms both','','--fx:20cqw')+cap('RUN!',1300):A(ic,80,28,44,'eA-rise .5s 1250ms both')+(kind==='good'?sparks(80,40,1400):'')):A('💨',84,40,34,'eA-pop .3s 1200ms both')+cap('Missed!',1300))}
  else if(k==='dig'){bg='<div class="ec-ground dirt"></div>';
    h=A('🧍',26,40,50)+A('⛏️',38,48,34,'','eA-chop .35s 100ms 3')+[0,1,2,3,4].map(i=>A('🟫',44,44,12,`eA-float .7s ${200+i*170}ms both`,'',`--dx:${(i%2?1:-1)*(10+i*6)}px`)).join('')+cap('Digging…',0,1200)+(bad?finale('🪨','bad',52,34):A(ic,54,34,44,'eA-rise .6s 1250ms both')+(kind==='good'?sparks(54,44,1450):''))}
  else if(k==='crime'){const caught=ic==='🚓',died=ic==='💀';    const ok=!caught&&!died;h=A('🏪',76,24,64)+A('🦹',14,28,48,'eA-walk 1.1s 0ms both'+(ok?',eA-run .6s 1500ms forwards':''),'eA-hop .28s 0ms 4','--tx:42cqw;--tx2:-20cqw')+cap(title.replace(/^You (chose|tried) to /,'Time to ')+'…',0,1200);
    h+=caught?`<div class="ec-siren" style="animation-delay:1100ms"></div>`+A('🚓',80,26,48,'eA-in .5s 1100ms both','','--fx:40cqw')+cap('Busted!',1300):died?finale('💥','bad',58,40):A('💰',60,60,30,'eA-pop .3s 1150ms both,eA-run .6s 1500ms forwards','eA-hop .3s 1450ms 2','--tx:0px;--tx2:-66cqw')+cap('Clean getaway!',1350)}
  else if(k==='post'){const boom=ic==='💥',n=boom?0:bad?2:kind==='good'?14:7;
    h=A('💻',50,28,58,'','eA-hop .25s 100ms 3')+cap('Posting…',0,500)+cap(boom?'Uh oh…':'Likes rolling in…',550)+Array.from({length:n},(_,i)=>A(['❤️','👍','😂','🔥'][i%4],34+((i*37)%34),60,20,`eA-float 1s ${500+i*90}ms both`,'',`--dx:${(i%3-1)*14}px`)).join('')+(boom?finale('💥','bad',50,40,1100):kind==='good'?finale('🚀','good',72,60,1500):'')}
  else if(k==='work'){const j=S.job!=null?JOBS[S.job]:['Job','💼'];
    h=A('🏢',72,24,70)+A('🧍',10,28,46,'eA-walk .9s 0ms both,eA-gone .2s 900ms forwards','eA-hop .3s 0s 3','--tx:50cqw')+A('⏰',72,92,26,'eA-pop .3s 950ms both','eA-shake .15s 1250ms 3')+cap(`Clocking in as ${j[0]}…`,0,1000)+cap('Working hard…',1000,1500)+A('🧍',60,28,46,'eA-fade .2s 1500ms both')+finale(bad?'😮‍💨':'💵',kind,48,50,1600)}
  else if(k==='highlow'){const m=plain.match(/number was (\d+)/),n=m?m[1]:'?';
    h=`<div class="ec-card2" style="animation:eA-flipout .3s 800ms both"><i class="t">?</i></div><div class="ec-card2" style="animation:eA-flipin .3s 1100ms both"><i class="t">${n}</i></div>`+cap('Drawing the secret number…',0,1200)+(kind==='good'?sparks(50,40,1300):A('💢',60,90,20,'eA-pop .3s 1400ms both'))}
  else if(k==='daily'||k==='weekly'){h=A(k==='weekly'?'🎁':'📦',50,28,64,'eA-gone .1s 1150ms forwards','eA-shake .2s 200ms 4')+cap(k==='weekly'?'Your weekly box is here…':'Your daily box is here…',0,1150)+A('🎉',36,50,30,'eA-pop .4s 1200ms both')+A('🎊',64,50,30,'eA-pop .4s 1250ms both')+finale('💰','good',50,34,1200)}
  else if(k==='rob'){const tgt=title.replace(/^You robbed | had a padlock$| caught you$/g,'');
    const ok=ic==='🦝';h=A('🏠',76,24,66)+A('🦝',12,28,44,'eA-walk 1s 0ms both'+(ok?',eA-run .6s 1500ms forwards':''),'eA-hop .25s 0s 4','--tx:44cqw;--tx2:-20cqw')+cap(`Sneaking up on ${tgt}…`,0,1200);
    h+=ic==='🔒'?finale('🔒','bad',66,60):ic==='🚓'?`<div class="ec-siren" style="animation-delay:1100ms"></div>`+A('🚓',84,26,44,'eA-in .5s 1100ms both','','--fx:30cqw')+cap('Caught!',1300):A('💰',56,60,30,'eA-pop .3s 1150ms both,eA-run .6s 1500ms forwards','eA-hop .3s 1450ms 2','--tx:0px;--tx2:-64cqw')+cap('Got it!',1350)}
  return `<div class="ec-scene" data-skip title="Tap to skip">${bg||'<div class="ec-ground"></div>'}${h}</div>`}
function mountScene(){const ph=root.querySelector('[data-scene]');if(!ph)return;const r=res;
  if(!sceneEl||sceneEl._r!==r){sceneEl=document.createElement('div');sceneEl.innerHTML=sceneHTML(r);sceneEl=sceneEl.firstChild;sceneEl._r=r;clearTimeout(sceneT);sceneT=setTimeout(()=>endScene(r),SDUR)}
  ph.replaceWith(sceneEl)}
root.addEventListener('click',e=>{if(e.target.closest('[data-skip]')&&res&&!res.done){clearTimeout(sceneT);endScene(res)}});
function endScene(r){r.done=1;if(sceneEl&&sceneEl._r===r)sceneEl=null;if(res===r)render()}

function act(k){curAct=k;try{return act0(k)}finally{curAct=null}}
function act0(k){
  if(k==='daily'){const now=Date.now();if(now-S.daily<20*3600e3)return note('Daily is ready in '+hm(S.daily+20*3600e3-now));S.dstreak=now-S.daily<48*3600e3?S.dstreak+1:1;S.daily=now;
    const n=gain(1500+Math.min(30,S.dstreak)*150);xp(40);if(S.dstreak%7===0)add('banknote');return say('📅','Daily reward',`You got ${B}${fmt(n)}. Streak: ${S.dstreak} day${S.dstreak>1?'s':''}${S.dstreak%7===0?' · bonus 🧾 Bank Note!':''}`,'good')}
  if(k==='weekly'){const now=Date.now();if(now-S.weekly<7*24*3600e3)return note('Weekly is ready in '+hm(S.weekly+7*24*3600e3-now));S.weekly=now;const n=gain(12000);xp(150);add('scratch',3);return say('🗓️','Weekly reward',`You got ${B}${fmt(n)} and 🎟️×3 scratch cards!`,'good')}
  if(cdLeft(k))return;
  if(k==='beg'){setCd(k);const who=pick(NPC);if(chance(lucky()?.85:.68)){const n=gain(ri(20,180+S.lvl*12));xp(5);let extra='';if(chance(.08)){const it=pick(['worm','rock','coin','petfood','scratch']);add(it);extra=` and a ${IT[it].ic} ${IT[it].n}`}
      return say('🥺',who+' felt generous',`They gave you ${B}${fmt(n)}${extra}.`,'good')}xp(2);return say('🙅',who,pick(BEGNO),'bad')}
  if(k==='search')return choose('🔎','Where do you want to search?',shuffle(['couch','library','mailbox','park','attic','laundry','bus stop','dumpster','car','pocket','fountain','museum','sewer','haunted house']).slice(0,3).map(p=>[p,{couch:'🛋️',library:'📚',mailbox:'📬',park:'🌳',attic:'🏚️',laundry:'🧺','bus stop':'🚏',dumpster:'🗑️',car:'🚗',pocket:'👖',fountain:'⛲',museum:'🏛️',sewer:'🕳️','haunted house':'👻'}[p]]),p=>{
      setCd(k);const risky=['sewer','haunted house','dumpster'].includes(p);if(risky&&chance(.1)){xp(3);return say('💀',`You searched the ${p}`,`Something grabbed you. `+die(),'bad')}
      if(chance(.22)){xp(2);return say('🫥',`You searched the ${p}`,'Nothing but lint and regret.','bad')}
      const n=gain(ri(40,risky?700:350)+S.lvl*8);let extra='';if(chance(risky?.3:.12)){const it=lootRoll([['coin',30],['letter',15,1],['ring',4,1],['scratch',20],['petfood',20],['clover',6,1]]);add(it);extra=` You also found a ${IT[it].ic} <b>${IT[it].n}</b>!`}
      xp(6);say('🔎',`You searched the ${p}`,`You found ${B}${fmt(n)}.${extra}`,'good')});
  if(k==='fish'||k==='hunt'||k==='dig'){const tool={fish:'rod',hunt:'bow',dig:'shovel'}[k];if(!has(tool)){tab='shop';render();return note(`You need a ${IT[tool].ic} ${IT[tool].n} first`)}
    setCd(k);const T={fish:[['boot',12],['fish',40],['shrimp',22],['tropical',14,1],['puffer',7,1],['squid',4,1],['octopus',1.6,1],['shark',.6,1],['whale',.12,1]],
      hunt:[['rabbit',34],['duck',26],['turkey',15,1],['boar',9,1],['deer',6,1],['fox',3,1],['bear',1,1],['dragon',.06,1]],
      dig:[['rock',22],['worm',30],['coin',20,1],['letter',12,1],['ring',4,1],['fossil',1.6,1],['gem',.7,1],['rune',.25,1]]}[k];
    if(chance(.1)){xp(3);return say(IT[tool].ic,{fish:'The fish got away',hunt:'You missed everything',dig:'You hit bedrock'}[k],'Better luck next time.','bad')}
    if(k==='hunt'&&chance(.03)){xp(3);return say('🐻','A bear chased you',die(),'bad')}
    const it=lootRoll(T),n=it==='whale'||it==='dragon'||it==='rune'?1:ri(1,k==='dig'?2:3);add(it,n);S.stats[k+'C']+=n;xp(8);
    let br='';if(chance(.025)){add(tool,-1);br=` Your ${IT[tool].ic} ${IT[tool].n} broke!`}
    const rare=IT[it].s>=1300;return say(IT[it].ic,{fish:'You went fishing',hunt:'You went hunting',dig:'You dug a hole'}[k],`You got <b>${n}× ${IT[it].n}</b> (worth ${B}${fmt(IT[it].s*n)}).${br}`,rare?'good':'')}
  if(k==='crime')return choose('🦹','Pick a crime',shuffle([['jaywalk','🚸'],['steal a library book','📕'],['graffiti a vowel','🎨'],['prank call','📞'],['skip a queue','🧍'],['forge a signature','✍️'],['sneak into a cinema','🎬'],['hack a crossword','🧩'],['smuggle commas','📦'],['rig a spelling bee','🐝']]).slice(0,3),p=>{
      setCd(k);const r=rnd();if(r<(lucky()?.62:.52)){const n=gain(ri(150,900)+S.lvl*25);xp(10);return say('🦹',`You chose to ${p}`,`Got away with ${B}${fmt(n)}!`,'good')}
      if(r<.92){const f=Math.min(S.wallet,ri(100,500));S.wallet-=f;xp(3);return say('🚓',`You tried to ${p}`,`You got caught and paid a ${B}${fmt(f)} fine.`,'bad')}
      xp(2);return say('💀',`You tried to ${p}`,'It went very wrong. '+die(),'bad')});
  if(k==='post'){if(!has('laptop')){tab='shop';render();return note('You need a 💻 Laptop to post')}
    return choose('💻','What do you post?',[['pun','🤭'],['haiku','🌸'],['hot take','🔥'],['word of the day','📖'],['meme','🖼️'],['tongue twister','👅']].sort(()=>rnd()-.5).slice(0,3),p=>{
      setCd(k);const r=rnd();if(chance(.03)){add('laptop',-1);xp(2);return say('💥','Your laptop exploded','People hated your '+p+' so much the laptop gave up.','bad')}
      const likes=Math.floor((r<.15?ri(0,20):r<.8?ri(50,900):r<.97?ri(900,5000):ri(5000,60000))*(lucky()?1.5:1)),n=gain(Math.round(likes*1.1)+ri(10,60));xp(9);
      say('💻',`You posted a ${p}`,`${fmt(likes)} likes · ads paid ${B}${fmt(n)}.${likes>5000?' It went viral! 🚀':''}`,likes>5000?'good':'')})}
  if(k==='work'){if(S.job==null){tab='jobs';render();return note('Pick a job first')}return workShift()}
  if(k==='highlow'){const h=ri(1,100);return choose('🔢',`Your hint is ${h}. Is the secret number higher or lower?`,[['higher','⬆️'],['lower','⬇️'],['jackpot (exact)','🎯']],p=>{setCd(k);const s=ri(1,100);
      const win=p==='higher'?s>h:p==='lower'?s<h:s===h;if(win){const n=gain(p[0]==='j'?50000:ri(80,320));xp(4);return say('🔢','High-Low',`The number was ${s}. You win ${B}${fmt(n)}!`,'good')}xp(1);say('🔢','High-Low',`The number was ${s}. No luck.`,'bad')})}
}
const shuffle=a=>a.map(x=>[rnd(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const hm=ms=>{const m=Math.ceil(ms/60000);return m>=60?Math.floor(m/60)+'h '+m%60+'m':m+'m'};
let pend=null;
function choose(ic,q,opts,cb){const k=curAct;pend=v=>{curAct=k;try{cb(v)}finally{curAct=null}};modal(`<div class="ec-game"><div style="font-size:44px">${ic}</div><h2 style="margin:6px 0">${q}</h2><div class="ec-choice">${opts.map(o=>Array.isArray(o)?o:[o,'❔']).map(([v,i])=>`<button data-ecc="${v}"><span class="ic">${i}</span>${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div><button class="big ghost" data-ecx style="margin-top:14px">Never mind</button></div>`,true)}
document.addEventListener('click',e=>{if(e.target.closest('[data-ecx]')){pend=null;try{closeModal()}catch(x){}snd('tap');return}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ecc]');if(b&&pend){const f=pend;pend=null;try{closeModal()}catch(x){}snd('tap');f(b.dataset.ecc)}});

/* ---------- work minigames ---------- */
const wordList=()=>((window.WORDS&&WORDS.common)||'planet garden silver rocket puzzle window').split(/\s+/).filter(w=>/^[a-z]{4,8}$/.test(w));
let wg=null;
function workShift(){const j=JOBS[S.job],kind=pick(['scramble','type','memory','math']);let q,ans,html,limit=12000;
  if(kind==='scramble'){ans=pick(wordList());let s=ans;for(let i=0;i<20&&s===ans;i++)s=shuffle(ans.split('')).join('');q=s.toUpperCase();html=`<p>Unscramble the word</p><div class="w">${q}</div><input data-wa autocomplete="off">`}
  else if(kind==='type'){ans=Array.from({length:3},()=>pick(wordList())).join(' ');html=`<p>Type this exactly</p><div class="w" style="font-size:22px;letter-spacing:1px">${ans.toUpperCase()}</div><input data-wa autocomplete="off">`;limit=15000}
  else if(kind==='math'){const a=ri(6,40),b=ri(3,25),op=pick(['+','−','×']);ans=String(op==='+'?a+b:op==='−'?a-b:a*b);html=`<p>Quick maths!</p><div class="w">${a} ${op} ${b}</div><input data-wa autocomplete="off" inputmode="numeric">`;limit=9000}
  else{const E=['🍎','🎈','🐸','⭐','🎲','🌙','🍩','🚗'],seq=shuffle(E).slice(0,4);ans=seq.join('');wg={kind,seq,got:[]};
    modal(`<div class="ec-game"><h2 style="margin:0">${j[1]} ${j[0]} shift</h2><p>Remember the order!</p><div class="w" style="font-size:42px;letter-spacing:8px" data-mem>${seq.join(' ')}</div><div data-memopts></div></div>`,true);
    setTimeout(()=>{const m=document.querySelector('[data-mem]');if(!m)return;m.textContent='❔ ❔ ❔ ❔';document.querySelector('[data-memopts]').innerHTML=`<div class="ec-choice" style="grid-template-columns:repeat(4,1fr)">${shuffle(E).map(x=>`<button data-mem2="${x}" style="font-size:28px">${x}</button>`).join('')}</div>`},2600);return}
  wg={kind,ans,t0:Date.now(),limit};modal(`<div class="ec-game"><h2 style="margin:0">${j[1]} ${j[0]} shift</h2>${html}<div class="ec-timer"><i data-wt style="width:100%"></i></div><button class="ec-btn g" data-wsub style="width:100%;padding:13px">Submit</button></div>`,true);
  setTimeout(()=>{const i=document.querySelector('[data-wa]');if(i)i.focus();const t=document.querySelector('[data-wt]');if(t){t.style.transitionDuration=limit+'ms';requestAnimationFrame(()=>t.style.width='0%')}},50)}
function workDone(ok){curAct='work';const j=JOBS[S.job];setCd('work');S.shifts++;wg=null;try{closeModal()}catch(x){}const pay=gain(ok?j[3]+ri(0,j[3]*.2):Math.round(j[3]*.25));xp(ok?14:4);
  say(j[1],ok?`Great shift as ${j[0]}`:`Sloppy shift as ${j[0]}`,`${ok?'Your boss is impressed.':'Your boss sighs.'} You earned ${B}${fmt(pay)}.`,ok?'good':'bad')}
document.addEventListener('click',e=>{if(!wg)return;if(e.target.closest('[data-wsub]')){const v=(document.querySelector('[data-wa]')?.value||'').trim().toLowerCase().replace(/\s+/g,' ');workDone(v===wg.ans&&Date.now()-wg.t0<=wg.limit+400)}
  const m=e.target.closest('[data-mem2]');if(m&&wg.kind==='memory'){wg.got.push(m.dataset.mem2);m.disabled=true;m.style.opacity=.4;document.querySelector('[data-mem]').textContent=wg.got.join(' ')+' ❔'.repeat(4-wg.got.length);
    if(wg.got[wg.got.length-1]!==wg.seq[wg.got.length-1])workDone(false);else if(wg.got.length===4)workDone(true)}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&wg&&e.target.matches&&e.target.matches('[data-wa]'))document.querySelector('[data-wsub]')?.click()});

/* ---------- random event ---------- */
let ev=null;
function maybeEvent(){if(ev||!root.classList.contains('on')||!chance(.05))return;const w=pick(wordList()).toUpperCase(),boss=pick([['👺','A Letter Goblin'],['🐲','A Grammar Dragon'],['👾','A Typo Invader'],['🦖','A Thesaurus Rex']]);
  ev={w,t:Date.now()};modal(`<div class="ec-game"><div style="font-size:60px">${boss[0]}</div><h2 style="margin:4px 0">${boss[1]} appeared!</h2><p>Type <b>${w}</b> within 8 seconds to defeat it.</p><input data-evw autocomplete="off"><div class="ec-timer"><i data-evt style="width:100%"></i></div><button class="ec-btn g" data-evs style="width:100%;padding:13px">Attack!</button></div>`,true);
  setTimeout(()=>{document.querySelector('[data-evw]')?.focus();const t=document.querySelector('[data-evt]');if(t){t.style.transition='width 8000ms linear';requestAnimationFrame(()=>t.style.width='0%')}},50);
  ev.to=setTimeout(()=>{if(ev){ev=null;try{closeModal()}catch(x){}say(boss[0],boss[1]+' escaped','Too slow! It ran off laughing.','bad')}},8000);ev.boss=boss}
document.addEventListener('click',e=>{if(ev&&e.target.closest('[data-evs]')){const v=(document.querySelector('[data-evw]').value||'').trim().toUpperCase();if(v!==ev.w)return note('Not quite!');clearTimeout(ev.to);const b=ev.boss;ev=null;try{closeModal()}catch(x){}
  const n=gain(ri(800,3000));const it=pick(['clover','banknote','energy','xpboost','lifesaver']);add(it);xp(25);say(b[0],'You defeated '+b[1].toLowerCase(),`Reward: ${B}${fmt(n)} and a ${IT[it].ic} ${IT[it].n}!`,'good')}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&ev&&e.target.matches&&e.target.matches('[data-evw]'))document.querySelector('[data-evs]')?.click()});

/* ---------- using items ---------- */
function use(k){if(!has(k))return;const it=IT[k];
  if(k==='clover'){add(k,-1);S.luck=Math.max(Date.now(),S.luck)+600e3;return say('🍀','Feeling lucky','Better luck on everything for 10 minutes.','good')}
  if(k==='xpboost'){add(k,-1);S.xpb=Math.max(Date.now(),S.xpb)+600e3;return say('📘','Studied the thesaurus','Double XP for 10 minutes.','good')}
  if(k==='energy'){add(k,-1);S.cd={};return say('🥤','Energy!','All your cooldowns are reset.','good')}
  if(k==='banknote'){add(k,-1);const n=ri(5000,15000);S.bankMax+=n;return say('🧾','Bank Note used',`+${fmt(n)} bank space.`,'good')}
  if(k==='scratch'){add(k,-1);const r=rnd();const n=r<.005?20000:r<.1?400:r<.35?150:0;if(n)gain(n);return say('🎟️','Scratch card',n?`You won ${B}${fmt(n)}!`:'No match. Try again!',n>=20000?'good':n?'':'bad')}
  if(k==='petfood'){if(!S.pet)return note('You have no pet');add(k,-1);S.pet.food=Date.now();S.pet.xp+=10;if(S.pet.xp>=S.pet.lv*30){S.pet.xp=0;S.pet.lv++;note(`${PETS[S.pet.k].ic} ${S.pet.name} is now level ${S.pet.lv}!`)}save();return render()}
  note('This item can’t be used')}
function sell(k,n){n=Math.min(n,S.inv[k]||0);if(!n)return;const v=IT[k].s*n;add(k,-n);S.wallet+=v;snd('coin');save();res={ic:IT[k].ic,title:'Sold',text:`${n}× ${IT[k].n} for ${B}${fmt(v)}`,kind:'good'};render()}
function craft(i){const [out,need]=RECIPES[i];if(!Object.entries(need).every(([k,n])=>(S.inv[k]||0)>=n))return note('Missing ingredients');Object.entries(need).forEach(([k,n])=>add(k,-n));add(out);S.stats.crafts++;xp(12);say(IT[out].ic,'Crafted '+IT[out].n,`Worth ${B}${fmt(IT[out].s)}.`,'good')}

/* ---------- stocks ---------- */
function stockTick(){const now=Date.now();let n=Math.min(60,Math.floor((now-(S.pxT||now))/15000));if(!S.pxT)S.pxT=now;
  for(let k=0;k<n;k++)STOCKS.forEach(([t,,p0],i)=>{const a=S.px[t],l=a[a.length-1],vol=[.03,.05,.09,.025,.14][i],drift=(p0-l)/p0*.02;let v=l*(1+drift+(rnd()-.5)*2*vol);if(chance(.01))v*=chance(.5)?1.5:.6;a.push(Math.max(.5,Math.round(v*100)/100));if(a.length>60)a.shift()});
  if(n)S.pxT+=n*15000;
  S.bots.forEach(b=>{b.w=Math.max(0,Math.round(b.w*(1+(rnd()-.42)*.03*n)))})}
function chart(cv,t){const a=S.px[t],c=cv.getContext('2d'),W=cv.width=cv.clientWidth*2||300,H=cv.height=140;const mn=Math.min(...a),mx=Math.max(...a),up=a[a.length-1]>=a[0];
  c.clearRect(0,0,W,H);const cs=getComputedStyle(document.body),gc=cs.getPropertyValue('--card').trim()||'#9fe0b0',rc=cs.getPropertyValue('--bad').trim()||'#ff6b7f';c.strokeStyle=up?gc:rc;c.lineWidth=3;c.beginPath();a.forEach((v,i)=>{const x=i/(Math.max(1,a.length-1))*W,y=H-8-(v-mn)/((mx-mn)||1)*(H-16);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
  c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.globalAlpha=.15;c.fillStyle=up?gc:rc;c.fill();c.globalAlpha=1}

/* ---------- achievements ---------- */
const ACH=[['first','First Steps','Do 1 action',()=>S.stats.actions>=1],['busy','Busy Bee','Do 100 actions',()=>S.stats.actions>=100],['grind','No Life','Do 1,000 actions',()=>S.stats.actions>=1000],
 ['k10','Pocket Money','Earn 10,000 in total',()=>S.stats.earned>=1e4],['k100','Big Earner','Earn 100,000 in total',()=>S.stats.earned>=1e5],['m1','Millionaire','Reach 1,000,000 net worth',()=>net()>=1e6],
 ['fish50','Angler','Catch 50 fish',()=>S.stats.fishC>=50],['hunt50','Ranger','Hunt 50 animals',()=>S.stats.huntC>=50],['dig50','Mole','Dig up 50 things',()=>S.stats.digC>=50],
 ['whale','Whale Watcher','Catch a whale',()=>has('whale')],['dragon','Dragon Slayer','Hunt a dragon',()=>has('dragon')],['rune','Rune Reader','Dig up a rune tile',()=>has('rune')],
 ['die','Oops','Lose your wallet once',()=>S.deaths>=1],['pet','Best Friend','Adopt a pet',()=>!!S.pet],['petlv','Pet Pro','Raise a pet to level 10',()=>S.pet&&S.pet.lv>=10],
 ['rob','Sticky Fingers','Rob someone 10 times',()=>S.stats.robs>=10],['craft','Chef','Craft 10 things',()=>S.stats.crafts>=10],['lv10','Rising Star','Reach level 10',()=>S.lvl>=10],
 ['lv30','Veteran','Reach level 30',()=>S.lvl>=30],['crown','Royalty','Own a Golden Crown',()=>has('crown')],['top','Top of the Charts','Be #1 on the leaderboard',()=>rank()===1],
 ['bank','Saver','Have 100,000 in the bank',()=>S.bank>=1e5],['stock','Investor','Own stock in all 5 companies',()=>STOCKS.every(([t])=>S.stk[t]>0)]];
function checkAch(){ACH.forEach(([id,n,,f])=>{if(!S.ach.includes(id)&&f()){S.ach.push(id);S.wallet+=1000;note(`🏅 Achievement: ${n} (+1,000)`)}})}
const rank=()=>1+S.bots.filter(b=>b.w>net()).length;

/* ---------- rendering ---------- */
function topHTML(){const p=Math.min(100,S.xp/needXp(S.lvl)*100),bon=[lucky()?'Lucky':'',S.xpb>Date.now()?'2× XP':'',petBonus()?`Pet +${Math.round(petBonus()*100)}%`:''].filter(Boolean).join(' · ');return `<div class="head"><button class="back" data-echome>‹ Back</button><h2>WordConomy</h2>
  <div class="ec-money"><div class="money" title="Wallet">${B}${fmt(S.wallet)}</div><div class="money" title="Bank"><small>Bank</small>${fmt(S.bank)}</div></div></div>
  <div class="ec-lv"><b>Lv ${S.lvl}</b><div class="ec-xp" title="${fmt(S.xp)}/${fmt(needXp(S.lvl))} XP"><i style="width:${p}%"></i></div><span>${bon?bon+' · ':''}Worth ${fmt(net())}</span></div>
  <div class="ec-tabs" role="tablist">${[['play','Earn'],['jobs','Jobs'],['shop','Shop'],['inv','Inventory'],['bank','Bank'],['craft','Craft'],['pets','Pets'],['stocks','Stocks'],['rob','Rob'],['lb','Leaderboard'],['prof','Profile']].map(([k,n])=>`<button data-ectab="${k}" role="tab" aria-selected="${tab===k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>`}
const resHTML=()=>res&&res.story&&!res.done?'<div data-scene></div>':res?`<div class="ec-res ${res.kind||''}"><div class="ec-big">${res.ic}</div><div><b>${res.title}</b><p>${res.text}</p></div></div>`:'';
function bodyHTML(){
  if(tab==='play')return resHTML()+`<div class="ec-acts">${ACTS.map(([k,n,ic,a,b])=>{const c=k==='daily'?Math.max(0,S.daily+20*3600e3-Date.now()):k==='weekly'?Math.max(0,S.weekly+7*24*3600e3-Date.now()):cdLeft(k)*1000;
      const need={fish:'rod',hunt:'bow',dig:'shovel',post:'laptop'}[k];const sub=need&&!has(need)?`Needs ${IT[need].ic}`:k==='work'?(S.job!=null?JOBS[S.job][0]:'Pick a job'):k==='daily'?`Streak ${S.dstreak}`:k==='weekly'?'Big reward':`${CD[k]}s cooldown`;
      return `<button class="ec-act${c?' wait':''}" data-eca="${k}"><i class="t" aria-hidden="true">${{highlow:'HL',daily:'DY',weekly:'WK'}[k]||n[0]}</i><div><b>${n}</b>${c?`<small>Ready in <span class="cd" data-cdk="${k}">${k==='daily'||k==='weekly'?hm(c):Math.ceil(c/1000)+'s'}</span></small>`:`<small>${sub}</small>`}</div></button>`}).join('')}</div>
    <div class="ec-h">Activity</div><div class="ec-log">${S.log.slice(res&&res.story&&!res.done?1:0,15).map(l=>`<div>${l}</div>`).join('')||'<div>Tap an action to start earning Wordbucks!</div>'}</div>`;
  if(tab==='jobs')return `<div class="ec-list">${JOBS.map(([n,ic,lv,pay],i)=>`<div class="ec-row"><span class="ic">${ic}</span><div class="tx"><b>${n}</b><small>Level ${lv}+ · ${B}${fmt(pay)} per shift</small></div>${S.job===i?'<span class="ec-btn g">Your job</span>':`<button class="ec-btn" data-ecjob="${i}" ${S.lvl<lv?'disabled':''}>${S.lvl<lv?'Level '+lv:'Apply'}</button>`}</div>`).join('')}</div>
    <p style="font-size:13px;opacity:.7">Each shift is a quick mini-game: unscramble, type, memory or maths. Do it right for full pay. Shifts worked: ${S.shifts}.${S.job!=null?' <button class="ec-btn n" data-ecquit>Quit job</button>':''}</p>`;
  if(tab==='shop')return `<div class="ec-list">${Object.entries(IT).filter(([,x])=>x.p).map(([k,x])=>`<div class="ec-row"><span class="ic">${x.ic}</span><div class="tx"><b>${x.n} ${S.inv[k]?`<span style="opacity:.6;font-size:12px">(own ${S.inv[k]})</span>`:''}</b><small>${x.d}</small></div><button class="ec-btn" data-ecbuy="${k}" ${S.wallet<x.p?'disabled':''}>${B}${fmt(x.p)}</button></div>`).join('')}</div>`;
  if(tab==='inv'){const e=Object.entries(S.inv).filter(([k])=>IT[k]);return resHTML()+(e.length?`<div class="ec-list">${e.sort((a,b)=>IT[b[0]].s-IT[a[0]].s).map(([k,n])=>{const x=IT[k],usable=x.t==='use';
      return `<div class="ec-row"><span class="ic">${x.ic}</span><div class="tx"><b>${x.n} ×${n}</b><small>Sells for ${B}${fmt(x.s)} each${x.d?' · '+x.d:''}</small></div>${usable?`<button class="ec-btn g" data-ecuse="${k}">Use</button>`:''}<button class="ec-btn n" data-ecsell="${k}" data-n="1">Sell 1</button>${n>1?`<button class="ec-btn n" data-ecsell="${k}" data-n="${n}">All</button>`:''}</div>`}).join('')}</div>
      <p style="text-align:right"><button class="ec-btn" data-ecsellloot>Sell all loot</button></p>`:'<p style="opacity:.7">Your inventory is empty. Go fish, hunt, dig or search!</p>')}
  if(tab==='bank')return `<div class="ec-grid2"><div class="ec-card"><h3>🏦 Bank</h3><p style="margin:0 0 8px;font-size:14px;opacity:.8">Money in the bank can't be robbed or lost when you die. Bank space grows as you play and level up.</p>
     <div class="ec-pill" style="justify-content:space-between;margin-bottom:8px"><span>Bank</span><span>${B}${fmt(S.bank)} / ${fmt(S.bankMax)}</span></div><div class="ec-bar"><i style="width:${Math.min(100,S.bank/S.bankMax*100)}%"></i></div></div>
     <div class="ec-card"><h3>Move money</h3><div class="ec-in"><input type="number" min="1" placeholder="Amount" data-ecamt></div><div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button class="ec-btn g" data-ecdep>Deposit</button><button class="ec-btn g" data-ecdep="max">Deposit max</button><button class="ec-btn" data-ecwd>Withdraw</button><button class="ec-btn" data-ecwd="all">Withdraw all</button></div></div></div>`;
  if(tab==='craft')return resHTML()+`<div class="ec-list">${RECIPES.map(([o,need],i)=>{const ok=Object.entries(need).every(([k,n])=>(S.inv[k]||0)>=n);return `<div class="ec-row"><span class="ic">${IT[o].ic}</span><div class="tx"><b>${IT[o].n}</b><small>${Object.entries(need).map(([k,n])=>`<span style="color:${(S.inv[k]||0)>=n?'#4ade80':'#ff8a9a'}">${IT[k].ic} ${S.inv[k]||0}/${n}</span>`).join(' · ')} → worth ${B}${fmt(IT[o].s)}</small></div><button class="ec-btn" data-eccraft="${i}" ${ok?'':'disabled'}>Craft</button></div>`}).join('')}</div>`;
  if(tab==='pets'){if(S.pet){const P=PETS[S.pet.k],fed=Date.now()-S.pet.food,full=Math.max(0,100-fed/(24*3600e3)*100);
      return `<div class="ec-card" style="text-align:center"><div class="ec-pet">${P.ic}</div><h3 style="font-size:22px">${S.pet.name} <span style="opacity:.6;font-size:14px">Level ${S.pet.lv} ${P.n}</span></h3>
       <div class="ec-lab" style="font-size:12px;font-weight:800;opacity:.7;margin:8px 0 4px">Fullness</div><div class="ec-bar"><i style="width:${full}%"></i></div><p style="font-size:13px;opacity:.8">${full>0?`Gives +${Math.round(petBonus()*100)}% on everything you earn.`:'Hungry! No bonus until fed. Unfed for 3 days, it runs away.'}</p>
       <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="ec-btn g" data-ecuse="petfood" ${has('petfood')?'':'disabled'}>Feed 🥫 (${S.inv.petfood||0})</button><button class="ec-btn" data-ecpat>Pat</button><button class="ec-btn n" data-ecrename>Rename</button></div></div>`}
    return `<p style="opacity:.8">Adopt a pet. Fed pets give a bonus on everything you earn and level up as you care for them.</p><div class="ec-list">${Object.entries(PETS).map(([k,p])=>`<div class="ec-row"><span class="ic">${p.ic}</span><div class="tx"><b>${p.n}</b><small>Adopt for ${B}${fmt(p.p)}</small></div><button class="ec-btn" data-ecpet="${k}" ${S.wallet<p.p?'disabled':''}>Adopt</button></div>`).join('')}</div>`}
  if(tab==='stocks')return `<p style="opacity:.8;font-size:13px;margin-top:0">Prices move every 15 seconds, even while you're away. Buy low, sell high!</p><div class="ec-grid2">${STOCKS.map(([t,n])=>{const a=S.px[t],l=last(t),ch=(l/a[0]-1)*100;
    return `<div class="ec-card"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>${t} <span style="opacity:.6;font-size:12px">${n}</span></h3><b style="color:${ch>=0?'var(--card)':'var(--bad)'}">${ch>=0?'▲':'▼'} ${Math.abs(ch).toFixed(1)}%</b></div>
     <canvas class="ec-cv" data-ecchart="${t}"></canvas><div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:13px;font-weight:800"><span>${B}${l.toFixed(2)}</span><span>Own ${S.stk[t]||0}</span></div>
     <div style="display:flex;gap:6px;margin-top:6px"><button class="ec-btn g" data-ecstk="${t}" data-n="1">Buy 1</button><button class="ec-btn g" data-ecstk="${t}" data-n="10">Buy 10</button><button class="ec-btn r" data-ecstk="${t}" data-n="-1">Sell 1</button><button class="ec-btn r" data-ecstk="${t}" data-n="-all">Sell all</button></div></div>`}).join('')}</div>`;
  if(tab==='rob')return resHTML()+`<p style="opacity:.8;font-size:13px;margin-top:0">Try to steal from another player's wallet. Get caught and you pay them a fine. Some carry padlocks… You need ${B}1,000 in your wallet to rob.</p>
    <div class="ec-list">${S.bots.slice().sort((a,b)=>b.w-a.w).map(b=>`<div class="ec-row"><span class="ic">🦝</span><div class="tx"><b>${b.n}</b><small>Wallet about ${B}${fmt(b.w*.2)}</small></div><button class="ec-btn r" data-ecrob="${b.n}" ${cdLeft('rob')||S.wallet<1000?'disabled':''}>${cdLeft('rob')?cdLeft('rob')+'s':'Rob'}</button></div>`).join('')}</div>`;
  if(tab==='lb'){const all=[...S.bots.map(b=>({n:b.n,w:b.w})),{n:'You',w:net(),me:1}].sort((a,b)=>b.w-a.w);return `<div class="ec-list">${all.map((x,i)=>`<div class="ec-row" style="${x.me?'margin:0 -14px;padding-left:14px;padding-right:14px;background:rgba(255,255,255,.12)':''}"><span class="ic" style="font:900 18px Archivo">${['🥇','🥈','🥉'][i]||'#'+(i+1)}</span><div class="tx"><b>${x.n}</b><small>Net worth</small></div><b>${B}${fmt(x.w)}</b></div>`).join('')}</div>`}
  if(tab==='prof')return `<div class="ec-grid2"><div class="ec-card"><h3>📊 Stats</h3>${[['Level',S.lvl],['Net worth',fmt(net())],['Total earned',fmt(S.stats.earned)],['Actions',fmt(S.stats.actions)],['Fish caught',S.stats.fishC],['Animals hunted',S.stats.huntC],['Things dug',S.stats.digC],['Successful robberies',S.stats.robs],['Times robbed',S.stats.robbed],['Deaths',S.deaths],['Shifts worked',S.shifts],['Rank','#'+rank()]].map(([a,b])=>`<div style="display:flex;justify-content:space-between;font-size:14px;padding:3px 0"><span style="opacity:.75">${a}</span><b>${b}</b></div>`).join('')}</div>
    <div class="ec-card"><h3>🏅 Achievements ${S.ach.length}/${ACH.length}</h3><div class="ec-badges">${ACH.map(([id,n,d])=>`<div class="ec-badge ${S.ach.includes(id)?'on':''}"><b>${S.ach.includes(id)?'🏅':'🔒'} ${n}</b>${d}</div>`).join('')}</div></div></div>
    <p style="text-align:center;margin-top:16px"><button class="ec-btn r" data-ecreset>Start over</button></p><p style="font-size:12px;opacity:.55;text-align:center">Wordbucks are play money for this game only.</p>`;
  return ''}
function render(){if(!root.classList.contains('on'))return;const sc=root.querySelector('.ec-body')?.scrollTop||0,tx=root.querySelector('.ec-tabs')?.scrollLeft||0;
  root.innerHTML=`<div class="ec-wrap">${topHTML()}<div class="ec-body">${bodyHTML()}</div></div>`;root.querySelector('.ec-body').scrollTop=sc;const ts=root.querySelector('.ec-tabs');ts.scrollLeft=tx;const on=ts.querySelector('.on');if(on){const l=on.offsetLeft-ts.offsetLeft,r=l+on.offsetWidth;if(l<ts.scrollLeft)ts.scrollLeft=l-8;else if(r>ts.scrollLeft+ts.clientWidth)ts.scrollLeft=r-ts.clientWidth+8}mountScene();
  root.querySelectorAll('[data-ecchart]').forEach(c=>chart(c,c.dataset.ecchart))}
function lightTick(){if(!root.classList.contains('on'))return;tick++;S.seen=Date.now();
  if(tab==='play'){let need=false;root.querySelectorAll('[data-cdk]').forEach(el=>{const k=el.dataset.cdk;if(k==='daily'||k==='weekly')return;const c=cdLeft(k);if(c)el.textContent=c+'s';else need=true});if(need)render()}
  if(tab==='rob'&&tick%1===0){root.querySelectorAll('[data-ecrob]').forEach(b=>{const c=cdLeft('rob');b.disabled=!!c||S.wallet<1000;b.textContent=c?c+'s':'Rob'})}
  if(tick%15===0){stockTick();save();if(tab==='stocks'||tab==='lb')render()}
  if(tick%20===0)maybeEvent();
  if(S.pet&&Date.now()-S.pet.food>3*24*3600e3){note(`${PETS[S.pet.k].ic} ${S.pet.name} ran away because it was hungry…`);S.pet=null;save();render()}}
setInterval(lightTick,1000);

root.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if('echome' in d){snd('back');show('menu');return}
  if(d.ectab){tab=d.ectab;res=null;snd('tap');if(tab==='stocks'||tab==='lb')stockTick();render();return}
  if(d.eca){snd('tap');act(d.eca);render();return}
  if(d.ecjob!=null){S.job=+d.ecjob;save();snd('coin');note(`You're hired as ${JOBS[S.job][0]}!`);tab='play';render();return}
  if('ecquit' in d){S.job=null;save();render();return}
  if(d.ecbuy){const x=IT[d.ecbuy];if(S.wallet<x.p)return note('Not enough in your wallet');S.wallet-=x.p;add(d.ecbuy);snd('coin');save();checkAch();note(`Bought ${x.ic} ${x.n}`);render();return}
  if(d.ecuse){snd('tap');use(d.ecuse);render();return}
  if(d.ecsell){sell(d.ecsell,+d.n);return}
  if('ecsellloot' in d){let v=0;Object.entries(S.inv).forEach(([k,n])=>{if(IT[k]&&(IT[k].t==='loot'||IT[k].t==='food')){v+=IT[k].s*n;delete S.inv[k]}});S.wallet+=v;snd('coin');res={ic:'💰',title:'Sold all loot',text:`You got ${B}${fmt(v)}.`,kind:'good'};save();render();return}
  if(d.ecdep!=null){const amt=d.ecdep==='max'?Infinity:+root.querySelector('[data-ecamt]').value;const n=Math.floor(Math.min(amt,S.wallet,S.bankMax-S.bank));if(!(n>0))return note(S.bank>=S.bankMax?'Your bank is full':'Nothing to deposit');S.wallet-=n;S.bank+=n;snd('coin');save();note(`Deposited ${fmt(n)}`);render();return}
  if(d.ecwd!=null){const amt=d.ecwd==='all'?Infinity:+root.querySelector('[data-ecamt]').value;const n=Math.floor(Math.min(amt,S.bank));if(!(n>0))return note('Nothing to withdraw');S.bank-=n;S.wallet+=n;snd('coin');save();note(`Withdrew ${fmt(n)}`);render();return}
  if(d.eccraft!=null){craft(+d.eccraft);return}
  if(d.ecpet){const p=PETS[d.ecpet];if(S.wallet<p.p)return;S.wallet-=p.p;S.pet={k:d.ecpet,name:p.n,lv:1,xp:0,food:Date.now()};snd('coin');save();checkAch();render();return}
  if('ecpat' in d){if(S.pet){S.pet.xp+=1;if(S.pet.xp>=S.pet.lv*30){S.pet.xp=0;S.pet.lv++;note(`Level ${S.pet.lv}!`)}save();note(pick(['❤️ It loves you','😊 Happy wiggle','💤 It purrs and dozes off','✨ It does a little spin']))}return}
  if('ecrename' in d){const n=prompt('New name for your pet?',S.pet.name);if(n){S.pet.name=n.slice(0,20);save();render()}return}
  if(d.ecstk){const tk=d.ecstk,p=last(tk);let n=d.n==='-all'?-(S.stk[tk]||0):+d.n;if(n>0){if(S.wallet<p*n)return note('Not enough in your wallet');S.wallet-=Math.round(p*n);S.stk[tk]=(S.stk[tk]||0)+n}
    else{n=Math.min(-n,S.stk[tk]||0);if(!n)return;S.wallet+=Math.round(p*n);S.stk[tk]-=n}snd('coin');save();checkAch();render();return}
  if(d.ecrob){if(cdLeft('rob')||S.wallet<1000)return;curAct='rob';const b=S.bots.find(x=>x.n===d.ecrob);setCd('rob');
    if(b.pad&&chance(.8)){b.pad=false;say('🔒',`${b.n} had a padlock`,'You fumbled with it and ran off empty-handed.','bad');return}
    if(chance(lucky()?.55:.42)){const n=Math.round(b.w*.2*(.1+rnd()*.4));b.w-=n;b.pad=chance(.3);S.stats.robs++;gain(n);xp(10);say('🦝',`You robbed ${b.n}`,`You stole ${B}${fmt(n)}!`,'good')}
    else{const f=Math.round(S.wallet*.15);S.wallet-=f;b.w+=f;xp(2);say('🚓',`${b.n} caught you`,`You paid them ${B}${fmt(f)}.`,'bad')}return}
  if('ecreset' in d){if(confirm('Start WordConomy over from scratch? This deletes your progress here.')){S=fresh();S.bots=BOTS.map((n,i)=>({n,w:ri(200,4000)*(i+1),pad:chance(.3)}));S.px={};STOCKS.forEach(([t,,p])=>S.px[t]=[p]);S.pxT=Date.now()-40*15000;res=null;save();render()}return}});

// sometimes a bot robs you while you're away
function awayRob(){const away=Date.now()-(S.seen||Date.now());S.seen=Date.now();if(away>10*60e3&&S.wallet>2000&&chance(.35)){
  if(has('padlock')){add('padlock',-1);res={ic:'🔒',title:'Someone tried to rob you',text:'Your padlock stopped them! It broke in the process.',kind:'good'}}
  else{const n=Math.round(S.wallet*(.1+rnd()*.25)),b=pick(S.bots);S.wallet-=n;b.w+=n;S.stats.robbed++;res={ic:'🦝',title:`${b.n} robbed you while you were away`,text:`They took ${B}${fmt(n)}. Keep money in the bank or buy a 🔒 Padlock.`,kind:'bad'}}}save()}
return {open(){stockTick();awayRob();render()},_test:{get S(){return S},act,use,IT,JOBS}};
})();
