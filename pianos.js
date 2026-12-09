// Piano looks for the on-screen keyboard.
// Each look is a colour scheme for the cabinet, the key-bed felt, the keys and the control panel,
// loosely modelled on Roland digital pianos. Pick one with the "Piano" menu; the choice is saved in the browser.
(()=>{
const LOOKS={
  'fp10':      {name:'Roland FP-10 · black',            body:'#1c1c1f',panel:'#121214',felt:'#7a1622',white:'#f7f6f2',black:'#111113',gap:'#9a9aa0',btn:'#38383d',led:'#ff4d4d',ctl:'fp10'},
  'fp30x-b':   {name:'Roland FP-30X · black',           body:'#19191b',panel:'#0d0d0f',felt:'#7a1622',white:'#f8f7f3',black:'#101012',gap:'#9a9aa0',btn:'#2c2c31',led:'#ff5a5a',ctl:'row',gloss:.06},
  'fp30x-w':   {name:'Roland FP-30X · white',           body:'#eeede8',panel:'#e2e1dc',felt:'#8c1d2a',white:'#fbfaf7',black:'#141416',gap:'#b9b8b3',btn:'#cfcec8',led:'#e23b3b',ctl:'row',light:true},
  'fp60x-b':   {name:'Roland FP-60X · black',           body:'#161618',panel:'#0b0b0d',felt:'#7a1622',white:'#f8f7f3',black:'#0f0f11',gap:'#9a9aa0',btn:'#2a2a2f',led:'#ff5a5a',ctl:'display',lcd:'#d8f0ff',gloss:.08},
  'fp60x-w':   {name:'Roland FP-60X · white',           body:'#efeee9',panel:'#e4e3de',felt:'#8c1d2a',white:'#fbfaf7',black:'#141416',gap:'#b9b8b3',btn:'#cbcac4',led:'#e23b3b',ctl:'display',lcd:'#cfe9ff',light:true},
  'fp90x-b':   {name:'Roland FP-90X · black',           body:'#121214',panel:'#08080a',felt:'#6e1420',white:'#f8f7f3',black:'#0c0c0e',gap:'#8f8f95',btn:'#26262b',led:'#ff5a5a',ctl:'pro',lcd:'#e6f4ff',gloss:.14},
  'hp704-r':   {name:'Roland HP704 · dark rosewood',    body:'#3a2219',panel:'#2a1711',felt:'#7a1622',white:'#f5f2ea',black:'#141110',gap:'#8d7b70',btn:'#4a2e24',led:'#ff8a4d',ctl:'row',wood:true},
  'lx708-pe':  {name:'Roland LX708 · polished ebony',   body:'#0a0a0b',panel:'#050506',felt:'#6e1420',white:'#faf9f5',black:'#0b0b0c',gap:'#8f8f95',btn:'#1d1d21',led:'#ff5a5a',ctl:'display',lcd:'#e6f4ff',gloss:.22},
  'lx708-pw':  {name:'Roland LX708 · polished white',   body:'#f6f5f1',panel:'#eeede8',felt:'#8c1d2a',white:'#fdfcf9',black:'#121214',gap:'#c2c1bc',btn:'#dddcd6',led:'#e23b3b',ctl:'display',lcd:'#cfe9ff',gloss:.3,light:true},
  'plain':     {name:'Plain keys (no cabinet)'}
};
const KEY='fp10piano';
let id='fp10';try{const s=localStorage.getItem(KEY);if(LOOKS[s])id=s}catch(e){}
const listeners=[];
const api={
  looks:LOOKS,
  get id(){return id},
  get look(){return LOOKS[id]},
  set(v){if(!LOOKS[v])return;id=v;try{localStorage.setItem(KEY,v)}catch(e){}listeners.forEach(f=>f())},
  onChange(f){listeners.push(f)},
  // Fill a <select> with the looks and keep it in sync.
  bind(sel){sel.innerHTML=Object.entries(LOOKS).map(([k,l])=>`<option value="${k}">${l.name}</option>`).join('');sel.value=id;sel.onchange=()=>api.set(sel.value)},
  // Geometry: side cheeks (cx) and panel height (ph) for a keyboard W wide.
  geom(W){const l=LOOKS[id];if(!l.body)return{cx:0,ph:0};const cx=Math.max(8,Math.min(26,W*.016));return{cx,ph:0}},
  panelH(kh){return LOOKS[id].body?Math.max(12,Math.min(30,kh*.2)):0},
  // SVG drawn behind the keys. ky = top of keys, kh = key height, ph = panel height.
  back(W,H,ky,kh,ph,cx){
    const l=LOOKS[id];if(!l.body)return'';
    const top=ky-ph,uid='pl'+id.replace(/\W/g,'');
    let d='',s='';
    if(l.wood)d+=`<linearGradient id="${uid}w" x1="0" x2="1" y1="0" y2=".04"><stop offset="0" stop-color="${l.body}"/><stop offset=".35" stop-color="#4a2c20"/><stop offset=".6" stop-color="${l.body}"/><stop offset=".85" stop-color="#46291e"/><stop offset="1" stop-color="${l.body}"/></linearGradient>`;
    if(l.gloss)d+=`<linearGradient id="${uid}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${l.gloss}"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    const fill=l.wood?`url(#${uid}w)`:l.body;
    // cabinet: panel across the top and cheek blocks at both ends
    s+=`<rect x="0" y="${top}" width="${W}" height="${H-top}" rx="${Math.min(8,ph*.4)}" fill="${fill}"/>`;
    s+=`<rect x="${cx}" y="${top+ph*.12}" width="${W-2*cx}" height="${ph*.76}" rx="3" fill="${l.wood?'#00000033':l.panel}"/>`;
    if(l.gloss)s+=`<rect x="0" y="${top}" width="${W}" height="${ph}" rx="${Math.min(8,ph*.4)}" fill="url(#${uid}g)"/>`;
    // key-bed felt
    s+=`<rect x="${cx}" y="${ky-2.5}" width="${W-2*cx}" height="2.5" fill="${l.felt}"/>`;
    // controls on the panel
    const my=top+ph/2,r=Math.max(1.6,ph*.13),pw=W-2*cx;
    const dots=(x0,n,gap)=>{let o='';for(let i=0;i<n;i++)o+=`<circle cx="${x0+i*gap}" cy="${my}" r="${r}" fill="${l.btn}"/>`;return o};
    const led=x=>`<circle cx="${x}" cy="${my}" r="${r*.7}" fill="${l.led}"/>`;
    if(pw>260){
      if(l.ctl==='fp10'){s+=led(cx+pw*.05)+dots(cx+pw*.09,4,r*4.2)}
      else if(l.ctl==='row'){s+=led(cx+pw*.04)+dots(cx+pw*.08,7,r*4)}
      else{const lw=Math.min(pw*.09,ph*3.4),lh=ph*.44,lx=cx+pw*(l.ctl==='pro'?.2:.14);
        s+=led(cx+pw*.035)+`<circle cx="${cx+pw*.075}" cy="${my}" r="${ph*.26}" fill="${l.btn}" stroke="${l.light?'#0002':'#fff2'}"/>`;
        s+=`<rect x="${lx}" y="${my-lh/2}" width="${lw}" height="${lh}" rx="2" fill="${l.lcd}" opacity=".85"/>`;
        s+=dots(lx+lw+r*5,l.ctl==='pro'?10:7,r*3.8);
        if(l.ctl==='pro')s+=`<circle cx="${cx+pw*.12}" cy="${my}" r="${ph*.26}" fill="${l.btn}" stroke="#fff2"/>`;
      }
    }
    return(d?`<defs>${d}</defs>`:'')+s;
  },
  // Key colours: fall back to the page's CSS colours for the plain look.
  white(){return LOOKS[id].white||'var(--ivory)'},
  black(){return LOOKS[id].black||'var(--ebony)'},
  gap(){return LOOKS[id].gap||'var(--line)'}
};
window.PIANO=api;
})();
