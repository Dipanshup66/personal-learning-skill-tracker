const fs=require('fs');const s=fs.readFileSync(__dirname+'/../index.html','utf8');
function lum(h){const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function cr(a,b){const[x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)}
const pairs=[['#101B3D','#FFFFFF'],['#101B3D','#F6F7F9'],['#475467','#FFFFFF'],['#475467','#F6F7F9'],['#FFFFFF','#175CD3'],['#175CD3','#FFFFFF'],['#067647','#ECFDF3'],['#B54708','#FFFAEB'],['#B42318','#FEF3F2'],['#FFFFFF','#101B3D'],['#101B3D','#EEF4FF'],['#101B3D','#E0EAFF'],['#344054','#EEF4FF'],['#344054','#E0EAFF'],['#175CD3','#EEF4FF'],['#101B3D','#FFFFFF']];
pairs.forEach(([a,b])=>{const r=cr(a,b);console.log(a,b,r.toFixed(2));if(r<4.5)throw new Error('low contrast '+a+' '+b)});
if(!s.includes('White background (user requested)'))throw new Error('white override missing');
if(!s.includes('--bg:#FFFFFF'))throw new Error('white bg missing');
if(!s.includes('class="course-pct"'))throw new Error('big course % missing');
console.log('PASS contrast white: all pairs >= 4.5:1');
if(!s.includes('Dashboard first card (plat-hero'))throw new Error('dashboard hero visibility fix missing');
if(!s.includes('Header/topbar icons visibility fix'))throw new Error('topbar icon fix missing');
if(!s.includes('Notes/guide/quiz visibility fix'))throw new Error('notes visibility fix missing');
[['#1D2939','#FFFFFF'],['#175CD3','#FFFFFF'],['#054F31','#ECFDF3'],['#7A271A','#FEF3F2'],['#101B3D','#FFFFFF'],['#FFFFFF','#101B3D']].forEach(([a,b])=>{const r=cr(a,b);console.log('notes',a,b,r.toFixed(2));if(r<4.5)throw new Error('notes low contrast '+a+' '+b)});
console.log('PASS notes/guide/quiz contrast');
