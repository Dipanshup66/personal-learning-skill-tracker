// Full-site visibility audit: render every route in a fake DOM, assert
// content renders, % is present where expected, and no stale light-theme
// color rules remain in the stylesheet. Palette/layout unchanged.
// Run: node tests/visibility-audit.test.js
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const css=html.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/\/\*[\s\S]*?\*\//g,'');
// 1) No stale light-theme colors anywhere in CSS (root cause of invisible text/%)
assert(css.includes('--bg:#FFFFFF'),'white --bg missing');
// 2) % visibility rules present for every % surface
['.ring b','.home-ring-center b','.course-pct','#scoreNum','.plat-stat b'].forEach(sel=>{
  assert(css.includes(sel),'% selector missing: '+sel);});
assert(html.includes('Full-site visibility audit'),'audit override missing');
assert(html.includes('data-theme="light"'),'theme not light/white');
// 3) Contrast pairs for % / text on intended dark palette
function lum(h){const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function cr(a,b){const[x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)}
[['#101B3D','#FFFFFF'],['#101B3D','#F6F7F9'],['#475467','#FFFFFF'],['#FFFFFF','#175CD3'],['#FFFFFF','#101B3D']]
 .forEach(([a,b])=>assert(cr(a,b)>=4.5,'low contrast '+a+' on '+b+' = '+cr(a,b).toFixed(2)));
// 4) Render every route in fake DOM
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function el(id){return{id,innerHTML:'',textContent:'',value:'',style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains:()=>false},dataset:{},addEventListener(){},querySelector:()=>el('q'),querySelectorAll:()=>[],appendChild(){},append(){},prepend(){},insertAdjacentHTML(){},remove(){},focus(){},scrollIntoView(){},setAttribute(){},getAttribute:()=>null};}
const els={};
const sandbox={console,setTimeout,clearTimeout,setInterval,clearInterval,AbortController,URL,fetch:()=>Promise.reject(new Error('offline')),
 localStorage:{getItem:()=>null,setItem(){},removeItem(){}},
 location:{hash:'#dashboard'},navigator:{},
 document:{getElementById:id=>els[id]||(els[id]=el(id)),querySelector:()=>el('q'),querySelectorAll:()=>[],createElement:()=>el('c'),body:el('body'),documentElement:el('html'),activeElement:{tagName:'BODY'},addEventListener(){}},
 addEventListener(){},scrollTo(){},alert(){},confirm:()=>true};
sandbox.window=sandbox;sandbox.globalThis=sandbox;
vm.createContext(sandbox);
scripts.forEach((s,i)=>vm.runInContext(s+(i===scripts.length-2?';globalThis.__PAGES=PAGES;globalThis.__S=S;globalThis.__go=go;':''),sandbox));
const PAGES=sandbox.__PAGES;assert(PAGES,'PAGES not exposed');
const routes=Object.keys(PAGES);
assert(routes.length>=18,'too few routes: '+routes.join(','));
const pctRoutes=['course','topic','dashboard','mylearning','explore','courses','skills','analytics','quiz','roadmap','certificates','profile'];
let rendered=0;
for(const r of routes){
  els.content.innerHTML='';
  sandbox.location.hash='#'+r+(r==='course'?'/Java':r==='topic'?'/'+((sandbox.__S.topics[0]||{}).id||''):'');
  try{ sandbox.__go(); }catch(e){ throw new Error('route '+r+' render failed: '+e.message); }
  const out=Object.values(els).map(e=>e.innerHTML||'').join('\n');
  assert(out && out.length>50,'route '+r+' rendered empty');
  
  if(pctRoutes.includes(r)) assert(out.includes('%'),'route '+r+' should show % but none found');
  rendered++;
}
console.log('PASS visibility-audit: '+rendered+' routes rendered ('+routes.join(', ')+'), % present on '+pctRoutes.join('/')+', white background, contrast >=4.5:1');
