/* Word Rack — 20 extra word games. installGames(W) is called by the main script with its helpers. */
function installGames(W){
const $=W.$,DICT=W.DICT,COMMON=W.COMMON;
const BY={};COMMON.forEach(w=>(BY[w.length]=BY[w.length]||[]).push(w));
const pick=a=>a[Math.random()*a.length|0];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const word=(lo,hi)=>pick(BY[lo+(Math.random()*(hi-lo+1)|0)]);
const U=s=>s.toUpperCase();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const VOW='aeiou',CONS='bcdfghjklmnpqrstvwxyz';
const scramble=w=>{let s;do{s=shuf(w.split('')).join('')}while(s===w&&new Set(w).size>1);return s};
const sameLetters=(a,b)=>a.length===b.length&&a.split('').sort().join('')===b.split('').sort().join('');
const tiles=(s,size=40)=>`<div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap">${U(s).split('').map(c=>`<div class="t" style="--s:${size}px">${c===' '?'':esc(c)}</div>`).join('')}</div>`;
const hist=a=>`<div class="hist">${a.map(w=>`<span>${esc(U(w))}</span>`).join('')}</div>`;

/* ---------- runner ---------- */
const body=$('#mgBody'),inp=$('#mgIn'),form=$('#mgForm'),msg=$('#mgMsg');
let cur=null;
const ctx={
  get body(){return body},
  add(p,n=1){if(!cur||cur.over)return;cur.score=Math.max(0,cur.score+p);cur.count+=n;upd();if(p>0){W.ptPop(p,'#mgCard');W.sfx.good(Math.min(6,2+Math.round(p/250)))}},
  lose(p){if(!cur||cur.over)return;cur.score=Math.max(0,cur.score-p);upd();W.sfx.bad()},
  say(t,cls='good'){msg.innerHTML=`<span class="${cls}">${esc(t)}</span>`},
  label(t){cur.label=t;upd()},
  timer(t){$('#mgTimer').textContent=t;$('#mgTimer').style.visibility=t===''?'hidden':'visible'},
  every(fn,ms){const id=setInterval(()=>{if(!W.paused())fn()},ms);cur.clean.push(()=>clearInterval(id));return id},
  later(fn,ms){const id=setTimeout(fn,ms);cur.clean.push(()=>clearTimeout(id));return id},
  loop(fn){let last=performance.now(),id;const f=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;if(!W.paused())fn(dt);if(cur&&!cur.over)id=requestAnimationFrame(f)};id=requestAnimationFrame(f);cur.clean.push(()=>cancelAnimationFrame(id))},
  end(note){finish(note)},
  focus(){if(cur&&cur.g.input)setTimeout(()=>inp.focus({preventScroll:true}),50)},
  append(c){inp.value+=c;inp.focus({preventScroll:true})},
  get over(){return !cur||cur.over}
};
let shown=0,raf;
function upd(){
  $('#mgLbl').textContent=cur.label!=null?cur.label:'WORDS: '+cur.count;
  cancelAnimationFrame(raf);const from=shown,to=cur.score,t0=performance.now(),D=900*W.SP();
  const step=now=>{const k=Math.min(1,(now-t0)/D),e=1-(1-k)**3;shown=Math.round(from+(to-from)*e);$('#mgScore').textContent='SCORE: '+W.pad(shown);if(k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);
}
function open(g){
  cleanup();cur={g,score:0,count:0,label:null,clean:[],over:false,running:false};shown=0;
  W.show('mini');$('#mgTitle').textContent=g.name;$('#mgAva').innerHTML=W.me();W.applyCard();
  $('#mgScore').textContent='SCORE: 0000';$('#mgLbl').textContent='WORDS: 0';msg.innerHTML='';body.innerHTML='';inp.value='';
  form.style.display=g.input?'':'none';inp.placeholder=g.ph||'Type a word';
  ctx.timer(g.time?W.fmt(g.time):'');
  if(W.settings.howto)W.modal(`<h2>${esc(g.name)}</h2><p>${esc(g.how)}</p><div class="demo">${tiles(g.icon.padEnd(2,' ').slice(0,3),40)}</div><button class="small" data-act="mgStart">Start</button><br><button data-act="mgBack" style="margin-top:14px;font-size:13px;font-weight:700;opacity:.55;min-height:32px">Back to games</button>`,true);
  else begin();
}
function begin(){
  const g=cur.g;cur.running=true;W.sfx.tap();g.start(ctx);
  if(g.time){cur.left=g.time;ctx.every(()=>{if(cur.over)return;cur.left--;ctx.timer(W.fmt(Math.max(0,cur.left)));$('#mgTimer').classList.toggle('low',cur.left<=10);if(cur.left<=10&&cur.left>0)W.sfx.tick();if(cur.left<=0)finish()},1000)}
  ctx.focus();
}
function cleanup(){if(cur){cur.clean.forEach(f=>f());cur.clean=[]}$('#mgTimer').classList.remove('low')}
function finish(note){
  if(!cur||cur.over)return;cur.over=true;cleanup();W.sfx.end();
  const g=cur.g,st=W.stats.mg[g.id]=Object.assign({played:0,best:0,total:0},W.stats.mg[g.id]||{}),prev=st.best;
  st.played++;st.total+=cur.score;st.best=Math.max(st.best,cur.score);W.saveStats();
  const rew=W.reward(cur.score,cur.count,cur.score>prev&&prev>0);
  W.later(()=>W.modal(`<h2>${cur.score>prev&&cur.score>0?'New best!':'Game over'}</h2>
    ${note?`<p style="margin:4px 0 6px">${note}</p>`:''}
    <div class="res">${W.pad(cur.score)}</div>
    <p style="margin:0 0 6px">${esc(g.name)} · best ${Math.max(prev,cur.score)}</p>${rew}
    <button class="big" data-act="mgAgain">Play again</button><button class="big ghost" data-act="mgBack">More games</button>`),450);
}
form.addEventListener('submit',e=>{e.preventDefault();if(!cur||cur.over||!cur.running)return;const v=inp.value.toLowerCase().replace(/[^a-z]/g,'');inp.value='';if(v&&cur.g.onWord)cur.g.onWord(v,ctx);ctx.focus()});
document.addEventListener('keydown',e=>{if(!cur||cur.over||!cur.running||!$('#mini').classList.contains('on')||W.paused())return;if(!cur.g.input&&cur.g.onKey){if(cur.g.onKey(e.key,ctx)!==false)e.preventDefault()}});
body.addEventListener('click',e=>{if(cur&&!cur.over&&cur.running&&cur.g.onClick)cur.g.onClick(e,ctx)});
$('#mgQuit').onclick=()=>{if(!cur)return;cleanup();if(cur)cur.over=true;W.show('modes')};
W.onAct((a)=>{
  if(a==='mgStart'){W.close();begin();return true}
  if(a==='mgAgain'){W.close();open(cur.g);return true}
  if(a==='mgBack'){W.close();if(cur){cleanup();cur.over=true}W.show('modes');return true}
});

/* ---------- the games ---------- */
const G=[];
const score=(w,m=50)=>w.length*m;

/* 1 Code Word: guess a 5-letter word in 6 tries */
G.push({id:'codeword',name:'Code Word',icon:'CW',desc:'Guess the 5-letter word in 6 tries',time:0,input:true,ph:'5-letter guess',
  how:'Guess the hidden 5-letter word in 6 tries. Teal = right letter, right spot. Gold = in the word, wrong spot. Grey = not in the word.',
  start(c){this.ans=word(5,5);this.rows=[];this.keys={};this.draw(c);c.label('TRIES: 0/6')},
  draw(c){const rows=[];for(let i=0;i<6;i++){const r=this.rows[i];rows.push(`<div class="cwr">${[0,1,2,3,4].map(j=>r?`<div class="cwc ${r.s[j]}">${U(r.w[j])}</div>`:`<div class="cwc"></div>`).join('')}</div>`)}
    c.body.innerHTML=`<div class="cw">${rows.join('')}</div><div class="kb">${'qwertyuiopasdfghjklzxcvbnm'.split('').map(k=>`<span class="${this.keys[k]||''}">${U(k)}</span>`).join('')}</div>`},
  onWord(w,c){if(w.length!==5)return c.say('Use exactly 5 letters','bad');if(!DICT.has(w))return c.say(U(w)+' (Not in the vocabulary)','bad');
    const a=this.ans.split(''),s=Array(5).fill('x');w.split('').forEach((ch,i)=>{if(ch===a[i]){s[i]='g';a[i]=null}});
    w.split('').forEach((ch,i)=>{if(s[i]!=='g'){const k=a.indexOf(ch);if(k>=0){s[i]='y';a[k]=null}}});
    w.split('').forEach((ch,i)=>{const rank={g:3,y:2,x:1};if((rank[s[i]])>(rank[this.keys[ch]]||0))this.keys[ch]=s[i]});
    this.rows.push({w,s});this.draw(c);c.label(`TRIES: ${this.rows.length}/6`);
    if(w===this.ans){c.add((7-this.rows.length)*500);c.say('Solved!');c.later(()=>c.end(`Solved in ${this.rows.length} ${this.rows.length===1?'try':'tries'}: <b>${U(this.ans)}</b>`),900)}
    else if(this.rows.length>=6){c.say('Out of tries','bad');c.later(()=>c.end(`The word was <b>${U(this.ans)}</b>`),900)}else W.sfx.tap()}});

/* 2 Letter Hunt: guess letters to reveal words, 6 lives total */
G.push({id:'hunt',name:'Letter Hunt',icon:'A?',desc:'Reveal hidden words letter by letter',time:0,input:false,
  how:'Tap or type letters to reveal the hidden word. Wrong letters cost a heart. Solve as many words as you can before your 6 hearts run out.',
  start(c){this.lives=6;this.next(c)},
  next(c){this.ans=word(5,8);this.got=new Set();this.miss=new Set();this.draw(c)},
  draw(c){c.label('HEARTS: '+'♥'.repeat(this.lives));
    c.body.innerHTML=`<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center">${this.ans.split('').map(ch=>`<div class="t" style="--s:40px;${this.got.has(ch)?'':'background:rgba(0,0,0,.25);box-shadow:inset 0 3px 6px #0005'}">${this.got.has(ch)?U(ch):''}</div>`).join('')}</div>
    <div class="kb big2">${'abcdefghijklmnopqrstuvwxyz'.split('').map(k=>`<button data-k="${k}" class="${this.got.has(k)?'g':this.miss.has(k)?'x':''}" ${this.got.has(k)||this.miss.has(k)?'disabled':''}>${U(k)}</button>`).join('')}</div>`},
  guess(k,c){if(this.got.has(k)||this.miss.has(k))return;
    if(this.ans.includes(k)){this.got.add(k);W.sfx.tap();if(this.ans.split('').every(ch=>this.got.has(ch))){this.draw(c);c.add(score(this.ans,80)+this.lives*40);c.say(U(this.ans)+' solved!');c.later(()=>{if(!c.over)this.next(c)},900);return}}
    else{this.miss.add(k);this.lives--;W.sfx.bad();if(this.lives<=0){this.draw(c);return c.later(()=>c.end(`The word was <b>${U(this.ans)}</b>`),700)}}
    this.draw(c)},
  onClick(e,c){const b=e.target.closest('[data-k]');if(b)this.guess(b.dataset.k,c)},
  onKey(k,c){if(/^[a-z]$/i.test(k))this.guess(k.toLowerCase(),c);else return false}});

/* 3 Scramble */
G.push({id:'scramble',name:'Scramble',icon:'SC',desc:'Unscramble words against the clock',time:60,input:true,
  how:'Unscramble each word before time runs out. Any real word that uses all the letters counts. Type “skip” to pass.',
  start(c){this.next(c)},next(c){this.ans=word(4,7);this.s=scramble(this.ans);c.body.innerHTML=tiles(this.s,46)+`<div class="mgsub">${this.ans.length} letters</div>`},
  onWord(w,c){if(w==='skip'){c.say('Skipped: '+U(this.ans),'bad');return this.next(c)}
    if(sameLetters(w,this.ans)&&DICT.has(w)){c.add(score(w,100));c.say(U(w)+' (+'+score(w,100)+')');this.next(c)}else c.say(U(w)+' doesn’t fit','bad')}});

/* 4 Word Search */
G.push({id:'search',name:'Word Search',icon:'WS',desc:'Find 8 hidden words in a letter grid',time:180,input:false,
  how:'Find the 8 listed words hidden in the grid. Tap the first letter, then the last letter of a word. Words run across, down or diagonally, forwards or backwards.',
  start(c){const N=10,g=Array(N*N).fill(''),words=[];const dirs=[[1,0],[0,1],[1,1],[-1,0],[0,-1],[-1,-1],[1,-1],[-1,1]];let tries=0;
    while(words.length<8&&tries<4000){tries++;const w=word(4,7);if(words.some(x=>x.w===w))continue;const [dx,dy]=pick(dirs),x0=Math.random()*N|0,y0=Math.random()*N|0;
      const ex=x0+dx*(w.length-1),ey=y0+dy*(w.length-1);if(ex<0||ey<0||ex>=N||ey>=N)continue;let ok=true;
      for(let i=0;i<w.length;i++){const k=(y0+dy*i)*N+x0+dx*i;if(g[k]&&g[k]!==w[i]){ok=false;break}}if(!ok)continue;
      const cells=[];for(let i=0;i<w.length;i++){const k=(y0+dy*i)*N+x0+dx*i;g[k]=w[i];cells.push(k)}words.push({w,cells,found:false})}
    for(let i=0;i<N*N;i++)if(!g[i])g[i]=pick('eeeeaaaiioonnrrttsslcdmphbgfyw'.split(''));
    Object.assign(this,{N,g,words,sel:null,fcells:new Set()});this.draw(c)},
  draw(c){c.label(`FOUND: ${this.words.filter(w=>w.found).length}/8`);
    c.body.innerHTML=`<div class="ws">${this.g.map((ch,i)=>`<b data-i="${i}" class="${this.sel===i?'sel':''} ${this.fcells.has(i)?'f':''}">${U(ch)}</b>`).join('')}</div>
    <div class="hist">${this.words.map(w=>`<span style="${w.found?'text-decoration:line-through;opacity:.5':''}">${U(w.w)}</span>`).join('')}</div>`},
  onClick(e,c){const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;
    if(this.sel==null){this.sel=i;W.sfx.tap();return this.draw(c)}
    const a=this.sel;this.sel=null;const hit=this.words.find(w=>!w.found&&((w.cells[0]===a&&w.cells.at(-1)===i)||(w.cells[0]===i&&w.cells.at(-1)===a)));
    if(hit){hit.found=true;hit.cells.forEach(k=>this.fcells.add(k));c.add(score(hit.w,100));c.say(U(hit.w)+' (+'+score(hit.w,100)+')');
      if(this.words.every(w=>w.found)){this.draw(c);return c.later(()=>c.end('You found all 8 words!'),700)}}
    else if(a!==i)c.say('Not a listed word','bad');this.draw(c)}});

/* 5 Letter Grid: connect neighbouring letters */
G.push({id:'grid',name:'Letter Grid',icon:'LG',desc:'Spell words by joining touching letters',time:120,input:true,
  how:'Make words from letters that touch each other (including diagonally) in the 4×4 grid, using each square once per word. Tap letters or type, then press Enter. 3+ letters.',
  start(c){const D=['aaeegn','abbjoo','achops','affkps','aoottw','cimotu','deilrx','delrvy','distty','eeghnw','eeinsu','ehrtvw','eiosst','elrtty','himnqu','hlnnrz'];
    this.g=shuf(D).map(d=>pick(d.split('')));this.found=[];this.draw(c)},
  draw(c){c.body.innerHTML=`<div class="lgrid">${this.g.map((ch,i)=>`<div class="t" data-i="${i}" style="--s:58px;cursor:pointer">${ch==='q'?'Qu':U(ch)}</div>`).join('')}</div>${hist(this.found)}`},
  path(w){const g=this.g.map(ch=>ch==='q'?'qu':ch);const dfs=(i,pos,used)=>{const s=g[i];if(!w.startsWith(s,pos))return false;const np=pos+s.length;if(np===w.length)return true;used.add(i);
      const x=i%4,y=i/4|0;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const nx=x+dx,ny=y+dy,j=ny*4+nx;if((dx||dy)&&nx>=0&&ny>=0&&nx<4&&ny<4&&!used.has(j)&&dfs(j,np,used))return true}used.delete(i);return false};
    return g.some((_,i)=>dfs(i,0,new Set()))},
  onClick(e,c){const t=e.target.closest('[data-i]');if(t){const ch=this.g[+t.dataset.i];c.append(ch==='q'?'qu':ch);W.sfx.tap()}},
  onWord(w,c){if(w.length<3)return c.say('3 letters minimum','bad');if(this.found.includes(w))return c.say(U(w)+' (Already used)','bad');
    if(!this.path(w))return c.say(U(w)+' isn’t in the grid','bad');if(!DICT.has(w))return c.say(U(w)+' (Not in the vocabulary)','bad');
    const p={3:100,4:200,5:400,6:800}[w.length]||1200;this.found.unshift(w);c.add(p);c.say(`${U(w)} (+${p})`);this.draw(c)}});

/* 6 Center Letter */
G.push({id:'center',name:'Center Letter',icon:'CL',desc:'Every word must use the middle letter',time:180,input:true,
  how:'Make words of 4+ letters from the 7 letters. Every word must include the highlighted middle letter. Letters can be reused. Use all 7 for a big bonus.',
  start(c){const pool=W.SEEDS[7].filter(w=>new Set(w).size===7);const s=pick(pool);this.L=shuf(s.split(''));this.mid=pick(this.L);this.ring=this.L.filter(x=>x!==this.mid);this.found=[];this.draw(c)},
  draw(c){const r=this.ring,t=(ch,mid)=>`<div class="t" data-ch="${ch}" style="--s:${mid?64:54}px;cursor:pointer;${mid?'--tbg:linear-gradient(#fff3b0,#f5c542);--tedge:#b8860b;--tink:#3a2600':''}">${U(ch)}</div>`;
    c.body.innerHTML=`<div class="hive"><div>${t(r[0])}${t(r[1])}</div><div>${t(r[2])}${t(this.mid,1)}${t(r[3])}</div><div>${t(r[4])}${t(r[5])}</div></div>${hist(this.found)}`},
  onClick(e,c){const t=e.target.closest('[data-ch]');if(t){c.append(t.dataset.ch);W.sfx.tap()}},
  onWord(w,c){if(w.length<4)return c.say('4 letters minimum','bad');if(!w.includes(this.mid))return c.say('Must use '+U(this.mid),'bad');
    if([...w].some(ch=>!this.L.includes(ch)))return c.say('Only use the 7 letters','bad');if(this.found.includes(w))return c.say(U(w)+' (Already used)','bad');
    if(!DICT.has(w))return c.say(U(w)+' (Not in the vocabulary)','bad');
    const pang=this.L.every(ch=>w.includes(ch)),p=(w.length===4?100:w.length*100)+(pang?1000:0);this.found.unshift(w);c.add(p);c.say(`${U(w)} (+${p})${pang?' · uses all 7!':''}`);this.draw(c)}});

/* 7 Speed Type */
G.push({id:'speed',name:'Speed Type',icon:'ST',desc:'Type the words as fast as you can',time:60,input:true,ph:'Type the word',
  how:'Type each word exactly as shown and press Enter. Longer words score more. See how many you can type in 60 seconds.',
  start(c){this.q=[word(3,8),word(3,8),word(3,8),word(3,8)];this.draw(c)},
  draw(c){c.body.innerHTML=`<div class="mgword">${U(this.q[0])}</div><div class="mgsub" style="opacity:.55">${this.q.slice(1).map(U).join(' · ')}</div>`},
  onWord(w,c){if(w===this.q[0]){c.add(score(w,60));c.say(`${U(w)} (+${score(w,60)})`);this.q.shift();this.q.push(word(3,8));this.draw(c)}else c.say('Typo! Try again','bad')}});

/* 8 Fill the Gap */
G.push({id:'gap',name:'Fill the Gap',icon:'_A',desc:'Fill in the missing letters',time:60,input:true,
  how:'Type the whole word with the missing letters filled in. Any real word that fits the pattern counts. Type “skip” to pass.',
  start(c){this.next(c)},
  next(c){const w=word(5,7),n=w.length>5?2:1,idx=shuf([...Array(w.length).keys()]).slice(0,n);this.ans=w;this.pat=w.split('').map((ch,i)=>idx.includes(i)?'_':ch).join('');
    c.body.innerHTML=`<div class="mgword">${this.pat.toUpperCase().split('').join(' ')}</div><div class="mgsub">${n} missing letter${n>1?'s':''}</div>`},
  onWord(w,c){if(w==='skip'){c.say('Skipped: '+U(this.ans),'bad');return this.next(c)}
    const fits=w.length===this.pat.length&&[...this.pat].every((ch,i)=>ch==='_'||ch===w[i]);
    if(fits&&DICT.has(w)){c.add(score(w,80));c.say(`${U(w)} (+${score(w,80)})`);this.next(c)}else c.say(fits?U(w)+' (Not in the vocabulary)':'Doesn’t match the pattern','bad')}});

/* 9 Word Chain */
G.push({id:'chain',name:'Word Chain',icon:'WC',desc:'Each word starts with the last letter',time:60,input:true,
  how:'Each new word must start with the last letter of the previous word. No repeats, 3+ letters. Keep the chain going!',
  start(c){this.last=word(4,6);this.used=[this.last];this.draw(c)},
  draw(c){const L=this.last.at(-1);c.body.innerHTML=`<div class="mgword">${U(this.last)}</div><div class="mgsub">Next word starts with <b style="font-size:22px;color:var(--enter)">${U(L)}</b></div>${hist(this.used.slice(-12).reverse())}`},
  onWord(w,c){if(w[0]!==this.last.at(-1))return c.say('Must start with '+U(this.last.at(-1)),'bad');if(w.length<3)return c.say('3 letters minimum','bad');
    if(this.used.includes(w))return c.say(U(w)+' (Already used)','bad');if(!DICT.has(w))return c.say(U(w)+' (Not in the vocabulary)','bad');
    this.used.push(w);this.last=w;c.add(score(w,60));c.say(`${U(w)} (+${score(w,60)})`);this.draw(c)}});

/* 10 Real or Fake */
G.push({id:'realfake',name:'Real or Fake',icon:'R?',desc:'Spot the made-up words',time:60,input:false,
  how:'Is the word real or made up? Tap Real or Fake (or press R / F, or the left / right arrows). Streaks score extra; wrong answers cost points.',
  start(c){this.streak=0;this.next(c)},
  next(c){const real=Math.random()<.5;let w=word(4,8);if(!real){let f,t=0;do{const a=w.split(''),i=Math.random()*a.length|0;a[i]=VOW.includes(a[i])?pick(VOW.replace(a[i],'').split('')):pick(CONS.replace(a[i],'').split(''));
      if(Math.random()<.4){const j=Math.random()*a.length|0;a[j]=VOW.includes(a[j])?pick(VOW.split('')):pick(CONS.split(''))}f=a.join('');t++}while(DICT.has(f)&&t<50);w=f}
    this.w=w;this.real=DICT.has(w);c.body.innerHTML=`<div class="mgword">${U(w)}</div><div class="two"><button data-a="1">Real</button><button data-a="0" class="fk">Fake</button></div><div class="mgsub">Streak: ${this.streak}</div>`},
  ans(r,c){if(r===this.real){this.streak++;c.add(100+Math.min(10,this.streak)*20);c.say(this.real?'Real!':'Fake!')}else{this.streak=0;c.lose(50);c.say(`${U(this.w)} is ${this.real?'real':'fake'}`,'bad')}this.next(c)},
  onClick(e,c){const b=e.target.closest('[data-a]');if(b)this.ans(b.dataset.a==='1',c)},
  onKey(k,c){if(k==='r'||k==='R'||k==='ArrowLeft')this.ans(true,c);else if(k==='f'||k==='F'||k==='ArrowRight')this.ans(false,c);else return false}});

/* 11 Word Rain */
G.push({id:'rain',name:'Word Rain',icon:'WR',desc:'Type falling words before they land',time:0,input:true,ph:'Type a falling word',
  how:'Words fall from the sky. Type a word and press Enter to pop it before it hits the ground. You have 3 lives, and it gets faster!',
  start(c){this.lives=3;this.drops=[];this.t=0;this.spawn=0;c.body.innerHTML='<div class="rain" id="rain"></div>';this.area=c.body.firstChild;c.label('LIVES: ♥♥♥');
    c.loop(dt=>{this.t+=dt;this.spawn-=dt;const speed=26+this.t*1.1;
      if(this.spawn<=0){const w=word(3,7);const el=document.createElement('span');el.textContent=U(w);el.style.left=(12+Math.random()*76)+'%';this.area.appendChild(el);this.drops.push({w,el,y:-30});this.spawn=Math.max(.9,2.6-this.t*.03)}
      const H=this.area.clientHeight;for(const d of this.drops.slice()){d.y+=speed*dt;d.el.style.top=d.y+'px';
        if(d.y>H-26){d.el.remove();this.drops.splice(this.drops.indexOf(d),1);this.lives--;W.sfx.bad();c.label('LIVES: '+('♥'.repeat(Math.max(0,this.lives))||'—'));if(this.lives<=0){c.end(`You lasted ${Math.round(this.t)} seconds`);return}}}})},
  onWord(w,c){const d=this.drops.filter(x=>x.w===w).sort((a,b)=>b.y-a.y)[0];if(!d)return c.say('No falling '+U(w),'bad');
    d.el.classList.add('pop');setTimeout(()=>d.el.remove(),250);this.drops.splice(this.drops.indexOf(d),1);c.add(score(w,60));c.say(`${U(w)} (+${score(w,60)})`)}});

/* 12 Longest Word: 5 rounds */
G.push({id:'longest',name:'Longest Word',icon:'LW',desc:'Find the longest word from 9 letters',time:0,input:true,
  how:'You get 9 letters and 20 seconds per round. Find the longest word you can — only your longest counts. 5 rounds.',
  start(c){this.round=0;this.next(c)},
  next(c){this.round++;const v=3+(Math.random()<.5?1:0),L=[];for(let i=0;i<9;i++)L.push(i<v?pick('aaeeiioou'.split('')):pick('bccddfgghlllmmnnnprrrssstttvwy'.split('')));
    this.L=shuf(L);this.best='';this.left=20;this.draw(c);c.timer(W.fmt(this.left));c.label(`ROUND: ${this.round}/5`);
    if(this.tick)clearInterval(this.tick);this.tick=c.every(()=>{if(c.over)return;this.left--;c.timer(W.fmt(Math.max(0,this.left)));if(this.left<=0){clearInterval(this.tick);this.done(c)}},1000)},
  draw(c){c.body.innerHTML=tiles(this.L.join(''),36)+`<div class="mgsub">Best this round: <b>${this.best?U(this.best)+' ('+this.best.length+')':'—'}</b></div>`},
  fits(w){const k={};for(const ch of this.L)k[ch]=(k[ch]||0)+1;for(const ch of w){if(!k[ch])return false;k[ch]--}return true},
  onWord(w,c){if(this.left<=0)return;if(!this.fits(w))return c.say('Use only the 9 letters','bad');if(!DICT.has(w))return c.say(U(w)+' (Not in the vocabulary)','bad');
    if(w.length>this.best.length){this.best=w;c.say(`${U(w)} — ${w.length} letters!`);W.sfx.good(3);this.draw(c)}else c.say(`${U(w)} isn’t longer than ${U(this.best)}`,'bad')},
  done(c){const all=W.DLIST.filter(w=>w.length>this.best.length&&this.fits(w)).sort((a,b)=>b.length-a.length);const p=this.best.length**2*25;
    if(p)c.add(p);c.say(this.best?`${U(this.best)} scores ${p}${all[0]?' · longest: '+U(all[0]):''}`:(all[0]?'Longest was '+U(all[0]):'No word'),this.best?'good':'bad');
    c.later(()=>{if(c.over)return;if(this.round>=5)c.end();else this.next(c)},1800)}});

/* 13 Word Ladder */
G.push({id:'ladder',name:'Word Ladder',icon:'WL',desc:'Change one letter at a time',time:180,input:true,ph:'Next 4-letter word',
  how:'Get from the top word to the target by changing one letter at a time. Every step must be a real 4-letter word. Type “hint” for help (costs points), “undo” to go back.',
  nb(w,set){const out=[];for(let i=0;i<4;i++)for(const ch of 'abcdefghijklmnopqrstuvwxyz'){if(ch===w[i])continue;const n=w.slice(0,i)+ch+w.slice(i+1);if(set.has(n))out.push(n)}return out},
  bfs(a,set){const prev={[a]:null},q=[a],dist={[a]:0};while(q.length){const w=q.shift();for(const n of this.nb(w,set))if(!(n in prev)){prev[n]=w;dist[n]=dist[w]+1;q.push(n)}}return {prev,dist}},
  start(c){this.c4=new Set(BY[4]);this.all4=new Set(W.DLIST.filter(w=>w.length===4));this.n=0;this.next(c)},
  next(c){let s,t,tries=0;do{s=pick(BY[4]);const {dist}=this.bfs(s,this.c4);const cand=Object.keys(dist).filter(w=>dist[w]>=3&&dist[w]<=5);if(cand.length){t=pick(cand);this.par=dist[t]}tries++}while(!t&&tries<40);
    this.s=s;this.t=t;this.steps=[s];this.n++;this.draw(c)},
  draw(c){c.label(`LADDER: ${this.n}`);c.body.innerHTML=`<div class="lad">${this.steps.map(w=>tiles(w,34)).join('')}<div class="mgsub">↓ ${this.par} steps or fewer for a bonus</div>${tiles(this.t,34).replace(/class="t"/g,'class="t" data-g')}</div>`;
    c.body.querySelectorAll('[data-g]').forEach(e=>e.style.cssText+=';--tbg:linear-gradient(#fff3b0,#f5c542);--tedge:#b8860b;--tink:#3a2600')},
  onWord(w,c){const cur=this.steps.at(-1);
    if(w==='undo'){if(this.steps.length>1)this.steps.pop();return this.draw(c)}
    if(w==='hint'){const {prev}=this.bfs(this.t,this.c4);const h=prev[cur];if(h){c.lose(100);c.say('Try '+U(h),'good')}else c.say('No hint from here — try undo','bad');return}
    if(w.length!==4)return c.say('Use 4 letters','bad');if([...w].filter((ch,i)=>ch!==cur[i]).length!==1)return c.say('Change exactly one letter','bad');
    if(!this.all4.has(w))return c.say(U(w)+' (Not in the vocabulary)','bad');
    this.steps.push(w);W.sfx.tap();
    if(w===this.t){const n=this.steps.length-1,p=1000+Math.max(0,this.par*2-n)*150;c.add(p);c.say(`Done in ${n} steps (+${p})`);this.draw(c);c.later(()=>{if(!c.over)this.next(c)},1100)}else this.draw(c)}});

/* 14 No Vowels */
G.push({id:'novowel',name:'No Vowels',icon:'NV',desc:'Guess words with the vowels removed',time:60,input:true,
  how:'The vowels have been taken out. Type the full word. Any real word with the same consonants in the same order counts. Type “skip” to pass.',
  strip:w=>w.replace(/[aeiou]/g,''),
  start(c){this.next(c)},next(c){let w;do{w=word(5,8)}while(this.strip(w).length<3||this.strip(w).length===w.length);this.ans=w;c.body.innerHTML=`<div class="mgword">${U(this.strip(w))}</div>`},
  onWord(w,c){if(w==='skip'){c.say('Skipped: '+U(this.ans),'bad');return this.next(c)}
    if(this.strip(w)===this.strip(this.ans)&&DICT.has(w)){c.add(score(w,90));c.say(`${U(w)} (+${score(w,90)})`);this.next(c)}else c.say('Not quite','bad')}});

/* 15–17 Starts With / Ends With / Letter Combo */
const PF=['st','co','re','pr','tr','br','ca','ma','pa','de','in','gr','ba','sh','ch','po','sa','fl','cr','pl','bl','sp','ha','mo','wa','ro','se','li'];
const SF=['er','ly','ed','al','st','nt','on','le','se','ty','ck','re','es','ic','ate','ing','ter','ion','ent','ous'];
const CB=['th','qu','oo','ea','ai','ph','sh','ch','gh','st','ou','ee','io','rn','mb','ow','nk','sp','ll','ss','ck','ar','or','ig'];
const affix=(id,name,icon,desc,how,list,test,label)=>G.push({id,name,icon,desc,time:60,input:true,how,
  start(c){this.a=pick(list);this.found=[];this.draw(c)},
  draw(c){c.body.innerHTML=`<div class="mgsub">${label}</div><div class="mgword" style="font-size:52px">${U(this.a)}</div>${hist(this.found)}`},
  onWord(w,c){if(w.length<3)return c.say('3 letters minimum','bad');if(!test(w,this.a)||w===this.a)return c.say(`Must ${label.toLowerCase()} ${U(this.a)}`,'bad');
    if(this.found.includes(w))return c.say(U(w)+' (Already used)','bad');if(!DICT.has(w))return c.say(U(w)+' (Not in the vocabulary)','bad');
    this.found.unshift(w);c.add(score(w,50));c.say(`${U(w)} (+${score(w,50)})`);this.draw(c)}});
affix('starts','Starts With','S…','Words that begin with the letters','Type as many words as you can that start with the letters shown. 3+ letters, no repeats.',PF,(w,a)=>w.startsWith(a),'Start with');
affix('ends','Ends With','…E','Words that end with the letters','Type as many words as you can that end with the letters shown. 3+ letters, no repeats.',SF,(w,a)=>w.endsWith(a),'End with');
affix('combo','Letter Combo','·TH·','Words containing a letter pair','Type as many words as you can that contain the letters shown, side by side, anywhere in the word. 3+ letters, no repeats.',CB,(w,a)=>w.includes(a),'Contain');

/* 18 Memory */
G.push({id:'memory',name:'Memory',icon:'ME',desc:'Remember the word, then type it',time:0,input:true,ph:'Type the word you saw',
  how:'A word flashes for a moment. When it disappears, type it from memory. Words get longer as you go. 3 lives.',
  start(c){this.lives=3;this.len=4;this.next(c)},
  next(c){c.label('LIVES: '+'♥'.repeat(this.lives));this.w=word(Math.min(8,this.len),Math.min(8,this.len));this.hidden=false;
    c.body.innerHTML=`<div class="mgword">${U(this.w)}</div><div class="mgsub">Remember it…</div>`;
    c.later(()=>{if(c.over)return;this.hidden=true;c.body.innerHTML=`<div class="mgword">${'•'.repeat(this.w.length)}</div><div class="mgsub">Type it now</div>`;c.focus()},(1100+this.w.length*180)*1)},
  onWord(w,c){if(!this.hidden)return;if(w===this.w){c.add(score(w,100));c.say('Correct!');this.len++;this.next(c)}
    else{this.lives--;c.say('It was '+U(this.w),'bad');W.sfx.bad();if(this.lives<=0)return c.later(()=>c.end(),700);this.next(c)}}});

/* 19 Backwards */
G.push({id:'backwards',name:'Backwards',icon:'BK',desc:'Type each word in reverse',time:60,input:true,ph:'Type it backwards',
  how:'Type each word backwards — CAT becomes TAC. Longer words score more.',
  start(c){this.next(c)},next(c){this.w=word(3,7);c.body.innerHTML=`<div class="mgword">${U(this.w)}</div><div class="mgsub">→ type it backwards</div>`},
  onWord(w,c){if(w===[...this.w].reverse().join('')){c.add(score(w,80));c.say(`${U(w)} (+${score(w,80)})`);this.next(c)}else c.say('Not backwards yet!','bad')}});

/* 20 ABC Order */
G.push({id:'abc',name:'ABC Order',icon:'AZ',desc:'Tap the words in alphabetical order',time:60,input:false,
  how:'Tap the words in alphabetical order, A to Z. Finish a set for a bonus. Wrong taps cost points. You can also press 1–5.',
  start(c){this.next(c)},
  next(c){const s=new Set();while(s.size<5)s.add(word(4,7));this.ws=shuf([...s]);this.order=[...s].sort();this.i=0;this.draw(c)},
  draw(c){c.body.innerHTML=`<div class="abc">${this.ws.map((w,k)=>`<button data-w="${w}" class="${this.order.indexOf(w)<this.i?'done':''}"><small>${k+1}</small>${U(w)}</button>`).join('')}</div>`},
  tap(w,c){if(this.order.indexOf(w)<this.i)return;if(w===this.order[this.i]){this.i++;W.sfx.tap();if(this.i>=5){c.add(500);c.say('Set complete (+500)');return this.next(c)}this.draw(c)}else{c.lose(50);c.say(`${U(w)} isn’t next`,'bad')}},
  onClick(e,c){const b=e.target.closest('[data-w]');if(b)this.tap(b.dataset.w,c)},
  onKey(k,c){if(/^[1-5]$/.test(k))this.tap(this.ws[+k-1],c);else return false}});

W.GAMES=G;
return {games:G,open:id=>open(G.find(g=>g.id===id))};
}
