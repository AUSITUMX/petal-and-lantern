"use strict";
/* Petal & Lantern — original offline spot-the-difference. No network, no assets. */
const $=id=>document.getElementById(id);
const W=640,H=480;
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,arr)=>arr[Math.floor(r()*arr.length)];
function shuffle(r,arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const fmt=s=>Math.floor(Math.max(0,s)/60)+":"+String(Math.floor(Math.max(0,s)%60)).padStart(2,"0");

const WORLDS=[
 {name:"🌸 Flower-Sea Coast",desc:"Pink flower fields, rainbow bands and a turquoise bay.",css:"linear-gradient(160deg,#ff5e8a,#ff9e4f)"},
 {name:"🎪 Rainbow Market",desc:"Striped awnings, fruit crates and lantern strings.",css:"linear-gradient(160deg,#ff9800,#e91e63)"},
 {name:"☁️ Cloud Palace Terrace",desc:"Lilac domes, marble pillars above a sea of clouds.",css:"linear-gradient(160deg,#7b1fa2,#42a5f5)"},
 {name:"🌙 Night Harbor",desc:"Moonlit boats, a lighthouse beam and glowing docks.",css:"linear-gradient(160deg,#1a237e,#00838f)"}];
const LEVELS=[
 {n:"Petal Shore Dawn",w:0,d:5,sky:["#ffd1e8","#fff3d6"],acc:"#ff5e8a"},
 {n:"Rainbow Cliff Path",w:0,d:6,sky:["#ffb3d9","#ffe9c9"],acc:"#ff7a59"},
 {n:"Blossom Bay Sunset",w:0,d:7,sky:["#ff9ecb","#ffd9a0"],acc:"#e91e63"},
 {n:"Morning Market Row",w:1,d:6,sky:["#ffe3b3","#fff7e0"],acc:"#ff9800"},
 {n:"Lantern Festival Lane",w:1,d:7,sky:["#ffd1a9","#ffeef5"],acc:"#f44336"},
 {n:"Grand Bazaar Noon",w:1,d:8,sky:["#b3e5fc","#fff3d6"],acc:"#7b1fa2"},
 {n:"Terrace of First Light",w:2,d:7,sky:["#d1c4e9","#ffeef8"],acc:"#7b1fa2"},
 {n:"Dome Garden in Clouds",w:2,d:8,sky:["#b39ddb","#e3f2fd"],acc:"#5e35b1"},
 {n:"Palace Above the Storm",w:2,d:8,sky:["#9575cd","#ffd1e8"],acc:"#4527a0"},
 {n:"Harbor Lights",w:3,d:6,sky:["#1a237e","#4a148c"],acc:"#ffd54f"},
 {n:"Moonlit Fishing Fleet",w:3,d:7,sky:["#0d1b4c","#006064"],acc:"#80deea"},
 {n:"Lighthouse Festival Night",w:3,d:8,sky:["#311b92","#880e4f"],acc:"#ff8a65"}];
const TOTAL_DIFFS=LEVELS.reduce((s,l)=>s+l.d,0); // 83
const TYPES=[
 {id:"flower",label:"Flower",icon:"🌸"},{id:"butterfly",label:"Butterfly",icon:"🦋"},
 {id:"lantern",label:"Lantern",icon:"🏮"},{id:"balloon",label:"Balloon",icon:"🎈"},
 {id:"star",label:"Star Charm",icon:"⭐"},{id:"shell",label:"Shell",icon:"🐚"},
 {id:"mushroom",label:"Mushroom",icon:"🍄"},{id:"bird",label:"Bird",icon:"🐦"},
 {id:"kite",label:"Kite",icon:"🪁"},{id:"flag",label:"Flag",icon:"🚩"},
 {id:"cat",label:"Cat",icon:"🐱"},{id:"teapot",label:"Teapot",icon:"🫖"}];
const KINDS=["color change","missing object","extra object","size change","flipped","pattern change"];
const COLORS=["#e91e63","#ff9800","#fdd835","#43a047","#00acc1","#5e35b1","#fb8c00","#ec407a","#26a69a","#ab47bc"];
const DIFFS={easy:{time:300,hints:5,label:"Easy"},normal:{time:210,hints:3,label:"Normal"},hard:{time:150,hints:2,label:"Hard"}};

/* ---------- save ---------- */
const KEY="petalLanternSaveV1";
let save={unlocked:1,stars:{},best:{},album:{},totalFound:0,clicks:0,correct:0,flags:{},muted:false,dailyDone:""};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.unlocked)save=Object.assign(save,s)}catch(e){}
const params=new URLSearchParams(location.search);
const DEMO=params.get("demo")==="1";
if(params.get("unlock")==="all")save.unlocked=12;
if(DEMO){save.unlocked=12;save.totalFound=61;save.clicks=78;save.correct=61;
 LEVELS.forEach((l,i)=>{if(i<9){save.stars[i]=[3,3,2,3,2,3,2,3,2][i];save.best[i]=[58,74,96,81,104,127,118,139,152][i]}});
 TYPES.forEach((t,i)=>save.album[t.id]=[9,7,8,5,6,4,5,6,3,4,2,2][i]);
 save.flags={noMistake:1,combo5:1,daily:1,hardWin:1};}
function persist(){if(!DEMO)try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}

/* ---------- achievements ---------- */
const starsTotal=()=>Object.values(save.stars).reduce((a,b)=>a+b,0);
const levelsDone=()=>Object.keys(save.stars).length;
const ACH=[
 {icon:"🔍",name:"First Spot",desc:"Find your first difference",test:()=>save.totalFound>=1,prog:()=>[Math.min(save.totalFound,1),1]},
 {icon:"🌸",name:"Petal Collector",desc:"Find 25 differences",test:()=>save.totalFound>=25,prog:()=>[Math.min(save.totalFound,25),25]},
 {icon:"🏮",name:"Lantern Keeper",desc:"Find 50 differences",test:()=>save.totalFound>=50,prog:()=>[Math.min(save.totalFound,50),50]},
 {icon:"👑",name:"Eagle Eye Royalty",desc:"Find all 83 differences",test:()=>save.totalFound>=83,prog:()=>[Math.min(save.totalFound,83),83]},
 {icon:"🏁",name:"First Clear",desc:"Complete any level",test:()=>levelsDone()>=1,prog:()=>[Math.min(levelsDone(),1),1]},
 {icon:"🗺️",name:"World Walker",desc:"Complete a whole world (3 levels)",test:()=>[0,1,2,3].some(w=>LEVELS.every((l,i)=>l.w!==w||save.stars[i])),prog:()=>[Math.min(levelsDone(),3),3]},
 {icon:"🌍",name:"Grand Tour",desc:"Complete all 12 levels",test:()=>levelsDone()>=12,prog:()=>[levelsDone(),12]},
 {icon:"⭐",name:"Star Gazer",desc:"Earn 12 stars total",test:()=>starsTotal()>=12,prog:()=>[Math.min(starsTotal(),12),12]},
 {icon:"✨",name:"Flawless",desc:"Clear a level with no mistakes",test:()=>!!save.flags.noMistake,prog:()=>[save.flags.noMistake?1:0,1]},
 {icon:"🔥",name:"Combo Master",desc:"Reach a ×5 combo streak",test:()=>!!save.flags.combo5,prog:()=>[save.flags.combo5?1:0,1]},
 {icon:"📅",name:"Daily Devotee",desc:"Complete a Daily Challenge",test:()=>!!save.flags.daily,prog:()=>[save.flags.daily?1:0,1]},
 {icon:"💀",name:"Hard Mode Hero",desc:"Clear a level on Hard",test:()=>!!save.flags.hardWin,prog:()=>[save.flags.hardWin?1:0,1]}];

/* ---------- difference objects (SVG) ---------- */
function objSVG(type,x,y,s,color,flip,pattern){
 const f=flip?-1:1,pat=pattern?`<circle cx="-6" cy="-4" r="3" fill="#fff"/><circle cx="6" cy="3" r="3" fill="#fff"/><circle cx="0" cy="9" r="2.4" fill="#fff"/>`:"";
 let g="";
 if(type==="flower"){g=[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-11" rx="7" ry="11" fill="${color}" transform="rotate(${a})"/>`).join("")+`<circle r="6" fill="#ffd54f"/>${pat}`}
 else if(type==="butterfly"){g=`<ellipse cx="-11" cy="-6" rx="11" ry="8" fill="${color}" transform="rotate(-30 -11 -6)"/><ellipse cx="11" cy="-6" rx="11" ry="8" fill="${color}" transform="rotate(30 11 -6)"/><ellipse cx="-9" cy="8" rx="9" ry="6" fill="${color}" opacity=".65"/><ellipse cx="9" cy="8" rx="9" ry="6" fill="${color}" opacity=".65"/><rect x="-2.5" y="-13" width="5" height="27" rx="2.5" fill="#37474f"/><path d="M0 -13 Q-9 -22 -13 -21 M0 -13 Q9 -22 13 -21" stroke="#37474f" fill="none" stroke-width="2"/>${pat}`}
 else if(type==="lantern"){g=`<rect x="-3" y="-24" width="6" height="6" fill="#8d6e00"/><ellipse rx="15" ry="18" fill="${color}"/><path d="M-15 0 Q0 7 15 0 M-11 -12 Q0 -6 11 -12 M-11 12 Q0 18 11 12" stroke="rgba(0,0,0,.25)" fill="none" stroke-width="2"/><rect x="-3" y="18" width="6" height="6" fill="#8d6e00"/><path d="M0 24 v9" stroke="#e91e63" stroke-width="3"/>${pat}`}
 else if(type==="balloon"){g=`<ellipse cy="-6" rx="15" ry="18" fill="${color}"/><ellipse cx="-5" cy="-13" rx="4.5" ry="7" fill="rgba(255,255,255,.55)"/><path d="M-3 12 h6 l-3 6 z" fill="${color}"/><path d="M0 18 q6 8 0 16" stroke="#555" fill="none" stroke-width="1.8"/>${pat}`}
 else if(type==="star"){g=`<path d="M0 -20 L5.9 -7.6 L19 -6.2 L9.5 2.6 L12.4 15.5 L0 8.6 L-12.4 15.5 L-9.5 2.6 L-19 -6.2 L-5.9 -7.6 Z" fill="${color}" stroke="#f9a825" stroke-width="2"/><circle cx="-4" cy="-1" r="2" fill="#4e342e"/><circle cx="4" cy="-1" r="2" fill="#4e342e"/><path d="M-4 5 Q0 8 4 5" stroke="#4e342e" fill="none" stroke-width="2"/>${pat}`}
 else if(type==="shell"){g=`<path d="M0 16 L-18 -4 A19 19 0 0 1 18 -4 Z" fill="${color}"/><path d="M0 16 L-12 -13 M0 16 L0 -18 M0 16 L12 -13" stroke="rgba(255,255,255,.8)" stroke-width="2.4"/><circle cy="14" r="4" fill="#fff"/>${pat}`}
 else if(type==="mushroom"){g=`<path d="M-19 2 A19 15 0 0 1 19 2 Z" fill="${color}"/><rect x="-7" y="2" width="14" height="15" rx="5" fill="#fff3e0"/><circle cx="-8" cy="-6" r="3.4" fill="#fff"/><circle cx="7" cy="-9" r="2.8" fill="#fff"/>${pat}`}
 else if(type==="bird"){g=`<ellipse rx="15" ry="11" fill="${color}"/><circle cx="12" cy="-8" r="8" fill="${color}"/><path d="M19 -8 l10 3 -10 4 z" fill="#ff9800"/><circle cx="14" cy="-10" r="2" fill="#263238"/><path d="M-13 -2 l-13 -7 3 12 z" fill="${color}" opacity=".7"/><ellipse cx="-2" cy="1" rx="8" ry="5.5" fill="rgba(255,255,255,.55)" transform="rotate(-18)"/>${pat}`}
 else if(type==="kite"){g=`<path d="M0 -22 L15 0 L0 24 L-15 0 Z" fill="${color}"/><path d="M0 -22 V24 M-15 0 H15" stroke="rgba(255,255,255,.85)" stroke-width="2"/><path d="M0 24 q8 10 -2 18" stroke="#555" fill="none" stroke-width="1.8"/>${pat}`}
 else if(type==="flag"){g=`<rect x="-2" y="-22" width="4" height="44" fill="#6d4c41"/><path d="M2 -22 h24 l-6 8 6 8 H2 Z" fill="${color}"/>${pat}`}
 else if(type==="cat"){g=`<circle cy="2" r="14" fill="${color}"/><path d="M-12 -6 L-14 -20 L-3 -12 Z M12 -6 L14 -20 L3 -12 Z" fill="${color}"/><circle cx="-5" cy="0" r="2.2" fill="#263238"/><circle cx="5" cy="0" r="2.2" fill="#263238"/><path d="M-2 6 Q0 8 2 6" stroke="#263238" fill="none" stroke-width="1.8"/><path d="M-16 5 h-8 M16 5 h8" stroke="#90a4ae" stroke-width="1.6"/>${pat}`}
 else{g=`<path d="M-16 12 a16 13 0 0 1 32 0 Z" fill="${color}"/><path d="M-16 2 l-12 -8 2 14 z" fill="${color}"/><path d="M16 -2 a9 9 0 1 1 0 14" fill="none" stroke="${color}" stroke-width="4.5"/><rect x="-7" y="-15" width="14" height="6" rx="3" fill="#37474f"/>${pat}`}
 return `<g transform="translate(${x} ${y}) scale(${s*f} ${s})"><circle r="27" fill="rgba(255,255,255,.5)"/>${g}</g>`;
}

/* ---------- procedural scene backgrounds ---------- */
const C=(x,y,r,f,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
const E=(x,y,rx,ry,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${o}"/>`;
function cloud(x,y,s,f="#ffffff",o=.92){return `<g opacity="${o}" fill="${f}">${E(x,y,34*s,15*s,f)}${E(x-24*s,y+5*s,22*s,11*s,f)}${E(x+26*s,y+5*s,24*s,12*s,f)}${E(x+2*s,y-10*s,22*s,13*s,f)}</g>`}
function sparkles(r,n,f="#ffffff"){let s="";for(let i=0;i<n;i++)s+=C(r()*W,r()*H*.7,1+r()*2.2,f,.5+r()*.5);return s}
function bgSVG(lv,side){
 const L=LEVELS[lv],r=rng(1000+lv*77),gid="sky"+side;let s="";
 s+=`<rect width="${W}" height="${H}" fill="${L.sky[0]}"/><rect y="${H*0.45}" width="${W}" height="${H*0.55}" fill="${L.sky[1]}" opacity="0.55"/><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.sky[0]}"/><stop offset="1" stop-color="${L.sky[1]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${gid})" opacity="0.85"/>`;
 if(L.w===0){
  s+=C(545,72,40,"#fff176")+C(545,72,54,"#fff59d",.45)+cloud(110,62,1)+cloud(330,44,.75)+cloud(455,105,.6);
  ["#ff5e8a","#ff9e4f","#ffd54f","#69f0ae","#42a5f5"].forEach((c,i)=>{s+=`<path d="M${395+i*13} 300 A${235-i*13} ${235-i*13} 0 0 1 ${640-i*2} ${95+i*13}" fill="none" stroke="${c}" stroke-width="11" opacity=".75"/>`});
  s+=`<rect y="252" width="${W}" height="72" fill="#26c6da"/><rect y="252" width="${W}" height="10" fill="#80deea"/>`;
  for(let i=0;i<26;i++)s+=`<path d="M${r()*W} ${262+r()*52} q14 -7 28 0" stroke="#e0f7fa" fill="none" stroke-width="2.6" opacity=".8"/>`;
  s+=`<path d="M0 480 L0 300 Q120 262 205 322 Q300 390 340 480 Z" fill="#8d6e63"/><path d="M0 480 L0 330 Q110 300 190 352 Q275 408 305 480 Z" fill="#a1887f"/>`;
  s+=`<path d="M452 324 v-88 a42 42 0 0 1 84 0 v88 h-26 v-82 a16 16 0 0 0 -32 0 v82 Z" fill="#b0bec5"/><path d="M452 324 v-88 a42 42 0 0 1 84 0 v88 h-10 v-88 a32 32 0 0 0 -64 0 v88 Z" fill="#90a4ae"/>`;
  s+=`<path d="M0 480 L0 392 Q180 348 360 386 Q520 418 640 392 L640 480 Z" fill="#f8bbd0"/>`;
  const fc=["#ff5e8a","#ff8fb2","#ffd54f","#ffffff","#ba68c8","#ff9e4f"];
  for(let i=0;i<190;i++){const x=r()*W,y=368+r()*108;s+=C(x,y,2.4+r()*3.6,pick(r,fc))+(r()>.72?C(x,y,1.4,"#fff59d"):"")}
  for(let i=0;i<34;i++){const x=r()*W,y=390+r()*82;s+=`<path d="M${x} ${y} q3 -13 7 -16 M${x+5} ${y} q-2 -12 -7 -15" stroke="#66bb6a" fill="none" stroke-width="2.2"/>`}
  s+=`<path d="M250 480 Q310 420 430 402 Q540 388 640 400" stroke="#ffe0b2" stroke-width="17" fill="none" opacity=".85"/>`;
 }else if(L.w===1){
  s+=C(84,66,34,"#fff176")+cloud(300,52,.8)+cloud(540,74,.65);
  for(let i=0;i<7;i++){const x=i*96-10,h=70+r()*55;s+=`<rect x="${x}" y="${196-h}" width="86" height="${h}" fill="${pick(r,["#ffccbc","#ffe0b2","#f8bbd0","#d1c4e9"])}"/><path d="M${x-5} ${196-h} L${x+43} ${168-h} L${x+91} ${196-h} Z" fill="${pick(r,["#e91e63","#7b1fa2","#00838f"])}"/>`}
  for(let row=0;row<2;row++){const y0=92+row*52;s+=`<path d="M0 ${y0} Q320 ${y0+58} 640 ${y0}" stroke="#6d4c41" fill="none" stroke-width="2.4"/>`;
   for(let i=0;i<15;i++){const t=i/14,x=t*640,y=y0+58*2*t*(1-t)*1.0+2;s+=`<path d="M${x-11} ${y} h22 l-11 19 Z" fill="${COLORS[(i+row*3)%COLORS.length]}"/>`}}
  [18,228,438].forEach((x,si)=>{const aw=COLORS[(si*3+lv)%COLORS.length];
   s+=`<rect x="${x}" y="300" width="184" height="112" fill="#8d6e63"/><rect x="${x+8}" y="312" width="168" height="62" fill="#fff8e1"/>`;
   for(let i=0;i<6;i++)s+=`<path d="M${x-8+i*34} 300 L${x+9+i*34} 258 L${x+26+i*34} 300 Z" fill="${i%2?"#ffffff":aw}"/>`;
   for(let i=0;i<22;i++)s+=C(x+22+r()*140,326+r()*38,7+r()*5,pick(r,["#ef5350","#ffa726","#ffee58","#66bb6a","#ab47bc"]));
   s+=`<rect x="${x+14}" y="382" width="44" height="30" fill="#a1887f"/><rect x="${x+126}" y="382" width="44" height="30" fill="#a1887f"/>`});
  s+=`<rect y="412" width="${W}" height="68" fill="#bcaaa4"/>`;
  for(let i=0;i<44;i++)s+=E(r()*W,420+r()*54,17+r()*15,6+r()*4,"#a1887f",.65);
  for(let i=0;i<9;i++){const x=40+i*72;s+=`<path d="M${x} 238 v34" stroke="#6d4c41" stroke-width="2"/><ellipse cx="${x}" cy="286" rx="13" ry="16" fill="${COLORS[i%COLORS.length]}"/>`}
 }else if(L.w===2){
  s+=C(320,96,52,"#fff9c4",.9)+C(320,96,74,"#fff9c4",.35)+sparkles(r,42);
  s+=cloud(96,110,.85)+cloud(548,92,.8)+cloud(430,168,.55);
  [46,520].forEach(x=>{s+=`<rect x="${x}" y="196" width="74" height="168" fill="#ede7f6"/><path d="M${x-8} 200 A45 45 0 0 1 ${x+82} 200 Z" fill="${L.acc}"/><rect x="${x+33}" y="128" width="7" height="34" fill="#ffd54f"/>${C(x+36,124,8,"#ffd54f")}`;
   for(let i=0;i<4;i++)s+=`<rect x="${x+12}" y="${222+i*36}" width="18" height="24" rx="9" fill="#b39ddb"/><rect x="${x+44}" y="${222+i*36}" width="18" height="24" rx="9" fill="#b39ddb"/>`});
  s+=`<path d="M196 238 L320 168 L444 238 Z" fill="${L.acc}"/><rect x="206" y="238" width="228" height="18" fill="#d1c4e9"/>`;
  for(let i=0;i<6;i++){const x=222+i*40;s+=`<rect x="${x}" y="256" width="17" height="108" fill="#faf5ff"/><rect x="${x-3}" y="250" width="23" height="10" fill="#ffd54f"/><rect x="${x-3}" y="358" width="23" height="10" fill="#ffd54f"/>`}
  s+=`<rect x="196" y="366" width="248" height="16" fill="#d1c4e9"/>`;
  for(let i=0;i<5;i++)s+=`<rect x="${252-i*17}" y="${382+i*15}" width="${136+i*34}" height="15" fill="${i%2?"#ede7f6":"#d1c4e9"}"/>`;
  s+=`<path d="M0 480 L0 420 Q160 388 320 414 Q480 440 640 412 L640 480 Z" fill="#ffffff"/>`;
  for(let i=0;i<22;i++)s+=cloud(r()*W,428+r()*44,.45+r()*.5,"#ffffff",.95);
  [[150,300],[492,316]].forEach(p=>{s+=`<path d="M${p[0]-42} ${p[1]} h84 l-20 26 h-44 Z" fill="#a1887f"/>`+cloud(p[0],p[1]-4,.62)});
  for(let i=0;i<8;i++){const x=140+i*52;s+=`<path d="M${x} 196 l13 30 13 -30 Z" fill="${COLORS[i%COLORS.length]}" opacity=".9"/>`}
 }else{
  s+=sparkles(r,110)+C(548,74,34,"#fff9c4")+C(532,64,30,L.sky[0]);
  s+=`<path d="M0 300 Q150 238 320 282 Q500 326 640 272 L640 340 L0 340 Z" fill="#16224d"/>`;
  s+=`<path d="M92 318 L104 168 h34 l12 150 Z" fill="#eceff1"/><path d="M99 262 h44 l3 30 H96 Z M105 196 h32 l3 30 h-38 Z" fill="#e53935"/><rect x="102" y="140" width="38" height="30" fill="#37474f"/>${C(121,155,11,"#fff176")}<path d="M132 150 L470 96 L470 214 Z" fill="#fff9c4" opacity=".30"/>`;
  s+=`<rect y="330" width="${W}" height="150" fill="#0d2b52"/><rect y="330" width="${W}" height="8" fill="#4fc3f7" opacity=".7"/>`;
  for(let i=0;i<70;i++)s+=`<rect x="${r()*W}" y="${342+r()*126}" width="${12+r()*30}" height="3.4" rx="2" fill="${pick(r,["#80deea","#ffd54f","#ff8a65","#b39ddb"])}" opacity="${.35+r()*.55}"/>`;
  [[238,352,1],[420,378,1.25],[540,338,.8]].forEach((b,bi)=>{const[x,y,sc]=b;
   s+=`<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-52 22 h104 l-16 22 h-72 Z" fill="#5d4037"/><rect x="-3" y="-58" width="6" height="80" fill="#8d6e63"/><path d="M4 -56 L4 16 L46 16 Z" fill="#fff8e1"/><path d="M-6 -46 L-6 16 L-38 16 Z" fill="${COLORS[(bi*3+lv)%COLORS.length]}"/>${C(0,-64,6,"#ffd54f")}</g>`});
  s+=`<rect y="438" width="${W}" height="42" fill="#4e342e"/>`;
  for(let i=0;i<12;i++)s+=`<rect x="${i*56}" y="438" width="5" height="42" fill="#3e2723"/>`;
  for(let i=0;i<6;i++){const x=52+i*108;s+=`<rect x="${x}" y="392" width="6" height="48" fill="#263238"/>${C(x+3,384,17,"#ffd54f",.35)}${C(x+3,384,9,"#ffe082")}`}
 }
 return s;
}

/* ---------- difference generation ---------- */
const SLOTS=[[86,92],[208,78],[332,92],[458,80],[566,104],[96,208],[224,196],[352,210],[478,198],[574,224],
 [84,330],[210,342],[338,328],[466,344],[570,330],[150,424],[318,430],[492,424],[566,420],[86,428]];
function makeDiffs(lv,seedExtra){
 const L=LEVELS[lv],r=rng(5000+lv*131+(seedExtra||0));
 const slots=shuffle(r,SLOTS).slice(0,L.d),types=shuffle(r,TYPES),kinds=shuffle(r,KINDS.concat(KINDS));
 return slots.map((p,i)=>{
  const type=types[i%types.length],kind=kinds[i];
  const c1=pick(r,COLORS);let c2=pick(r,COLORS);if(c2===c1)c2=COLORS[(COLORS.indexOf(c1)+3)%COLORS.length];
  const base=.92+r()*.28;
  const d={x:p[0]+Math.round(r()*16-8),y:p[1]+Math.round(r()*14-7),type:type.id,label:type.label,icon:type.icon,kind,
   a:{color:c1,scale:base,flip:false,present:true,pattern:false},
   b:{color:c1,scale:base,flip:false,present:true,pattern:false},found:false};
  if(kind==="color change")d.b.color=c2;
  else if(kind==="missing object")d.b.present=false;
  else if(kind==="extra object")d.a.present=false;
  else if(kind==="size change")d.b.scale=base*(r()>.5?1.5:.58);
  else if(kind==="flipped")d.b.flip=true;
  else if(kind==="pattern change")d.b.pattern=true;
  return d;});
}
function sceneSVG(lv,diffs,side){
 let s=bgSVG(lv,side);
 diffs.forEach(d=>{const v=side==="A"?d.a:d.b;
  if(v.present)s+=objSVG(d.type,d.x,d.y,v.scale,v.color,v.flip,v.pattern)});
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="scene ${side}">${s}</svg>`;
}

/* ---------- game state ---------- */
let G=null,timerId=null;
const todayStr=()=>new Date().toISOString().slice(0,10);
function startLevel(lv,opts){
 opts=opts||{};
 const diffKey=$("diffSel").value,cfg=DIFFS[diffKey];
 const daily=!!opts.daily;
 const seedExtra=daily?([...todayStr()].reduce((a,c)=>a+c.charCodeAt(0)*7,0)):0;
 G={lv,daily,diffKey,diffs:makeDiffs(lv,seedExtra),found:0,mistakes:0,score:0,combo:0,bestCombo:0,
    hints:cfg.hints,hintsUsed:0,timeLeft:cfg.time,elapsed:0,paused:false,over:false,clicks:0,correct:0,
    cursor:{panel:"A",x:320,y:240,show:false}};
 if(opts.found){for(let i=0;i<Math.min(opts.found,G.diffs.length);i++){G.diffs[i].found=true;G.found++}
  G.score=G.found*140;G.combo=G.found;G.bestCombo=G.found;G.clicks=G.found+1;G.correct=G.found;G.mistakes=1;G.elapsed=47;G.timeLeft=cfg.time-47;}
 renderGame();showView("game");startTimer();
}
function startTimer(){clearInterval(timerId);timerId=setInterval(()=>{
 if(!G||G.paused||G.over||$("view-game").hidden)return;
 G.timeLeft-=0.25;G.elapsed+=0.25;
 if(G.timeLeft<=0){G.timeLeft=0;renderHUD();endLevel(false);return}
 renderHUD();},250)}
function renderGame(){
 const L=LEVELS[G.lv];
 $("lvName").textContent=(G.daily?"📅 Daily · ":"")+"Level "+(G.lv+1)+" — "+L.n;
 $("lvSub").textContent=WORLDS[L.w].name+" · "+G.diffs.length+" differences · "+DIFFS[G.diffKey].label+(G.daily?" · "+todayStr():"");
 ["A","B"].forEach(side=>{
  const st=$("stage"+side);st.innerHTML=sceneSVG(G.lv,G.diffs,side);
  G.diffs.forEach(d=>{if(d.found)st.appendChild(marker(d.x,d.y))});
  const cross=document.createElement("div");cross.className="cross";cross.id="cross"+side;st.appendChild(cross);});
 document.querySelectorAll(".panelCount").forEach(el=>el.textContent=G.found+" / "+G.diffs.length+" found");
 renderChecklist();renderHUD();drawCursor();
}
function marker(x,y){const m=document.createElement("div");m.className="marker";
 m.style.left=(x/W*100)+"%";m.style.top=(y/H*100)+"%";return m}
function renderChecklist(){
 $("checklist").innerHTML="<b>Find:</b> "+G.diffs.map(d=>
  `<span class="chip ${d.found?"found":""}">${d.icon} ${d.label}${d.found?" ✓ · "+d.kind:""}</span>`).join("");
}
function renderHUD(){
 if(!G)return;const remain=G.diffs.length-G.found;
 $("hRemain").textContent=remain;$("hFound").textContent=G.found+" / "+G.diffs.length;
 $("hTime").textContent=fmt(G.timeLeft);$("pillTime").className="pill"+(G.timeLeft<30?" warn":"");
 $("hScore").textContent=G.score;$("hCombo").textContent="×"+G.combo;
 $("hMist").textContent=G.mistakes;$("hHints").textContent=G.hints;
 $("hAcc").textContent=(G.clicks?Math.round(G.correct/G.clicks*100):100)+"%";
 $("prog").style.width=(G.found/G.diffs.length*100)+"%";
 $("hintBtn").disabled=G.hints<=0||G.over;
}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");
 clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),2600)}

/* ---------- sound (WebAudio, mutable) ---------- */
let AC=null;
function tone(f,t0,dur,type){if(save.muted)return;try{
 AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 const o=AC.createOscillator(),g=AC.createGain();o.type=type||"sine";o.frequency.value=f;
 g.gain.setValueAtTime(.16,AC.currentTime+t0);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t0+dur);
 o.connect(g).connect(AC.destination);o.start(AC.currentTime+t0);o.stop(AC.currentTime+t0+dur);}catch(e){}}
const sfx={find(c){tone(660+c*60,0,.16);tone(990+c*60,.09,.2)},
 miss(){tone(180,0,.22,"triangle")},win(){[523,659,784,1046].forEach((f,i)=>tone(f,i*.13,.3))},
 lose(){[392,330,262].forEach((f,i)=>tone(f,i*.16,.3,"triangle"))},hint(){tone(1244,0,.18)}};

/* ---------- clicking ---------- */
function stageClick(side,ev){
 if(!G||G.paused||G.over)return;
 const rect=$("stage"+side).getBoundingClientRect();
 clickAt(side,(ev.clientX-rect.left)/rect.width*W,(ev.clientY-rect.top)/rect.height*H);
}
function clickAt(side,x,y){
 if(!G||G.paused||G.over)return;
 const hit=G.diffs.find(d=>!d.found&&Math.hypot(d.x-x,d.y-y)<=42);
 if(G.diffs.some(d=>d.found&&Math.hypot(d.x-x,d.y-y)<=42)&&!hit)return; // already found: no penalty
 G.clicks++;save.clicks++;
 if(hit){
  hit.found=true;G.found++;G.correct++;save.correct++;save.totalFound++;
  save.album[hit.type]=(save.album[hit.type]||0)+1;
  G.combo++;G.bestCombo=Math.max(G.bestCombo,G.combo);
  if(G.combo>=5)save.flags.combo5=1;
  const pts=100+(G.combo-1)*25;G.score+=pts;sfx.find(G.combo);
  toast("✓ "+hit.icon+" "+hit.label+" — "+hit.kind+"  +"+pts+(G.combo>1?"  🔥 combo ×"+G.combo:""));
  ["A","B"].forEach(s=>$("stage"+s).appendChild(marker(hit.x,hit.y)));
  document.querySelectorAll(".panelCount").forEach(el=>el.textContent=G.found+" / "+G.diffs.length+" found");
  renderChecklist();
  if(G.found>=G.diffs.length){renderHUD();persist();endLevel(true);return}
 }else{
  G.mistakes++;G.combo=0;G.score=Math.max(0,G.score-30);G.timeLeft=Math.max(0,G.timeLeft-5);sfx.miss();
  toast("✗ Not a difference — −30 pts, −5s");
  const st=$("stage"+side);st.classList.remove("shake");void st.offsetWidth;st.classList.add("shake");
 }
 persist();renderHUD();
}
function useHint(){
 if(!G||G.paused||G.over||G.hints<=0)return;
 const left=G.diffs.filter(d=>!d.found);if(!left.length)return;
 const d=left[Math.floor(Math.random()*left.length)];
 G.hints--;G.hintsUsed++;G.score=Math.max(0,G.score-50);sfx.hint();
 ["A","B"].forEach(s=>{const h=document.createElement("div");h.className="hintRing";
  h.style.left=(d.x/W*100)+"%";h.style.top=(d.y/H*100)+"%";$("stage"+s).appendChild(h);
  setTimeout(()=>h.remove(),2200)});
 toast("💡 Hint: look near the glowing ring (−50 pts)");renderHUD();
}
function endLevel(won){
 if(G.over)return;G.over=true;
 if(won){
  const timeBonus=Math.round(G.timeLeft)*5;G.score+=timeBonus;
  const stars=G.mistakes===0&&G.hintsUsed===0?3:(G.mistakes<=3?2:1);
  const secs=Math.round(G.elapsed);
  if(!G.daily){
   save.stars[G.lv]=Math.max(save.stars[G.lv]||0,stars);
   if(!save.best[G.lv]||secs<save.best[G.lv])save.best[G.lv]=secs;
   save.unlocked=Math.max(save.unlocked,Math.min(12,G.lv+2));}
  if(G.mistakes===0)save.flags.noMistake=1;
  if(G.diffKey==="hard")save.flags.hardWin=1;
  if(G.daily){save.flags.daily=1;save.dailyDone=todayStr()}
  persist();sfx.win();
  showOverlay(`<div class="big">🎉</div><h2>${G.daily?"Daily Challenge Clear!":"Level Clear!"}</h2>
   <div class="stars">${"★".repeat(stars)}${"☆".repeat(3-stars)}</div>
   <table><tr><td>Differences found</td><td>${G.found} / ${G.diffs.length}</td></tr>
   <tr><td>Time</td><td>${fmt(G.elapsed)}</td></tr><tr><td>Mistakes</td><td>${G.mistakes}</td></tr>
   <tr><td>Best combo</td><td>×${G.bestCombo}</td></tr><tr><td>Time bonus</td><td>+${timeBonus}</td></tr>
   <tr><td>Final score</td><td>${G.score}</td></tr></table>
   <div class="row">${G.lv<11&&!G.daily?`<button class="btn primary" onclick="nextLevel()">▶ Next Level</button>`:""}
   <button class="btn" onclick="restartLevel()">↺ Replay</button>
   <button class="btn" onclick="closeOverlay();showView('map')">🗺️ Level Map</button></div>`);
 }else{
  sfx.lose();
  showOverlay(`<div class="big">⏰</div><h2>Time's Up!</h2>
   <p>You found <b>${G.found} / ${G.diffs.length}</b> — ${G.diffs.length-G.found} still hiding.</p>
   <table><tr><td>Score</td><td>${G.score}</td></tr><tr><td>Mistakes</td><td>${G.mistakes}</td></tr>
   <tr><td>Accuracy</td><td>${G.clicks?Math.round(G.correct/G.clicks*100):100}%</td></tr></table>
   <div class="row"><button class="btn primary" onclick="restartLevel()">↺ Try Again</button>
   <button class="btn" onclick="closeOverlay();showView('map')">🗺️ Level Map</button></div>`);
 }
 renderHUD();
}
function showOverlay(html){$("overlayCard").innerHTML=html;$("overlay").classList.add("show")}
function closeOverlay(){$("overlay").classList.remove("show");if(G)G.paused=false}
function restartLevel(){closeOverlay();startLevel(G.lv,{daily:G.daily})}
function nextLevel(){closeOverlay();startLevel(Math.min(11,G.lv+1))}
function togglePause(){
 if(!G||G.over)return;
 if(G.paused){closeOverlay();return}
 G.paused=true;
 showOverlay(`<div class="big">⏸️</div><h2>Paused</h2><p>${G.found} / ${G.diffs.length} found · ${fmt(G.timeLeft)} left</p>
  <div class="row"><button class="btn primary" onclick="togglePause()">▶ Resume (P)</button>
  <button class="btn" onclick="restartLevel()">↺ Restart</button></div>`);
}
function drawCursor(){
 if(!G)return;["A","B"].forEach(s=>{const c=$("cross"+s);if(!c)return;
  c.style.display=(G.cursor.show&&G.cursor.panel===s)?"block":"none";
  c.style.left=(G.cursor.x/W*100)+"%";c.style.top=(G.cursor.y/H*100)+"%";});
}

/* ---------- views: map & stats ---------- */
function showView(v){
 ["game","map","stats"].forEach(x=>$("view-"+x).hidden=x!==v);
 document.querySelectorAll("nav button[data-view]").forEach(b=>b.classList.toggle("on",b.dataset.view===v));
 if(v==="map")renderMap();if(v==="stats")renderStats();
}
function renderMap(){
 $("mapBanner").innerHTML=
  `<div><span>Levels cleared</span><b>${levelsDone()} / 12</b></div>
   <div><span>Stars earned</span><b>⭐ ${starsTotal()} / 36</b></div>
   <div><span>Differences found</span><b>${save.totalFound} / ${TOTAL_DIFFS}</b></div>
   <div><span>Achievements</span><b>🏆 ${ACH.filter(a=>a.test()).length} / 12</b></div>
   <div><span>Daily challenge</span><b>${save.dailyDone===todayStr()?"✅ Done today":"📅 Ready"}</b></div>
   <button class="btn primary" onclick="startDaily()">📅 Play Today's Daily</button>`;
 $("worlds").innerHTML=WORLDS.map((wd,wi)=>{
  const lvls=LEVELS.map((l,i)=>({l,i})).filter(o=>o.l.w===wi);
  const done=lvls.filter(o=>save.stars[o.i]).length;
  return `<div class="world" style="background:${wd.css}"><h3>${wd.name}</h3>
   <p>${wd.desc}<br><b>${done} / 3 cleared · ${lvls.reduce((s,o)=>s+o.l.d,0)} differences</b></p>
   ${lvls.map(({l,i})=>{const locked=i>=save.unlocked,st=save.stars[i]||0;
    return `<button class="node" ${locked?"disabled":""} onclick="startLevel(${i})">
     <span class="num">${locked?"🔒":i+1}</span>
     <span><b>${l.n}</b><small>${l.d} differences${save.best[i]?" · best "+fmt(save.best[i]):locked?" · clear previous level":" · not cleared yet"}</small></span>
     <span class="st">${"★".repeat(st)}${"☆".repeat(3-st)}</span></button>`}).join("")}
   <p style="min-height:0;margin-top:4px">⭐ ${lvls.reduce((s,o)=>s+(save.stars[o.i]||0),0)} / 9 stars · ${lvls.reduce((s,o)=>s+o.l.d,0)} differences · 6 difference kinds · 12 collectible types</p>
  </div>`}).join("");
}
function renderStats(){
 const acc=save.clicks?Math.round(save.correct/save.clicks*100):100;
 const bests=Object.values(save.best);
 $("statBanner").innerHTML=
  `<div><span>Total found</span><b>${save.totalFound} / ${TOTAL_DIFFS}</b></div>
   <div><span>Lifetime accuracy</span><b>${acc}%</b></div>
   <div><span>Total clicks</span><b>${save.clicks}</b></div>
   <div><span>Levels cleared</span><b>${levelsDone()} / 12</b></div>
   <div><span>Stars</span><b>⭐ ${starsTotal()} / 36</b></div>
   <div><span>Fastest clear</span><b>${bests.length?fmt(Math.min(...bests)):"—"}</b></div>
   <div><span>Album types</span><b>${TYPES.filter(t=>save.album[t.id]).length} / 12</b></div>`;
 const un=ACH.filter(a=>a.test()).length;
 $("achCount").textContent=un+" / 12 unlocked";
 $("achGrid").innerHTML=ACH.map(a=>{const[p,total]=a.prog(),ok=a.test();
  return `<div class="tile ${ok?"":"locked"}"><span class="ic">${ok?a.icon:"🔒"}</span><b>${a.name}</b>
   <small>${a.desc} · ${p}/${total}</small><div class="bar"><i style="width:${p/total*100}%"></i></div></div>`}).join("");
 $("albumGrid").innerHTML=TYPES.map(t=>{const n=save.album[t.id]||0;
  return `<div class="tile ${n?"":"locked"}"><span class="ic">${t.icon}</span><b>${t.label}</b>
   <small>${n?("found ×"+n):"not found yet"}</small>
   <div class="bar"><i style="width:${Math.min(100,n*14)}%"></i></div></div>`}).join("");
 $("bestGrid").innerHTML=LEVELS.map((l,i)=>{const st=save.stars[i]||0;
  return `<div class="tile ${i>=save.unlocked?"locked":""}"><b>${i+1}. ${l.n}</b>
   <small>${WORLDS[l.w].name} · ${l.d} diffs<br>${save.best[i]?"best "+fmt(save.best[i]):"no clear yet"} · <span style="color:#ffb300">${"★".repeat(st)}${"☆".repeat(3-st)}</span></small></div>`}).join("");
}
function startDaily(){
 const day=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5);
 startLevel(day%12,{daily:true});toast("📅 Daily Challenge — same scene for everyone today!");
}

/* ---------- wiring ---------- */
document.querySelectorAll("nav button[data-view]").forEach(b=>b.onclick=()=>showView(b.dataset.view));
$("dailyBtn").onclick=startDaily;
$("hintBtn").onclick=useHint;$("pauseBtn").onclick=togglePause;
$("restartBtn").onclick=()=>G&&restartLevel();
$("diffSel").onchange=()=>{if(G)startLevel(G.lv,{daily:G.daily})};
$("stageA").onclick=e=>stageClick("A",e);$("stageB").onclick=e=>stageClick("B",e);
function soundLabel(){$("soundBtn").textContent=save.muted?"🔇 Muted":"🔊 Sound"}
$("soundBtn").onclick=()=>{save.muted=!save.muted;persist();soundLabel();if(!save.muted)sfx.hint()};
soundLabel();
document.addEventListener("keydown",e=>{
 if(!G||$("view-game").hidden)return;
 const k=e.key.toLowerCase();
 if(k==="h")useHint();
 else if(k==="p")togglePause();
 else if(k==="r")restartLevel();
 else if(k==="m")$("soundBtn").click();
 else if(k==="tab"){e.preventDefault();G.cursor.show=true;G.cursor.panel=G.cursor.panel==="A"?"B":"A";drawCursor()}
 else if(k.startsWith("arrow")){e.preventDefault();G.cursor.show=true;
  if(k==="arrowleft")G.cursor.x=Math.max(10,G.cursor.x-26);
  if(k==="arrowright")G.cursor.x=Math.min(W-10,G.cursor.x+26);
  if(k==="arrowup")G.cursor.y=Math.max(10,G.cursor.y-26);
  if(k==="arrowdown")G.cursor.y=Math.min(H-10,G.cursor.y+26);drawCursor()}
 else if(k==="enter"&&G.cursor.show)clickAt(G.cursor.panel,G.cursor.x,G.cursor.y);
});

/* ---------- boot (URL params also stage deterministic screenshots) ---------- */
const startScene=Math.min(11,Math.max(0,parseInt(params.get("scene")||"0",10)||0));
if(params.get("difficulty")&&DIFFS[params.get("difficulty")])$("diffSel").value=params.get("difficulty");
startLevel(startScene,{found:parseInt(params.get("found")||"0",10)||0,daily:params.get("daily")==="1"});
const v=params.get("view");if(v==="map"||v==="stats")showView(v);
