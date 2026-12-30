const fs=require('fs');const s=fs.readFileSync(__dirname+'/../index.html','utf8');
function lum(h){const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function cr(a,b){const[x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)}
const pairs=[['#F4F7FF','#101C3C'],['#B9C6E2','#101C3C'],['#B9C6E2','#060B1A'],['#9FB0D0','#0B1730'],['#C7D3EE','#0A1226'],['#FFFFFF','#D92D20'],['#EAF4FF','#040916'],['#04122B','#22C3EE'],
// Course Details: banner, title/desc/instructor, progress %, accordion, lesson rows, tags, buttons
['#FFFFFF','#0B2F6B'],['#FFFFFF','#075E7A'],['#FFFFFF','#0E1A38'],['#C7D3EE','#0E1A38'],['#FFFFFF','#0B1730'],
['#C7D3EE','#0B1730'],['#4ADE9E','#0B1730'],['#C7D3EE','#16244A'],['#4ADE9E','#0F2E28'],['#FFC95C','#2E2410'],
['#F4F7FF','#16244A'],['#04122B','#2E7CF6'],['#8FE3FF','#0E1A38']];
pairs.forEach(([a,b])=>{const r=cr(a,b);console.log(a,b,r.toFixed(2));if(r<4.5)throw new Error('low contrast '+a+' '+b)});
if(!s.includes('Contrast / visibility fix'))throw new Error('override missing');
if(!s.includes('Course Details visibility fix'))throw new Error('course details override missing');
if(!s.includes('body.home-redesign .card{background:linear-gradient(180deg,#122040,#0E1A38)'))throw new Error('dark card override missing (light card = white text invisible)');
if(!s.includes('class="course-pct"'))throw new Error('big course % missing');
console.log('PASS contrast: all pairs >= 4.5:1');
