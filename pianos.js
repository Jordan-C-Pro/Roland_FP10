// Piano looks for the on-screen keyboard.
// Each look draws its own cabinet, panel, speakers, controls and key shading, loosely modelled on
// Roland digital pianos so you can recognise which one you picked. The choice is saved in the browser.
(()=>{
const LOOKS={
  'fp10':    {name:'Roland FP-10 · black',          kind:'portable',ph:.2, body:'#1b1b1e',panel:'#131315',felt:'#7a1622',white:'#fbfaf6',black:'#111113',gap:'#a3a3a8',btn:'#3a3a40',led:'#ff4d4d',ctl:'fp10'},
  'fp30x-b': {name:'Roland FP-30X · black',         kind:'portable',ph:.3, body:'#18181a',panel:'#0e0e10',felt:'#7a1622',white:'#fbfaf6',black:'#101012',gap:'#a3a3a8',btn:'#2e2e34',led:'#ff5a5a',ctl:'fp30',grille:'#26262b',gloss:.05},
  'fp30x-w': {name:'Roland FP-30X · white',         kind:'portable',ph:.3, body:'#efeee9',panel:'#e4e3de',felt:'#8c1d2a',white:'#fdfcf9',black:'#141416',gap:'#c2c1bc',btn:'#d0cfc9',led:'#e23b3b',ctl:'fp30',grille:'#c9c8c2',light:true},
  'fp60x-b': {name:'Roland FP-60X · black',         kind:'portable',ph:.38,body:'#161618',panel:'#0b0b0d',felt:'#7a1622',white:'#fbfaf6',black:'#0f0f11',gap:'#a3a3a8',btn:'#2a2a30',led:'#ff5a5a',ctl:'fp60',lcd:'#cfeaff',grille:'#222227',gloss:.07},
  'fp60x-w': {name:'Roland FP-60X · white',         kind:'portable',ph:.38,body:'#f0efea',panel:'#e5e4df',felt:'#8c1d2a',white:'#fdfcf9',black:'#141416',gap:'#c2c1bc',btn:'#cbcac4',led:'#e23b3b',ctl:'fp60',lcd:'#cfeaff',grille:'#c6c5bf',light:true},
  'fp90x-b': {name:'Roland FP-90X · black',         kind:'portable',ph:.46,body:'#121214',panel:'#08080a',felt:'#6e1420',white:'#fbfaf6',black:'#0c0c0e',gap:'#999',   btn:'#26262c',led:'#ff5a5a',ctl:'fp90',lcd:'#e2f2ff',grille:'#1d1d22',gloss:.12,trim:true},
  'hp704-r': {name:'Roland HP704 · dark rosewood',  kind:'home',    ph:.5, body:'#3b2219',panel:'#2c1711',felt:'#7a1622',white:'#f6f2e8',black:'#15110f',gap:'#8d7b70',btn:'#1a0f0b',led:'#ff8a4d',ctl:'home',wood:['#3b2219','#55311f','#2f1a12']},
  'lx708-pe':{name:'Roland LX708 · polished ebony', kind:'grand',   ph:.56,body:'#0a0a0b',panel:'#050506',felt:'#6e1420',white:'#faf8f2',black:'#0b0b0c',gap:'#8f8f95',btn:'#18181c',led:'#ff5a5a',ctl:'home',gloss:.28,mirror:'#fff'},
  'lx708-pw':{name:'Roland LX708 · polished white', kind:'grand',   ph:.56,body:'#f7f6f2',panel:'#efeee9',felt:'#8c1d2a',white:'#fdfcf8',black:'#121214',gap:'#c2c1bc',btn:'#e1e0da',led:'#e23b3b',ctl:'home',gloss:.5,mirror:'#000',light:true},
  'plain':   {name:'Plain keys (no cabinet)'}
};
const KEY='fp10piano';
let id='fp10';try{const s=localStorage.getItem(KEY);if(LOOKS[s])id=s}catch(e){}
const listeners=[];
const L=()=>LOOKS[id];
const uid=()=>'pl'+id.replace(/\W/g,'');

// small drawing helpers
const grille=(x,y,w,h,col,step)=>{let o='';const r=Math.max(.6,step*.22);for(let yy=y+step/2;yy<y+h;yy+=step)for(let xx=x+step/2;xx<x+w;xx+=step)o+=`<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r.toFixed(2)}" fill="${col}"/>`;return o};
const slots=(x,y,w,h,col,n)=>{let o='';const g=h/(n*2);for(let i=0;i<n;i++)o+=`<rect x="${x}" y="${(y+g*(2*i+.5)).toFixed(1)}" width="${w}" height="${g.toFixed(1)}" rx="${g/2}" fill="${col}"/>`;return o};
const knob=(x,y,r,l)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${l.btn}" stroke="${l.light?'#0003':'#fff3'}"/><circle cx="${x}" cy="${y}" r="${r*.62}" fill="${l.light?'#fff':'#2b2b31'}" opacity=".35"/><line x1="${x}" y1="${y}" x2="${x+r*.55}" y2="${y-r*.55}" stroke="${l.light?'#333':'#ddd'}" stroke-width="${Math.max(1,r*.14)}" stroke-linecap="round"/>`;
const btns=(x,y,n,w,h,gap,l,leds)=>{let o='';for(let i=0;i<n;i++){const bx=x+i*(w+gap);o+=`<rect x="${bx.toFixed(1)}" y="${y}" width="${w}" height="${h}" rx="${h*.25}" fill="${l.btn}"/>`;if(leds&&i%2===0)o+=`<circle cx="${(bx+w/2).toFixed(1)}" cy="${y-h*.45}" r="${Math.max(.8,h*.12)}" fill="${l.led}" opacity="${i===0?1:.35}"/>`}return o};
const lcd=(x,y,w,h,l)=>{let o=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#0b0f14"/><rect x="${x+2}" y="${y+2}" width="${w-4}" height="${h-4}" rx="1" fill="${l.lcd}" opacity=".9"/>`;
  const lh=(h-8)/3;for(let i=0;i<3;i++)o+=`<rect x="${x+6}" y="${(y+5+i*lh).toFixed(1)}" width="${(w-12)*[.7,.45,.58][i]}" height="${Math.max(1,lh*.45).toFixed(1)}" fill="#1b3550" opacity=".55"/>`;return o};
const slider=(x,y,h,l)=>`<rect x="${x-1}" y="${y}" width="2" height="${h}" fill="${l.light?'#0004':'#fff3'}"/><rect x="${x-4}" y="${y+h*.35}" width="8" height="${Math.max(4,h*.18)}" rx="1.5" fill="${l.light?'#888':'#bbb'}"/>`;

const api={
  looks:LOOKS,
  get id(){return id},
  get look(){return L()},
  set(v){if(!LOOKS[v])return;id=v;try{localStorage.setItem(KEY,v)}catch(e){}listeners.forEach(f=>f())},
  onChange(f){listeners.push(f)},
  bind(sel){sel.innerHTML=Object.entries(LOOKS).map(([k,l])=>`<option value="${k}">${l.name}</option>`).join('');sel.value=id;sel.onchange=()=>api.set(sel.value)},
  // side cheek width for a keyboard W wide
  geom(W){const l=L();if(!l.body)return{cx:0};const f=l.kind==='portable'?.016:.032;return{cx:Math.max(8,Math.min(l.kind==='portable'?24:44,W*f))}},
  // height of the panel / fallboard above the keys
  panelH(kh){const l=L();return l.body?Math.max(14,kh*l.ph):0},

  // Everything behind the keys. blackXs = x centres of the black keys (for reflections).
  back(W,H,ky,kh,ph,cx,blackXs){
    const l=L();
    const u=uid(),wkTop=l.light?'#ffffff':'#ffffff';
    // key gradients are always defined, so white()/black() can refer to them
    let d=`<linearGradient id="${u}kw" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${l.white?'#e9e6de':'#e9e9ea'}"/><stop offset=".08" stop-color="${l.white||'#ffffff'}"/><stop offset=".92" stop-color="${l.white||'#ffffff'}"/><stop offset="1" stop-color="${l.white?'#dcd8cf':'#dcdcde'}"/></linearGradient>`;
    d+=`<linearGradient id="${u}kb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".8" stop-color="${l.black||'#1a1a1d'}"/><stop offset=".86" stop-color="#3a3a40"/><stop offset="1" stop-color="#18181b"/></linearGradient>`;
    d+=`<linearGradient id="${u}sh" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`;
    if(!l.body)return`<defs>${d}</defs>`;
    const top=ky-ph,R=l.kind==='portable'?Math.min(10,ph*.35):4;
    let s='';
    if(l.wood){const [a,b,c]=l.wood;d+=`<linearGradient id="${u}w" x1="0" x2="1" y1="0" y2=".03"><stop offset="0" stop-color="${a}"/><stop offset=".22" stop-color="${b}"/><stop offset=".47" stop-color="${a}"/><stop offset=".7" stop-color="${c}"/><stop offset=".88" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>`}
    if(l.gloss)d+=`<linearGradient id="${u}g" x1="0" x2=".35" y1="0" y2="1"><stop offset="0" stop-color="${l.light?'#fff':'#fff'}" stop-opacity="${l.gloss}"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    d+=`<linearGradient id="${u}ch" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="${l.light?.06:.0}"/><stop offset=".8" stop-color="#fff" stop-opacity="${l.light?0:.07}"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>`;
    const fill=l.wood?`url(#${u}w)`:l.body;

    // cabinet
    s+=`<rect x="0" y="${top}" width="${W}" height="${H-top}" rx="${R}" fill="${fill}"/>`;
    if(l.wood){for(let i=0;i<14;i++){const y=top+ph*(.08+i*.065),a=(Math.sin(i*2.3)*.5+.5)*W*.3;s+=`<path d="M0 ${y.toFixed(1)} C ${(W*.25+a).toFixed(0)} ${(y-3).toFixed(1)}, ${(W*.6-a).toFixed(0)} ${(y+4).toFixed(1)}, ${W} ${(y+1).toFixed(1)}" stroke="#000" stroke-opacity=".12" fill="none"/>`}}
    // cheeks (end blocks) with a little shading
    for(const x of [0,W-cx])s+=`<rect x="${x}" y="${top}" width="${cx}" height="${H-top}" rx="${Math.min(R,cx/2)}" fill="url(#${u}ch)" ${x?'transform="scale(-1,1) translate('+(-2*x-cx)+',0)"':''}/>`;

    const pw=W-2*cx,my=top+ph/2;
    if(l.kind==='portable'){
      // top panel
      s+=`<rect x="${cx}" y="${top+ph*.1}" width="${pw}" height="${ph*.8}" rx="3" fill="${l.panel}"/>`;
      if(l.trim)s+=`<rect x="${cx}" y="${ky-ph*.16}" width="${pw}" height="${ph*.1}" fill="#9ea2a8" opacity=".55"/>`;
      const gh=ph*.62,gy=my-gh/2;
      if(l.ctl==='fp10'){
        // compact: power button + a few function buttons, speakers sit underneath
        s+=`<circle cx="${cx+pw*.03}" cy="${my}" r="${ph*.16}" fill="${l.btn}"/><circle cx="${cx+pw*.03}" cy="${my}" r="${ph*.06}" fill="${l.led}"/>`;
        s+=btns(cx+pw*.06,my-ph*.12,5,ph*.42,ph*.24,ph*.22,l,true);
        s+=`<rect x="${cx+pw*.25}" y="${my-1}" width="${pw*.06}" height="2" rx="1" fill="${l.btn}"/>`;
      }else if(l.ctl==='fp30'){
        // speaker grilles at both ends of the top panel, buttons in between
        const gw=pw*.13;s+=grille(cx+pw*.01,gy,gw,gh,l.grille,Math.max(3,ph*.12))+grille(cx+pw*.86,gy,gw,gh,l.grille,Math.max(3,ph*.12));
        s+=`<circle cx="${cx+pw*.165}" cy="${my}" r="${ph*.14}" fill="${l.btn}"/><circle cx="${cx+pw*.165}" cy="${my}" r="${ph*.05}" fill="${l.led}"/>`;
        s+=slider(cx+pw*.2,gy,gh,l).replace(/x="(\S+)" y="(\S+)" width="2" height="(\S+)"/,(m,a,b,c)=>m);
        s+=btns(cx+pw*.225,my-ph*.06,10,ph*.4,ph*.2,ph*.16,l,true);
      }else{
        // stage-style front panel: slot speakers, knobs, display, button rows (fp90 adds sliders)
        const gw=pw*(l.ctl==='fp90'?.11:.1);
        s+=slots(cx+pw*.012,gy,gw,gh,l.grille,l.ctl==='fp90'?7:5)+slots(cx+pw*.988-gw,gy,gw,gh,l.grille,l.ctl==='fp90'?7:5);
        let x=cx+pw*.13;
        s+=knob(x,my,ph*.2,l);x+=ph*.6;
        if(l.ctl==='fp90'){for(let i=0;i<4;i++){s+=slider(x,gy+gh*.05,gh*.9,l);x+=ph*.24}x+=ph*.2}
        s+=knob(x,my,ph*.17,l)+knob(x+ph*.48,my,ph*.17,l);x+=ph*.95;
        const lw=Math.min(pw*.11,ph*(l.ctl==='fp90'?2.6:2.1)),lh=gh*.82;s+=lcd(x,my-lh/2,lw,lh,l);x+=lw+ph*.3;
        const bw=ph*.36,bh=ph*.17;s+=btns(x,my-bh*1.3,l.ctl==='fp90'?12:9,bw,bh,ph*.13,l,true)+btns(x,my+bh*.5,l.ctl==='fp90'?12:9,bw,bh,ph*.13,l,false);
      }
      if(l.gloss)s+=`<rect x="0" y="${top}" width="${W}" height="${ph}" rx="${R}" fill="url(#${u}g)"/>`;
    }else{
      // home / grand cabinet: fallboard above the keys, with a ledge and a control strip
      const fb=top+ph*.12;
      if(l.kind==='grand')s+=`<rect x="${cx*.4}" y="${top}" width="${W-cx*.8}" height="${ph*.14}" rx="2" fill="${l.panel}"/>`;  // music-rest ledge
      s+=`<rect x="${cx}" y="${fb}" width="${pw}" height="${ky-fb-ph*.06}" rx="2" fill="${l.wood?`url(#${u}w)`:l.panel}" stroke="#000" stroke-opacity=".25"/>`;
      s+=`<rect x="${cx}" y="${ky-ph*.06}" width="${pw}" height="${ph*.06}" fill="#000" opacity=".35"/>`;  // front lip shadow
      if(l.mirror){ // reflections of the black keys in the polished fallboard
        const ry=fb+(ky-fb)*.45,rh=(ky-ph*.06-ry);
        for(const x of (blackXs||[]))s+=`<rect x="${(x-(pw/52)*.3).toFixed(1)}" y="${ry.toFixed(1)}" width="${((pw/52)*.6).toFixed(1)}" height="${rh.toFixed(1)}" fill="${l.mirror}" opacity="${l.light?.05:.07}"/>`;
        s+=`<rect x="${cx}" y="${fb}" width="${pw}" height="${ky-fb}" fill="url(#${u}g)"/>`;
      }
      // control strip on the left, built into the cabinet
      const sw=Math.min(pw*.16,ph*3.2),sh=ph*.16,sy=ky-ph*.06-sh-ph*.06;
      s+=`<rect x="${cx+pw*.02}" y="${sy}" width="${sw}" height="${sh}" rx="2" fill="${l.btn}"/>`;
      s+=`<circle cx="${cx+pw*.02+sh*.6}" cy="${sy+sh/2}" r="${sh*.18}" fill="${l.led}"/>`;
      for(let i=0;i<6;i++)s+=`<rect x="${(cx+pw*.02+sh*1.3+i*(sw-sh*1.6)/6).toFixed(1)}" y="${sy+sh*.3}" width="${((sw-sh*1.6)/6*.6).toFixed(1)}" height="${sh*.4}" rx="1" fill="${l.light?'#bdbcb6':'#3a3a40'}"/>`;
    }
    // key-bed felt
    s+=`<rect x="${cx}" y="${ky-2.5}" width="${pw}" height="2.5" fill="${l.felt}"/>`;
    return`<defs>${d}</defs>`+s;
  },
  // Drawn after the keys: the shadow the cabinet casts on the back of the keys.
  front(W,ky,kh,cx){const l=L();if(!l.body)return'';return`<rect x="${cx}" y="${ky}" width="${W-2*cx}" height="${(kh*.07).toFixed(1)}" fill="url(#${uid()}sh)"/>`},
  white(){return L().body?`url(#${uid()}kw)`:'var(--ivory)'},
  black(){return L().body?`url(#${uid()}kb)`:'var(--ebony)'},
  gap(){return L().gap||'var(--line)'}
};
window.PIANO=api;
})();
